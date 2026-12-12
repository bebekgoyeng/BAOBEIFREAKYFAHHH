/* ============================================================
   dressup-parts.js — 換裝遊戲的娃娃與服裝（全部是原創 SVG 向量圖）
   娃娃畫布 400 × 800，正面站姿；左右對稱的部分用 mirror() 產生。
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

/* 左右鏡像：把路徑的 x 換成 400 - x（大寫=絕對座標，小寫=相對座標，不支援 A） */
function mirror(d) {
  const out = [];
  const re = /([MLCQSHVZ])([^MLCQSHVZ]*)/gi;
  let m, first = true;
  while ((m = re.exec(d))) {
    const cmd = m[1];
    const nums = (m[2].match(/-?\d*\.?\d+/g) || []).map(Number);
    const rel = cmd === cmd.toLowerCase() && !(first && cmd === 'm');
    const fx = v => (rel ? -v : 400 - v);
    if (/h/i.test(cmd)) out.push(cmd + nums.map(fx).join(' '));
    else if (/[vz]/i.test(cmd)) out.push(cmd + nums.join(' '));
    else out.push(cmd + nums.map((v, i) => (i % 2 ? v : fx(v))).join(' '));
    first = false;
  }
  return out.join('');
}
const P = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
const both = (d, fill, extra = '') => P(d, fill, extra) + P(mirror(d), fill, extra);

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
  { id: 'aqua', name: '水藍', base: '#22c8e0' },
  { id: 'mint', name: '薄荷', base: '#2fd36a' },
  { id: 'rose', name: '粉紅', base: '#ff6fd8' },
  { id: 'brown', name: '棕色', base: '#8a5a3c' },
  { id: 'black', name: '黑色', base: '#1b1230' },
];
const HAIR_COLORS = [
  { id: 'ink', name: '黑色', base: '#2b2238' },
  { id: 'choco', name: '巧克力', base: '#6b3f2a' },
  { id: 'honey', name: '蜂蜜金', base: '#e0a94e' },
  { id: 'bubblegum', name: '泡泡糖', base: '#ff8fe6' },
  { id: 'aqua', name: '水藍', base: '#39d6ee' },
  { id: 'mint', name: '薄荷', base: '#5fe08a' },
];

/* ---------- 身體 ---------- */
const HEAD_DROP = 14; // 頭往下移多少（數字越大脖子越短）
const BODY = {
  face: 'M144,112C144,150 168,182 200,190C232,182 256,150 256,112C256,70 232,48 200,48C168,48 144,70 144,112Z',
  ear: 'M147,104C137,98 132,116 137,127C140,133 146,133 149,128Z',
  neck: 'M188,168L188,228C194,234 206,234 212,228L212,168Z',
  neckShadow: 'M188,172C194,190 206,190 212,172L212,196C206,206 194,206 188,196Z',
  torso: 'M188,228C176,238 152,240 140,248C128,256 130,280 146,292C152,315 166,340 168,352C164,372 152,392 152,410C152,425 180,440 200,442C220,440 248,425 248,410C248,392 236,372 232,352C234,340 248,315 254,292C270,280 272,256 260,248C248,240 224,238 212,228Z',
  arm: 'M142,250C128,258 122,290 119,330C117,360 113,400 110,440L127,442C130,405 134,375 136,350C138,325 144,305 150,292Z',
  hand: 'M110,436C103,452 104,472 110,484C114,491 121,490 124,482C128,468 129,452 127,438Z',
  leg: 'M152,398C148,450 158,540 160,585C162,625 160,690 172,738L187,738C190,690 188,630 185,588C182,546 196,480 200,436Z',
  foot: 'M171,732C165,752 162,770 167,781C173,790 188,789 190,779C191,766 189,750 187,732Z',
};

function drawBody(skin, ears = true) {
  const s = skin.base, d = mix(s, '#c25a72', 0.22), dd = mix(s, '#9c3f5a', 0.34);
  return [
    both(BODY.arm, s), both(BODY.hand, s),
    both('M136,350C134,375 130,405 127,442L121,441C124,410 128,378 131,352Z', d), // 手臂內側陰影
    both(BODY.leg, s),
    both('M185,588C188,630 190,690 187,738L181,738C183,690 182,630 179,592Z', d), // 小腿陰影
    both('M199,440C196,480 182,546 185,588L179,588C177,546 190,480 193,442Z', d), // 大腿陰影
    both('M164,580C170,586 178,587 184,582', 'none', `stroke="${d}" stroke-width="2" stroke-linecap="round"`), // 膝蓋
    both(BODY.foot, s),
    P(BODY.torso, s),
    both('M176,247C184,252 192,252 197,249', 'none', `stroke="${d}" stroke-width="1.6" stroke-linecap="round" opacity=".7"`), // 鎖骨
    P(BODY.neck, s), `<g transform="translate(0 ${HEAD_DROP})">` + P(BODY.neckShadow, d),
    ears ? both(BODY.ear, s) + both('M144,110C140,112 139,120 142,124', 'none', `stroke="${dd}" stroke-width="1.6" stroke-linecap="round"`) : '',
    P(BODY.face, s) + '</g>',
  ].join('');
}

/* ---------- 臉 ---------- */
const EYE_SIZE = 0.8; // 眼睛大小（1 = 原本大小）
const EYE_TILT = 12; // 眼睛往內轉幾度（靠鼻子那端稍微往下）
const LOOK_X = 4; // 眼珠往畫面右邊看多少
const eyeWrap = (cx, cy, svg, flip = 1) => `<g transform="translate(${cx} ${cy}) rotate(${flip * EYE_TILT}) scale(${EYE_SIZE}) translate(${-cx} ${-cy})">${svg}</g>`;
function eyeOpen(cx, cy, eye, flip, id) {
  // flip = 1 是畫面左邊的眼睛（外眼角在左），-1 是右邊
  const f = x => cx + flip * x;
  const white = `M${f(-19)},${cy + 3}C${f(-15)},${cy - 12} ${f(8)},${cy - 15} ${f(18)},${cy - 3}C${f(12)},${cy + 10} ${f(-8)},${cy + 13} ${f(-19)},${cy + 3}Z`;
  const lash = `M${f(19)},${cy - 3}C${f(10)},${cy - 18} ${f(-15)},${cy - 17} ${f(-21)},${cy + 1}L${f(-30)},${cy - 7}C${f(-28)},${cy - 1} ${f(-25)},${cy + 3} ${f(-20)},${cy + 6}C${f(-14)},${cy - 10} ${f(8)},${cy - 12} ${f(19)},${cy - 3}Z`;
  // 眼影：眼睛上方一層淡淡的粉紅
  const shadow = `M${f(-22)},${cy + 2}C${f(-19)},${cy - 20} ${f(12)},${cy - 25} ${f(22)},${cy - 4}C${f(10)},${cy - 13} ${f(-14)},${cy - 13} ${f(-22)},${cy + 2}Z`;
  return eyeWrap(cx, cy, `<path d="${shadow}" fill="#ff8fe6" opacity=".45"/><clipPath id="${id}"><path d="${white}"/></clipPath>
    <path d="${white}" fill="#fff"/>
    <g clip-path="url(#${id})">
      <circle cx="${f(1) + LOOK_X}" cy="${cy}" r="11.5" fill="${shade(eye, 0.15)}"/>
      <circle cx="${f(1) + LOOK_X}" cy="${cy + 1}" r="9.5" fill="${eye}"/>
      <circle cx="${f(1) + LOOK_X - 6.5}" cy="${cy + 1}" r="2.2" fill="#fff"/>
    </g>
    <path d="${lash}" fill="#1b1230"/>
    <path d="M${f(-16)},${cy - 6}L${f(-25)},${cy - 17}L${f(-12)},${cy - 9}ZM${f(-9)},${cy - 10}L${f(-15)},${cy - 21}L${f(-5)},${cy - 11}Z" fill="#1b1230"/>`, flip);
}
function eyeClosed(cx, cy, flip) {
  const f = x => cx + flip * x;
  // 跟睜眼一樣：粗細漸變的眼線、外眼角上揚，加兩根同款睫毛（朝下）
  const lash = `M${f(18)},${cy - 2}C${f(9)},${cy + 10} ${f(-11)},${cy + 10} ${f(-20)},${cy - 1}L${f(-30)},${cy - 7}C${f(-27)},${cy + 1} ${f(-23)},${cy + 5} ${f(-19)},${cy + 7}C${f(-10)},${cy + 14} ${f(9)},${cy + 12} ${f(18)},${cy - 2}Z`;
  // 眼影貼著閉起來的眼線：下緣跟眼線同一條弧線，中間不會露出縫
  const shadow = `M${f(-21)},${cy}C${f(-14)},${cy - 9} ${f(10)},${cy - 10} ${f(19)},${cy - 3}C${f(9)},${cy + 10} ${f(-11)},${cy + 10} ${f(-21)},${cy}Z`;
  return eyeWrap(cx, cy, `<path d="${shadow}" fill="#ff8fe6" opacity=".45"/><path d="${lash}" fill="#1b1230"/>
    <path d="M${f(-15)},${cy + 9}L${f(-24)},${cy + 16}L${f(-11)},${cy + 11}ZM${f(-8)},${cy + 11}L${f(-13)},${cy + 19}L${f(-4)},${cy + 12}Z" fill="#1b1230"/>`, flip);
}
function brows(hair, lift = 0) {
  const c = shade(hair, 0.25);
  const d = `M160,${100 - lift}C167,${93 - lift} 180,${92 - lift} 190,${96 - lift}C181,${95 - lift} 169,${96 - lift} 161,${102 - lift}Z`;
  // 往下移一點，內側（靠鼻子那端）稍微往下轉
  return `<g transform="translate(0 3) rotate(12 175 ${97 - lift})">${P(d, c)}</g>` +
    `<g transform="translate(0 3) rotate(-12 225 ${97 - lift})">${P(mirror(d), c)}</g>`;
}
const FACE_UP = 6; // 鼻子和嘴巴往上移多少
const up = svg => `<g transform="translate(0 ${-FACE_UP})">${svg}</g>`;
const nose = (s) => `<path transform="translate(0 ${-FACE_UP})" d="M197.5,141C199,140.5 201,140.5 202.5,141L202.5,151C201,153 199,153 197.5,151Z" fill="${mix(s, '#c25a72', 0.22)}"/>`;
const blush = `<ellipse cx="168" cy="132" rx="11" ry="5" fill="#ff7fb8" opacity=".35"/><ellipse cx="232" cy="132" rx="11" ry="5" fill="#ff7fb8" opacity=".35"/>`;
const LIP = '#ff5fae'; // 所有表情共用同一個唇色
const LIP_SHADE = shade(LIP, 0.12);
const lips = (col = LIP) => up(`<path d="M187,166C192,162 197,164 200,166C203,164 208,162 213,166C207,173 193,173 187,166Z" fill="${col}"/>
  <path d="M189,167C195,177 205,177 211,167C205,170 195,170 189,167Z" fill="${col === LIP ? LIP_SHADE : shade(col, 0.12)}"/>
  <ellipse cx="204" cy="171" rx="3" ry="1.3" fill="#fff" opacity=".7"/>`);

const FACES = [
  { id: 'sweet', name: '甜笑', draw: (c, id) => brows(c.hair) + eyeOpen(176, 120, c.eye, 1, id + 'e1') + eyeOpen(224, 120, c.eye, -1, id + 'e2') + nose(c.skin) + blush + lips() },
  { id: 'wink', name: '眨眼', draw: (c, id) => brows(c.hair) + eyeOpen(176, 120, c.eye, 1, id + 'e1') + eyeClosed(224, 118, -1) + nose(c.skin) + blush +
      up(`<clipPath id="${id}m"><path d="M189,165C194,166 206,166 211,165C209,172 205,176 200,176C195,176 191,172 189,165Z"/></clipPath>
        <path d="M189,165C194,166 206,166 211,165C209,172 205,176 200,176C195,176 191,172 189,165Z" fill="#8a2457"/>
        <g clip-path="url(#${id}m)"><path d="M188,164L212,164L211,168.5C204,170 196,170 189,168.5Z" fill="#fff"/><ellipse cx="200" cy="176" rx="7" ry="3.4" fill="#ff8fc4"/></g>
        <path d="M187,165C191,162.5 196,162.5 200,164C204,162.5 209,162.5 213,165C207,166 193,166 187,165Z" fill="${LIP}"/>
        <path d="M187,165C190,173 195,176 200,176C205,176 210,173 213,165C212,175 206,179 200,179C194,179 188,175 187,165Z" fill="${LIP_SHADE}"/>
        <ellipse cx="204" cy="177.4" rx="3" ry="1.1" fill="#fff" opacity=".7"/>`) },
  { id: 'dreamy', name: '陶醉', draw: (c, id) => brows(c.hair, -2) + eyeClosed(176, 118, 1) + eyeClosed(224, 118, -1) + nose(c.skin) + blush + lips() },
  { id: 'wow', name: '驚喜', draw: (c, id) => brows(c.hair, 4) + eyeOpen(176, 120, c.eye, 1, id + 'e1') + eyeOpen(224, 120, c.eye, -1, id + 'e2') + nose(c.skin) + blush +
      up(`<clipPath id="${id}m"><ellipse cx="200" cy="169.5" rx="4.2" ry="5"/></clipPath>
        <path d="M200,162C195,162 193.5,166 193.5,169.5C193.5,174 196,177.5 200,177.5C204,177.5 206.5,174 206.5,169.5C206.5,166 205,162 200,162Z" fill="${LIP}"/>
        <path d="M193.5,170C194,174 196.5,177.5 200,177.5C203.5,177.5 206,174 206.5,170C205,173 202.5,175 200,175C197.5,175 195,173 193.5,170Z" fill="${LIP_SHADE}"/>
        <ellipse cx="200" cy="169.5" rx="4.2" ry="5" fill="#8a2457"/>
        <g clip-path="url(#${id}m)"><ellipse cx="200" cy="174.5" rx="4" ry="2.4" fill="#ff8fc4"/></g>
        <ellipse cx="202.5" cy="176" rx="2.4" ry="1" fill="#fff" opacity=".7"/>`) },
];

/* ---------- 頭髮（back = 身體後面，front = 臉前面；ears = 露出耳朵） ---------- */
function hairGloss(top = 46) {
  return `<path d="M158,${top + 20}C170,${top + 2} 208,${top - 4} 232,${top + 8}C210,${top + 4} 178,${top + 8} 164,${top + 24}Z" fill="#fff" opacity=".5" stroke="none"/>
    <path d="M238,${top + 12}C244,${top + 16} 248,${top + 22} 250,${top + 28}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".45"/>`;
}
const strand = (d, c, w = 2.2) => P(d, 'none', `stroke="${shade(c, 0.28)}" stroke-width="${w}" stroke-linecap="round"`);
const HAIRS = [
  {
    id: 'long', name: '長直髮',
    back: c => P('M134,96C128,52 162,26 200,26C238,26 272,52 266,96C270,160 278,240 292,322L284,316L281,336L270,322L262,338C250,334 240,330 232,322L168,322C160,330 150,334 138,338L130,322L119,336L116,316L108,322C122,240 130,160 134,96Z', c.hair),
    front: c => P('M140,120C130,66 164,34 204,34C244,34 268,66 260,118C256,100 250,90 240,82C236,92 230,98 222,102L225,88C214,98 200,104 184,108L189,96C176,104 164,108 154,111C148,113 143,116 140,120Z', c.hair) +
      both('M146,98C136,134 136,206 124,270L132,263L134,278C146,268 152,256 154,240C150,190 154,140 158,104Z', c.hair) +
      hairGloss(40),
  },
  {
    id: 'twin', name: '雙馬尾', ears: true,
    back: c => both('M152,64C112,60 90,108 94,170C98,230 86,286 100,332L108,320L112,338L122,318C128,286 130,248 134,212C140,160 148,110 162,84Z', c.hair) +
      P('M138,96C132,56 164,30 200,30C236,30 268,56 262,96L262,140L138,140Z', c.hair),
    front: c => P('M140,116C134,68 166,38 200,38C234,38 266,68 260,116L252,108L250,98C244,94 236,90 228,88L226,100L216,92L210,104L204,94L198,104L190,92L182,102L174,90C162,94 150,102 144,110Z', c.hair) +
      both('M146,98C142,122 144,148 150,170L154,160C152,140 151,118 154,102Z', c.hair) +
      both('M152,62C146,50 150,40 160,40C170,40 172,52 166,60Z', '#ff6fee', 'stroke="#fff" stroke-width="2"') +
      hairGloss(44),
  },
  {
    id: 'bob', name: '短鮑伯',
    back: c => P('M128,104C124,56 160,28 200,28C240,28 276,56 272,104C274,140 274,176 266,200L258,192L254,204L244,196C234,200 224,198 216,194L184,194C176,198 166,200 156,196L146,204L142,192L134,200C126,176 126,140 128,104Z', c.hair),
    front: c => P('M136,120C130,70 164,38 200,38C236,38 270,70 264,120C258,104 252,96 244,92L242,102L232,94L226,104C218,98 212,92 208,84L204,98L194,90L186,102L178,94L170,104L164,94C152,100 142,108 136,120Z', c.hair) +
      both('M138,108C134,140 134,172 140,198L148,190L152,200C158,192 160,182 158,176C152,156 150,130 154,104Z', c.hair) +
      hairGloss(42),
  },
  {
    id: 'pony', name: '高馬尾', ears: true,
    back: c => P('M214,40C252,18 292,40 298,90C304,150 288,210 302,264L292,256L290,272L280,258L272,268C264,248 258,228 256,206C250,170 252,110 226,70Z', c.hair) +
      P('M136,98C130,56 164,30 200,30C236,30 270,56 264,98L264,130L136,130Z', c.hair),
    front: c => P('M140,116C132,68 166,36 202,36C238,36 266,66 260,114C254,98 242,88 228,82L226,94L216,84C206,96 188,104 168,108L174,98C162,104 150,108 144,112Z', c.hair) +
      both('M146,100C142,124 144,150 149,168L153,158C151,138 151,118 154,104Z', c.hair) +
      `<circle cx="226" cy="42" r="9" fill="#4cffff" stroke="#fff" stroke-width="2.5"/>` +
      hairGloss(40),
  },
  {
    id: 'wavy', name: '大波浪',
    back: c => P('M132,96C124,50 162,24 200,24C238,24 276,50 268,96C276,140 296,170 286,210C300,240 300,280 288,312L278,306L276,322L264,312L256,326C248,326 240,324 232,320L168,320C160,324 152,326 144,326L136,312L124,322L122,306L112,312C100,280 100,240 114,210C104,170 124,140 132,96Z', c.hair),
    front: c => P('M140,118C132,64 166,34 200,34C234,34 268,64 260,118C254,98 238,84 218,78C222,90 218,98 210,104L206,92C196,92 184,94 174,100L176,90C164,96 150,106 140,118Z', c.hair) +
      both('M146,96C132,126 142,160 130,190C122,214 134,240 124,268L132,262L136,276C148,266 152,252 150,236C146,214 158,190 154,164C152,140 160,118 158,102Z', c.hair) +
      hairGloss(40),
  },
];

/* ---------- 上衣（full: true = 洋裝，會蓋掉下身） ---------- */
const TOPS = [
  {
    id: 'cami', name: '泡泡細肩帶',
    draw: () => both('M168,294L172,235', 'none', 'stroke="#14c6dc" stroke-width="3" stroke-linecap="round"') +
      P('M144,291C172,300 228,300 256,291C250,315 236,340 234,352C236,358 237,363 238,368L162,368C163,363 164,358 166,352C164,340 150,315 144,291Z', 'url(#gCyan)', 'stroke="url(#gCyan)" stroke-width="5" stroke-linejoin="round"') +
      P('M150,295C176,303 224,303 250,295C249,302 247,308 245,314C224,322 176,322 155,314C153,308 151,302 150,295Z', '#fff', 'opacity=".45"') +
      P('M162,362Q171,372 181,362Q190.5,372 200,362Q209.5,372 219,362Q228.5,372 238,362L240,371L160,371Z', '#fff') +
      `<circle cx="180" cy="330" r="5" fill="#fff" opacity=".7"/><circle cx="222" cy="342" r="3.5" fill="#fff" opacity=".7"/><circle cx="206" cy="318" r="2.5" fill="#fff" opacity=".7"/>`,
  },
  {
    id: 'puff', name: '粉紅泡泡袖',
    draw: () => P('M186,232C194,246 206,246 214,232C226,238 246,240 258,248C278,244 290,268 284,290C280,304 262,308 254,300C250,315 236,340 234,352L166,352C164,340 150,315 146,300C138,308 120,304 116,290C110,268 122,244 142,248C154,240 174,238 186,232Z', 'url(#gPink)', 'stroke="url(#gPink)" stroke-width="5" stroke-linejoin="round"') +
      both('M118,294C126,304 140,306 148,300', 'none', 'stroke="#fff" stroke-width="3" stroke-linecap="round"') +
      P('M186,236C196,252 204,252 214,236', 'none', 'stroke="#fff" stroke-width="3" stroke-linecap="round"') +
      P('M163,344L237,344L237,355L163,355Z', '#fff') +
      `<path d="M200,280l3,7 7,3 -7,3 -3,7 -3,-7 -7,-3 7,-3z" fill="#48ff65" stroke="#fff" stroke-width="1.5"/>`,
  },
  {
    id: 'track', name: '薄荷運動外套',
    draw: () => P('M186,230L200,262L214,230C232,236 252,240 260,250C274,258 282,290 285,330C288,370 292,404 294,436L270,440C268,405 264,375 262,350C260,330 256,310 252,296C249,316 235,340 234,354C238,374 250,394 251,410L149,410C150,394 162,374 166,354C165,340 151,316 148,296C144,310 140,330 138,350C136,375 132,405 130,440L106,436C108,404 112,370 115,330C118,290 126,258 140,250C148,240 168,236 186,230Z', 'url(#gMint)', 'stroke="url(#gMint)" stroke-width="5" stroke-linejoin="round"') +
      both('M121,300C118,340 114,380 111,420', 'none', 'stroke="#fff" stroke-width="5" opacity=".9"') +
      both('M106,428L130,432L129,444L105,440Z', '#ffffff') +
      P('M190,232L200,262L210,232C204,236 196,236 190,232Z', '#fff') +
      P('M196,262L204,262L204,410L196,410Z', '#ffffff') +
      P('M199,262L201,262L201,410L199,410Z', '#14c443') +
      P('M148,398L252,398L253,414L147,414Z', '#fff', 'opacity=".9"'),
  },
  {
    id: 'cloudtee', name: '雲朵短T',
    draw: () => P('M186,232C194,242 206,242 214,232C226,238 246,240 260,248C274,254 282,276 286,298L256,306C250,322 236,342 234,352C236,360 238,366 238,370L162,370C162,366 164,360 166,352C164,342 150,322 144,306L114,298C118,276 126,254 140,248C154,240 174,238 186,232Z', '#ffffff', 'stroke="#ffffff" stroke-width="5" stroke-linejoin="round"') +
      both('M116,297L144,304', 'none', 'stroke="#4cffff" stroke-width="3" stroke-linecap="round"') +
      P('M186,232C194,244 206,244 214,232', 'none', 'stroke="#4cffff" stroke-width="3" stroke-linecap="round"') +
      `<g transform="translate(200 306)"><circle cx="-14" cy="4" r="10" fill="#4cffff"/><circle cx="0" cy="-4" r="13" fill="#4cffff"/><circle cx="15" cy="4" r="10" fill="#4cffff"/><rect x="-24" y="4" width="48" height="10" rx="5" fill="#4cffff"/>
        <circle cx="-14" cy="2" r="7" fill="#c6fdff"/><circle cx="0" cy="-6" r="9" fill="#c6fdff"/><circle cx="15" cy="2" r="7" fill="#c6fdff"/></g>` +
      P('M160,362L240,362L240,374L160,374Z', '#ffa4fb'),
  },
  {
    id: 'dress', name: '水藍洋裝', full: true,
    draw: () => both('M168,296L172,240', 'none', 'stroke="#14c6dc" stroke-width="4" stroke-linecap="round"') +
      P('M148,290C172,298 228,298 252,290C252,304 250,314 246,322L154,322C150,314 148,304 148,290Z', 'url(#gCyan)', 'stroke="url(#gCyan)" stroke-width="5" stroke-linejoin="round"') +
      P('M154,320L246,320C262,380 284,440 296,512C250,530 150,530 104,512C116,440 138,380 154,320Z', 'url(#gCyan)', 'stroke="url(#gCyan)" stroke-width="5" stroke-linejoin="round"') +
      P('M104,508C150,526 250,526 296,508L300,524C252,544 148,544 100,524Z', '#ffffff') +
      P('M150,318L250,318L250,330L150,330Z', '#ffffff') +
      `<path d="M200,316c-6,-8 -18,-6 -14,4 2,5 14,10 14,10s12,-5 14,-10c4,-10 -8,-12 -14,-4z" fill="#ffa4fb" stroke="#fff" stroke-width="1.5"/>` +
      `<circle cx="160" cy="440" r="7" fill="#fff" opacity=".6"/><circle cx="234" cy="470" r="9" fill="#fff" opacity=".55"/><circle cx="196" cy="380" r="5" fill="#fff" opacity=".6"/><circle cx="252" cy="404" r="4" fill="#fff" opacity=".6"/><circle cx="140" cy="494" r="4" fill="#fff" opacity=".6"/>`,
  },
];

/* ---------- 下身 ---------- */
const BOTTOMS = [
  {
    id: 'pleats', name: '百褶短裙',
    draw: () => P('M166,354L234,354L240,372C252,400 262,440 268,474C230,486 170,486 132,474C138,440 148,400 160,372Z', 'url(#gPink)') +
      P('M164,352L236,352L238,368L162,368Z', '#ffffff'),
  },
  {
    id: 'flare', name: '喇叭牛仔褲',
    draw: () => both('M166,354L200,354L202,440C198,480 192,540 188,590C190,640 194,700 200,746C180,752 160,752 148,744C156,700 160,640 158,592C150,540 146,470 147,420C148,396 158,372 166,354Z', '#7fb8e8') +
      P('M165,352L235,352L237,368L163,368Z', '#5f98cf') +
      `<circle cx="200" cy="360" r="4" fill="#ffd94a" stroke="#fff" stroke-width="1.5"/>`,
  },
  {
    id: 'cargo', name: '綠色工裝褲',
    draw: () => both('M166,354L200,354L202,440C200,500 194,580 192,640C192,680 194,710 196,742C180,748 162,748 150,742C152,700 152,660 150,620C146,560 142,480 144,420C145,396 156,372 166,354Z', '#5fe08a') +
      both('M144,470L170,470L172,520L144,522Z', '#3fbf6a', 'stroke="#fff" stroke-width="1.5"') +
      both('M150,730L196,730L196,744L150,744Z', '#3fbf6a') +
      P('M165,352L235,352L237,368L163,368Z', '#3fbf6a'),
  },
  {
    id: 'shorts', name: '牛仔短褲',
    draw: () => both('M166,354L200,354L201,440C199,452 198,466 197,478C180,482 160,480 146,472C146,440 150,400 158,376C160,368 163,360 166,354Z', '#8ec5f0') +
      both('M146,464C160,472 180,474 197,470L197,480C180,484 160,482 146,474Z', '#ffffff') +
      P('M165,352L235,352L237,368L163,368Z', '#6aa6dc'),
  },
  {
    id: 'tiered', name: '雲朵蛋糕裙',
    draw: () => P('M164,354L236,354L250,400L150,400Z', '#ffffff') +
      P('M152,396L248,396C256,420 262,446 268,470L132,470C138,446 144,420 152,396Z', '#b8fcff') +
      P('M134,466L266,466C274,500 282,530 286,560L114,560C118,530 126,500 134,466Z', '#4cffff') +
      P('M114,556Q128,570 142,556Q156,570 170,556Q184,570 198,556Q212,570 226,556Q240,570 254,556Q268,570 286,556L286,562L114,562Z', '#ffffff') +
      P('M132,468Q146,480 160,468Q174,480 188,468Q202,480 216,468Q230,480 244,468Q258,480 268,468L268,474L132,474Z', '#ffffff') +
      P('M162,352L238,352L238,364L162,364Z', '#ffa4fb'),
  },
];

/* ---------- 鞋子（mid: true = 畫在褲子上面的長靴） ---------- */
const SHOES = [
  {
    id: 'platform', name: '白色厚底鞋',
    draw: () => both('M164,744C160,760 158,774 162,782L194,782C196,770 194,754 190,742Z', '#ffffff', 'stroke="#bdf6ff" stroke-width="2"') +
      both('M158,780L198,780L198,794C186,798 170,798 158,794Z', '#4cffff', 'stroke="#fff" stroke-width="2"'),
  },
  {
    id: 'mary', name: '粉紅瑪莉珍',
    draw: () => both('M171,726C169,738 167,750 165,762L192,762C191,750 189,738 188,726Z', '#ffffff') +
      both('M166,758C162,770 162,780 167,787C174,793 190,792 194,782C196,772 194,764 191,756C184,762 172,762 166,758Z', 'url(#gPink)', 'stroke="#fff" stroke-width="2"') +
      both('M167,767C175,770 184,770 193,765', 'none', 'stroke="#ff6fee" stroke-width="3.5" stroke-linecap="round"') +
      `<circle cx="189" cy="767" r="2.2" fill="#fff"/><circle cx="211" cy="767" r="2.2" fill="#fff"/>` +
      both('M163,786C172,794 188,794 196,783L196,789C188,798 172,798 163,792Z', '#c93a9e'),
  },
  {
    id: 'boots', name: '水藍長靴', mid: true,
    draw: () => both('M158,602C156,640 162,700 166,748C162,762 160,776 166,786C176,794 192,792 196,780L194,746C194,700 194,640 190,600Z', 'url(#gCyan)', 'stroke="#fff" stroke-width="2"') +
      both('M156,598L192,598L192,612L156,614Z', '#ffffff'),
  },
  {
    id: 'hightop', name: '綠色高筒鞋',
    draw: () => both('M168,722L190,722L192,752C194,764 196,776 196,784L160,786C160,772 164,756 168,744Z', 'url(#gMint)', 'stroke="#fff" stroke-width="2"') +
      both('M158,782L198,780L198,792L158,794Z', '#ffffff') +
      both('M172,732L186,732M172,740L186,740', 'none', 'stroke="#fff" stroke-width="2"'),
  },
  {
    id: 'jelly', name: '透明果凍鞋',
    draw: () => both('M164,770C162,778 164,786 170,790L194,788C196,782 194,774 192,768Z', '#4cffff', 'opacity=".55" stroke="#fff" stroke-width="1.5"') +
      both('M166,756C176,762 186,762 192,754', 'none', 'stroke="#4cffff" stroke-width="5" stroke-linecap="round" opacity=".7"') +
      both('M166,772C176,776 186,776 194,770', 'none', 'stroke="#ffa4fb" stroke-width="4" stroke-linecap="round" opacity=".8"') +
      both('M164,790L196,788L196,794L164,796Z', '#4cffff', 'opacity=".7"'),
  },
];

/* ---------- 配件（可以同時戴好幾個；layer: back / neck / face / head / hand） ---------- */
const ACCESSORIES = [
  {
    id: 'wings', name: '泡泡翅膀', layer: 'back',
    draw: () => `<g opacity=".85">` +
      both('M190,280C150,200 70,170 52,220C40,260 90,300 180,300Z', 'url(#gWing)', 'stroke="#fff" stroke-width="3"') +
      both('M186,310C140,320 90,360 104,400C116,430 160,400 188,326Z', 'url(#gWing)', 'stroke="#fff" stroke-width="3"') +
      `</g>` + both('M96,226C110,214 130,214 140,224', 'none', 'stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"'),
  },
  {
    id: 'rimless', name: '無框眼鏡', layer: 'face',
    draw: () => both('M158,108C168,105 186,105 194,108C197,116 196,126 192,131C184,135 166,135 160,131C155,126 155,116 158,108Z', '#e8ffff', 'fill-opacity=".22" stroke="#fff" stroke-opacity=".75" stroke-width="1.2"') +
      both('M165,127L178,109', 'none', 'stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".4"') +
      P('M194,113C197,110 203,110 206,113', 'none', 'stroke="#b8c4d0" stroke-width="1.6" stroke-linecap="round"') +
      both('M157,111L145,110', 'none', 'stroke="#b8c4d0" stroke-width="1.6" stroke-linecap="round"'),
  },
  {
    id: 'clip', name: '星星髮夾', layer: 'head',
    draw: () => `<path d="M156,76l5,10 11,2 -8,8 2,11 -10,-5 -10,5 2,-11 -8,-8 11,-2z" fill="#48ff65" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M244,80l3,6 7,1 -5,5 1,7 -6,-3 -6,3 1,-7 -5,-5 7,-1z" fill="#ffa4fb" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>`,
  },
  {
    id: 'phones', name: '亮面耳機', layer: 'head',
    draw: () => `<path d="M132,116C112,-10 288,-10 268,116" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round"/>
      <path d="M132,116C112,-10 288,-10 268,116" fill="none" stroke="#4cffff" stroke-width="8" stroke-linecap="round"/>` +
      both('M126,104C114,104 112,140 126,142C136,142 142,134 142,122C142,110 136,104 126,104Z', 'url(#gPink)', 'stroke="#fff" stroke-width="3"') +
      both('M124,112C120,116 120,126 123,130', 'none', 'stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".8"'),
  },
  {
    id: 'bag', name: '愛心包包', layer: 'hand',
    draw: () => `<path d="M262,250C292,330 288,400 280,452" fill="none" stroke="#ff6fee" stroke-width="3"/>
      <path d="M282,462c-10,-16 -36,-12 -32,8 3,14 32,30 32,30s29,-16 32,-30c4,-20 -22,-24 -32,-8z" fill="url(#gPink)" stroke="#fff" stroke-width="3"/>
      <path d="M262,468C264,460 270,456 276,458" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>`,
  },
  {
    id: 'wand', name: '泡泡棒', layer: 'hand',
    draw: () => `<path d="M118,478L96,360" stroke="#ffffff" stroke-width="7" stroke-linecap="round"/><path d="M118,478L96,360" stroke="#48ff65" stroke-width="4" stroke-linecap="round"/>
      <circle cx="94" cy="350" r="13" fill="none" stroke="#fff" stroke-width="5"/><circle cx="94" cy="350" r="13" fill="none" stroke="#48ff65" stroke-width="3"/>
      <circle cx="76" cy="318" r="14" fill="url(#gBubble)" stroke="#fff" stroke-width="1.5"/><circle cx="104" cy="300" r="9" fill="url(#gBubble)" stroke="#fff" stroke-width="1.2"/><circle cx="66" cy="282" r="7" fill="url(#gBubble)" stroke="#fff" stroke-width="1"/>`,
  },
];

/* ---------- 背景（跟專輯封面同一套畫風） ---------- */
const bgCloud = (x, y, k, o = 1) => `<g opacity="${o}" transform="translate(${x} ${y}) scale(${k})">` +
  `<g fill="#9fdcff" opacity=".35" transform="translate(0 14)"><circle cx="-66" cy="14" r="50"/><circle cx="-18" cy="-22" r="66"/><circle cx="42" cy="-6" r="58"/><circle cx="84" cy="22" r="38"/><circle cx="6" cy="26" r="54"/></g>` +
  `<g fill="#fff"><circle cx="-66" cy="14" r="50"/><circle cx="-18" cy="-22" r="66"/><circle cx="42" cy="-6" r="58"/><circle cx="84" cy="22" r="38"/><circle cx="6" cy="26" r="54"/></g></g>`;
const bgSpark = (x, y, r, fill, stroke, sw) => `<path transform="translate(${x} ${y}) scale(${r / 50})" d="M0,-50C8,-8 8,-8 50,0C8,8 8,8 0,50C-8,8 -8,8 -50,0C-8,-8 -8,-8 0,-50Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw * 50 / r}" stroke-linejoin="round"/>`;
const bgFly = (x, y, rot, k, a, b) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})">` +
  `<path d="M0,0C-30,-70 -95,-60 -80,-15C-72,10 -30,8 0,0Z" fill="${a}" stroke="#fff" stroke-width="5"/><path d="M0,0C30,-70 95,-60 80,-15C72,10 30,8 0,0Z" fill="${a}" stroke="#fff" stroke-width="5"/>` +
  `<path d="M0,2C-25,20 -60,50 -45,62C-30,72 -8,40 0,2Z" fill="${b}" stroke="#fff" stroke-width="5"/><path d="M0,2C25,20 60,50 45,62C30,72 8,40 0,2Z" fill="${b}" stroke="#fff" stroke-width="5"/>` +
  `<ellipse cx="-48" cy="-38" rx="18" ry="9" fill="#fff" opacity=".7" transform="rotate(-30 -48 -38)"/><ellipse cx="48" cy="-38" rx="18" ry="9" fill="#fff" opacity=".7" transform="rotate(30 48 -38)"/><rect x="-4" y="-22" width="8" height="70" rx="4" fill="#0b5b74"/></g>`;
const bgFish = (x, y, rot, sx, sy, c) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sx} ${sy})">` +
  `<path d="M-60,0C-40,-45 30,-45 50,0C30,45 -40,45 -60,0Z" fill="${c}" stroke="#fff" stroke-width="5"/><path d="M45,0L90,-35C82,-10 82,10 90,35Z" fill="${c}" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>` +
  `<ellipse cx="-12" cy="-20" rx="34" ry="10" fill="#fff" opacity=".65"/><circle cx="-35" cy="-6" r="7" fill="#0b3b5c"/><circle cx="-37" cy="-8" r="2.5" fill="#fff"/></g>`;
const bgBubble = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#bgBub)"/><ellipse cx="${x - r * .32}" cy="${y - r * .42}" rx="${r * .42}" ry="${r * .24}" fill="url(#bgShine)" transform="rotate(-28 ${x - r * .32} ${y - r * .42})"/>`;

const BACKDROPS = [
  {
    id: 'sky', name: '藍天草地',
    draw: () => `<rect width="600" height="800" fill="url(#bgSky)"/>
      <circle cx="470" cy="130" r="190" fill="url(#bgGlow)" opacity=".95"/><circle cx="470" cy="130" r="50" fill="#fff"/>
      <circle cx="330" cy="300" r="26" fill="#fff" opacity=".25"/><circle cx="200" cy="440" r="40" fill="none" stroke="#fff" stroke-width="3" opacity=".3"/>` +
      bgCloud(150, 200, .85) + bgCloud(360, 100, .5, .9) +
      `<g transform="translate(0 80)"><path d="M0,560C120,470 260,480 380,540C470,585 540,560 600,520L600,800L0,800Z" fill="url(#bgHill1)"/>
      <path d="M0,640C150,580 300,600 420,660C500,700 560,680 600,660L600,800L0,800Z" fill="url(#bgHill2)"/>
      <path d="M0,560C120,470 260,480 380,540C470,585 540,560 600,520" fill="none" stroke="#fff" stroke-width="6" opacity=".7"/>
      <path d="M0,640C150,580 300,600 420,660C500,700 560,680 600,660" fill="none" stroke="#fff" stroke-width="5" opacity=".6"/></g>` +
      bgSpark(80, 400, 22, '#48ff65', '#ffa4fb', 2.4) + bgSpark(530, 420, 17, '#48ff65', '#ffa4fb', 2) +
      bgFly(500, 320, -12, .55, '#4cffff', '#18c6e6'),
  },
  {
    id: 'pink', name: '粉紅星星',
    draw: () => `<rect width="600" height="800" fill="url(#bgPink)"/>
      <rect width="600" height="800" fill="url(#bgHalf)" opacity=".45"/>
      <path transform="translate(300 360) scale(1.45)" d="M0,-150L40,-55L142.7,-46.4L64.7,21L88.2,121.4L0,68L-88.2,121.4L-64.7,21L-142.7,-46.4L-40,-55Z" fill="#fff" opacity=".92" stroke="#ff7cf5" stroke-width="7" stroke-linejoin="round"/>` +
      bgSpark(490, 130, 42, '#4cffff', '#fff', 4.8) + bgSpark(100, 170, 24, '#4cffff', '#fff', 2.9) + bgSpark(520, 520, 20, '#48ff65', '#ffa4fb', 2.4),
  },
  {
    id: 'sea', name: '海底世界',
    draw: () => `<rect width="600" height="800" fill="url(#bgSea)"/>
      <path d="M-20,80C100,55 200,105 320,80S520,60 640,80" fill="none" stroke="#fff" stroke-width="6" opacity=".22"/>
      <path d="M-20,130C100,105 200,155 320,130S520,110 640,130" fill="none" stroke="#fff" stroke-width="4" opacity=".22"/>
      <path d="M-20,175C100,150 200,200 320,175S520,155 640,175" fill="none" stroke="#fff" stroke-width="3" opacity=".22"/>
      <path d="M0,0L180,0L320,800L120,800Z" fill="#fff" opacity=".08"/><path d="M260,0L360,0L520,800L420,800Z" fill="#fff" opacity=".07"/>
      <path d="M60,800C30,720 90,670 60,590M110,800C80,720 140,670 110,630M500,800C470,720 530,670 500,590M545,800C515,720 575,670 545,630" fill="none" stroke="#2fe07c" stroke-width="16" stroke-linecap="round"/>` +
      bgFish(110, 330, -6, .9, .9, '#ffa4fb') + bgFish(480, 230, 8, -.65, .65, '#48ff65') + bgFish(120, 560, 4, -.5, .5, '#4cffff') +
      [[446, 700, 10], [406, 630, 14], [468, 560, 18], [520, 480, 22], [470, 400, 26], [530, 320, 22], [480, 150, 30]].map(b => bgBubble(...b)).join('') +
      `<ellipse cx="300" cy="800" rx="380" ry="80" fill="#d6fff6" opacity=".7"/>`,
  },
  {
    id: 'rainbow', name: '彩虹天空',
    draw: () => `<rect width="600" height="800" fill="url(#bgRain)"/>
      <circle cx="110" cy="120" r="180" fill="url(#bgGlow)"/><circle cx="110" cy="120" r="42" fill="#fff"/>
      <circle cx="420" cy="420" r="60" fill="#fff" opacity=".12"/>
      <g transform="translate(0 -150)"><g fill="none" stroke-width="28" opacity=".85"><path d="M40,700A260,260 0 0 1 560,700" stroke="#ffa4fb"/><path d="M68,700A232,232 0 0 1 532,700" stroke="#fff3a6"/><path d="M96,700A204,204 0 0 1 504,700" stroke="#48ff65"/><path d="M124,700A176,176 0 0 1 476,700" stroke="#4cffff"/></g>` +
      bgCloud(110, 720, 1.05) + bgCloud(500, 740, 1.15) + `</g>`,
  },
];

const OLD_BACKDROPS = [
  {
    id: 'sky', name: '藍天草地',
    draw: () => `<rect width="600" height="800" fill="url(#bgSky)"/>
      <circle cx="470" cy="120" r="160" fill="url(#bgGlow)"/><circle cx="470" cy="120" r="42" fill="#fff"/>
      <g fill="#fff"><circle cx="110" cy="150" r="34"/><circle cx="146" cy="136" r="42"/><circle cx="186" cy="154" r="30"/><rect x="96" y="150" width="104" height="30" rx="15"/></g>
      <path d="M0,560C120,500 260,520 360,560C460,600 540,570 600,540L600,800L0,800Z" fill="url(#bgHill1)"/>
      <path d="M0,640C150,590 300,610 420,650C500,676 560,670 600,650L600,800L0,800Z" fill="url(#bgHill2)"/>
      <path d="M0,560C120,500 260,520 360,560C460,600 540,570 600,540" fill="none" stroke="#fff" stroke-width="6" opacity=".7"/>`,
  },
  {
    id: 'pink', name: '粉紅泡泡',
    draw: () => `<rect width="600" height="800" fill="url(#bgPink)"/>
      <rect width="600" height="800" fill="url(#bgDots)" opacity=".5"/>
      <path d="M0,620L600,620L600,800L0,800Z" fill="url(#bgCheck)"/>
      <path d="M0,620L600,620" stroke="#fff" stroke-width="6"/>`,
  },
  {
    id: 'sea', name: '海底世界',
    draw: () => `<rect width="600" height="800" fill="url(#bgSea)"/>
      <path d="M60,0L180,0L340,800L200,800Z" fill="#fff" opacity=".08"/><path d="M380,0L460,0L580,800L480,800Z" fill="#fff" opacity=".07"/>
      <path d="M-20,90C120,60 240,120 380,90S560,60 640,90" fill="none" stroke="#fff" stroke-width="5" opacity=".2"/>
      <ellipse cx="300" cy="820" rx="420" ry="110" fill="#d6fff6" opacity=".8"/>
      <path d="M60,800C40,720 90,680 70,620M100,800C120,730 80,690 104,640M520,800C540,720 500,680 524,610M556,800C540,740 576,700 560,650" fill="none" stroke="#2fe07c" stroke-width="16" stroke-linecap="round"/>`,
  },
];

/* 共用漸層與貼紙白邊濾鏡 */
function dollDefs() {
  return `
  <linearGradient id="gCyan" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9fdff"/><stop offset=".45" stop-color="#4cffff"/><stop offset="1" stop-color="#16c6dc"/></linearGradient>
  <linearGradient id="gPink" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe2fd"/><stop offset=".45" stop-color="#ffa4fb"/><stop offset="1" stop-color="#ff6fee"/></linearGradient>
  <linearGradient id="gMint" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d4ffdc"/><stop offset=".45" stop-color="#48ff65"/><stop offset="1" stop-color="#14c443"/></linearGradient>
  <linearGradient id="gWing" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".9"/><stop offset=".5" stop-color="#4cffff" stop-opacity=".55"/><stop offset="1" stop-color="#ffa4fb" stop-opacity=".6"/></linearGradient>
  <radialGradient id="gBubble" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff" stop-opacity=".1"/><stop offset=".75" stop-color="#bffcff" stop-opacity=".35"/><stop offset="1" stop-color="#4cffff"/></radialGradient>
  <linearGradient id="bgSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#18b9ff"/><stop offset=".6" stop-color="#7ff4ff"/><stop offset="1" stop-color="#eaffff"/></linearGradient>
  <radialGradient id="bgGlow"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  <linearGradient id="bgHill1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a6ff96"/><stop offset="1" stop-color="#20cc52"/></linearGradient>
  <linearGradient id="bgHill2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#48ff65"/><stop offset="1" stop-color="#0d9e3e"/></linearGradient>
  <linearGradient id="bgPink" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd2fd"/><stop offset="1" stop-color="#ffa4fb"/></linearGradient>
  <pattern id="bgDots" width="36" height="36" patternUnits="userSpaceOnUse"><circle cx="9" cy="9" r="5" fill="#fff"/><circle cx="27" cy="27" r="5" fill="#fff"/></pattern>
  <pattern id="bgCheck" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="#e8ffff"/><rect width="30" height="30" fill="#4cffff"/><rect x="30" y="30" width="30" height="30" fill="#4cffff"/></pattern>
  <linearGradient id="bgSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7ff7ff"/><stop offset=".5" stop-color="#14c6e8"/><stop offset="1" stop-color="#0a7fb4"/></linearGradient>
  <linearGradient id="bgRain" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2cc7ff"/><stop offset="1" stop-color="#c9fbff"/></linearGradient>
  <pattern id="bgHalf" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r="3.5" fill="#ff7cf5"/><circle cx="18" cy="18" r="3.5" fill="#ff7cf5"/></pattern>
  <radialGradient id="bgBub" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff" stop-opacity=".05"/><stop offset=".72" stop-color="#bffcff" stop-opacity=".18"/><stop offset=".92" stop-color="#4cffff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity=".95"/></radialGradient>
  <linearGradient id="bgShine" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <filter id="sticker" x="-10%" y="-6%" width="120%" height="112%">
    <feMorphology in="SourceAlpha" operator="dilate" radius="6" result="grow"/>
    <feFlood flood-color="#ffffff"/><feComposite in2="grow" operator="in" result="outline"/>
    <feGaussianBlur in="grow" stdDeviation="6" result="blur"/><feOffset in="blur" dy="8" result="off"/>
    <feFlood flood-color="#0a6c86" flood-opacity=".28"/><feComposite in2="off" operator="in" result="shadow"/>
    <feMerge><feMergeNode in="shadow"/><feMergeNode in="outline"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>`;
}

/* 預設造型 */
const DOLL_DEFAULT = { skin: 'peach', face: 'sweet', eye: 'aqua', hair: 'long', hairColor: 'choco', top: 'cami', bottom: 'pleats', shoes: 'platform', acc: ['clip'], backdrop: 'sky' };

/* 畫出整個娃娃。opts: { prefix, viewBox, width, height, backdrop(true/false) } */
function dollSVG(state, opts = {}) {
  const p = opts.prefix || 'd';
  const find = (list, id) => list.find(o => o.id === id) || list[0];
  const skin = find(SKINS, state.skin);
  const c = { skin: skin.base, eye: find(EYE_COLORS, state.eye).base, hair: find(HAIR_COLORS, state.hairColor).base };
  const hair = find(HAIRS, state.hair);
  const top = find(TOPS, state.top);
  const bottom = find(BOTTOMS, state.bottom);
  const shoes = find(SHOES, state.shoes);
  const acc = ACCESSORIES.filter(a => (state.acc || []).includes(a.id));
  const layer = name => acc.filter(a => a.layer === name).map(a => a.draw(c)).join('');
  // 每個 id 都加上 prefix，同一頁畫很多個娃娃也不會打架
  const fix = s => s.replace(/url\(#(\w+)\)/g, `url(#${p}$1)`).replace(/ id="(\w+)"/g, ` id="${p}$1"`);

  const doll = [
    layer('back'),
    `<g transform="translate(0 ${HEAD_DROP})" stroke="${c.hair}" stroke-width="2.5" stroke-linejoin="round">${hair.back(c)}</g>`,
    drawBody(skin, !!hair.ears),
    shoes.mid ? '' : shoes.draw(c),
    top.full ? '' : bottom.draw(c),
    shoes.mid ? shoes.draw(c) : '',
    top.draw(c),
    layer('neck'),
    layer('hand'),
    `<g transform="translate(0 ${HEAD_DROP})">`,
    (FACES.find(f => f.id === state.face) || FACES[0]).draw(c, 'f'),
    layer('face'),
    // 同色描邊把瀏海和側髮之間的細縫補起來
    `<g stroke="${c.hair}" stroke-width="2.5" stroke-linejoin="round">${hair.front(c)}</g>`,
    layer('head'),
    '</g>',
  ].join('');

  const vb = opts.viewBox || '0 0 600 800';
  const size = opts.width ? ` width="${opts.width}" height="${opts.height}"` : '';
  const bg = opts.backdrop === false ? '' : find(BACKDROPS, state.backdrop).draw(c);
  return fix(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"${size}><defs>${dollDefs()}</defs>${bg}` +
    `<g transform="translate(100 0)" filter="url(#sticker)">${doll}</g>` +
    (opts.stamp ? `<rect x="426" y="748" width="160" height="38" rx="19" fill="#fff" opacity=".88"/>` +
      `<text x="506" y="774" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-size="17" font-weight="900" fill="#0a9db3" textLength="128" lengthAdjust="spacingAndGlyphs">BFF · DRESS UP</text>` : '') +
    `</svg>`);
}
