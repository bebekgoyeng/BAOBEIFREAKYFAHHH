/* ============================================================
   pages.js — 每一頁要做的事
   ============================================================ */

const ZODIAC = [ // [到這天為止（月*100+日）, 星座]
  [119, '摩羯座'], [218, '水瓶座'], [320, '雙魚座'], [419, '牡羊座'], [520, '金牛座'], [620, '雙子座'],
  [722, '巨蟹座'], [822, '獅子座'], [922, '處女座'], [1022, '天秤座'], [1121, '天蠍座'], [1221, '射手座'], [1231, '摩羯座'],
];

const Pages = {
  /* ---------------- /userinfo（點右上角頭像才會打開） ---------------- */
  interests: [],

  userinfo(root) {
    // 有 Firebase 時：大家都有匿名帳號可以直接填資料；下面另外可以選擇用 Google 登入
    const google = Cloud.user && !Cloud.user.isAnonymous;
    $('#ui-signin', root).hidden = !Cloud.on || google;
    $('#ui-fields', root).hidden = Cloud.on && !Cloud.user;
    $('#ui-account', root).hidden = !google;
    if (google) $('#ui-email', root).textContent = Cloud.google(Cloud.user).email;
    $('#ui-google', root).addEventListener('click', () => Cloud.signIn());
    $('#ui-signout', root).addEventListener('click', () => Cloud.signOut());

    const user = Store.user();
    const form = $('#userinfo-form', root);
    const name = $('#ui-name', root);
    const input = $('#ui-interest', root);
    const ok = $('#ui-interest-ok', root);
    const birthday = $('#ui-birthday', root);
    this.root = root;
    this.interests = [...user.interests];
    name.value = user.name;
    birthday.value = user.birthday;
    birthday.max = new Date().toISOString().slice(0, 10);

    // 從哪一頁點頭像進來，返回就回哪一頁
    const back = Store.sget('beforeProfile', '#/home');
    $('[data-back]', root).href = back;

    const drawAvatar = () => {
      const box = $('#ui-avatar', root);
      if (name.value.trim()) box.textContent = firstLetter(name.value);
      else box.innerHTML = $('#avatar-guest').outerHTML.replace('id="avatar-guest"', '');
    };

    const addTag = text => {
      const tag = text.trim().replace(/[,，、]/g, '');
      if (tag && !this.interests.includes(tag) && this.interests.length < 8) this.interests.push(tag);
      input.value = '';
      ok.hidden = true;
      this.drawTags();
    };

    // 輸入興趣時出現 ✓ 確認鈕（按 Enter 也可以）
    input.addEventListener('input', () => { ok.hidden = !input.value.trim(); });
    ok.addEventListener('click', () => { addTag(input.value); input.focus(); });
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ',' || e.key === '，') {
        e.preventDefault();
        addTag(input.value);
      } else if (e.key === 'Backspace' && !input.value && this.interests.length) {
        this.interests.pop();
        this.drawTags();
      }
    });
    $('#ui-tags', root).addEventListener('click', e => {
      const x = e.target.closest('[data-remove]');
      if (x) {
        this.interests.splice(Number(x.dataset.remove), 1);
        this.drawTags();
      } else if (!e.target.closest('.tag-ok')) {
        input.focus();
      }
    });
    $('#ui-suggest', root).addEventListener('click', e => {
      const b = e.target.closest('button');
      if (b) addTag(b.textContent);
    });
    birthday.addEventListener('input', () => this.showZodiac());
    name.addEventListener('input', drawAvatar);

    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (input.value.trim()) addTag(input.value);
      Store.set('user', { name: name.value.trim(), birthday: birthday.value, interests: this.interests });
      updateAvatar();
      if (Cloud.user) {
        try {
          await Cloud.saveProfile();
        } catch (err) {
          toast(Cloud.errorText(err));
          return;
        }
      }
      toast('個人資料已儲存 ✦');
      location.hash = back;
    });

    this.drawTags();
    this.showZodiac();
    drawAvatar();
    // 登入／登出後，整頁重畫一次
    return Cloud.onUser(() => route());
  },

  drawTags() {
    const box = $('#ui-tags', this.root);
    $$('.tag', box).forEach(t => t.remove());
    this.interests.forEach((tag, i) => {
      const chip = document.createElement('span');
      chip.className = 'tag';
      chip.textContent = tag;
      const x = document.createElement('button');
      x.type = 'button';
      x.dataset.remove = i;
      x.textContent = '×';
      x.setAttribute('aria-label', '移除 ' + tag);
      chip.append(x);
      box.insertBefore(chip, $('#ui-interest', box));
    });
    $('#ui-suggest', this.root).replaceChildren(...INTEREST_SUGGESTIONS.filter(s => !this.interests.includes(s)).map(s => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = s;
      return b;
    }));
  },

  showZodiac() {
    const v = $('#ui-birthday', this.root).value;
    const md = v ? Number(v.slice(5, 7)) * 100 + Number(v.slice(8, 10)) : 0;
    $('#ui-zodiac', this.root).textContent = md ? '・' + ZODIAC.find(([end]) => md <= end)[1] : '';
  },

  /* ---------------- /home ---------------- */
  home(root) {
    const feed = $('#feed', root);
    const greet = $('.greet-text', root);
    // 雲端有新貼文、或有人登入登出時，重畫一次
    const draw = () => {
      const name = Store.user().name;
      greet.innerHTML = name ? '嗨，<b></b>！今天也要閃閃發亮 ✦' : '嗨！今天也要閃閃發亮 ✦';
      if (name) $('b', greet).textContent = name;
      $$('.post-card', feed).forEach(c => c.remove());
      Store.posts().forEach(p => {
        const card = cloneTemplate('tpl-post-card');
        card.href = '#/home-2?id=' + encodeURIComponent(p.id);
        this.fillPost(card, p);
        feed.append(card);
      });
    };
    draw();
    // 從完整貼文回來時，捲回剛剛的位置
    feed.scrollTop = Store.sget('feedScroll', 0);
    const stopPosts = Cloud.onPosts(draw);
    const stopUser = Cloud.onUser(draw);
    return () => {
      stopPosts();
      stopUser();
      Store.sset('feedScroll', feed.scrollTop);
    };
  },

  fillPost(el, p) {
    $('.mini-avatar', el).textContent = firstLetter(p.author);
    $('.post-author', el).textContent = p.author;
    $('.post-title', el).textContent = p.title;
    $('.post-date', el).textContent = formatDate(p.date);
    $('.post-date', el).dateTime = new Date(p.date).toISOString().slice(0, 10);
    // 列表只顯示前幾行，所以把換行合併成空白
    $('.post-text', el).textContent = el.matches('.post-card') ? p.text.replace(/\s*\n+\s*/g, ' ') : p.text;
    const img = $('.post-img', el);
    if (p.image) {
      img.src = p.image;
      img.alt = p.title;
    } else {
      img.remove();
      $('.post-detail', el)?.classList.add('no-photo');
    }
  },

  /* ---------------- /home-2 ---------------- */
  postDetail(root, query) {
    const post = Store.posts().find(p => p.id === query.get('id'));
    if (!post) {
      if (Cloud.on && !Cloud.loaded) return Cloud.onPosts(() => route()); // 貼文還在下載，到了再畫一次
      toast('找不到這篇貼文');
      location.replace('#/home');
      return;
    }
    this.fillPost(root, post);
    const del = $('[data-delete]', root);
    del.hidden = !post.mine;
    del.addEventListener('click', async () => {
      if (!confirm('確定要刪除這篇貼文嗎？')) return;
      try {
        await Store.deletePost(post.id);
      } catch (err) {
        toast(Cloud.errorText(err));
        return;
      }
      toast('貼文已刪除');
      location.hash = '#/home';
    });
  },

  /* ---------------- /music ---------------- */
  music(root) {
    const list = $('#track-list', root);
    const rows = TRACKS.map((t, i) => {
      const li = cloneTemplate('tpl-track-row');
      $('.track-cover', li).src = t.cover;
      $('.track-name', li).textContent = t.title;
      $('.track-mood', li).textContent = t.mood;
      $('.track-len', li).textContent = formatTime(t.duration);
      $('.track-row', li).addEventListener('click', () => (i === Player.index ? Player.toggle() : Player.play(i)));
      list.append(li);
      return $('.track-row', li);
    });
    const mark = index => {
      $('[data-current]', root).textContent = TRACKS[index].title;
      rows.forEach((r, i) => {
        r.classList.toggle('current', i === index);
        r.setAttribute('aria-current', i === index ? 'true' : 'false');
        r.setAttribute('aria-label', `${TRACKS[i].title}，${i === index && !Player.audio.paused ? '暫停' : '播放'}`);
      });
    };
    mark(Player.index);
    rows[Player.index].scrollIntoView({ block: 'nearest' });
    return Player.onChange(mark);
  },

  /* ---------------- /post ---------------- */
  post(root) {
    const form = $('#post-form', root);
    const title = $('#post-title', root);
    const text = $('#post-text', root);
    const wrap = $('#post-img-wrap', root);
    const img = $('#post-img', root);
    const file = $('#post-file', root);
    const count = $('#post-count', root);
    let image = Store.sget('draftImage', null);

    $('#post-date', root).textContent = formatDate(Date.now());
    $('#post-hint', root).hidden = !Cloud.on || !!Cloud.user;
    const draft = Store.sget('draftPost', { title: '', text: '' });
    title.value = draft.title;
    text.value = draft.text;

    const showImage = () => {
      wrap.hidden = !image;
      if (image) img.src = image;
      Store.sset('draftImage', image);
    };
    const keepDraft = () => {
      count.textContent = `${text.value.length} / 2000`;
      Store.sset('draftPost', { title: title.value, text: text.value });
    };
    const useFile = async f => {
      if (!f || !f.type.startsWith('image/')) return toast('請選擇圖片檔喔');
      try {
        image = await shrinkImage(await fileToDataURL(f), 1000, 0.82);
        showImage();
      } catch {
        toast('這張圖片打不開，換一張試試看');
      }
    };

    title.addEventListener('input', keepDraft);
    text.addEventListener('input', keepDraft);
    $('#post-upload', root).addEventListener('click', () => file.click());
    file.addEventListener('change', () => useFile(file.files[0]));
    $('#post-img-remove', root).addEventListener('click', () => { image = null; showImage(); });
    const compose = $('#compose', root);
    compose.addEventListener('dragover', e => { e.preventDefault(); compose.classList.add('drag'); });
    compose.addEventListener('dragleave', e => { if (!compose.contains(e.relatedTarget)) compose.classList.remove('drag'); });
    compose.addEventListener('drop', e => {
      e.preventDefault();
      compose.classList.remove('drag');
      useFile(e.dataTransfer.files[0]);
    });

    let sending = false;
    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (sending) return;
      if (!title.value.trim()) { toast('幫貼文取個標題吧 ✦'); title.focus(); return; }
      if (!text.value.trim() && !image) { toast('寫點內容或放一張圖片吧'); text.focus(); return; }
      // 發到雲端要先登入（按下發佈的同時跳出 Google 登入視窗）
      if (Cloud.on && !Cloud.user && !(await Cloud.signIn())) return;
      $('#post-hint', root).hidden = true;
      sending = true;
      const send = $('button[type="submit"]', form);
      send.disabled = true;
      let id;
      try {
        // 一篇貼文最多 1MB，照片太大就再縮小一點
        let pic = image || '';
        for (let side = 900; pic.length > 900000 && side >= 300; side -= 200) pic = await shrinkImage(pic, side, 0.78);
        const post = {
          id: 'p' + Date.now(),
          author: Store.userName(),
          title: title.value.trim(),
          text: text.value.trim(),
          image: pic,
          date: new Date().toISOString(),
          created: Date.now(),
        };
        if (Cloud.on) {
          id = await Cloud.addPost(post);
        } else if (Store.addPost(post)) {
          id = post.id;
        } else {
          toast('儲存空間滿了 🥲 請先刪掉幾篇有圖片的貼文');
          return;
        }
      } catch (err) {
        toast(Cloud.errorText(err));
        return;
      } finally {
        sending = false;
        send.disabled = false;
      }
      Store.sset('draftPost', null);
      Store.sset('draftImage', null);
      Store.sset('feedScroll', 0);
      toast('發佈成功 ✦');
      location.hash = '#/home-2?id=' + id;
    });

    showImage();
    keepDraft();
    if (!title.value) title.focus({ preventScroll: true });
  },
};
