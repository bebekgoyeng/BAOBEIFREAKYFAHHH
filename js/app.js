/* ============================================================
   app.js — 換頁（router）、載入畫面與網站啟動
   網址用 # 來換頁：index.html#/home、#/music …
   這樣整個網站是同一頁，音樂才不會因為換頁而中斷。
   ============================================================ */

const ROUTES = {
  '/home':         { nav: 'home', tpl: 'tpl-home', title: 'Home', render: root => Pages.home(root) },
  '/home-2':       { nav: 'home', tpl: 'tpl-post-detail', title: '貼文', render: (root, q) => Pages.postDetail(root, q) },
  '/music':        { nav: 'music', tpl: 'tpl-music', title: 'Music', render: root => Pages.music(root) },
  '/photobooth':   { nav: 'photobooth', tpl: 'tpl-choose', title: 'Photobooth', render: root => Booth.choose(root) },
  '/photobooth-1': { nav: 'photobooth', tpl: 'tpl-booth-1', title: 'Photobooth・拍照', render: root => Booth.step1(root) },
  '/photobooth-2': { nav: 'photobooth', tpl: 'tpl-booth-2', title: 'Photobooth・選相框', render: root => Booth.step2(root) },
  '/photobooth-3': { nav: 'photobooth', tpl: 'tpl-booth-3', title: 'Photobooth・貼貼紙', render: root => Booth.step3(root) },
  '/dressup':      { nav: 'photobooth', tpl: 'tpl-dressup', title: '換裝遊戲', render: root => Dressup.page(root) },
  '/post':         { nav: 'post', tpl: 'tpl-post', title: 'Post', render: root => Pages.post(root) },
  '/userinfo':     { nav: '', tpl: 'tpl-profile', title: '個人資料', render: root => Pages.userinfo(root) },
};

let leavePage = null; // 上一頁留下的收尾工作（例如關相機）

function route() {
  leavePage?.();
  leavePage = null;
  Tips.hide();

  const [path, query] = (location.hash.slice(1) || '/home').split('?');
  const page = ROUTES[path];
  if (!page) {
    location.replace('#/home');
    return;
  }

  document.body.dataset.page = page.nav || 'profile';
  document.title = `${page.title} ・ BFF`;

  $$('.mainnav [data-nav]').forEach(a => {
    a.classList.toggle('active', a.dataset.nav === page.nav);
    if (a.dataset.nav === page.nav) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  $('#avatar').classList.toggle('is-current', path === '/userinfo');

  const content = $('#content');
  content.replaceChildren(cloneTemplate(page.tpl));
  content.classList.remove('enter');
  void content.offsetWidth;
  content.classList.add('enter');
  leavePage = page.render(content, new URLSearchParams(query)) || null;
  if (location.hash.slice(1).split('?')[0] === path) Tips.auto(path);
}

/* 右上角頭像：有名字顯示第一個字，沒有就顯示人像圖示 */
function updateAvatar() {
  const name = Store.user().name;
  $('#avatar-letter').textContent = name ? firstLetter(name) : '';
  $('#avatar-guest').style.display = name ? 'none' : '';
}

/* 背景漂浮泡泡 */
function makeBubbles(box = $('#bubbles'), count = 16) {
  for (let i = 0; i < count; i++) {
    const b = new Image();
    b.src = i % 4 ? 'img/elements/bubble.svg' : 'img/elements/bubble-pink.svg';
    b.alt = '';
    const size = 18 + Math.random() * 70;
    b.style.cssText = `left:${Math.random() * 100}%;width:${size}px;height:${size}px;` +
      `animation-duration:${16 + Math.random() * 22}s,${4 + Math.random() * 4}s;animation-delay:${-Math.random() * 30}s,${-Math.random() * 4}s;`;
    box.append(b);
  }
}

/* 載入畫面：等圖片、字型、登入狀態都好了（最少 1.4 秒、最多 5 秒）再淡出 */
function runLoader() {
  const loader = $('#loader');
  const fill = $('#loader-fill');
  const pct = $('#loader-pct');
  const start = performance.now();
  let ready = false;
  let shown = 0;
  Promise.race([
    Promise.all([new Promise(r => (document.readyState === 'complete' ? r() : addEventListener('load', r, { once: true }))), document.fonts?.ready, Cloud.ready]),
    new Promise(r => setTimeout(r, 5000)),
  ]).then(() => { ready = true; });

  const tick = now => {
    const t = Math.min(1, (now - start) / 1400);
    const target = ready ? Math.max(t, shown / 100) * 100 : Math.min(90, t * 100);
    shown += (target - shown) * 0.18;
    fill.style.width = shown + '%';
    pct.textContent = Math.round(shown);
    if (ready && t >= 1 && shown > 99.4) {
      fill.style.width = '100%';
      pct.textContent = '100';
      setTimeout(() => {
        loader.classList.add('done');
        if ($('#app-shell').hidden) {
          $('#app-shell').hidden = false;
          document.body.classList.add('in-app');
          route();
        }
      }, 200);
      return;
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* 點左上角 logo：重新播一次載入畫面，再回到首頁（音樂不會停） */
$('.logo-link').addEventListener('click', e => {
  e.preventDefault();
  const loader = $('#loader');
  if (!loader.classList.contains('done')) return;
  Tips.hide();
  $('#loader-fill').style.width = '0%';
  $('#loader-pct').textContent = '0';
  loader.classList.remove('done');
  if (location.hash.split('?')[0] !== '#/home') location.hash = '#/home';
  runLoader();
});

/* 點頭像時記住現在在哪一頁，個人資料存好就回去 */
$('#avatar').addEventListener('click', () => {
  if (!location.hash.startsWith('#/userinfo')) Store.sset('beforeProfile', location.hash || '#/home');
});

// 每次打開網站，載入畫面後一律先到首頁（就算重新整理前停在個人資料頁也一樣）
history.replaceState(null, '', '#/home');
Cloud.ready = Cloud.init();
Player.init();
makeBubbles();
makeBubbles($('#loader-bubbles'), 18); // 載入畫面也有一樣的漂浮泡泡
updateAvatar();
window.addEventListener('hashchange', () => { if (!$('#app-shell').hidden) route(); });
runLoader();
