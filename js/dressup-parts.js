/* ============================================================
   dressup-parts.js — 換裝遊戲的娃娃與服裝（全部是原創 SVG 向量圖）
   Q 版畫風：大圓頭、大圓耳朵、圓球手、厚厚的鞋子，沒有外框線，
   邊緣柔柔的，亮光是模糊的白色。
   娃娃畫布 360 × 460，放到 600 × 800 的舞台上（見 dollSVG）。
   想加新衣服：在 TOPS / BOTTOMS / SHOES / ACCESSORIES 加一筆 { id, name, draw(c) }。
   ============================================================ */

/* ---------- 顏色小工具 ---------- */
function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [n >> 16 & 255, n >> 8 & 255, n & 255];
}
function mix(a, b, t) {
  const A = hexToRgb(a), B = hexToRgb(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
}
const tint = (hex, t) => mix(hex, '#ffffff', t);
const shade = (hex, t) => mix(hex, '#2a1030', t);

/* 左右鏡像（娃娃寬 360）：把路徑的 x 換成 360 - x；小寫相對座標只把 dx 變號 */
function mirror(d) {
  const out = [];
  const re = /([MLCQSHVZ])([^MLCQSHVZ]*)/gi;
  let m, first = true;
  while ((m = re.exec(d))) {
    const cmd = m[1];
    const nums = (m[2].match(/-?\d*\.?\d+/g) || []).map(Number);
    const rel = cmd === cmd.toLowerCase() && !(first && cmd === 'm');
    const fx = v => (rel ? -v : 360 - v);
    if (/h/i.test(cmd)) out.push(cmd + nums.map(fx).join(' '));
    else if (/[vz]/i.test(cmd)) out.push(cmd + nums.join(' '));
    else out.push(cmd + nums.map((v, i) => (i % 2 ? v : fx(v))).join(' '));
    first = false;
  }
  return out.join('');
}

/* ---------- 畫圖小工具 ---------- */
const OUT = '#2b1d3f';                                   // 眼睛、睫毛用的深色
const DET = 'rgba(43, 29, 63, 0.28)';                    // 衣服上的細線（拉鍊、百褶）
const P = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
const both = (d, fill, extra = '') => P(d, fill, extra) + P(mirror(d), fill, extra);
const tube = (x1, y1, x2, y2, w, color) => `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
const glow = (cx, cy, rx, ry, rot = -25, op = 0.85) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${cx} ${cy})" fill="#fff" opacity="${op}" filter="url(#blur)"/>`;
const star = (x, y, k, fill) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 -16l5 10 11 2 -8 8 2 11 -10 -5 -10 5 2 -11 -8 -8 11 -2z" fill="${fill}"/>`;
const heart = (x, y, k, fill) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 8C-4 -2 -20 -2 -20 10C-20 20 -6 28 0 34C6 28 20 20 20 10C20 -2 4 -2 0 8Z" fill="${fill}"/>`;

/* 三段顏色（亮・中・暗） */
const CY = ['#e6ffff', '#4cffff', '#14b8d4'];
const PK = ['#fff0fd', '#ffa4fb', '#f25fd9'];
const GR = ['#e4ffe8', '#48ff65', '#16c23e'];
const WH = ['#ffffff', '#f4fbff', '#c9e6f2'];
const DEN = ['#ddf4ff', '#62c6f2', '#2a8fcb'];
const tri = base => [tint(base, 0.55), base, shade(base, 0.22)];

/* 娃娃身上的固定位置 */
const HANDS = [[94, 128], [266, 232]];                    // [手的 x, 肩膀的 x]
const TORSO = 'M124 268 Q180 252 236 268 L246 336 Q180 350 114 336 Z';
const SHOE_X = [132, 228];

/* ---------- 選項 ---------- */
const SKINS = [
  { id: 'porcelain', name: '白皙', base: '#ffe4d6' },
  { id: 'peach', name: '蜜桃', base: '#f8cdb2' },
  { id: 'honey', name: '蜂蜜', base: '#e8b08a' },
  { id: 'caramel', name: '焦糖', base: '#c98c62' },
  { id: 'cocoa', name: '可可', base: '#9a6240' },
  { id: 'espresso', name: '深咖啡', base: '#6b3f27' },
];
const EYE_COLORS = [
  { id: 'aqua', name: '水藍', base: '#12b8e0' },
  { id: 'mint', name: '薄荷', base: '#1dc85a' },
  { id: 'rose', name: '粉紅', base: '#ff4fc8' },
  { id: 'brown', name: '棕色', base: '#9a5a32' },
  { id: 'black', name: '黑色', base: '#3a2a5a' },
];
const HAIR_COLORS = [
  { id: 'ink', name: '黑色', base: '#3a2f4f' },
  { id: 'choco', name: '巧克力', base: '#7a4a32' },
  { id: 'honey', name: '蜂蜜金', base: '#f0b85a' },
  { id: 'bubblegum', name: '泡泡糖', base: '#ff8be6' },
  { id: 'aqua', name: '水藍', base: '#4cefff' },
  { id: 'mint', name: '薄荷', base: '#5ff08a' },
];

/* ---------- 臉 ---------- */
function eyeOpen(ex, f, wow = false) {
  const ry = wow ? 38 : 35;
  return `<ellipse cx="${ex}" cy="204" rx="29" ry="${ry}" fill="url(#iris)" stroke="rgba(43, 29, 63, 0.35)" stroke-width="2"/>` +
    `<circle cx="${ex - 9 * f}" cy="191" r="10" fill="#fff" filter="url(#blur2)"/>` +
    `<circle cx="${ex + 9 * f}" cy="215" r="5" fill="#fff" filter="url(#blur2)"/>` +
    // 上睫毛：從靠鼻子那端畫過眼睛，在外眼角往上翹
    `<path d="M${ex + 30 * f} 184 Q${ex} ${wow ? 156 : 160} ${ex - 33 * f} 178 L${ex - 45 * f} 166" fill="none" stroke="${OUT}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M${ex - 20 * f} 169 l${-5 * f} -10" stroke="${OUT}" stroke-width="4" stroke-linecap="round"/>`;
}
function eyeClosed(ex, f) {
  // 閉眼的弧線上，靠外眼角那半邊長出三根往下的睫毛
  const at = t => [(1 - t) ** 2 * (ex + 28 * f) + 2 * (1 - t) * t * ex + t * t * (ex - 30 * f), (1 - t) ** 2 * 212 + 2 * (1 - t) * t * 188 + t * t * 210];
  const lashes = [[0.58, -3, 10], [0.76, -6, 9], [0.93, -9, 7]].map(([t, dx, dy]) => {
    const [x, y] = at(t);
    return `<path d="M${x.toFixed(1)} ${(y + 2).toFixed(1)} l${dx * f} ${dy}" stroke="${OUT}" stroke-width="4" stroke-linecap="round"/>`;
  }).join('');
  return `<path d="M${ex + 28 * f} 212 Q${ex} 188 ${ex - 30 * f} 210 L${ex - 40 * f} 202" fill="none" stroke="${OUT}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` + lashes;
}
const blush = '<ellipse cx="130" cy="246" rx="23" ry="11" fill="#ff7fd9" opacity="0.45" filter="url(#blur2)"/><ellipse cx="230" cy="246" rx="23" ry="11" fill="#ff7fd9" opacity="0.45" filter="url(#blur2)"/>';
const smile = '<path d="M166 242 Q180 266 194 242 Z" fill="#fff"/>';
const FACES = [
  { id: 'sweet', name: '甜笑', draw: () => eyeOpen(128, 1) + eyeOpen(232, -1) + blush + smile },
  { id: 'wink', name: '眨眼', draw: () => eyeOpen(128, 1) + eyeClosed(232, -1) + blush + smile },
  { id: 'dreamy', name: '陶醉', draw: () => eyeClosed(128, 1) + eyeClosed(232, -1) + blush + smile },
  { id: 'wow', name: '驚喜', draw: () => eyeOpen(128, 1, true) + eyeOpen(232, -1, true) + blush + '<ellipse cx="180" cy="252" rx="11" ry="14" fill="#fff"/>' },
];

/* ---------- 髮型：back 畫在頭後面，front（瀏海）畫在臉前面 ---------- */
const BANGS = 'M52 194 C40 95 110 38 180 38 C250 38 320 95 308 194 L290 200 C288 172 282 152 272 138 ' +
  'Q250 170 228 142 Q204 174 180 144 Q156 174 132 142 Q110 170 88 138 C78 152 72 172 70 200 Z';
const hairFront = c => P(BANGS, c.H) + '<path d="M104 76 Q150 52 200 58" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity="0.8" filter="url(#blur)"/>';
const HAIRS = [
  {
    id: 'long', name: '長直髮',
    back: c => P('M46 190 C30 280 34 352 64 376 Q92 364 110 378 L250 378 Q268 364 296 376 C326 352 330 280 314 190 Z', c.H),
  },
  {
    id: 'twin', name: '雙馬尾',
    back: c => both('M74 132 C22 160 6 250 26 330 C36 366 70 356 74 322 C80 262 96 206 104 164 Z', c.H) +
      `<circle cx="78" cy="146" r="12" fill="#ffa4fb"/><circle cx="282" cy="146" r="12" fill="#ffa4fb"/>`,
  },
  {
    id: 'bob', name: '短鮑伯',
    back: c => P('M44 262 C26 120 96 34 180 34 C264 34 334 120 316 262 Q296 276 276 262 L84 262 Q64 276 44 262 Z', c.H),
  },
  {
    id: 'pony', name: '高馬尾',
    back: c => P('M196 46 C280 -6 356 58 344 150 C338 214 322 256 300 276 C312 222 300 162 262 112 C242 90 216 76 196 46 Z', c.H) +
      glow(300, 70, 16, 8, 30) + `<circle cx="204" cy="50" r="12" fill="#4cffff"/>`,
  },
  {
    id: 'wavy', name: '大波浪',
    back: c => P('M46 186 C18 246 50 286 28 326 C16 362 58 386 82 370 Q104 392 124 372 L236 372 Q256 392 278 370 C302 386 344 362 332 326 C310 286 342 246 314 186 Z', c.H),
  },
  {
    id: 'puffs', name: '丸子頭',
    back: c => [70, 290].map(x => `<circle cx="${x}" cy="78" r="48" fill="${c.H}"/>` + glow(x - 14, 62, 16, 9)).join(''),
  },
];

/* ---------- 上衣（full: true 是洋裝，會蓋住下身） ---------- */
const sleeves = (color, w = 44, reach = 10) => HANDS.map(([hx, sx]) => tube(sx, 276, hx + (hx < 180 ? reach : -reach), 302, w, color)).join('');
const shortSleeves = (color, w = 40) => HANDS.map(([hx, sx]) => tube(sx, 274, sx + (hx < 180 ? -12 : 12), 288, w, color)).join('');
const TOPS = [
  {
    id: 'cami', name: '泡泡細肩帶',
    draw: c => {
      const g = c.G('cami', CY, 272, 352);
      return P('M128 284 Q180 274 232 284 L246 338 Q180 352 114 338 Z', g) +
        tube(142, 286, 148, 262, 5, '#4cffff') + tube(218, 286, 212, 262, 5, '#4cffff') +
        heart(180, 282, 0.5, '#ffa4fb') + '<path d="M120 334 Q180 348 240 334" fill="none" stroke="#fff" stroke-width="5" opacity="0.7" filter="url(#blur)"/>';
    },
  },
  {
    id: 'puff', name: '粉紅泡泡袖',
    draw: c => {
      const g = c.G('puff', PK, 250, 336);
      return P('M118 266 Q180 250 242 266 L250 332 Q180 344 110 332 Z', g) +
        `<circle cx="120" cy="284" r="28" fill="${g}"/><circle cx="240" cy="284" r="28" fill="${g}"/>` + glow(112, 274, 10, 6) + glow(232, 274, 10, 6) +
        '<path d="M148 262 Q180 280 212 262" fill="none" stroke="#fff" stroke-width="6" opacity="0.8" filter="url(#blur2)"/>';
    },
  },
  {
    id: 'track', name: '薄荷運動外套',
    draw: c => {
      const g = c.G('track', GR, 250, 352);
      return sleeves(g, 42) + HANDS.map(([hx, sx]) => tube(sx + (hx < 180 ? -6 : 6), 280, hx + (hx < 180 ? 2 : -2), 300, 5, 'rgba(255,255,255,0.85)')).join('') +
        P('M118 266 Q180 248 242 266 L254 340 Q180 354 106 340 Z', g) +
        `<path d="M180 258 L180 344" stroke="${DET}" stroke-width="3"/>` + '<path d="M156 262 L180 290 L204 262" fill="none" stroke="#fff" stroke-width="5" opacity="0.85"/>';
    },
  },
  {
    id: 'cloudtee', name: '雲朵短T',
    draw: c => {
      const g = c.G('tee', WH, 250, 336);
      return shortSleeves(g) + P('M118 266 Q180 250 242 266 L250 330 Q180 342 110 330 Z', g) +
        '<g fill="#9ff3ff" filter="url(#blur2)"><circle cx="166" cy="304" r="11"/><circle cx="182" cy="296" r="14"/><circle cx="198" cy="306" r="10"/><rect x="160" y="302" width="42" height="12" rx="6"/></g>';
    },
  },
  {
    id: 'puffer', name: '水藍羽絨外套',
    draw: c => {
      const g = c.G('puffer', CY, 250, 352);
      return sleeves(g) + P('M118 266 Q180 248 242 266 L254 338 Q180 352 106 338 Z', g) +
        '<path d="M114 298 Q180 310 246 298" fill="none" stroke="#fff" stroke-width="5" opacity="0.7" filter="url(#blur)"/>' +
        `<path d="M180 258 L180 342" stroke="${DET}" stroke-width="3"/>`;
    },
  },
  {
    id: 'dress', name: '水藍洋裝', full: true,
    draw: c => {
      const g = c.G('dress', CY, 250, 400);
      return shortSleeves(g, 42) + P('M122 264 Q180 248 238 264 L244 300 Q270 340 286 380 Q180 404 74 380 Q90 340 116 300 Z', g) +
        [[140, 340, 9], [200, 360, 7], [232, 332, 6], [164, 374, 6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity="0.8" filter="url(#blur)"/>`).join('');
    },
  },
  {
    id: 'pinkdress', name: '粉紅泡泡洋裝', full: true,
    draw: c => {
      const g = c.G('pdress', PK, 250, 400);
      return shortSleeves(g, 42) + P('M122 264 Q180 248 238 264 L244 300 Q270 340 286 380 Q180 404 74 380 Q90 340 116 300 Z', g) +
        '<path d="M80 376 Q180 398 280 376" fill="none" stroke="#fff" stroke-width="7" opacity="0.8" filter="url(#blur)"/>' +
        [[140, 336, 8], [204, 356, 7], [230, 324, 6], [160, 370, 6]].map(([x, y, r]) => heart(x, y - 6, r / 18, 'rgba(255,255,255,0.85)')).join('');
    },
  },
];

/* ---------- 下身（under: true 是長褲，畫在鞋子後面；over: true 會畫在上衣外面，例如吊帶褲） ---------- */
const BOTTOMS = [
  {
    id: 'pleats', name: '百褶短裙',
    draw: c => P('M112 330 L248 330 L268 372 Q180 388 92 372 Z', c.G('pleats', PK, 330, 390)) +
      [[146, -7], [214, 7]].map(([x, d]) => `<path d="M${x} 340 L${x + d} 378" stroke="${DET}" stroke-width="3" opacity="0.6"/>`).join(''),
  },
  {
    id: 'flare', name: '喇叭牛仔褲', under: true,
    draw: c => {
      const g = c.G('flare', DEN, 326, 430);
      return both('M112 328 L178 328 L174 362 L170 418 Q138 430 98 418 L110 362 Z', g) +
        both('M150 360 L146 414', 'none', `stroke="${DET}" stroke-width="3"`) + glow(130, 352, 12, 6, -70, 0.6) + glow(230, 352, 12, 6, -110, 0.6);
    },
  },
  {
    id: 'cargo', name: '綠色工裝褲', under: true,
    draw: c => {
      const g = c.G('cargo', GR, 326, 408);
      return both('M112 328 L178 328 L174 402 Q144 410 110 402 Z', g) +
        both('M116 352 L142 352 L142 376 Q129 382 116 376 Z', 'rgba(255,255,255,0.35)') +
        both('M112 394 L176 394', 'none', 'stroke="rgba(255,255,255,0.6)" stroke-width="4"');
    },
  },
  {
    id: 'shorts', name: '牛仔短褲',
    draw: c => P('M112 328 L248 328 L256 366 L184 370 L180 356 L176 370 L104 366 Z', c.G('shorts', DEN, 326, 372)) +
      '<path d="M106 362 L176 366 M184 366 L254 362" stroke="#fff" stroke-width="4" opacity="0.7" filter="url(#blur2)"/>',
  },
  {
    id: 'tiered', name: '雲朵蛋糕裙',
    draw: c => P('M98 366 L262 366 L274 388 Q180 404 86 388 Z', c.G('tier3', WH, 366, 400)) +
      P('M106 346 L254 346 L264 370 Q180 384 96 370 Z', c.G('tier2', PK, 346, 384)) +
      P('M114 328 L246 328 L254 350 Q180 362 106 350 Z', c.G('tier1', WH, 328, 362)),
  },
  {
    id: 'overalls', name: '薄荷吊帶褲', over: true,
    draw: c => {
      const g = c.G('overalls', GR, 262, 380);
      return P('M138 292 L222 292 L226 320 L250 334 L246 368 L186 372 L180 352 L174 372 L114 368 L110 334 L134 320 Z', g) +
        tube(146, 294, 138, 262, 8, g) + tube(214, 294, 222, 262, 8, g) + '<circle cx="180" cy="312" r="9" fill="#fff"/>';
    },
  },
];

/* ---------- 鞋子（鞋底照鞋子的形狀裁切，才會剛好貼合） ---------- */
const shoePath = cx => {
  const l = cx - 56, r = cx + 56;
  return `M${l} 422 C${l} 386 ${cx - 30} 372 ${cx} 372 C${cx + 32} 372 ${r} 386 ${r} 422 Q${r} 444 ${r - 20} 444 L${l + 20} 444 Q${l} 444 ${l} 422 Z`;
};
function shoe(c, i, fill, soleFill, inside = '', under = '', extra = '') {
  const cx = SHOE_X[i];
  const d = shoePath(cx);
  c.defs.push(`<clipPath id="shoeclip${i}"><path d="${d}"/></clipPath>`);
  return `<g filter="url(#soft)">${under}<path d="${d}" fill="${fill}" ${extra}/><g clip-path="url(#shoeclip${i})">` +
    `<rect x="${cx - 60}" y="424" width="120" height="24" fill="${soleFill}"/>${inside}${glow(cx - 22, 390, 16, 7)}</g></g>`;
}
const SHOES = [
  {
    id: 'platform', name: '白色厚底鞋',
    draw: c => SHOE_X.map((cx, i) => shoe(c, i, c.G('shw', WH, 372, 444), c.G('sole', CY, 420, 446),
      `<path d="M${cx - 30} 400 Q${cx} 390 ${cx + 30} 402" fill="none" stroke="#4cffff" stroke-width="7" stroke-linecap="round"/>`)).join(''),
  },
  {
    id: 'mary', name: '粉紅瑪莉珍',
    draw: c => SHOE_X.map((cx, i) => shoe(c, i, c.G('shp', PK, 372, 444), c.G('solew', WH, 420, 446),
      `<path d="M${cx - 60} 396 Q${cx} 376 ${cx + 60} 396" fill="none" stroke="#e04bc4" stroke-width="6"/><circle cx="${cx + 24}" cy="389" r="5" fill="#fff"/>`)).join(''),
  },
  {
    id: 'boots', name: '水藍長靴',
    draw: c => SHOE_X.map((cx, i) => {
      const g = c.G('boot', CY, 330, 444);
      const leg = i ? 198 : 162;
      return shoe(c, i, g, c.G('solew', WH, 420, 446), '', `<rect x="${leg - 26}" y="334" width="52" height="66" rx="18" fill="${g}"/>` + glow(leg - 10, 352, 6, 14, 0, 0.7));
    }).join(''),
  },
  {
    id: 'hightop', name: '綠色高筒鞋',
    draw: c => SHOE_X.map((cx, i) => {
      const g = c.G('hightop', GR, 350, 444);
      const leg = i ? 198 : 162;
      return shoe(c, i, g, c.G('solew', WH, 420, 446),
        `<ellipse cx="${cx}" cy="432" rx="44" ry="18" fill="#fff"/>` + [384, 394, 404].map(y => `<path d="M${cx - 14} ${y} L${cx + 14} ${y}" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`).join(''),
        `<rect x="${leg - 28}" y="348" width="56" height="46" rx="16" fill="${g}"/>`);
    }).join(''),
  },
  {
    id: 'jelly', name: '透明果凍鞋',
    draw: c => SHOE_X.map((cx, i) => shoe(c, i, c.G('jelly', ['#e8ffff', '#9bf6ff', '#3fd2ea'], 372, 444), 'rgba(255,255,255,0.85)',
      [[cx - 20, 410, 3], [cx + 14, 400, 2.5], [cx + 26, 420, 2]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" filter="url(#blur2)"/>`).join(''),
      '', 'fill-opacity="0.75"')).join(''),
  },
];

/* ---------- 配件（layer：back 身體後面、hand 手上、face 臉上、head 頭上） ---------- */
const bubbleBall = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#gBubble)" stroke="#ffffff" stroke-width="2" stroke-opacity="0.7"/>` + glow(x - r / 3, y - r / 3, r / 2.6, r / 4);
/* slot 一樣的配件會互相取代（耳機和髮箍都戴在頭頂） */
const twinkle = (x, y, k, fill = '#fff') => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 -10Q1.5 -1.5 10 0Q1.5 1.5 0 10Q-1.5 1.5 -10 0Q-1.5 -1.5 0 -10Z" fill="${fill}"/>`;
const ACCESSORIES = [
  {
    id: 'wings', name: '泡泡翅膀', layer: 'back',
    draw: c => {
      const gu = c.G('wingUp', ['#ffc8fa', '#ff9ef3', '#7ff3ff'], 180, 320);
      const gl = c.G('wingLow', ['#9ff7ff', '#4cffff', '#ff9ef3'], 326, 440);
      const up = 'M156 296 C112 236 30 176 -6 214 C-34 246 6 300 156 316 Z';
      const low = 'M156 322 C104 326 20 352 18 404 C18 440 90 432 160 340 Z';
      const upIn = 'M140 298 C104 258 46 214 20 232 C4 248 26 284 140 306 Z';
      const lowIn = 'M140 328 C100 334 46 360 44 392 C46 414 92 400 142 340 Z';
      const rim = 'stroke="#fff" stroke-width="3" stroke-opacity="0.85" filter="url(#blur2)"';
      return '<g opacity="0.88">' + both(low, gl) + both(up, gu) + both(low, 'none', rim) + both(up, 'none', rim) +
        both(upIn, '#ffffff', 'opacity="0.35"') + both(lowIn, '#ffffff', 'opacity="0.3"') + '</g>' +
        [[22, 224], [338, 224], [44, 396], [316, 396]].map(([x, y]) => glow(x, y, 16, 7, x < 180 ? -30 : 30, 0.9)).join('') +
        twinkle(-2, 270, 0.9, '#ff8ff2') + twinkle(362, 270, 0.9, '#4cffff') + twinkle(30, 342, 0.6) + twinkle(330, 342, 0.6);
    },
  },
  {
    id: 'rimless', name: '無框眼鏡', layer: 'face',
    draw: c => [128, 232].map(x => `<ellipse cx="${x}" cy="206" rx="44" ry="39" fill="${c.B('lens', ['#fff6ff', '#ffd8fb', '#c8fbff'])}" fill-opacity="0.32"/>` +
        `<ellipse cx="${x}" cy="206" rx="44" ry="39" fill="none" stroke="#fff" stroke-opacity="0.9" stroke-width="2.5" filter="url(#blur2)"/>` +
        `<path d="M${x - 26} 194 L${x - 8} 176 M${x - 18} 204 L${x + 4} 182" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.75" filter="url(#blur2)"/>`).join('') +
      '<path d="M168 198 Q180 189 192 198" fill="none" stroke="#ff8ff2" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M84 200 L64 194 M276 200 L296 194" stroke="#ff8ff2" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="84" cy="200" r="3.5" fill="#4cffff"/><circle cx="276" cy="200" r="3.5" fill="#4cffff"/>',
  },
  {
    id: 'clip', name: '星星髮夾', layer: 'head',
    draw: c => [[86, 116, 1.5, 'clipG', GR, -12], [122, 84, 1.1, 'clipP', PK, 10], [62, 148, 0.8, 'clipC', CY, -20]]
      .map(([x, y, k, key, col, rot]) => `<g transform="rotate(${rot} ${x} ${y})">` + star(x, y, k, c.B(key, col)) + '</g>' + glow(x - 4 * k, y - 6 * k, 5 * k, 3 * k, -30, 0.9)).join('') +
      `<rect x="236" y="84" width="54" height="14" rx="7" transform="rotate(22 263 91)" fill="${c.B('bar', PK)}"/>` +
      `<rect x="236" y="84" width="54" height="14" rx="7" transform="rotate(22 263 91)" fill="none" stroke="#fff" stroke-opacity="0.6" stroke-width="2"/>` +
      [244, 258, 272].map((x, i) => `<circle cx="${x}" cy="${86 + i * 5.5}" r="3" fill="#4cffff"/>`).join('') + glow(250, 84, 10, 3, 22, 0.9),
  },
  {
    id: 'phones', name: '亮面耳機', layer: 'head', slot: 'top',
    draw: c => `<path d="M58 196 C36 30 324 30 302 196" fill="none" stroke="${c.G('band', CY, 40, 200)}" stroke-width="15" stroke-linecap="round"/>` +
      '<path d="M84 110 C120 62 170 54 200 56" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="0.7" filter="url(#blur2)"/>' +
      [62, 298].map(x => `<ellipse cx="${x}" cy="200" rx="34" ry="42" fill="${c.G('cup', PK, 158, 242)}"/>` +
        `<ellipse cx="${x}" cy="202" rx="18" ry="24" fill="${c.G('cupIn', CY, 178, 226)}"/>` + heart(x, 192, 0.42, '#fff') + glow(x - 12, 180, 10, 6)).join(''),
  },
  {
    id: 'headband', name: '珍珠髮箍', layer: 'head', slot: 'top',
    draw: c => {
      // 一圈珍珠沿著頭頂排，右邊一個大蝴蝶結
      const pearls = [];
      for (let i = 0; i <= 14; i++) {
        const t = 0.04 + i * 0.066, x = (1 - t) ** 2 * 56 + 2 * (1 - t) * t * 180 + t * t * 304, y = (1 - t) ** 2 * 158 + 2 * (1 - t) * t * -6 + t * t * 158;
        pearls.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="9.5" fill="${c.R('pearl', ['#ffffff', '#f3f0ff', '#c9cfe6'])}"/>`);
      }
      const bow = c.B('bow', PK);
      return pearls.join('') +
        `<g transform="translate(262 84) rotate(24)">` +
        P('M0 0 C-14 -26 -48 -30 -46 -4 C-44 18 -14 14 0 0 Z', bow) + P('M0 0 C14 -26 48 -30 46 -4 C44 18 14 14 0 0 Z', bow) +
        P('M-3 4 C-8 16 -12 26 -20 34 Q-12 38 -6 34 Q-2 20 3 6 Z', bow) + P('M3 4 C8 16 12 26 20 34 Q12 38 6 34 Q2 20 -3 6 Z', bow) +
        `<ellipse cx="0" cy="0" rx="9" ry="10" fill="${c.B('knot', PK)}"/>` +
        '<circle cx="-28" cy="-8" r="3.5" fill="#fff" opacity="0.8"/><circle cx="30" cy="-6" r="3.5" fill="#fff" opacity="0.8"/></g>' +
        glow(240, 68, 9, 4, -10, 0.9) + glow(276, 70, 9, 4, 30, 0.8);
    },
  },
  {
    id: 'butterfly', name: '蝴蝶髮夾', layer: 'head',
    draw: c => {
      const w = c.B('bf', CY);
      return `<g transform="translate(268 92) rotate(18) scale(1.25)">` +
        P('M0 0 C-10 -28 -44 -38 -44 -12 C-44 6 -18 10 0 2 Z', w) + P('M0 0 C10 -28 44 -38 44 -12 C44 6 18 10 0 2 Z', w) +
        P('M0 3 C-18 6 -32 24 -22 32 C-12 38 -2 22 0 5 Z', w) + P('M0 3 C18 6 32 24 22 32 C12 38 2 22 0 5 Z', w) +
        '<circle cx="-24" cy="-14" r="6" fill="#ff8ff2"/><circle cx="24" cy="-14" r="6" fill="#ff8ff2"/><circle cx="-15" cy="22" r="3.5" fill="#ff8ff2"/><circle cx="15" cy="22" r="3.5" fill="#ff8ff2"/>' +
        '<ellipse cx="0" cy="6" rx="4" ry="14" fill="#f25fd9"/>' +
        '<path d="M-1 -6 Q-4 -18 -12 -22 M1 -6 Q4 -18 12 -22" fill="none" stroke="#f25fd9" stroke-width="2.2" stroke-linecap="round"/>' +
        '<circle cx="-12" cy="-22" r="2.6" fill="#f25fd9"/><circle cx="12" cy="-22" r="2.6" fill="#f25fd9"/></g>' +
        glow(246, 64, 8, 4, -10, 0.9) + glow(282, 74, 8, 4, 30, 0.8);
    },
  },
  {
    id: 'bag', name: '愛心包包', layer: 'hand',
    draw: c => '<path d="M276 372 C258 330 300 300 314 370" fill="none" stroke="#f25fd9" stroke-width="6" stroke-linecap="round"/>' +
      heart(294, 366, 1.9, c.B('bag', PK)) +
      `<rect x="282" y="378" width="24" height="12" rx="6" fill="${c.B('clasp', CY)}"/>` +
      twinkle(310, 404, 0.7) + glow(274, 378, 8, 5, -40, 0.9) + glow(312, 376, 6, 4, 30, 0.6),
  },
  {
    id: 'wand', name: '星星魔法棒', layer: 'hand',
    draw: c => tube(98, 334, 46, 212, 9, '#ffffff') +
      [0.2, 0.4, 0.6, 0.8].map(t => `<circle cx="${98 - 52 * t}" cy="${334 - 122 * t}" r="4.8" fill="#ff8ff2"/>`).join('') +
      '<path d="M46 212 C30 220 26 240 12 246 M46 212 C38 228 46 250 36 264" fill="none" stroke="#4cffff" stroke-width="4" stroke-linecap="round"/>' +
      `<g transform="rotate(-14 40 190)">${star(40, 192, 2.1, c.B('wandStar', ['#fffbe0', '#ffa4fb', '#f25fd9']))}</g>` +
      glow(32, 178, 9, 5, -30, 0.95) + twinkle(6, 164, 0.8) + twinkle(74, 160, 0.6, '#4cffff') + twinkle(10, 214, 0.5, '#48ff65'),
  },
];

/* ---------- 把整個娃娃組起來 ---------- */
const EDGE = 0.7;   // 邊緣柔和程度（模糊大小）
function chibiDefs(lite) {
  const feather = `<feGaussianBlur in="SourceGraphic" stdDeviation="${EDGE}" result="b"/>` +
    `<feMorphology in="SourceAlpha" operator="erode" radius="${EDGE * 1.2}" result="er"/>` +
    `<feGaussianBlur in="er" stdDeviation="${EDGE}" result="m"/>` +
    '<feComposite in="SourceGraphic" in2="m" operator="in" result="c"/>' +
    '<feMerge result="soft"><feMergeNode in="b"/><feMergeNode in="c"/></feMerge>';
  return '<filter id="blur" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="3.2"/></filter>' +
    '<filter id="blur2" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="0.9"/></filter>' +
    '<filter id="ground" x="-30%" y="-100%" width="160%" height="300%"><feGaussianBlur stdDeviation="6"/></filter>' +
    (lite
      ? '<filter id="soft"><feOffset/></filter><filter id="edge"><feOffset/></filter>'
      : `<filter id="soft" x="-30%" y="-30%" width="160%" height="170%">${feather}<feDropShadow in="soft" dx="0" dy="3" stdDeviation="3" flood-color="#9b3f7e" flood-opacity="0.18"/></filter>` +
        `<filter id="edge" x="-20%" y="-20%" width="140%" height="140%">${feather}</filter>`);
}

function chibiDoll(state, lite) {
  const find = (list, id) => list.find(o => o.id === id) || list[0];
  const skin = find(SKINS, state.skin).base;
  const defs = [];
  const made = new Set();
  const c = {
    defs,
    // 由上往下的顏色漸層，用整個娃娃的座標算，袖子和衣服的顏色才會剛好接起來
    G(key, col, y1, y2) {
      if (!made.has(key)) {
        made.add(key);
        defs.push(`<linearGradient id="${key}" gradientUnits="userSpaceOnUse" x1="0" y1="${y1}" x2="0" y2="${y2}">` +
          `<stop offset="0" stop-color="${col[0]}"/><stop offset="0.55" stop-color="${col[1]}"/><stop offset="1" stop-color="${col[2]}"/></linearGradient>`);
      }
      return `url(#${key})`;
    },
    // 小東西（星星、愛心）用自己的高度算漸層，因為它們有縮放
    // 從左上往右下的圓形漸層（珍珠）
    R(key, col) {
      if (!made.has(key)) {
        made.add(key);
        defs.push(`<radialGradient id="${key}" cx="0.35" cy="0.3" r="0.75">` +
          `<stop offset="0" stop-color="${col[0]}"/><stop offset="0.5" stop-color="${col[1]}"/><stop offset="1" stop-color="${col[2]}"/></radialGradient>`);
      }
      return `url(#${key})`;
    },
    B(key, col) {
      if (!made.has(key)) {
        made.add(key);
        defs.push(`<linearGradient id="${key}" x1="0" y1="0" x2="0" y2="1">` +
          `<stop offset="0" stop-color="${col[0]}"/><stop offset="0.55" stop-color="${col[1]}"/><stop offset="1" stop-color="${col[2]}"/></linearGradient>`);
      }
      return `url(#${key})`;
    },
  };
  const eye = find(EYE_COLORS, state.eye).base;
  defs.push(`<radialGradient id="skin" cx="0.38" cy="0.3" r="0.8"><stop offset="0" stop-color="${tint(skin, 0.55)}"/><stop offset="0.45" stop-color="${skin}"/><stop offset="1" stop-color="${mix(skin, '#8a3a4e', 0.25)}"/></radialGradient>`,
    `<linearGradient id="iris" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${OUT}"/><stop offset="0.55" stop-color="${eye}"/><stop offset="1" stop-color="${tint(eye, 0.85)}"/></linearGradient>`);
  c.H = c.G('hair', tri(find(HAIR_COLORS, state.hairColor).base), 30, 215);
  const S = 'url(#skin)';

  const hair = find(HAIRS, state.hair);
  const top = find(TOPS, state.top);
  const bottom = find(BOTTOMS, state.bottom);
  const acc = ACCESSORIES.filter(a => (state.acc || []).includes(a.id));
  const accLayer = name => acc.filter(a => a.layer === name).map(a => a.draw(c)).join('');

  const L = {
    back: accLayer('back'),
    hairBack: hair.back(c),
    ground: '<ellipse cx="180" cy="452" rx="112" ry="13" fill="#0b6e8c" opacity="0.18"/>',
    ears: `<circle cx="66" cy="196" r="44" fill="${S}"/><circle cx="294" cy="196" r="44" fill="${S}"/>`,
    legs: tube(162, 330, 162, 396, 24, skin) + tube(198, 330, 198, 396, 24, skin),
    pants: !top.full && bottom.under ? bottom.draw(c) : '',
    shoes: find(SHOES, state.shoes).draw(c),
    bottom: top.full || bottom.over || bottom.under ? '' : bottom.draw(c),
    body: P(TORSO, S),
    arms: HANDS.map(([hx, sx]) => tube(sx, 276, hx + (hx < 180 ? 8 : -8), 306, 30, skin)).join(''),
    top: top.draw(c),
    over: !top.full && bottom.over ? bottom.draw(c) : '',
    handAcc: accLayer('hand'),
    hands: HANDS.map(([hx]) => `<circle cx="${hx}" cy="322" r="31" fill="${S}"/>` + glow(hx - 9, 310, 11, 7)).join(''),
    head: `<ellipse cx="180" cy="168" rx="122" ry="112" fill="${S}"/>` + glow(120, 98, 28, 13, -25, 0.6),
    face: find(FACES, state.face).draw(c),
    faceAcc: accLayer('face'),
    front: hairFront(c),
    headAcc: accLayer('head'),
  };
  // 每一層的濾鏡：soft = 柔邊＋淡淡的影子、edge = 只有柔邊
  const filter = { back: 'soft', hairBack: 'soft', ground: 'ground', ears: 'soft', legs: 'edge', pants: 'soft', bottom: 'soft', body: 'edge', arms: 'edge',
    top: 'soft', over: 'soft', handAcc: 'edge', hands: 'soft', head: 'soft', front: 'soft', headAcc: 'edge' };
  const body = Object.entries(L).map(([k, svg]) => (svg && filter[k] ? `<g filter="url(#${filter[k]})">${svg}</g>` : svg)).join('');
  return { defs: chibiDefs(lite) + defs.join(''), body };
}

/* ---------- 背景：跟網站一樣的小方點，三個主色 ---------- */
const dots = (id, base) => `<rect width="600" height="800" fill="${base}"/><rect width="600" height="800" fill="url(#${id})"/>` +
  '<ellipse cx="300" cy="420" rx="300" ry="340" fill="url(#bgFade)"/>';
const BACKDROPS = [
  { id: 'dotcyan', name: '水藍點點', color: '#4cffff', draw: () => dots('dotC', '#f2ffff') },
  { id: 'dotgreen', name: '綠色點點', color: '#48ff65', draw: () => dots('dotG', '#f3fff5') },
  { id: 'dotpink', name: '粉紅點點', color: '#ffa4fb', draw: () => dots('dotP', '#fff4fe') },
];

/* ---------- 貼紙：用拍貼機那 21 款（js/stickers.js），最多 6 個，放在娃娃四周 ---------- */
const STICKER_SPOTS = [[18, 34, -12], [472, 34, 10], [4, 232, 8], [486, 232, -8], [22, 590, -6], [468, 590, 12]];
const STICKER_MAX = STICKER_SPOTS.length;
function stickerLayer(ids = []) {
  return ids.slice(0, STICKER_MAX).map((id, i) => {
    const st = typeof STICKERS !== 'undefined' && STICKERS.find(x => x.id === id);
    if (!st) return '';
    const [x, y, rot] = STICKER_SPOTS[i];
    // 每張貼紙裡的 id 加上自己的編號，好幾張一起放也不會互相干擾
    const inner = st.svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')
      .replace(/ id="(\w+)"/g, ` id="k${i}$1"`).replace(/url\(#(\w+)\)/g, `url(#k${i}$1)`);
    return `<g transform="rotate(${rot} ${x + 55} ${y + 55})"><svg x="${x}" y="${y}" width="110" height="110" viewBox="0 0 200 200" overflow="visible">${inner}</svg></g>`;
  }).join('');
}

/* 共用漸層（泡泡、背景點點） */
function dollDefs() {
  const dot = (id, color) => `<pattern id="${id}" width="40" height="40" patternUnits="userSpaceOnUse"><rect x="13" y="13" width="14" height="14" rx="3.5" fill="${color}" opacity="0.75"/></pattern>`;
  return '<radialGradient id="gBubble" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff" stop-opacity=".1"/><stop offset=".75" stop-color="#bffcff" stop-opacity=".35"/><stop offset="1" stop-color="#4cffff"/></radialGradient>' +
    dot('dotC', '#4cffff') + dot('dotG', '#48ff65') + dot('dotP', '#ffa4fb') +
    '<radialGradient id="bgFade" cx="50%" cy="45%" r="50%"><stop offset="0" stop-color="#fff" stop-opacity="0.85"/><stop offset="0.6" stop-color="#fff" stop-opacity="0.4"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>';
}

/* 預設造型 */
const DOLL_DEFAULT = { skin: 'peach', face: 'sweet', eye: 'rose', hair: 'puffs', hairColor: 'bubblegum', top: 'puffer', bottom: 'pleats', shoes: 'platform', acc: ['clip'], backdrop: 'dotcyan', stickers: [] };

/* 畫出整個娃娃。opts: { prefix, viewBox, width, height, backdrop(true/false), stamp, lite（縮圖用，不加柔邊比較快） } */
function dollSVG(state, opts = {}) {
  const p = opts.prefix || 'd';
  const find = (list, id) => list.find(o => o.id === id) || list[0];
  const doll = chibiDoll(state, !!opts.lite);
  // 每個 id 都加上 prefix，同一頁畫很多個娃娃也不會打架
  const fix = s => s.replace(/url\(#(\w+)\)/g, `url(#${p}$1)`).replace(/ id="(\w+)"/g, ` id="${p}$1"`);
  const vb = opts.viewBox || '0 0 600 800';
  const size = opts.width ? ` width="${opts.width}" height="${opts.height}"` : '';
  const bg = opts.backdrop === false ? '' : find(BACKDROPS, state.backdrop).draw();
  return fix(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"${size}><defs>${dollDefs()}${doll.defs}</defs>${bg}` +
    `<g transform="translate(39 112) scale(1.45)">${doll.body}</g>` + (opts.stickers === false ? '' : stickerLayer(state.stickers)) +
    (opts.stamp ? `<rect x="426" y="748" width="160" height="38" rx="19" fill="#fff" opacity=".88"/>` +
      `<text x="506" y="774" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-size="17" font-weight="900" fill="#0a9db3" textLength="128" lengthAdjust="spacingAndGlyphs">BFF · DRESS UP</text>` : '') +
    `</svg>`);
}
