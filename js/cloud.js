/* ============================================================
   cloud.js — Firebase：大家共用的貼文、個人資料和換裝造型存到帳號
   ・每個訪客會自動拿到一個看不見的「匿名帳號」，不用登入就能發文。
   ・想換手機、換電腦也留著資料，可以在個人資料頁用 Google 登入（帳號會升級，舊貼文跟著走）。
   ・網站放在 GitHub Pages（網址是 http/https）才會連 Firebase。
   ・直接雙擊 index.html，或 Firebase 載不到（例如在 Claude 的預覽裡），
     網站會自動改回「只存在這台瀏覽器」的模式，一樣可以用。
   ・照片直接存在貼文裡（Firestore），不用 Cloud Storage，所以免費方案就夠用。
   ・資料庫的安全規則在 firestore.rules，要貼到 Firebase 主控台。
   ============================================================ */

const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyA-uONA3KKjspEgcshAPayGp0fc1vtM0-M',
  authDomain: 'baobeifreakyfahhh.firebaseapp.com',
  projectId: 'baobeifreakyfahhh',
  storageBucket: 'baobeifreakyfahhh.firebasestorage.app',
  messagingSenderId: '616528921738',
  appId: '1:616528921738:web:042c01ec9b4a07439a1973',
};

const Cloud = {
  on: false,       // 有沒有連上 Firebase
  user: null,      // 目前的帳號：匿名或 Google（匿名登入沒開又沒登入時是 null）
  posts: [],       // 雲端上的貼文，最新的在前面
  loaded: false,   // 第一批貼文下載好了沒
  pending: Promise.resolve(), // 登入後正在讀取個人資料
  postWatchers: new Set(),
  userWatchers: new Set(),
  dollTimer: null,
  lastDoll: '',    // 上次存到雲端的造型（一樣就不重複上傳）

  /* 啟動：回傳一個 Promise，等 Firebase 確認有沒有登入（最多 3 秒，載入畫面才不會卡住） */
  init() {
    if (typeof firebase === 'undefined' || !location.protocol.startsWith('http')) return Promise.resolve();
    try {
      firebase.initializeApp(FIREBASE_CONFIG);
      this.auth = firebase.auth();
      this.db = firebase.firestore();
    } catch (err) {
      console.warn(`Firebase 啟動失敗，改用本機模式：${err.message}`);
      return Promise.resolve();
    }
    this.on = true;
    this.watchPosts();
    return Promise.race([
      new Promise(resolve => this.auth.onAuthStateChanged(user => {
        if (user) return this.changeUser(user).then(resolve);
        // 沒登入：自動拿一個匿名帳號（Firebase 沒開匿名登入的話，發文時才請他用 Google 登入）
        this.auth.signInAnonymously().catch(err => {
          console.warn(`匿名登入失敗：${err.code || err.message}`);
          this.changeUser(null).then(resolve);
        });
      })),
      new Promise(resolve => setTimeout(resolve, 3000)),
    ]);
  },

  /* 有人登入／登出時：把帳號裡的個人資料、換裝造型抓到這台瀏覽器 */
  changeUser(user) {
    this.user = user;
    this.pending = (async () => {
      if (user) {
        try {
          const ref = this.db.collection('users').doc(user.uid);
          const snap = await ref.get();
          const data = snap.exists ? snap.data() : {};
          Store.set('user', { name: data.name || this.google(user).name, birthday: data.birthday || '', interests: data.interests || [] });
          if (data.doll) Store.set('doll', data.doll);
          this.lastDoll = JSON.stringify(data.doll || null);
          // 第一次用 Google 登入：建立帳號資料，順便把之前換好的造型存進去
          if (!user.isAnonymous && (!snap.exists || !data.doll)) await ref.set({ ...Store.user(), doll: Store.get('doll', null) }, { merge: true });
        } catch (err) {
          console.warn(`讀不到個人資料：${err.code || err.message}`);
          Store.set('user', { name: this.google(user).name, birthday: '', interests: [] });
        }
      } else {
        Store.set('user', null); // 沒登入就是訪客
      }
      updateAvatar();
      this.notify(this.userWatchers);
    })();
    return this.pending;
  },

  /* 一直盯著雲端的貼文，有人發文或刪文就馬上更新 */
  watchPosts() {
    this.db.collection('posts').orderBy('created', 'desc').limit(60).onSnapshot(snap => {
      this.posts = snap.docs.map(doc => {
        const p = doc.data({ serverTimestamps: 'estimate' });
        return { id: doc.id, uid: p.uid, author: p.author, title: p.title, text: p.text, image: p.image, date: p.date, created: p.created ? p.created.toMillis() : Date.now() };
      });
      this.loaded = true;
      this.notify(this.postWatchers);
    }, err => {
      console.warn(`讀不到雲端貼文：${err.code || err.message}`);
      this.loaded = true;
      toast(this.errorText(err));
      this.notify(this.postWatchers);
    });
  },

  /* 讓頁面訂閱變化；回傳「取消訂閱」，換頁時會自動呼叫 */
  onPosts(fn) {
    this.postWatchers.add(fn);
    return () => this.postWatchers.delete(fn);
  },
  onUser(fn) {
    this.userWatchers.add(fn);
    return () => this.userWatchers.delete(fn);
  },
  /* 先複製一份名單再通知：重畫頁面時會換掉訂閱的人，不然會一直重畫停不下來 */
  notify(watchers) {
    [...watchers].forEach(fn => watchers.has(fn) && fn());
  },

  /* Google 帳號的名字和 email（匿名帳號升級後，可能只存在 providerData 裡） */
  google(user) {
    const g = user.providerData.find(p => p.providerId === 'google.com') || {};
    return { name: user.displayName || g.displayName || '', email: user.email || g.email || '' };
  },

  /* 用 Google 登入（一定要在按鈕的 click 裡直接呼叫，瀏覽器才不會擋掉視窗） */
  async signIn() {
    const provider = new firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
      let result;
      try {
        // 匿名帳號直接升級成 Google 帳號：之前發的文、存的資料都跟著
        result = await (this.user?.isAnonymous ? this.user.linkWithPopup(provider) : this.auth.signInWithPopup(provider));
      } catch (err) {
        // 這個 Google 帳號以前就用過（例如在別台手機）：改成登入那個帳號
        if (err.code !== 'auth/credential-already-in-use' || !err.credential) throw err;
        result = await this.auth.signInWithCredential(err.credential);
      }
      await this.changeUser(result.user);
      toast(`嗨，${Store.userName()}！登入成功 ✦`);
      return true;
    } catch (err) {
      if (!['auth/popup-closed-by-user', 'auth/cancelled-popup-request'].includes(err.code)) toast(this.errorText(err));
      return false;
    }
  },

  async signOut() {
    Store.set('doll', null); // 共用電腦登出後，不留下別人的造型
    await this.auth.signOut(); // 登出後會自動換成一個新的匿名帳號
    toast('已登出 ✦');
  },

  saveProfile() {
    return this.timeout(this.db.collection('users').doc(this.user.uid).set(Store.user(), { merge: true }));
  },

  /* 換裝每改一次就存，但等手停下來 1.5 秒才真的上傳 */
  saveDoll(state) {
    if (!this.on || !this.user || JSON.stringify(state) === this.lastDoll) return;
    clearTimeout(this.dollTimer);
    const uid = this.user.uid;
    this.dollTimer = setTimeout(() => {
      this.lastDoll = JSON.stringify(state);
      this.db.collection('users').doc(uid).set({ doll: state }, { merge: true })
        .catch(err => console.warn(`造型沒存到雲端：${err.code || err.message}`));
    }, 1500);
  },

  async addPost(post) {
    const ref = this.db.collection('posts').doc();
    await this.timeout(ref.set({
      uid: this.user.uid,
      author: post.author,
      title: post.title,
      text: post.text,
      image: post.image,
      date: post.date,
      created: firebase.firestore.FieldValue.serverTimestamp(),
    }));
    return ref.id;
  },

  deletePost(id) {
    return this.timeout(this.db.collection('posts').doc(id).delete());
  },

  /* 網路斷掉時 Firestore 會一直等，超過 15 秒就當作失敗 */
  timeout(promise) {
    return Promise.race([promise, new Promise((_, reject) => setTimeout(() => reject({ code: 'timeout' }), 15000))]);
  },

  /* 把 Firebase 的錯誤代碼翻成看得懂的話 */
  errorText(err) {
    const text = {
      'permission-denied': '沒有權限 🥲（Firestore 的安全規則設定好了嗎？）',
      'unavailable': '連不上雲端，檢查一下網路再試一次',
      'timeout': '網路好像斷了，等一下再試一次',
      'auth/popup-blocked': '瀏覽器擋住了登入視窗，請允許彈出視窗再試一次',
      'auth/unauthorized-domain': '這個網址還沒加到 Firebase 的授權網域',
      'auth/network-request-failed': '連不上 Google，檢查一下網路再試一次',
      'auth/operation-not-allowed': 'Firebase 還沒開啟 Google 登入',
    }[err.code];
    return text || `出了點問題（${err.code || err.message}）`;
  },
};
