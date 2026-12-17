/* ============================================================
   tips.js — 小提示（教學）
   第一次進到某一頁時，旁邊會冒出小小的提示泡泡，一次指一個地方；
   看過就不會再自己跳出來。右上角的「?」可以再看一次。
   要改提示文字：改下面的 PAGES。
   ============================================================ */

const Tips = {
  PAGES: {
    '/home': [
      { sel: '.mainnav', text: '點上面的圖示換頁：首頁、音樂、拍貼和發文' },
      { sel: '#pl-play', text: '按這裡播放音樂，換頁也不會停喔' },
      { sel: '#avatar', text: '點頭像可以設定你的名字、生日和興趣' },
      { sel: '.post-card', text: '點一篇貼文就能看完整內容' },
    ],
    '/music': [{ sel: '.track-row', text: '點一首歌就會開始播放，再點一次暫停' }],
    '/photobooth': [{ sel: '#choose-dress', text: '左邊玩換裝遊戲，右邊用拍貼機拍照' }],
    '/photobooth-1': [{ sel: '#booth-camera', text: '拍照前會倒數 3 秒；也可以直接上傳照片' }],
    '/photobooth-2': [{ sel: '.frame-card', text: '點一個喜歡的相框就會進到下一步' }],
    '/photobooth-3': [
      { sel: '#sticker-list', text: '點貼紙加到照片上，可以拖曳、拉角落縮放旋轉' },
      { sel: '#deco-post', text: '完成後可以存成圖片，或直接發佈到首頁' },
    ],
    '/dressup': [
      { sel: '#dress-tabs', text: '先選一個部位，再從下面挑喜歡的款式' },
      { sel: '#dress-random', text: '沒靈感的話，按骰子隨機搭配看看' },
      { sel: '#dress-post', text: '換好了可以存成圖片，或發佈到首頁' },
    ],
    '/post': [{ sel: '#post-upload', text: '可以加一張照片，也可以直接把圖片拖進來' }],
    '/userinfo': [
      { sel: '#ui-tags', text: '輸入興趣後按 ✓ 確認，可以加好幾個' },
      { sel: '#ui-google', text: '用 Google 登入，換手機也能留住你的資料和貼文' },
    ],
  },

  list: [],
  i: 0,
  timer: null,

  init() {
    this.box = $('#tip');
    this.ring = $('#tip-ring');
    $('#tip-next').addEventListener('click', () => this.show(this.i + 1));
    $('#tip-skip').addEventListener('click', () => this.hide());
    $('#help-btn').addEventListener('click', () => {
      const path = location.hash.slice(1).split('?')[0];
      if (!this.box.hidden) return this.hide();
      if (!this.start(path)) toast('這一頁沒有小提示 ✦');
    });
    addEventListener('resize', () => this.place());
    document.addEventListener('scroll', () => this.place(), true);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') this.hide(); });
  },

  /* 第一次來這一頁才自動顯示 */
  auto(path) {
    const seen = Store.get('tipsSeen', []);
    if (!this.PAGES[path] || seen.includes(path)) return;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      if (location.hash.slice(1).split('?')[0] !== path) return;
      if (this.start(path)) Store.set('tipsSeen', [...seen, path]);
    }, 900);
  },

  start(path) {
    this.list = (this.PAGES[path] || []).filter(t => {
      const el = $(t.sel);
      return el && el.getClientRects().length;
    });
    if (!this.list.length) return false;
    this.show(0);
    return true;
  },

  show(i) {
    if (i >= this.list.length) return this.hide();
    this.i = i;
    $('#tip-text').textContent = this.list[i].text;
    $('#tip-dots').innerHTML = this.list.length > 1 ? this.list.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('') : '';
    $('#tip-next').textContent = i === this.list.length - 1 ? '知道了' : '下一個';
    $('#tip-skip').hidden = i === this.list.length - 1;
    this.box.hidden = false;
    this.ring.hidden = false;
    this.box.style.animation = 'none';
    void this.box.offsetWidth;
    this.box.style.animation = '';
    this.place();
    $('#tip-next').focus({ preventScroll: true });
  },

  /* 把泡泡放在目標旁邊（下面放不下就放上面） */
  place() {
    if (this.box.hidden) return;
    const el = $(this.list[this.i].sel);
    if (!el) return this.hide();
    const r = el.getBoundingClientRect();
    const pad = 6;
    Object.assign(this.ring.style, { left: r.left - pad + 'px', top: r.top - pad + 'px', width: r.width + pad * 2 + 'px', height: r.height + pad * 2 + 'px' });
    const w = this.box.offsetWidth, h = this.box.offsetHeight;
    const cx = r.left + r.width / 2;
    const left = Math.min(innerWidth - w - 12, Math.max(12, cx - w / 2));
    const below = r.bottom + 16 + h < innerHeight;
    this.box.classList.toggle('below', !below);
    this.box.style.left = left + 'px';
    this.box.style.top = (below ? r.bottom + 16 : Math.max(12, r.top - h - 16)) + 'px';
    this.box.style.setProperty('--ax', Math.min(w - 30, Math.max(16, cx - left - 7)) + 'px');
  },

  hide() {
    clearTimeout(this.timer);
    if (!this.box) return;
    this.box.hidden = true;
    this.ring.hidden = true;
  },
};

Tips.init();
