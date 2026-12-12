/* ============================================================
   dressup.js — 換裝遊戲（/dressup）
   選膚色、臉、髮型、衣服、配件和背景，可以儲存成圖片、分享或發佈。
   造型會記在 localStorage，下次打開還在。
   娃娃和衣服的圖在 js/dressup-parts.js。
   ============================================================ */

const Dressup = {
  TABS: [
    { id: 'skin', name: '膚色' },
    { id: 'face', name: '臉' },
    { id: 'hair', name: '髮型' },
    { id: 'top', name: '上衣' },
    { id: 'bottom', name: '下身' },
    { id: 'shoes', name: '鞋子' },
    { id: 'acc', name: '配件' },
    { id: 'backdrop', name: '背景' },
  ],

  /* 縮圖要看娃娃的哪一塊（舞台座標 600 × 800） */
  VIEW: {
    face: '232 80 136 136',
    hair: '172 22 256 256',
    top: '176 214 248 248',
    bottom: '150 340 300 430',
    shoes: '228 588 144 214',
    backdrop: '0 0 600 800',
  },
  ACC_VIEW: {
    wings: '110 150 380 300', rimless: '232 76 136 120', clip: '226 58 150 120',
    phones: '204 20 192 160', bag: '316 236 128 284', wand: '146 262 112 236',
  },

  load() {
    return { ...DOLL_DEFAULT, ...Store.get('doll', {}) };
  },

  page(root) {
    let state = this.load();
    let tab = Store.sget('dressTab', 'skin');
    const stage = $('#doll-stage', root);
    const tabs = $('#dress-tabs', root);
    const box = $('#dress-options', root);

    const draw = () => {
      stage.innerHTML = dollSVG(state, { prefix: 'st' });
      $('svg', stage).setAttribute('role', 'img');
      $('svg', stage).setAttribute('aria-label', '你的換裝造型');
      Store.set('doll', state);
    };

    const set = (key, value) => {
      state = { ...state, [key]: value };
      // 穿洋裝時選了下身，就換回一般上衣
      if (key === 'bottom' && TOPS.find(t => t.id === state.top)?.full) {
        state.top = Store.get('dollLastTop', 'cami');
        toast('洋裝換成上衣囉，才看得到下身 ✦');
      }
      if (key === 'top' && !TOPS.find(t => t.id === value)?.full) Store.set('dollLastTop', value);
      draw();
      options();
    };

    /* 一個縮圖按鈕：把「換上這個選項」的娃娃畫出來，裁出要看的部分 */
    const optButton = (label, preview, viewBox, pressed, onClick, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'opt';
      b.setAttribute('aria-pressed', pressed);
      b.innerHTML = dollSVG(preview, { prefix: 'o' + i, viewBox, backdrop: viewBox === this.VIEW.backdrop }) + `<span></span>`;
      b.lastChild.textContent = label;
      b.addEventListener('click', onClick);
      return b;
    };

    const grid = (list, key, view) => {
      const g = document.createElement('div');
      g.className = 'opt-grid';
      list.forEach((o, i) => g.append(optButton(o.name, { ...state, [key]: o.id, acc: key === 'backdrop' ? state.acc : [] }, view, state[key] === o.id, () => set(key, o.id), key + i)));
      return g;
    };

    const swatches = (title, list, key) => {
      const wrap = document.createElement('div');
      const label = document.createElement('p');
      label.className = 'opt-label';
      label.textContent = title;
      const row = document.createElement('div');
      row.className = 'swatches';
      list.forEach(o => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'swatch';
        b.style.background = o.base;
        b.title = o.name;
        b.setAttribute('aria-label', `${title}：${o.name}`);
        b.setAttribute('aria-pressed', state[key] === o.id);
        b.addEventListener('click', () => set(key, o.id));
        row.append(b);
      });
      wrap.append(label, row);
      return wrap;
    };

    const options = () => {
      const parts = [];
      if (tab === 'face') parts.push(grid(FACES, 'face', this.VIEW.face), swatches('眼睛顏色', EYE_COLORS, 'eye'));
      if (tab === 'hair') parts.push(grid(HAIRS, 'hair', this.VIEW.hair), swatches('髮色', HAIR_COLORS, 'hairColor'));
      if (tab === 'top') parts.push(grid(TOPS, 'top', this.VIEW.top));
      if (tab === 'bottom') parts.push(grid(BOTTOMS, 'bottom', this.VIEW.bottom));
      if (tab === 'shoes') parts.push(grid(SHOES, 'shoes', this.VIEW.shoes));
      if (tab === 'backdrop') parts.push(grid(BACKDROPS, 'backdrop', this.VIEW.backdrop));
      if (tab === 'acc') {
        const label = document.createElement('p');
        label.className = 'opt-label';
        label.textContent = '可以同時戴好幾個，再點一次就拿掉';
        const g = document.createElement('div');
        g.className = 'opt-grid';
        ACCESSORIES.forEach((a, i) => {
          const on = state.acc.includes(a.id);
          g.append(optButton(a.name, { ...state, acc: [a.id] }, this.ACC_VIEW[a.id], on,
            () => set('acc', on ? state.acc.filter(x => x !== a.id) : [...state.acc, a.id]), 'a' + i));
        });
        parts.push(label, g);
      }
      if (tab === 'skin') {
        const g = document.createElement('div');
        g.className = 'opt-grid';
        SKINS.forEach((o, i) => g.append(optButton(o.base.toUpperCase(), { ...state, skin: o.id }, this.VIEW.face, state.skin === o.id, () => set('skin', o.id), 'sk' + i)));
        parts.push(g);
      }
      box.replaceChildren(...parts);
    };

    const drawTabs = () => {
      tabs.replaceChildren(...this.TABS.map(t => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'dress-tab';
        b.setAttribute('role', 'tab');
        b.setAttribute('aria-selected', t.id === tab);
        b.textContent = t.name;
        b.addEventListener('click', () => {
          tab = t.id;
          Store.sset('dressTab', tab);
          drawTabs();
          options();
          box.scrollTop = 0;
        });
        return b;
      }));
    };

    $('#dress-random', root).addEventListener('click', () => {
      const pick = list => list[Math.floor(Math.random() * list.length)].id;
      const acc = ACCESSORIES.filter(() => Math.random() < 0.28).map(a => a.id).slice(0, 3);
      state = {
        skin: pick(SKINS), face: pick(FACES), eye: pick(EYE_COLORS), hair: pick(HAIRS), hairColor: pick(HAIR_COLORS),
        top: pick(TOPS), bottom: pick(BOTTOMS), shoes: pick(SHOES), acc, backdrop: pick(BACKDROPS),
      };
      draw();
      options();
    });

    $('#dress-save', root).addEventListener('click', async () => {
      try {
        downloadDataURL((await this.render(state, 900)).toDataURL('image/png'), stampName('BFF-dressup'));
        toast('造型已儲存 ✦');
      } catch {
        toast('存圖失敗，換個瀏覽器試試看');
      }
    });

    $('#dress-post', root).addEventListener('click', async () => {
      try {
        Store.sset('draftImage', (await this.render(state, 600)).toDataURL('image/jpeg', 0.88));
        const draft = Store.sget('draftPost', { title: '', text: '' });
        if (!draft.title) Store.sset('draftPost', { ...draft, title: '我的新造型 ✦' });
        location.hash = '#/post';
      } catch {
        toast('圖片產生失敗，換個瀏覽器試試看');
      }
    });

    drawTabs();
    draw();
    options();
  },

  /* 把造型畫成一張圖（寬 w，比例 3:4） */
  async render(state, w) {
    const svg = dollSVG(state, { prefix: 'ex', width: w, height: w * 4 / 3, stamp: true });
    const img = await loadImage('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = w * 4 / 3;
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas;
  },
};
