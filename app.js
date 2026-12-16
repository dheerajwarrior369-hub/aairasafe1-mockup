/* aairasafe1 — AAIRASAFE owner app. Screens. Frame (router, sheets, icons) is in fw.js. */
'use strict';
Object.assign(IC, {
  shirt: '<path d="M20.4 6.6 16 4a4 4 0 0 1-8 0L3.6 6.6a1 1 0 0 0-.5 1.2l1.2 3.4a1 1 0 0 0 1.2.6L7 11v9a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-9l1.5.8a1 1 0 0 0 1.2-.6l1.2-3.4a1 1 0 0 0-.5-1.2Z"/>',
  box: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
  award: '<circle cx="12" cy="8" r="6"/><path d="M15.5 13 17 22l-5-3-5 3 1.5-9"/>',
  ruler: '<path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.4 2.4 0 0 1 0-3.4l2.6-2.6a2.4 2.4 0 0 1 3.4 0Z"/><path d="m14.5 12.5 2-2M11.5 9.5l2-2M8.5 6.5l2-2M17.5 15.5l2-2"/>',
  send: '<path d="M12 19V5M5 12l7-7 7 7"/>',
  type: '<path d="M4 7V4h16v3M9 20h6M12 4v16"/>',
  scissors: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
});

/* ================= lookups ================= */
const inrS = n => n >= 1e5 ? '₹' + (n / 1e5).toFixed(2).replace(/\.?0+$/, '') + ' L' : n >= 1e3 ? '₹' + (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'k' : inr(n);
const B = id => BUYERS.find(b => b.id === id) || { id, name: '—', city: '', bal: 0, avg: 0 };
const PR = id => PRODUCTS.find(p => p.id === id) || PRODUCTS[0];
const GR = id => GROUPS.find(g => g.id === id);
const SKS = id => STOCK.find(s => s.id === id) || STOCK[0];
const TP = id => TECHPACKS.find(t => t.id === id);
const EQ = id => ENQS.find(e => e.id === id);
const ORD = id => ORDERS.find(o => o.id === id);
const ST = id => STAFF.find(s => s.id === id) || { id, name: '—', ini: '?', c: '#8E8E93', role: '', access: [], st: 'Left' };
const ME = 'hu';
const BIO = window.BIO || 'Face ID';
const S = { enqTab: 'New', taskTab: 'mine', tpTab: 'spec', tpView: 'front', stCat: 'Fabric', tpF: 'all', nType: 'coverall', nBrand: 'aira' };
const digits10 = ph => { const d = String(ph || '').replace(/\D/g, '').slice(-10); return d.length === 10 ? d : ''; };
function dial(ph) { const d = digits10(ph); if (!d) return hud('No phone number', 'alert'); const a = document.createElement('a'); a.href = 'tel:+91' + d; document.body.appendChild(a); a.click(); a.remove(); }
const TYPES = [['coverall', 'Coverall'], ['set', 'Shirt & Trouser'], ['jset', 'Jacket & Trouser'], ['jacket', 'Jacket'], ['shirt', 'Shirt'], ['pant', 'Pant / Trouser'], ['tshirt', 'T-Shirt'], ['gloves', 'Gloves'], ['balaclava', 'Balaclava'], ['apron', 'Apron'], ['legguard', 'Leg guard'], ['socks', 'Socks'], ['kit', 'Arc flash kit']];
const typeName = t => (TYPES.find(x => x[0] === t) || TYPES[0])[1];
const ALLMODS = ['Studio', 'Sales', 'Production', 'Money', 'Reports'];

const stockSig = s => s.qty < s.min ? 'r' : s.qty < s.min * 1.4 ? 'y' : 'g';
const buySig = b => b.avg <= 30 ? 'g' : b.avg <= 45 ? 'y' : 'r';
const recv = () => BUYERS.reduce((a, b) => a + b.bal, 0);
const lowN = () => STOCK.filter(s => stockSig(s) === 'r').length;
const floorN = () => ORDERS.filter(o => !['new', 'sent', 'done'].includes(o.stage)).length;
const draftN = () => TECHPACKS.filter(t => t.st === 'Draft').length;
const newEnq = () => ENQS.filter(e => e.st === 'New').length;
const stIdx = k => STAGES.findIndex(x => x[0] === k);
const stName = k => STAGES[stIdx(k)][1];
const prodImg = p => p.photo || (p.ph ? `assets/p/${p.ph}.jpg` : '');
const prodSketch = (p, cls = 'mini') => sketch({ col: p.col || ['#1E2A3F', '#1E2A3F'], tape: p.grp === 'hv' ? ['chest', 'arms', 'legs'] : ['tfr', 'ffw'].includes(p.grp) && /coverall|set/.test(p.type) ? ['arms', 'legs'] : p.id === 'AS-E3-S47' || p.id === 'AS-E3-C47' ? ['legs'] : [], logo: 'Chest' }, p.type, 'front', false, cls);
const thumb = (pid, cls = '') => { const p = PR(pid); return prodImg(p) ? `<span class="thumb ${cls}"><img src="${prodImg(p)}" alt=""></span>` : `<span class="thumb ${cls}" style="background:#F4F5F9">${prodSketch(p)}</span>`; };
const tpThumb = t => `<span class="thumb" style="background:#F4F5F9">${sketch(t.spec, t.type, 'front', false, 'mini')}</span>`;
const aip = '<span class="aip">' + ic('spark') + 'AI</span>';
const stPill = s => pill({ Draft: 'p', Sent: 'b', Approved: 'g', New: 'b', Quoted: 'o', Won: 'g', Lost: 'n', Accepted: 'g' }[s] || 'n', s);
const repFor = (std, fab) => REPORTS.find(r => r.std === std && r.fab === fab);
const meAv = (cls = '') => S.photo ? `<span class="avatar photo ${cls}" style="background-image:url('${photoSrc(S.photo)}');background-size:cover"></span>` : `<span class="avatar ${cls}">H</span>`;

/* ================= garment sketch (flat drawing, coloured from the spec) ================= */
const COLS = { navy: '#1E2A3F', orange: '#E8711C', 'royal blue': '#2348B8', blue: '#2348B8', red: '#C8202A', green: '#2F7D4F', yellow: '#F4C714', khaki: '#B59B6A', grey: '#8A8F98', black: '#26262A', maroon: '#7A1F2B', white: '#F4F4F2' };
const colLabel = hex => (Object.entries(COLS).find(([, v]) => v === hex) || ['custom'])[0].replace(/^\w/, c => c.toUpperCase());
/* flat technical drawing, coloured from the spec: soft silhouette, darker-shade outlines, side shading, folds */
const shade = (h, k) => { const n = parseInt(h.slice(1), 16), f = x => Math.max(0, Math.min(255, Math.round(k < 0 ? x + (255 - x) * -k : x * (1 - k)))).toString(16).padStart(2, '0'); return '#' + f(n >> 16) + f(n >> 8 & 255) + f(n & 255); };
const UP_L = 'M132 30 Q114 35 96 44 C84 52 75 80 71 110 L60 190 L85 195 L101 117';
const UP_R = 'L215 195 L240 190 L229 110 C225 80 216 52 204 44 Q186 35 168 30 Z';
const P_COV = UP_L + ' C101 150 99 180 99 205 C100 280 102 340 104 402 L143 402 L150 248 L157 402 L196 402 C198 340 200 280 201 205 C201 180 199 150 199 117 ' + UP_R;
const P_TOP = h => UP_L + ` C101 150 99 ${h - 30} 98 ${h} L202 ${h} C201 ${h - 30} 199 150 199 117 ` + UP_R;
const P_TR = 'M99 194 L201 194 C201 280 199 340 196 402 L157 402 L150 248 L143 402 L104 402 C102 340 100 280 99 194 Z';
let SKN = 0;
function sketch(sp, type, view = 'front', calls = false, cls = 'gs') {
  if (ACC[type]) return accSketch(type, sp.col[0], sp.col[1] || sp.col[0], cls);
  if (type === 'kit') return kitHood(sketch(sp, 'coverall', view, false, cls), sp.col[0]);
  const k = 'k' + (++SKN), m = sp.col[0], c = sp.col[1] || m, T = sp.tape || [], cov = type === 'coverall', hasTr = type === 'set' || type === 'jset' || type === 'pant', shirt = type === 'set' || type === 'shirt', hem = shirt ? 226 : 214, front = view === 'front';
  const ol = shade(m, .42), sl = shade(m, .22), st = `fill="none" stroke="${ol}" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"`, dash = `fill="none" stroke="${sl}" stroke-width=".7" stroke-dasharray="2 1.6"`;
  const tape = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#C8CCD2" stroke="#9CA2AB" stroke-width=".5"/><rect x="${x}" y="${y + h / 2 - .9}" width="${w}" height="1.8" fill="#E9ECEF"/>`;
  const gr = `<linearGradient id="${k}g" gradientUnits="userSpaceOnUse" x1="55" y1="0" x2="245" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".2"/><stop offset=".26" stop-color="#000" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".07"/><stop offset=".76" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient>`;
  const shadeR = `<rect x="0" y="0" width="300" height="420" fill="url(#${k}g)"/>`;
  const legTape = T.includes('legs') ? tape(90, 368, 120, 10) : '';
  const upTape = (T.includes('shoulders') ? tape(112, 33, 9, 31) + tape(179, 33, 9, 31) : '') + (T.includes('arms') ? tape(50, 100, 51, 10) + tape(199, 100, 51, 10) : '') + (T.includes('chest') ? tape(99, 108, 102, 9) : '');
  const contrast = c === m ? '' : `<path d="M0 0 H300 V54 Q150 60 0 54 Z" fill="${c}"/><rect x="50" y="182" width="42" height="20" fill="${c}"/><rect x="208" y="182" width="42" height="20" fill="${c}"/>` + (type === 'jset' ? `<rect x="90" y="${hem - 11}" width="120" height="11" fill="${c}"/>` : '');
  const folds = `<g fill="none" stroke="${ol}" stroke-opacity=".28" stroke-width=".8" stroke-linecap="round"><path d="M66 142 Q75 148 88 143"/><path d="M212 143 Q225 148 234 142"/><path d="M74 72 Q80 86 78 98"/><path d="M226 72 Q220 86 222 98"/></g>`;
  const legFolds = `<g fill="none" stroke="${ol}" stroke-opacity=".28" stroke-width=".8" stroke-linecap="round"><path d="M112 300 Q123 306 138 301"/><path d="M162 301 Q177 306 188 300"/><path d="M141 254 Q146 266 147 284"/><path d="M159 254 Q154 266 153 284"/></g>`;
  const logoF = sp.logo && !/^none/i.test(sp.logo), logoB = logoF && /back/i.test(sp.logo);
  let det = '';
  /* collar */
  if (cov || !front) det += `<path d="M131 32 L130 19 Q150 13 170 19 L169 32 Q150 27 131 32 Z" fill="${m}" ${st}/><path d="M131 26 Q150 21 169 26" ${dash}/>`;
  else det += `<path d="M150 30 L131 18 L124 31 L140 47 Z" fill="${c === m ? m : m}" ${st}/><path d="M150 30 L169 18 L176 31 L160 47 Z" fill="${m}" ${st}/>`;
  if (front) {
    det += `<path d="M150 31 V${cov ? 242 : hem}" ${st}/><path d="M155.5 32 V${cov ? 238 : hem - 2}" ${dash}/>`;
    if (!cov) det += [52, 82, 112, 142, 172, 202].filter(y => y < hem - 6).map(y => `<circle cx="152.7" cy="${y}" r="1.5" fill="${ol}"/>`).join('');
    det += [110, 158].map(x => `<path d="M${x + 2} 76 H${x + 30} V103 H${x + 2} Z" fill="${m}" ${st}/><path d="M${x + 16} 82 V103" ${dash}/><path d="M${x} 69 H${x + 34} V80 Q${x + 17} 84 ${x} 80 Z" fill="${m}" ${st}/><path d="M${x + 1.5} 77 Q${x + 17} 80.5 ${x + 32.5} 77" ${dash}/><circle cx="${x + 17}" cy="79" r="1.4" fill="${ol}"/>`).join('');
    if (logoF) det += `<rect x="165" y="57" width="22" height="8" rx="1.5" fill="#fff" stroke="${ol}" stroke-width=".6"/><rect x="169" y="60" width="14" height="2" rx="1" fill="#E3141B"/>`;
  } else {
    det += `<path d="M98 58 Q150 64 202 58" ${st}/><path d="M98 61.5 Q150 67.5 202 61.5" ${dash}/>`;
    if (logoB) det += `<rect x="122" y="80" width="56" height="17" rx="2" fill="#fff" stroke="${ol}" stroke-width=".6"/><rect x="130" y="86.5" width="40" height="4" rx="2" fill="#E3141B"/>`;
  }
  /* cuffs */
  det += `<path d="M61.5 182 L86 186.5" ${st}/><path d="M214 186.5 L238.5 182" ${st}/><circle cx="80" cy="191" r="1.4" fill="${ol}"/><circle cx="220" cy="191" r="1.4" fill="${ol}"/>`;
  if (cov) {
    det += `<path d="M99.5 202 Q150 207 200.5 202" ${st}/><path d="M100 205.5 Q150 210.5 200 205.5" ${dash}/><g stroke="${ol}" stroke-opacity=".5" stroke-width=".7">${[104, 108, 112, 188, 192, 196].map(x => `<path d="M${x} 198 V208"/>`).join('')}</g>`;
    det += front ? `<path d="M104 214 L111 238" ${st}/><path d="M196 214 L189 238" ${st}/><path d="M185 262 H200 V304 H185 Z" fill="${m}" ${st}/><path d="M184 257 H201 V268 Q192.5 271 184 268 Z" fill="${m}" ${st}/>` : `<path d="M112 228 H138 V256 H112 Z" ${st}/><path d="M162 228 H188 V256 H162 Z" ${st}/>`;
    det += `<path d="M105 396 H143 M157 396 H195" ${dash}/>`;
  } else det += `<path d="M98.5 ${hem - 6} H201.5" ${dash}/>`;
  let tr = '';
  if (hasTr) {
    const pf = type === 'jset' ? c : m;
    const cargo = [100.5, 184.5].map(x => `<path d="M${x} 262 H${x + 15} V304 H${x} Z" fill="${pf}" ${st}/><path d="M${x - 1} 257 H${x + 16} V268 Q${x + 7.5} 271 ${x - 1} 268 Z" fill="${pf}" ${st}/>`).join('');
    tr = `<clipPath id="${k}t"><path d="${P_TR}"/></clipPath><path d="${P_TR}" fill="${m}"/><g clip-path="url(#${k}t)">${legTape}${legFolds}${shadeR}</g><path d="${P_TR}" ${st} stroke-width="1.2"/><path d="M150 ${hem} V246" ${st}/>${front ? cargo : ''}<path d="M105 396 H143 M157 396 H195" ${dash}/>`;
  }
  if (type === 'pant') return `<svg class="${cls}" viewBox="80 186 140 222" xmlns="http://www.w3.org/2000/svg"><defs>${gr}</defs>${tr}<path d="M99 194 H201 L201.2 207 H98.8 Z" fill="${m}" ${st}/><path d="M100 203 H200" ${dash}/>${[112, 136, 164, 188].map(x => `<rect x="${x - 2}" y="193" width="4" height="15" rx="1" fill="${m}" stroke="${ol}" stroke-width=".7"/>`).join('')}<circle cx="150" cy="200" r="2" fill="${ol}"/></svg>`;
  const topP = cov ? P_COV : P_TOP(hem);
  let cl = '';
  if (calls && front) {
    const pts = [[150, 16], [150, 160], [126, 90]];
    if (T.length) pts.push(T.includes('arms') ? [62, 105] : T.includes('shoulders') ? [116, 48] : T.includes('chest') ? [180, 112] : [125, 373]);
    pts.push([66, 194]);
    if (hasTr || cov) pts.push([192, 284]);
    if (logoF) pts.push([176, 50]);
    cl = pts.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="7.5" fill="#E3141B" stroke="#fff" stroke-width="1.4"/><text x="${x}" y="${y + 3}" font-size="9" font-weight="700" text-anchor="middle" fill="#fff" font-family="Arial">${i + 1}</text>`).join('');
  }
  const vb = type === 'jacket' ? '44 6 212 212' : type === 'shirt' ? '44 6 212 224' : '44 6 212 404';
  return `<svg class="${cls}" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg"><defs>${gr}</defs>${tr}<clipPath id="${k}"><path d="${topP}"/></clipPath><path d="${topP}" fill="${m}"/><g clip-path="url(#${k})">${contrast}${upTape}${cov ? legTape + legFolds : ''}${folds}${shadeR}</g><path d="${topP}" ${st} stroke-width="1.2"/>${det}${cl}</svg>`;
}
/* accessories: flat drawings in the same style as the garment sketch */
const ACC = { tshirt: 1, gloves: 1, balaclava: 1, apron: 1, legguard: 1, socks: 1 };
function accSketch(type, m, c, cls) {
  const k = 'a' + (++SKN), ol = shade(m, .42), sl = shade(m, .22), dk = shade(m, .16);
  const st = `fill="none" stroke="${ol}" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round"`, dash = `fill="none" stroke="${sl}" stroke-width=".8" stroke-dasharray="2.2 1.8"`;
  const grd = `<linearGradient id="${k}"><stop offset="0" stop-color="#000" stop-opacity=".18"/><stop offset=".3" stop-color="#000" stop-opacity="0"/><stop offset=".55" stop-color="#fff" stop-opacity=".1"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></linearGradient>`;
  const sh = (d, f = m) => `<path d="${d}" fill="${f}"/><path d="${d}" fill="url(#${k})"/><path d="${d}" ${st}/>`;
  const logo = (x, y) => `<rect x="${x}" y="${y}" width="22" height="8" rx="1.5" fill="#fff" stroke="${ol}" stroke-width=".6"/><rect x="${x + 4}" y="${y + 3}" width="14" height="2" rx="1" fill="#E3141B"/>`;
  let vb = '0 0 300 300', b = '';
  if (type === 'tshirt') {
    vb = '40 22 220 266';
    b = sh('M112 34 Q150 52 188 34 L248 64 L230 122 L204 112 L204 276 Q150 282 96 276 L96 112 L70 122 L52 64 Z') + `<path d="M112 34 Q150 66 188 34" fill="none" stroke="${dk}" stroke-width="7"/><path d="M112 34 Q150 66 188 34" ${st}/><path d="M117 41 Q150 70 183 41" ${dash}/><path d="M73 114 L96 104.5 M204 104.5 L227 114" ${dash}/><path d="M98 268 Q150 274 202 268" ${dash}/><path d="M96 112 V140 M204 112 V140" fill="none" stroke="${ol}" stroke-opacity=".3" stroke-width=".8"/>` + logo(160, 78);
  } else if (type === 'gloves') {
    vb = '26 18 248 240';
    const g = 'M54 250 L64 168 Q48 150 44 128 L32 96 Q29 84 39 82 Q48 81 52 92 L62 116 L60 52 Q60 42 69 42 Q78 42 78 52 L80 104 L82 38 Q82 28 91 28 Q100 28 100 38 L101 102 L106 44 Q107 35 115 35 Q124 36 123 45 L120 106 L127 62 Q129 53 136 54 Q144 56 142 64 L136 168 L150 250 Z';
    const one = sh(g) + `<path d="M64 168 Q100 174 136 168" fill="none" stroke="${ol}" stroke-width="1"/><path d="M60 182 Q100 188 140 182" ${dash}/><path d="M80 104 V128 M101 102 V128 M120 106 V128" fill="none" stroke="${ol}" stroke-opacity=".35" stroke-width=".8"/><path d="M57 240 Q102 246 147 240" ${dash}/>`;
    b = `<g transform="translate(-8 0)">${one}</g><g transform="translate(308 0) scale(-1 1)">${one}</g>`;
  } else if (type === 'balaclava') {
    vb = '22 12 256 278';
    b = sh('M150 20 Q225 20 232 110 L236 200 Q250 230 270 250 L270 285 L30 285 L30 250 Q50 230 64 200 L68 110 Q75 20 150 20 Z') + `<path d="M150 78 Q195 78 196 130 Q196 190 150 196 Q104 190 104 130 Q105 78 150 78 Z" fill="#EEF0F4" ${st.replace('fill="none" ', '')}/><path d="M150 70 Q203 70 204 130 Q204 198 150 204 Q96 198 96 130 Q97 70 150 70 Z" ${dash}/><path d="M150 22 V70" ${dash}/><path d="M36 262 Q150 250 264 262" ${dash}/><path d="M70 120 Q76 170 90 200 M230 120 Q224 170 210 200" fill="none" stroke="${ol}" stroke-opacity=".25" stroke-width=".8"/>`;
  } else if (type === 'apron') {
    vb = '22 -6 256 356';
    b = `<path d="M114 32 Q150 -14 186 32" fill="none" stroke="${ol}" stroke-width="7.5"/><path d="M114 32 Q150 -14 186 32" fill="none" stroke="${m}" stroke-width="5"/><path d="M70 124 L30 178 M230 124 L270 178" fill="none" stroke="${ol}" stroke-width="6.5" stroke-linecap="round"/><path d="M70 124 L30 178 M230 124 L270 178" fill="none" stroke="${m}" stroke-width="4" stroke-linecap="round"/>` + sh('M110 30 H190 V110 Q215 112 232 118 L240 340 Q150 348 60 340 L68 118 Q85 112 110 110 Z') + `<path d="M115 35 H185 V112 M115 35 V112" ${dash}/><path d="M66 333 Q150 341 234 333" ${dash}/><path d="M118 186 H182 V238 H118 Z" fill="${m}" ${st}/><path d="M118 194 H182" ${dash}/><path d="M150 194 V238" ${dash}/>` + logo(139, 60);
  } else if (type === 'legguard') {
    vb = '40 20 256 248';
    const strap = y => `<rect x="62" y="${y}" width="76" height="11" rx="2" fill="${c === m ? dk : c}" stroke="${ol}" stroke-width=".8"/><rect x="121" y="${y + 1.5}" width="9" height="8" rx="1" fill="#C8CCD2" stroke="#8D939B" stroke-width=".6"/>`;
    const one = sh('M70 30 H130 L128 186 Q156 206 166 258 L58 258 Q56 214 72 186 Z') + `<path d="M70 38 H130" ${dash}/>${strap(70)}${strap(140)}<path d="M64 250 Q112 244 160 250" ${dash}/>`;
    b = one + `<g transform="translate(120 0)">${one}</g>`;
  } else if (type === 'socks') {
    vb = '52 12 214 276';
    const s1 = 'M96 22 H146 V168 Q146 196 168 206 L212 222 Q236 232 226 254 Q216 274 192 266 L118 246 Q92 238 94 206 Z';
    const one = f => sh(s1, f) + `<path d="M96 22 H146 V46 H96 Z" fill="${dk}" ${st}/><path d="M104 22 V46 M112 22 V46 M120 22 V46 M128 22 V46 M136 22 V46" fill="none" stroke="${ol}" stroke-opacity=".35" stroke-width=".8"/><path d="M200 226 Q190 246 204 266" ${dash}/><path d="M146 186 Q126 196 112 240" fill="none" stroke="${ol}" stroke-opacity=".25" stroke-width=".8"/>`;
    b = `<g transform="translate(-36 10)">${one(shade(m, .1))}</g>${one(m)}`;
  }
  return `<svg class="${cls}" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg"><defs>${grd}</defs>${b}</svg>`;
}
function kitHood(svg, m) {
  const ol = shade(m, .42), sl = shade(m, .22);
  const hood = `<path d="M150 -66 Q206 -66 211 -8 L216 46 Q182 56 150 56 Q118 56 84 46 L89 -8 Q94 -66 150 -66 Z" fill="${m}" stroke="${ol}" stroke-width="1.2"/><path d="M150 -60 Q200 -60 204 -8 L208 40" fill="none" stroke="${sl}" stroke-width=".8" stroke-dasharray="2.2 1.8"/><path d="M108 -36 Q150 -46 192 -36 L194 12 Q150 22 106 12 Z" fill="#2E3A34" stroke="${ol}" stroke-width="1"/><path d="M118 -29 Q142 -35 166 -32 L164 -22 Q140 -25 120 -20 Z" fill="#fff" opacity=".2"/>`;
  return svg.replace(/viewBox="[^"]*"/, 'viewBox="44 -74 212 484"').replace(/<\/svg>$/, hood + '</svg>');
}
const calloutText = (sp, type) => {
  const T = sp.tape || [], l = [['Collar', type === 'coverall' ? 'Stand collar, 2-ply' : 'Shirt collar with stand'], ['Closure', sp.closure], ['Chest pockets', sp.pockets]];
  if (T.length) l.push(['Reflective tape', tapeText(T)]);
  l.push(['Cuffs', sp.col[1] && sp.col[1] !== sp.col[0] ? `${colLabel(sp.col[1])} contrast cuff, press button` : 'Cuff with press button']);
  if (type !== 'jacket') l.push(['Cargo / side pockets', type === 'coverall' ? '2 side + leg pocket' : 'Cargo pocket with flap']);
  if (sp.logo && !/^none/i.test(sp.logo)) l.push(['Logo', sp.logo]);
  return l;
};
const tapeText = T => T.length ? '50 mm FR reflective on ' + T.join(', ') : 'No tape';

/* ================= the AI: reads the buyer's words and fills the spec ================= */
const FAB_BY = { 470: 'f-470', 350: 'f-t35', 150: 'f-ifr' };
function defSpec(type) {
  return { fabric: SKS('f-t24').name, fab: 'f-t24', comp: '100% cotton, FR treated', gsm: 240, weave: 'Drill', fr: 'Treated', col: [COLS.navy, COLS.navy], colName: 'Navy', tape: type === 'coverall' ? ['chest', 'arms', 'legs'] : ['arms', 'legs'], closure: type === 'coverall' ? 'Brass zip under flap' : 'Concealed press buttons', pockets: type === 'coverall' ? '2 chest, 2 side, 1 back' : '2 chest flap pockets', extra: 'FR thread throughout', stds: [['EN ISO 11612', 'A1 B1 C1']], sizes: type, qty: 50, logo: 'Aairasafe logo · left chest' };
}
function aiRead(text, sp, type) {
  const t = ' ' + text.toLowerCase() + ' ', ch = new Set(), set = (f, v) => { sp[f] = v; ch.add(f); };
  const addStd = (s, lvl) => { const e = sp.stds.find(x => x[0] === s); if (e) { if (lvl && e[1] !== lvl) e[1] = lvl; } else sp.stds.push([s, lvl || '—']); ch.add('stds'); };
  if (/coverall|boiler ?suit|overall/.test(t)) type = 'coverall'; else if (/jacket/.test(t) && /trouser|pant/.test(t)) type = 'jset'; else if (/shirt/.test(t)) type = 'set'; else if (/jacket/.test(t)) type = 'jacket';
  const setFab = id => { const s = SKS(id); set('fab', id); set('fabric', s.name); };
  const g = t.match(/(\d{3})\s*gsm/), gsm = g ? +g[1] : null;
  if (gsm) set('gsm', gsm);
  const calM = t.match(/(\d{1,2}(?:\.\d)?)\s*cal/), hrc = t.match(/(?:hrc|cat(?:egory)?)\s*-?\s*(\d)/);
  if (calM || /arc ?flash|\barc\b|hrc/.test(t)) {
    const cal = calM ? +calM[1] : hrc ? [0, 4, 8, 25, 40][+hrc[1]] : 8, cat = cal >= 40 ? 4 : cal >= 25 ? 3 : cal >= 8 ? 2 : 1;
    setFab('f-moda'); set('comp', 'Inherent FR Moda blend'); set('fr', 'Inherent'); set('weave', 'Twill'); if (!gsm) set('gsm', 240);
    sp.stds = sp.stds.filter(x => x[0] !== 'EN ISO 11612' || /11612/.test(t));
    addStd('IEC 61482-2', `ATPV ${cal} cal/cm²`); addStd('NFPA 70E', `PPE Cat ${cat}`);
  }
  if (/ifr|inherent|93\/5\/2|aramid|nomex/.test(t) && !calM) { setFab('f-ifr'); set('comp', '93% meta-aramid, 5% para-aramid, 2% antistatic'); set('fr', 'Inherent'); set('weave', 'Plain'); if (!gsm) set('gsm', 150); addStd('EN ISO 11612', 'A1 B1 C1'); addStd('EN 1149-5', 'Anti-static'); }
  if (/treated|proban|fr cotton/.test(t)) { setFab(gsm >= 330 ? 'f-t35' : 'f-t24'); set('comp', '100% cotton, FR treated'); set('fr', 'Treated'); if (!gsm) set('gsm', 240); }
  if (/\be3\b|molten|melting|foundry|steel|smelter/.test(t)) { if (!gsm) { set('gsm', 470); } if (!/ifr|aramid|arc/.test(t)) { setFab('f-470'); set('comp', '100% cotton, durable FR finish'); set('weave', '3/1 twill'); set('fr', 'Treated (durable)'); } addStd('EN ISO 11612', 'A1 B1 C1 E3 F1'); }
  if (/weld/.test(t)) addStd('EN ISO 11611', 'Class 2');
  if (/anti-?static/.test(t)) addStd('EN 1149-5', 'Anti-static');
  if (/hi-?vis|high vis/.test(t)) addStd('EN ISO 20471', 'Class 2');
  if (/basic cotton|non[- ]?fr|plain cotton/.test(t)) { setFab('f-cot'); set('comp', '100% cotton'); set('fr', 'Not FR'); sp.stds = []; ch.add('stds'); }
  else if (gsm && FAB_BY[gsm] && !ch.has('fab')) { setFab(FAB_BY[gsm]); if (gsm === 470) { set('comp', '100% cotton, durable FR finish'); set('weave', '3/1 twill'); } }
  Object.keys(STDS).forEach(s => { if (t.replace(/\s/g, '').includes(s.toLowerCase().replace(/\s/g, '')) && !sp.stds.some(x => x[0] === s)) addStd(s); });
  /* colours, in the order the buyer wrote them */
  const found = Object.keys(COLS).filter(n => n !== 'blue' || !t.includes('royal blue')).map(n => [n, t.search(new RegExp('\\b' + n + '\\b'))]).filter(x => x[1] >= 0).sort((a, b) => a[1] - b[1]).map(x => x[0]);
  if (found.length) { const a = found[0], b = found[1] || found[0]; sp.col = [COLS[a], COLS[b]]; set('colName', [...new Set([a, b])].map(x => x.replace(/^\w/, c => c.toUpperCase())).join(' / ')); }
  /* reflective tape */
  if (/no (reflective|tape)|without tape/.test(t)) set('tape', []);
  else if (/reflective|tape|retro/.test(t)) {
    const i0 = t.search(/reflective|tape|retro/), seg = t.slice(Math.max(0, t.lastIndexOf(',', i0) + 1), (t.indexOf(',', i0) + 1 || t.length + 1) - 1);
    const w = ['chest', 'arms', 'legs', 'shoulders'].filter(p => seg.includes(p.slice(0, -1)) || (p === 'arms' && /sleeve/.test(seg)) || (p === 'legs' && /trouser bottom|leg/.test(seg)));
    set('tape', [...new Set([...(/add|also|and/.test(t) && ch.size === 0 ? sp.tape : []), ...(w.length ? w : ['chest', 'arms', 'legs'])])]);
    if (/vertical/.test(seg) && !sp.tape.includes('shoulders')) sp.tape.push('shoulders');
  }
  if (/\bzip/.test(t)) set('closure', 'Brass zip under flap'); else if (/velcro|hook/.test(t)) set('closure', 'FR hook & loop under flap'); else if (/button/.test(t)) set('closure', 'Concealed press buttons');
  const pk = t.match(/(\d+)\s*pockets?/); if (pk) set('pockets', `${pk[1]} pockets`);
  const q = t.match(/(\d{1,5})\s*(nos|pcs|sets|pieces|set|no)\b/); if (q) set('qty', +q[1]);
  if (/no brand|without brand|no logo|plain/.test(t)) { set('logo', 'None'); ch.add('brand'); }
  else if (/(company|their|buyer|client|customer)'?s? logo|with .{0,20}logo/.test(t)) set('logo', 'Buyer logo · left chest' + (/back/.test(t) ? ' + back' : ''));
  else if (/logo.{0,12}back|back.{0,12}logo/.test(t)) set('logo', (sp.logo && !/^none/i.test(sp.logo) ? sp.logo.split(' + ')[0] : 'Aairasafe logo · left chest') + ' + back');
  return { sp, type, ch: [...ch] };
}
const tpName = (sp, type) => sp.stds.some(s => s[0] === 'IEC 61482-2') ? `Arc Flash ${typeName(type)} ${(sp.stds.find(s => s[0] === 'IEC 61482-2')[1].match(/[\d.]+/) || [8])[0]} cal` : `${sp.fr === 'Inherent' ? 'IFR' : sp.fr === 'Not FR' ? 'Cotton' : /E3/.test(JSON.stringify(sp.stds)) ? 'E3' : 'Treated FR'} ${typeName(type)} ${sp.gsm} GSM`;

/* sizes, BOM, costing */
const SZ = {
  top: ['Coverall (cm)', ['S', 'M', 'L', 'XL', '2XL', '3XL'], [['Chest', 108, 116, 124, 132, 140, 148], ['Length', 152, 156, 160, 164, 168, 172], ['Sleeve', 58, 60, 62, 64, 66, 68]]],
  shirt: ['Shirt (cm)', ['S', 'M', 'L', 'XL', '2XL', '3XL'], [['Chest', 104, 112, 120, 128, 136, 144], ['Length', 74, 76, 78, 80, 82, 84], ['Sleeve', 60, 62, 64, 65, 66, 67]]],
  jacket: ['Jacket (cm)', ['S', 'M', 'L', 'XL', '2XL', '3XL'], [['Chest', 110, 118, 126, 134, 142, 150], ['Length', 70, 72, 74, 76, 78, 80], ['Sleeve', 61, 63, 65, 66, 67, 68]]],
  trouser: ['Trouser (inch)', ['30', '32', '34', '36', '38', '40', '42'], [['Waist', 30, 32, 34, 36, 38, 40, 42], ['Hip', 40, 42, 44, 46, 48, 50, 52], ['Outseam', 40, 41, 41, 42, 42, 43, 43]]],
};
const sizesFor = type => ({ coverall: [SZ.top], set: [SZ.shirt, SZ.trouser], jset: [SZ.jacket, SZ.trouser], jacket: [SZ.jacket] }[type]);
const szTable = ([h, cols, rows], tol) => `<table><tr><th>${h}</th>${cols.map(c => `<th>${c}</th>`).join('')}${tol ? '<th>Tol ±</th>' : ''}</tr>${rows.map(r => `<tr>${r.map(v => `<td>${v}</td>`).join('')}${tol ? `<td>${/inch/.test(h) ? '0.5' : '1.5'}</td>` : ''}</tr>`).join('')}</table>`;
function bom(tp) {
  const sp = tp.spec, f = SKS(sp.fab), T = sp.tape || [], fm = { coverall: 3.2, set: 3.1, jset: 3.4, jacket: 2.0 }[tp.type], two = sp.col[1] && sp.col[1] !== sp.col[0];
  const r = [['Main fabric', `${f.name} · ${colLabel(sp.col[0])}`, two ? fm - 0.5 : fm, 'm', f.rate]];
  if (two) r.push(['Contrast fabric', `Same fabric · ${colLabel(sp.col[1])}`, 0.5, 'm', f.rate]);
  r.push(['Thread', sp.fr === 'Not FR' ? 'Poly-cotton Tex 40' : 'Meta-aramid Tex 40 (FR)', 0.05, 'cone', sp.fr === 'Not FR' ? 180 : 1450]);
  if (/zip/i.test(sp.closure)) r.push(['Zip', 'Brass 5 no., under flap', 1, 'pc', 46]); else r.push(['Press buttons', 'Brass, concealed', tp.type === 'coverall' ? 7 : 10, 'pcs', 3]);
  if (tp.type === 'set' || tp.type === 'jset') r.push(['Trouser fly zip', 'Brass 4 no.', 1, 'pc', 18]);
  const tm = T.reduce((a, p) => a + ({ chest: 1.1, arms: 0.7, legs: 1.0, shoulders: 0.8 }[p] || 0), 0);
  if (tm) r.push(['Reflective tape', `50 mm FR · ${T.join(', ')}`, +tm.toFixed(1), 'm', 38]);
  r.push(['Labels', 'Main, size, care, standard', 4, 'pcs', 2.5]);
  if (sp.logo && !/^none/i.test(sp.logo)) r.push(['Logo embroidery', sp.logo, /back/i.test(sp.logo) ? 2 : 1, 'pcs', 18]);
  r.push(['Packing', 'Poly bag + carton share', 1, 'set', 9]);
  r.push(['Making', 'Cut, stitch, tape, finish, QC', 1, 'pc', { coverall: 170, set: 190, jset: 240, jacket: 150 }[tp.type]]);
  return r;
}
const bomCost = tp => bom(tp).reduce((a, x) => a + x[2] * x[4], 0);
function guessProd(tp) {
  if (tp.prod) return tp.prod;
  const set = tp.type !== 'coverall', f = tp.spec.fab;
  return { 'f-470': set ? 'AS-E3-S47' : 'AS-E3-C47', 'f-t35': set ? 'AS-TFR-S35' : 'AS-TFR-C35', 'f-t24': set ? 'AS-TFR-S24' : 'AS-TFR-C24', 'f-moda': set ? 'AS-AF-S08' : 'AS-AF-C08', 'f-ifr': set ? 'AS-IFR-SA' : 'AS-IFR-CA', 'f-cot': 'AS-CC-001' }[f] || 'AS-TFR-C24';
}
const tpPrice = tp => { const q = QUOTES.find(x => x.tp === tp.id); return q ? q.items[0][2] : PR(guessProd(tp)).price; };
const noRep = tp => tp.spec.stds.filter(([s]) => !repFor(s, tp.spec.fab));
const careText = sp => sp.fr === 'Inherent' ? 'Wash at up to 75 °C. No bleach. Tumble dry low. The FR is in the fibre and does not wash out.' : sp.fr === 'Not FR' ? 'Wash at 40 °C. No bleach. This garment is not flame resistant.' : 'Wash at up to 60 °C. No bleach, no fabric softener. Tumble dry low. Do not starch.';

/* ================= actions ================= */
const ACT = {
  back: a => { const t = HIST[HIST.length - 1]; BACKNAV = true; nav(t ? t.p : a.dataset.def); },
  set: a => { S[a.dataset.k] = isNaN(a.dataset.v) || a.dataset.v === '' ? a.dataset.v : +a.dataset.v; refresh(); },
  closeOv: () => closeOv(),
  export: a => actionSheet('Export', [['PDF', () => nav('/doc/report/' + a.dataset.key), '', 'pdf'], ['Excel (.xlsx)', () => hud('Excel saved<br><small style="font-weight:400;color:var(--l2)">with AAIRASAFE logo, date & time</small>', 'table'), '', 'table']]),
  share: () => sendPDF('share'),
  waDoc: () => sendPDF('wa'),
  pdfSave: () => sendPDF('save'),
  call: a => dial(a.dataset.ph), wa: a => { const d = digits10(a.dataset.ph); if (!d) return hud('No phone number', 'alert'); window.open('https://wa.me/91' + d, '_blank'); },
  signout: () => nav('/login'),
  login: () => { nav('/'); setTimeout(() => hud('Welcome back'), 450); },
  bio: () => ACT.login(),
  tog: a => { a.classList.toggle('on'); const { uid, m } = a.dataset; if (uid) { const u = ST(uid); u.access = a.classList.contains('on') ? [...new Set([...u.access, m])] : u.access.filter(x => x !== m); } },
  doneTask: a => { const t = TASKS.find(x => x.id === a.dataset.id); t.done = !t.done; a.classList.toggle('on', t.done); setTimeout(refresh, 350); if (t.done) hud('Done'); },
  photo: () => photoSheet('Profile photo', src => { if (src) S.photo = src; refresh(); hud('Photo updated', 'camera'); }),
  staffLeft: a => actionSheet(`${ST(a.dataset.id).name} has left?`, [['Sign out the phone and block login', () => { ST(a.dataset.id).st = 'Left'; refresh(); hud('Signed out', 'out'); }, 'red', 'out']]),
  pickType: a => { S.nType = a.dataset.v; refresh(); },
  nPhoto: () => actionSheet('Garment photo', [['Take Photo', () => getPhoto('camera', s => { S.nPhoto = s; refresh(); }), '', 'camera'], ['Choose from Gallery', () => getPhoto('gallery', s => { S.nPhoto = s; refresh(); }), '', 'image'], ['Use sample photo (E3 set)', () => { S.nPhoto = 'assets/p/set-e3.jpg'; S.nType = 'jset'; refresh(); }, '', 'shirt']]),
  /* draft a new tech pack with AI */
  aiDraft: () => {
    const text = ($('#n-text') && $('#n-text').value.trim()) || '';
    if (!text && !S.nPhoto) return hud('Add a photo or a few words', 'alert');
    const steps = [['Reading the photo and the buyer’s words', S.nPhoto ? 'Garment, colours, tape, pockets' : 'No photo — using the words'], ['Choosing fabric from your stock', 'Matches GSM, FR type and hazard'], ['Matching standards to test reports', '“Tested as per” only with a report'], ['Size chart, BOM and costing', 'Your standard charts · rates from stock'], ['Writing the TDS and the tech pack', '2 pages each']];
    const draw = n => `<div class="sheet-h"><span></span><b>AI is drafting</b><span></span></div><div class="aiwork"><div class="orb ${n >= steps.length ? 'stop' : ''}"><i>${ic(n >= steps.length ? 'check' : 'spark')}</i></div>${steps.map(([a, b], i) => `<div class="aistep ${i < n ? 'ok' : i === n ? 'on' : ''}"><i>${ic(i < n ? 'check' : 'spark')}</i><div>${a}<small>${b}</small></div></div>`).join('')}</div>`;
    sheet(draw(0)); let n = 0;
    const tick = setInterval(() => { n++; setSheet(draw(n)); if (n >= steps.length) { clearInterval(tick); setTimeout(() => finishDraft(text), 450); } }, 520);
  },
  /* edit one field */
  tpEdit: a => { S.tpEditF = a.dataset.f; S.colTouched = false; sheet(editSheet()); setTimeout(() => $('#te-v') && $('#te-v').focus(), 420); },
  tpSave: () => { const tp = TP(S.tpId), f = S.tpEditF, v = $('#te-v').value.trim(); if (!v) return closeOv(); if (f === 'name') tp.name = v; else if (f === 'qty' || f === 'gsm') tp.spec[f] = +v || tp.spec[f]; else tp.spec[f] = v; mine(tp, f); closeOv(); refresh(); hud('Saved'); },
  tpType: a => { const tp = TP(S.tpId); tp.type = a.dataset.v; tp.spec.sizes = tp.type; mine(tp, 'type'); closeOv(); refresh(); },
  tpFab: a => { const tp = TP(S.tpId), s = SKS(a.dataset.v); tp.spec.fab = s.id; tp.spec.fabric = s.name; mine(tp, 'fab'); closeOv(); refresh(); hud('Fabric changed · cost updated'); },
  tpCol: a => { const tp = TP(S.tpId), w = +a.dataset.w; tp.spec.col[w] = COLS[a.dataset.c]; if (w === 0 && !S.colTouched) tp.spec.col[1] = COLS[a.dataset.c]; S.colTouched = w === 1 || S.colTouched; tp.spec.colName = [...new Set(tp.spec.col.map(colLabel))].join(' / '); mine(tp, 'colName'); setSheet(editSheet()); refresh(); },
  tpTape: a => { const tp = TP(S.tpId), p = a.dataset.v, T = tp.spec.tape; tp.spec.tape = T.includes(p) ? T.filter(x => x !== p) : [...T, p]; mine(tp, 'tape'); setSheet(editSheet()); refresh(); },
  tpStdAdd: () => { const tp = TP(S.tpId); actionSheet('Add standard', Object.keys(STDS).filter(s => !tp.spec.stds.some(x => x[0] === s)).map(s => [`${s} · ${STDS[s][0]}`, () => { tp.spec.stds.push([s, '—']); refresh(); hud('Added'); }])); },
  tpStdDel: a => { const tp = TP(S.tpId); tp.spec.stds = tp.spec.stds.filter(x => x[0] !== a.dataset.s); refresh(); hud('Removed'); },
  tpBrand: a => { const tp = TP(S.tpId); tp.brand = a.dataset.v; refresh(); },
  tpApprove: () => { const tp = TP(S.tpId); tp.st = 'Approved'; refresh(); banner('Tech pack approved', `${tp.id} · Rev ${String(tp.rev).padStart(2, '0')} · sent to the floor`); },
  tpRev: () => { const tp = TP(S.tpId); tp.rev++; tp.st = 'Draft'; tp.date = TODAY; refresh(); hud(`Saved as Rev ${String(tp.rev).padStart(2, '0')}`); },
  tpCopy: () => { const tp = TP(S.tpId), id = nextTP(); TECHPACKS.unshift({ ...JSON.parse(JSON.stringify(tp)), id, rev: 1, st: 'Draft', date: TODAY, b: null }); navR('/tp/' + id); hud('Copied'); },
  tpDocs: () => { const tp = TP(S.tpId); actionSheet('Make document', [['TDS · for the buyer', () => nav('/doc/tds/' + tp.id), '', 'file'], ['Tech pack · for the factory', () => nav('/doc/tpk/' + tp.id), '', 'scissors'], ['Quotation from this', () => nav('/s/quote/new?tp=' + tp.id), '', 'rupee']]); },
  ask: a => { const i = $('#ask-in'); if (a.dataset.q) i.value = a.dataset.q; askAI(i.value.trim()); },
  /* sales */
  saveEnq: () => { const t = $('#e-text').value.trim(); if (!t) return hud('Write what the buyer wants', 'alert'); const id = 'EQ-' + (119 + ENQS.length - 5), r = aiRead(t, defSpec('coverall'), 'coverall'); ENQS.unshift({ id, b: S.eBuyer || 'b5', t, qty: r.sp.qty, unit: r.type === 'coverall' ? 'nos' : 'sets', need: $('#e-need').value || '—', st: 'New', date: TODAY, src: S.eSrc || 'WhatsApp' }); navR('/s/enq/' + id); hud('Enquiry saved'); },
  enqStage: a => { const e = EQ(a.dataset.id); e.st = a.dataset.s; refresh(); hud(e.st); },
  saveQuote: () => { const id = 'QT-0' + (413 + QUOTES.length - 3), qty = +$('#q-qty').value || 1, rate = +$('#q-rate').value || PR(S.qProd).price, gst = parseFloat($('#q-gst').value); QUOTES.unshift({ id, b: S.qBuyer, date: TODAY, items: [[S.qProd, qty, rate, isNaN(gst) ? PR(S.qProd).gst : gst]], st: 'Sent', tp: S.qTp || null, valid: '15 Jan' }); const e = S.qEnq && EQ(S.qEnq); if (e) { e.st = 'Quoted'; e.q = id; } navR('/doc/quote/' + id); setTimeout(() => banner('Quotation ready', `${id} · ${B(S.qBuyer).name} · ${inr(qty * rate)} + GST`), 600); },
  quoteWon: a => { const q = QUOTES.find(x => x.id === a.dataset.id), it = q.items[0], id = 'SO-' + (Math.max(...ORDERS.map(o => +o.id.slice(3))) + 1); q.st = 'Accepted'; const e = ENQS.find(x => x.q === q.id); if (e) { e.st = 'Won'; e.o = id; } ORDERS.unshift({ id, b: q.b, date: TODAY, by: ME, items: [[it[0], q.tp ? TP(q.tp).spec.colName : 'As per TDS', { 'As per size list': it[1] }, it[2], it[3] ?? PR(it[0]).gst]], p: it[0], qty: it[1], col: q.tp ? TP(q.tp).spec.colName : 'As per TDS', stage: 'fabric', done: 0, due: '20 Jan', tp: q.tp, po: 'Buyer PO awaited' }); navR('/p/order/' + id); setTimeout(() => banner('Order created', `${id} · sent to the floor with the tech pack`), 600); },
  /* production */
  nextStage: a => { const o = ORD(a.dataset.id), i = stIdx(o.stage); if (i < STAGES.length - 1) { o.stage = STAGES[i + 1][0]; o.done = ['cut', 'stitch', 'tape', 'qc'].includes(o.stage) ? 0 : o.qty; } refresh(); hud(stName(o.stage)); if (o.stage === 'sent') banner('Dispatched', `${o.id} · ${B(o.b).name} · buyer gets the LR on WhatsApp`); },
  addDone: a => { const o = ORD(a.dataset.id), left = o.qty - o.done; S.pdId = o.id;
    sheet(`<div class="sheet-h"><a data-act="closeOv">${ic('x')}</a><b>${stName(o.stage)} · pieces done</b><a data-act="doneOk" style="background:var(--tint);color:#fff">${ic('check')}</a></div>
    ${group([`<div class="row"><span class="lbl">Pieces done now</span><input id="pd-n" inputmode="numeric" placeholder="0"><span style="color:var(--l2)">pcs</span></div>`], '', `${o.done} of ${o.qty} done so far · ${left} left`)}
    <div class="chips" style="flex-wrap:wrap">${[5, 10, 25, 50].filter(n => n < left).map(n => `<button class="chip" onclick="$('#pd-n').value=${n}">${n}</button>`).join('')}<button class="chip" onclick="$('#pd-n').value=${left}">All ${left} left</button></div>
    ${group([`<div class="row"><span class="lbl">Or set total done</span><input id="pd-t" inputmode="numeric" placeholder="${o.done}"></div>`], '', 'Use this to correct a wrong count.')}<div style="height:16px"></div>`);
    setTimeout(() => $('#pd-n') && $('#pd-n').focus(), 420); },
  doneOk: () => { const o = ORD(S.pdId), t = $('#pd-t').value.trim(), n = parseInt($('#pd-n').value) || 0; o.done = Math.max(0, Math.min(o.qty, t !== '' ? +t || 0 : o.done + n)); closeOv(); refresh(); hud(`${o.done} / ${o.qty} done`); },
  stockIn: a => { const s = SKS(a.dataset.id); sheet(`<div class="sheet-h"><a data-act="closeOv">${ic('x')}</a><b>${esc(s.name)}</b><a data-act="stockOk" data-id="${s.id}" style="background:var(--tint);color:#fff">${ic('check')}</a></div>${group([`<div class="row"><span class="lbl">Received</span><input id="si-q" inputmode="decimal" placeholder="0"><span style="color:var(--l2)">${s.unit}</span></div>`, `<div class="row"><span class="lbl">Rate</span><input id="si-r" inputmode="decimal" value="${s.rate}"><span style="color:var(--l2)">₹/${s.unit}</span></div>`])}<div class="sec-f">The new rate updates every tech pack cost that uses this item.</div><div class="btns"><button class="btn w" data-act="orderSup" data-id="${s.id}">${ic('msg')}Order from supplier on WhatsApp</button></div>`); setTimeout(() => $('#si-q') && $('#si-q').focus(), 420); },
  stockOk: a => { const s = SKS(a.dataset.id), q = parseFloat($('#si-q').value) || 0, r = parseFloat($('#si-r').value) || s.rate; closeOv(); s.qty += q; s.rate = r; refresh(); hud(q ? `${num(q)} ${s.unit} added` : 'Rate saved'); },
  orderSup: a => { closeOv(); const s = SKS(a.dataset.id); setTimeout(() => hud(`WhatsApp to supplier<br><small style="font-weight:400;color:var(--l2)">${esc(s.name)} · ${num(Math.max(s.min * 1.5 - s.qty, s.min))} ${s.unit}</small>`, 'msg'), 300); },
  /* money */
  payIn: a => { S.pB = a.dataset.b || BUYERS.find(b => b.bal).id; sheet(`<div class="sheet-h"><a data-act="closeOv">${ic('x')}</a><b>Payment received</b><span></span></div><div class="sec-h">From</div><div class="chips">${BUYERS.filter(b => b.bal).map(b => `<button class="chip ${S.pB === b.id ? 'on' : ''}" onclick="S.pB='${b.id}';[...this.parentNode.children].forEach(x=>x.classList.toggle('on',x===this))">${b.name.split(' ')[0]}</button>`).join('')}</div>${group([`<div class="row"><span class="lbl">Amount</span><input id="p-amt" inputmode="numeric" placeholder="₹ 0"></div>`, `<div class="row"><span class="lbl">Mode</span><input id="p-mode" value="NEFT"></div>`])}<div class="btns"><button class="btn p" data-act="payOk">Save · send receipt</button></div>`); },
  payOk: () => { const amt = +$('#p-amt').value.replace(/\D/g, '') || 0, b = B(S.pB); if (!amt) return hud('Enter amount', 'alert'); b.bal = Math.max(0, b.bal - amt); PAYMENTS.unshift({ id: 'RC-0' + (312 + PAYMENTS.length - 2), b: b.id, amt, date: TODAY, mode: $('#p-mode').value || 'NEFT' }); closeOv(); refresh(); banner('Payment saved', `${inr(amt)} from ${b.name} · receipt sent on WhatsApp`); },
  invoiceApp: () => hud('Opening AAIRASAFE Invoice<br><small style="font-weight:400;color:var(--l2)">invoice.digimonksmedia.com</small>', 'receipt'),
  remind: a => { const b = B(a.dataset.b); hud(`Reminder sent<br><small style="font-weight:400;color:var(--l2)">${esc(b.name)} · ${inr(b.bal)}</small>`, 'msg'); },
  /* reports */
  repAdd: a => nav(`/edit/report/new?s=${encodeURIComponent((a && a.dataset.s) || '')}&l=${encodeURIComponent((a && a.dataset.l) || '')}&f=${(a && a.dataset.f) || ''}`),
  repAddOld: a => { S.rStd = a.dataset.s || 'EN ISO 11612'; S.rFab = a.dataset.f || 'f-ifr'; sheet(`<div class="sheet-h"><a data-act="closeOv">${ic('x')}</a><b>Add test report</b><span></span></div>${group([`<div class="row"><span class="lbl">Standard</span><input id="r-std" value="${esc(S.rStd)}"></div>`, `<div class="row"><span class="lbl">Level</span><input id="r-lvl" value="${esc(a.dataset.l || 'A1 B1 C1')}"></div>`, `<div class="row"><span class="lbl">Fabric</span><input value="${esc(SKS(S.rFab).name)}" readonly></div>`, `<div class="row"><span class="lbl">Lab</span><input id="r-lab" value="NITRA, Ghaziabad"></div>`, `<div class="row"><span class="lbl">Report no.</span><input id="r-no" placeholder="As on the report"></div>`, `<div class="row"><span class="lbl">Valid till</span><input id="r-val" placeholder="e.g. 31 Dec 2027"></div>`])}<div class="btns"><button class="btn w" data-act="repPdf">${ic('pdf')}Attach the report PDF</button><button class="btn p" data-act="repOk">Save report</button></div>`); },
  repPdf: a => { a.innerHTML = ic('check') + 'Report PDF attached'; },
  repOk: () => { const no = $('#r-no').value.trim(); if (!no) return hud('Enter report no.', 'alert'); REPORTS.push({ id: 'r' + Date.now(), std: $('#r-std').value, lvl: $('#r-lvl').value, fab: S.rFab, lab: $('#r-lab').value, no, valid: $('#r-val').value || '—' }); closeOv(); refresh(); banner('Report saved', 'Every TDS on this fabric now says “Tested as per” with the report no.'); },
  task: () => { sheet(`<div class="sheet-h"><a data-act="closeOv">${ic('x')}</a><b>New task</b><span></span></div>${group([`<div class="row col"><textarea id="t-t" placeholder="e.g. Send TDS to Sigma Power"></textarea></div>`])}<div class="sec-h">Give to</div><div class="people">${STAFF.filter(s => s.st !== 'Left').map(s => `<div class="person ${s.id === 'sa' ? 'on' : ''}" onclick="S.tWho='${s.id}';[...this.parentNode.children].forEach(x=>x.classList.toggle('on',x===this))"><span class="avatar" style="background:${s.c}">${s.ini}</span>${s.name.split(' ')[0]}</div>`).join('')}</div><div class="btns"><button class="btn p" data-act="taskOk">Give task</button></div>`); setTimeout(() => $('#t-t') && $('#t-t').focus(), 420); },
  taskOk: () => { const t = $('#t-t').value.trim() || 'New task', who = S.tWho || 'sa'; TASKS.unshift({ id: 't' + Date.now(), t, who, by: ME, due: 'Today', done: false }); closeOv(); refresh(); banner(`Task sent to ${ST(who).name.split(' ')[0]}`, t); },
};
const nextTP = () => 'TP-00' + (23 + TECHPACKS.length - 3);
const mine = (tp, f) => { tp.ai = tp.ai.filter(x => x !== f); if (tp.st === 'Approved') { tp.st = 'Draft'; } };
function finishDraft(text) {
  const base = defSpec(S.nType);
  if (S.nBrand === 'buyer') base.logo = 'Buyer logo · left chest'; if (S.nBrand === 'none') base.logo = 'None';
  if (S.nPhoto) { base.col = [COLS.navy, COLS.orange]; base.colName = 'Navy / Orange'; base.tape = ['legs']; base.pockets = '2 chest flap pockets, 2 cargo pockets'; base.extra = 'Contrast waist band with 2 press buttons'; }
  const e = S.nEnq && EQ(S.nEnq); if (e) base.qty = e.qty;
  const r = aiRead(text, base, S.nType), id = nextTP();
  const ai = ['comp', 'weave', 'fr', 'stds', 'closure', 'pockets', 'tape', 'extra', ...r.ch];
  const brand = S.nBrand === 'aira' && /^Buyer/.test(r.sp.logo) ? 'buyer' : r.sp.logo === 'None' && r.ch.includes('brand') ? 'none' : S.nBrand;
  TECHPACKS.unshift({ id, name: tpName(r.sp, r.type), type: r.type, b: e ? e.b : S.nBuyer || null, rev: 1, st: 'Draft', date: TODAY, brand, spec: r.sp, ai: [...new Set(ai)], photo: S.nPhoto || null, enq: e ? e.id : null });
  if (e) e.tp = id;
  S.nPhoto = null; S.tpTab = 'spec'; S.tpView = 'front'; closeOv(true); navR('/tp/' + id);
  setTimeout(() => banner('AI draft ready', `${id} · check the purple AI fields, then make the TDS`), 500);
}
function askAI(q) {
  if (!q) return hud('Type what to change', 'alert');
  const tp = TP(S.tpId), before = JSON.stringify([tp.type, tp.spec]), r = aiRead(q, tp.spec, tp.type);
  tp.type = r.type; if (/brand|logo/.test(q.toLowerCase())) tp.brand = /no brand|no logo|without/.test(q.toLowerCase()) ? 'none' : /buyer|company|client/.test(q.toLowerCase()) ? 'buyer' : tp.brand;
  if (JSON.stringify([tp.type, tp.spec]) === before && !r.ch.includes('brand')) return hud('AI: nothing to change<br><small style="font-weight:400;color:var(--l2)">Try “add vertical shoulder tape”</small>', 'spark');
  tp.ai = [...new Set([...tp.ai, ...r.ch])]; if (/arc|cal|gsm|ifr|e3/i.test(q)) tp.name = tpName(tp.spec, tp.type); if (tp.st === 'Approved') tp.st = 'Draft';
  $('#ask-in').value = ''; refresh(); hud(`AI changed ${r.ch.filter(x => x !== 'brand').length || 1} thing${r.ch.length > 1 ? 's' : ''}<br><small style="font-weight:400;color:var(--l2)">${r.ch.filter(x => x !== 'fabric').map(f => (TPF.find(x => x[0] === f) || [f, f])[1]).join(', ')}</small>`, 'spark');
}
const TPF = [['name', 'Name'], ['type', 'Garment'], ['fab', 'Fabric'], ['comp', 'Composition'], ['gsm', 'GSM'], ['weave', 'Weave'], ['fr', 'FR type'], ['colName', 'Colour'], ['closure', 'Closure'], ['pockets', 'Pockets'], ['tape', 'Reflective tape'], ['extra', 'Other details'], ['logo', 'Logo'], ['qty', 'Quantity'], ['stds', 'Standards'], ['brand', 'Branding']];
function editSheet() {
  const tp = TP(S.tpId), f = S.tpEditF, lbl = (TPF.find(x => x[0] === f) || [f, f])[1], sp = tp.spec;
  const head = (ok) => `<div class="sheet-h"><a data-act="closeOv">${ic('x')}</a><b>${lbl}</b>${ok ? `<a data-act="tpSave" style="background:var(--tint);color:#fff">${ic('check')}</a>` : '<span></span>'}</div>`;
  if (f === 'type') return head() + `<div class="chips" style="flex-wrap:wrap;padding-bottom:20px">${TYPES.map(([v, l]) => `<button class="chip ${tp.type === v ? 'on' : ''}" data-act="tpType" data-v="${v}">${l}</button>`).join('')}</div>`;
  if (f === 'fab') return head() + group(STOCK.filter(s => s.cat === 'Fabric').map(s => row({ lead: tl(stockSig(s)), ind: 44, t: s.name, s: `${num(s.qty)} m in stock · ₹${s.rate}/m`, v: sp.fab === s.id ? ic('check') : '', act: 'tpFab', data: `data-v="${s.id}"` })), 'From your stock');
  if (f === 'colName') return head() + ['Main colour', 'Contrast (yoke, cuffs, band)'].map((h, w) => `<div class="sec-h">${h}</div><div class="chips" style="flex-wrap:wrap">${Object.keys(COLS).filter(n => n !== 'blue').map(n => `<button class="chip ${sp.col[w] === COLS[n] ? 'on' : ''}" data-act="tpCol" data-w="${w}" data-c="${n}"><span class="sw2" style="background:${COLS[n]};vertical-align:-3px;margin-right:6px"></span>${n.replace(/^\w/, c => c.toUpperCase())}</button>`).join('')}</div>`).join('') + '<div style="height:20px"></div>';
  if (f === 'tape') return head() + group(['chest', 'arms', 'legs', 'shoulders'].map(p => `<div class="row"><div class="t">${p === 'shoulders' ? 'Shoulders (vertical)' : p.replace(/^\w/, c => c.toUpperCase())}</div><span class="sw ${sp.tape.includes(p) ? 'on' : ''}" data-act="tpTape" data-v="${p}"></span></div>`), '50 mm FR reflective tape', 'Sketch, BOM and cost change as you switch.');
  const v = f === 'name' ? tp.name : sp[f];
  return head(true) + group([`<div class="row"><input id="te-v" style="text-align:left" value="${esc(v)}" ${f === 'qty' || f === 'gsm' ? 'inputmode="numeric"' : ''}></div>`]) + `<div class="sec-f">${tp.ai.includes(f) ? 'Filled by AI. Your edit replaces it.' : ''}</div>`;
}

document.addEventListener('click', e => {
  const a = e.target.closest('[data-act]');
  if (a && a.closest('#phone')) { e.preventDefault(); const f = ACT[a.dataset.act]; f && f(a, e); return; }
  const g = e.target.closest('[data-go]');
  if (g) { e.preventDefault(); if (g.closest('.tab') || !g.closest('#phone')) CLEAR = true; nav(g.dataset.go); }
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'ask-in') { e.preventDefault(); askAI(e.target.value.trim()); } });
window.addEventListener('hashchange', go);

/* ================= screens ================= */
const MODS = [
  { go: '/s', name: 'Sales', icon: 'store', cls: 'c-navy', sub: () => `${newEnq()} new` },
  { go: '/p', name: 'Production', icon: 'factory', cls: 'c-orange', sub: () => `${floorN()} on floor` },
  { go: '/a', name: 'Money', icon: 'rupee', cls: 'c-green', sub: () => inrS(recv()) },
  { go: '/c', name: 'Test Reports', icon: 'award', cls: 'c-teal', sub: () => `${REPORTS.length} on file` },
  { go: '/s/prices', name: 'Products', icon: 'tag', cls: 'c-red', sub: () => `${PRODUCTS.length}` },
];
const QUICK = [['spark', 'AI TDS', '/tp/new'], ['mail', 'Enquiry', '/s/enq/new'], ['rupee', 'Quote', '/s/quote/new'], ['wallet', 'Payment', '/a?pay=1']];
const quickHTML = () => `<div class="quick">${QUICK.map(([i, l, g]) => `<div class="qa" data-go="${g}"><span>${ic(i)}</span><span>${l}</span></div>`).join('')}</div>`;
const aiCard = (go = '/tp/new') => `<div class="aicard" data-go="${go}"><div class="ac-t"><span class="ac-k">${ic('spark')}Tech Pack Studio</span><b>Make a TDS and tech pack with AI</b><p>From a photo or the buyer’s message, in a minute.</p><span class="go">Make one</span></div><div class="ac-sk">${sketch({ col: ['#1E2A78', '#F07C1E'], tape: ['arms', 'legs'], logo: 'Chest' }, 'coverall', 'front', false, 'mini')}</div></div>`;

route(/^\/login$/, () => ({
  noNav: true, noTabs: true, cls: 'white', title: 'Welcome',
  note: ['Start', 'The first screen of the app has two doors. Buyers and dealers tap “Enter the store”: all products, no prices, send an enquiry, call or WhatsApp — no account. AAIRASAFE staff tap “Sign in”.'],
  body: `<div class="welcome"><img class="mlogo" src="assets/logo-h.png" alt="AAIRASAFE"><p>Protective garments · made in Lucknow</p>
  <div class="wpics">${['cov-or', 'set-e3', 'jk-yl'].map(x => `<span><img src="assets/p/${x}.jpg" alt=""></span>`).join('')}</div>
  <div class="wbtns"><div class="wbtn p" data-go="/shop"><span class="wic">${ic('bag')}</span><div><b>Enter the store</b><small>All products · send an enquiry · no account needed</small></div>${ic('chevR', 'chev')}</div>
  <div class="wbtn" data-go="/signin"><span class="wic">${ic('lock')}</span><div><b>Sign in</b><small>For AAIRASAFE staff</small></div>${ic('chevR', 'chev')}</div></div>
  <div class="wfoot">${FIRM.phone} · ${FIRM.web}</div></div>`,
}));
route(/^\/signin$/, () => ({
  noTabs: true, cls: 'white', title: 'Sign in', back: ['Back', '/login'], large: false,
  note: ['Sign in', 'Staff sign in with the user ID and password Hussain gives them (Me → Users). After the first time, Face ID or fingerprint opens the app. When someone leaves, Hussain signs that phone out from his own.'],
  body: `<div class="login"><img class="mlogo" src="assets/logo-h.png" alt="AAIRASAFE"><p>Staff sign in</p>
  ${group([`<div class="row"><span class="lbl">User ID</span><input value="91318 32039" inputmode="tel"></div>`, `<div class="row"><span class="lbl">Password</span><input type="password" value="as@2741"></div>`])}
  <div class="sec-f" style="width:100%">ID and password are given by AAIRASAFE. Forgot? Ask Hussain.</div>
  <div class="btns"><button class="btn p" data-act="login">Sign in</button><button class="btn w" data-act="bio">${ic('faceid')}Use ${BIO}</button></div></div>`,
}));

route(/^\/$/, () => {
  const tile = (c, icon, n, l, g) => `<div class="rtile" data-go="${g}"><span class="ri" style="background:${c}">${ic(icon)}</span><b>${n}</b><span>${l}</span></div>`;
  return {
    noNav: true, tab: 'home', title: 'Home', cls: 'homea',
    note: ['Home', 'What needs Hussain today, in four tiles: new enquiries, AI drafts to check, orders on the floor and money to receive. Each opens its list. Tech Pack Studio sits right under them because it is the main new thing. Then the four parts of the business.'],
    body: `<div class="hhead"><div class="hh-top"><img class="hh-logo" src="assets/logo-h.png" alt="AAIRASAFE"><span data-go="/me">${meAv()}</span></div><div class="date">Wednesday, 16 December</div><h1>Good morning, Hussain</h1></div>
    <div class="rtiles">${tile('#0A84FF', 'mail', newEnq(), 'New enquiries', '/s/enq')}${tile('#AF52DE', 'spark', draftN(), 'AI drafts', '/tp?f=Draft')}${tile('#FF9500', 'factory', floorN(), 'On the floor', '/p')}${tile('#34C759', 'rupee', inrS(recv()), 'To receive', '/a')}</div>
    ${aiCard('/tp/new')}
    ${group(MODS.map(m => row({ icon: m.icon, cls: m.cls, t: m.name, v: m.sub(), go: m.go })), 'Business')}
    ${lowN() ? group([row({ icon: 'alert', cls: 'c-red', t: 'Fabric below minimum', v: lowN(), go: '/p/stock' })]) : ''}`,
  };
});

/* ---------- Tech Pack Studio ---------- */
route(/^\/tp$/, () => {
  if (Q.get('f') && FRESH) S.tpF = Q.get('f');
  const l = TECHPACKS.filter(t => S.tpF === 'all' || t.st === S.tpF);
  return {
    title: 'Studio', tab: 'studio', right: nb('plus', 'data-go="/tp/new"'),
    note: ['Tech Pack Studio (AI)', 'The main new feature. Three ways in: a photo of a garment, the buyer’s words (email, WhatsApp, tender line), or a product from the price list. The AI drafts the full spec, picks fabric from stock, matches standards to test reports on file, fills the size chart, BOM and cost. Out come two PDFs: a short TDS for the buyer and a tech pack for the factory floor.'],
    body: `${group([row({ icon: 'camera', cls: 'c-navy', t: 'From a photo', s: 'Garment or sample', go: '/tp/new?from=photo' }), row({ icon: 'type', cls: 'c-ai', t: 'From the buyer’s words', s: 'Email, WhatsApp, tender', go: '/tp/new?from=text' }), row({ icon: 'shirt', cls: 'c-red', t: 'From a product', s: 'Our products', go: '/s/prices' })], 'New with AI')}
    <div class="sec-h">Tech packs & TDS</div>${seg('tpF', [['all', 'All'], ['Draft', 'Draft'], ['Sent', 'Sent'], ['Approved', 'Approved']])}
    ${group(l.map(t => row({ lead: tpThumb(t), ind: 64, t: t.name, s: `${t.id} · Rev ${String(t.rev).padStart(2, '0')} · ${t.b ? B(t.b).name : 'No buyer yet'}`, v: stPill(t.st), go: '/tp/' + t.id })))}`,
  };
});
route(/^\/tp\/new$/, () => {
  const e = Q.get('enq') ? EQ(Q.get('enq')) : null, p = Q.get('prod') ? PR(Q.get('prod')) : null;
  if (FRESH) { S.nEnq = e ? e.id : null; S.nBuyer = e ? e.b : null; if (p) S.nType = p.type; if (e) { const r = aiRead(e.t, defSpec('coverall'), 'coverall'); S.nType = r.type; S.nBrand = /logo/i.test(e.t) ? 'buyer' : 'aira'; } if (Q.get('from') === 'photo' && !S.nPhoto) setTimeout(() => ACT.nPhoto(), 450); }
  const pre = e ? e.t : p ? `${p.name}, ${p.spec}` : '';
  return {
    title: 'New tech pack', back: ['Studio', '/tp'], tab: 'studio', large: false, noTabs: true,
    note: ['New tech pack', 'Give the AI a photo, a few words, or both. It understands things like “IFR coverall navy, tape on arms and legs, 120 nos”, “8 cal arc flash shirt trouser with company logo”, “E3 470 GSM navy orange”. Branding decides the TDS header: AAIRASAFE, the buyer’s logo, or no branding.'],
    body: `${group(TYPES.map(([v, l]) => `<div class="row" data-act="pickType" data-v="${v}"><div class="t">${l}</div>${S.nType === v ? `<span class="tick">${ic('check')}</span>` : ''}</div>`), 'Garment')}
    <div class="sec-h">Photo <span style="text-transform:none;font-weight:400">(optional)</span></div><div class="pslot" data-act="nPhoto">${S.nPhoto ? `<img src="${photoSrc(S.nPhoto)}" alt="">` : `${ic('camera')}Add a photo of the garment`}</div>
    <div class="sec-h">What does the buyer want?</div>${group([`<div class="row col"><textarea id="n-text" placeholder="e.g. IFR coverall, navy, reflective tape on arms and legs, company logo on chest and back, 120 nos">${esc(pre)}</textarea></div>`])}
    <div class="sec-f">${e ? `From enquiry ${e.id} · ${B(e.b).name}` : 'Paste an email or WhatsApp message as it is.'}</div>
    <div class="sec-h">Branding on the TDS</div>${seg('nBrand', [['aira', 'AAIRASAFE'], ['buyer', 'Buyer logo'], ['none', 'No branding']])}
    <div class="btns"><button class="btn p" data-act="aiDraft">${ic('spark')}Draft with AI</button></div>`,
  };
});
route(/^\/tp\/([\w-]+)$/, id => {
  const tp = TP(id) || TECHPACKS[0], sp = tp.spec; S.tpId = tp.id;
  const A = f => tp.ai.includes(f) ? aip : '';
  const fr = (f, l, v) => row({ t: l + A(f), v: `<span style="white-space:normal;display:inline-block;max-width:190px;text-align:right">${v}</span>`, act: 'tpEdit', data: `data-f="${f}"` });
  const nr = noRep(tp), cost = bomCost(tp), price = tpPrice(tp), mg = price ? Math.round((price - cost) / price * 100) : 0;
  let tab = '';
  if (S.tpTab === 'spec') tab = group([fr('name', 'Name', esc(tp.name)), fr('type', 'Garment', typeName(tp.type)), fr('fab', 'Fabric', esc(sp.fabric)), fr('comp', 'Composition', esc(sp.comp)), fr('gsm', 'GSM', sp.gsm), fr('weave', 'Weave', esc(sp.weave)), fr('fr', 'FR type', esc(sp.fr))], 'Fabric') +
    group([fr('colName', 'Colour', `<span class="swrow" style="justify-content:flex-end"><span class="sw2" style="background:${sp.col[0]}"></span>${sp.col[1] !== sp.col[0] ? `<span class="sw2" style="background:${sp.col[1]}"></span>` : ''}${esc(sp.colName)}</span>`), fr('closure', 'Closure', esc(sp.closure)), fr('pockets', 'Pockets', esc(sp.pockets)), fr('tape', 'Reflective tape', esc(sp.tape.length ? sp.tape.join(', ') : 'None')), fr('extra', 'Other details', esc(sp.extra)), fr('logo', 'Logo', esc(sp.logo)), fr('qty', 'Quantity', sp.qty)], 'Design', 'Tap any line to change it. Purple AI marks what the AI filled.');
  if (S.tpTab === 'sizes') tab = sizesFor(tp.type).map(t => `<div class="sec-h">${t[0]}</div><div class="szgrid">${szTable(t)}</div>`).join('') + `<div class="sec-f">AAIRASAFE standard charts. Paste the buyer’s chart in Ask AI to replace them. Tech pack adds ± tolerance.</div>`;
  if (S.tpTab === 'bom') tab = `<div class="kv" style="margin-top:4px"><div><b>${inr(cost)}</b><span>Cost / ${tp.type === 'coverall' || tp.type === 'jacket' ? 'pc' : 'set'}</span></div><div><b>${inr(price)}</b><span>${QUOTES.some(q => q.tp === tp.id) ? 'Quoted' : 'List price'}</span></div><div><b style="color:${mg < 20 ? 'var(--r)' : 'var(--g)'}">${mg}%</b><span>Margin</span></div></div>` +
    group(bom(tp).map(([a, b, q, u, r]) => row({ t: a, s: `${esc(b)} · ${num(q)} ${u} × ₹${num(r)}`, v: inr(q * r) })), 'Bill of material · per piece', `Rates come from Fabric & trims. Order of ${sp.qty} needs ${num(bom(tp)[0][2] * sp.qty)} m main fabric (${num(SKS(sp.fab).qty)} m in stock).`);
  if (S.tpTab === 'std') tab = group(sp.stds.map(([s, l]) => { const r = repFor(s, sp.fab); return row({ lead: tl(r ? 'g' : 'r'), ind: 44, t: `${s} <small style="display:inline;color:var(--l2)">${STDS[s] ? STDS[s][0] : ''}</small>`, s: `${esc(l)} · ${r ? 'Tested · report ' + r.no : 'No test report yet'}`, v: `<a data-act="tpStdDel" data-s="${s}" style="color:var(--r);font-size:14px">Remove</a>` }); }).concat([`<div class="row center" data-act="tpStdAdd">${ic('plusc')} Add standard</div>`]), 'Standards' + A('stds'), 'Green = test report on file for this fabric. The AI never writes “certified” without a report.') + (nr.length ? `<div class="btns"><button class="btn w" data-act="repAdd" data-s="${nr[0][0]}" data-l="${esc(nr[0][1])}" data-f="${sp.fab}">${ic('award')}Add test report for ${nr[0][0]}</button></div>` : '');
  return {
    title: tp.id, back: ['Studio', '/tp'], tab: 'studio', large: false, noTabs: true, cls: 'ask', right: nb('share', 'data-act="tpDocs"'),
    note: ['Tech pack editor', 'The AI draft, ready to check. The sketch is coloured from the spec, so every change shows at once. Spec, Sizes, BOM & cost, and Standards. Type a change in Ask AI at the bottom (“make it navy and orange”, “add vertical shoulder tape”, “12 cal”, “no branding”). Standards without a test report print as TARGET. Approve sends it to the floor; “Save as new rev” keeps Rev 01, 02… like the TDS files today.'],
    body: `<div class="edh"><h2>${esc(tp.name)}</h2><div>Rev ${String(tp.rev).padStart(2, '0')} · ${tp.date} · ${tp.b ? esc(B(tp.b).name) : 'No buyer'}</div>${stPill(tp.st)}</div>
    <div class="skcard">${sketch(sp, tp.type, S.tpView, false)}${seg('tpView', [['front', 'Front'], ['back', 'Back']])}</div>
    ${nr.length ? `<div class="ainote" data-act="set" data-k="tpTab" data-v="std">${ic('alert')}<div><b>${nr.length} standard${nr.length > 1 ? 's' : ''} without a test report</b><span>TDS shows “Test report awaited” until you add it.</span></div>${ic('chevR', 'chev')}</div>` : `<div class="ainote ok">${ic('shield')}<div><b>All standards have test reports</b><span>The TDS prints the report numbers.</span></div></div>`}
    <div class="sec-h">Branding on the TDS</div><div class="seg">${[['aira', 'AAIRASAFE'], ['buyer', 'Buyer logo'], ['none', 'None']].map(([v, l]) => `<button class="${tp.brand === v ? 'on' : ''}" data-act="tpBrand" data-v="${v}">${l}</button>`).join('')}</div>
    <div style="height:12px"></div>${seg('tpTab', [['spec', 'Spec'], ['sizes', 'Sizes'], ['bom', 'BOM & cost'], ['std', 'Standards']])}${tab}
    <div class="btns two"><button class="btn p" data-go="/doc/tds/${tp.id}">${ic('file')}TDS</button><button class="btn s" data-go="/doc/tpk/${tp.id}">${ic('scissors')}Tech pack</button></div>
    <div class="sec-f" style="padding-top:6px">TDS goes to the buyer, tech pack to the factory.</div>
    ${docsGroup(tp)}${group([tp.st !== 'Approved' ? `<div class="row center" data-act="tpApprove">Approve and send to floor</div>` : '', `<div class="row center" data-act="tpRev">Save as Rev ${String(tp.rev + 1).padStart(2, '0')}</div>`].filter(Boolean))}`,
    float: `<div class="askwrap"><div class="asksug">${['Add vertical shoulder tape', 'Navy and orange', 'Make it 12 cal arc flash', 'Buyer logo on chest and back', 'No branding', '350 GSM treated FR'].map(q => `<button data-act="ask" data-q="${q}">${q}</button>`).join('')}</div><div class="askbar">${ic('spark')}<input id="ask-in" placeholder="Ask AI to change something" autocomplete="off"><button data-act="ask">${ic('send')}</button></div></div>`,
  };
});

/* ---------- Sales ---------- */
route(/^\/s$/, () => ({
  title: 'Sales', back: ['Home', '/'], tab: 'home',
  note: ['Sales', 'B2B flow: enquiry (email, WhatsApp, visit, tender) → AI tech pack/TDS → quotation → buyer PO → order on the floor. Buyers carry a payment signal.'],
  body: `<div class="funnel" style="grid-template-columns:repeat(4,1fr)">${['New', 'Quoted', 'Won', 'Lost'].map(s => `<div data-go="/s/enq?t=${s}"><b>${ENQS.filter(e => e.st === s).length}</b><span>${s}</span></div>`).join('')}</div>
  ${group(ENQS.filter(e => e.st === 'New').map(enqRow), 'New enquiries')}
  ${group([row({ icon: 'mail', cls: 'c-navy', t: 'Enquiries (LMS)', v: ENQS.length, go: '/s/enq' }), row({ icon: 'rupee', cls: 'c-orange', t: 'Quotations', v: QUOTES.length, go: '/s/quotes' }), row({ icon: 'building', cls: 'c-teal', t: 'Buyers', v: BUYERS.length, go: '/s/buyers' }), row({ icon: 'tag', cls: 'c-red', t: 'Products', v: PRODUCTS.length, go: '/s/prices' }), row({ icon: 'spark', cls: 'c-ai', t: 'Tech packs', v: TECHPACKS.length, go: '/tp' }), row({ icon: 'factory', cls: 'c-green', t: 'Orders', v: ORDERS.length, go: '/p' })], 'All')}`,
}));
const enqRow = e => row({ icon: 'mail', cls: e.st === 'New' ? 'c-navy' : 'c-gray', t: B(e.b).name, s: `${e.id}${e.src === 'App' || e.src === 'Sheet' ? ' · ' + (e.src === 'App' ? 'from app' : 'from sheet') : ''} · ${esc(e.t.length > 52 ? e.t.slice(0, 50) + '…' : e.t)}`, v: `${e.qty}<br><small>${e.unit}</small>`, vk: 1, go: '/s/enq/' + e.id });
route(/^\/s\/enq$/, () => { if (Q.get('t') && FRESH) S.enqTab = Q.get('t'); return {
  title: 'Enquiries', back: ['Sales', '/s'], tab: 'home', right: nb('plus', 'data-act="enqAdd"'),
  note: ['Enquiries', 'Every buyer enquiry in one list, by stage. Lost ones keep the reason, so Hussain sees why deals go.'],
  body: `${group([row({ icon: 'table', cls: 'c-green', t: 'Import leads from a sheet', s: 'Excel or CSV — each row becomes an enquiry', act: 'importSheet' })])}<div style="height:14px"></div>${seg('enqTab', [['New', 'New'], ['Quoted', 'Quoted'], ['Won', 'Won'], ['Lost', 'Lost']])}${group(ENQS.filter(e => e.st === S.enqTab).map(enqRow)) || '<div class="empty">Nothing here</div>'}`,
}; });
route(/^\/s\/enq\/new$/, () => ({
  title: 'New enquiry', back: ['Enquiries', '/s/enq'], tab: 'home', large: false, noTabs: true,
  note: ['New enquiry', 'Paste the buyer’s message as it is. The AI picks out the garment and quantity; the full spec is made later in Tech Pack Studio.'],
  body: `<div class="sec-h">Buyer</div><div class="chips" style="flex-wrap:wrap">${BUYERS.map(b => `<button class="chip ${(S.eBuyer || 'b5') === b.id ? 'on' : ''}" data-act="set" data-k="eBuyer" data-v="${b.id}">${b.name.split(' ').slice(0, 2).join(' ')}</button>`).join('')}</div>
  <div class="sec-h">Message from the buyer</div>${group([`<div class="row col"><textarea id="e-text" placeholder="Paste the email or WhatsApp here"></textarea></div>`, `<div class="row"><span class="lbl">Need by</span><input id="e-need" placeholder="e.g. 20 Jan"></div>`])}
  <div class="sec-h">Came by</div>${chips('eSrc', [['WhatsApp', 'WhatsApp'], ['Email', 'Email'], ['Visit', 'Visit'], ['Tender', 'Tender'], ['Call', 'Call']])}
  <div class="btns"><button class="btn p" data-act="saveEnq">Save enquiry</button></div>`,
}));
route(/^\/s\/enq\/([\w-]+)$/, id => {
  const e = EQ(id) || ENQS[0], b = B(e.b), stg = ['New', 'Quoted', 'Won'], si = stg.indexOf(e.st);
  return {
    title: e.id, back: ['Enquiries', '/s/enq'], tab: 'home', large: false, right: nbt('Edit', `data-go="/edit/enq/${e.id}"`),
    note: ['Enquiry', 'What the buyer asked for, in their words. One tap makes the AI tech pack and TDS from this text, then the quotation. Won turns it into an order.'],
    body: `<div class="card"><div style="font-size:13px;color:var(--l2)">${e.date} · ${e.src || '—'}</div><b style="font-size:19px;display:block;margin:4px 0 6px">${esc(b.name)}</b><div style="font-size:16px;line-height:1.4">${esc(e.t)}</div><div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">${pill('b', `${e.qty} ${e.unit}`)}${pill('o', 'Need by ' + e.need)}${stPill(e.st)}</div></div>${cfGroup('enq', e)}
    <div style="height:12px"></div><div class="actions"><div data-act="call" data-ph="${b.phone}">${ic('phone')}<span>Call</span></div><div data-act="wa" data-ph="${b.phone}">${ic('msg')}<span>WhatsApp</span></div><div data-go="/s/buyer/${b.id}">${ic('building')}<span>Buyer</span></div><div data-act="enqStage" data-id="${e.id}" data-s="Lost">${ic('x')}<span>Lost</span></div></div>
    ${e.st !== 'Lost' ? `<div class="sec-h">Stage</div><div class="lstages">${stg.map((s, i) => `<div class="${i < si ? 'done' : ''} ${i === si ? 'now' : ''}"><i></i><span>${s}</span></div>`).join('')}</div>` : `<div class="sec-f" style="margin-top:12px">Lost · ${esc(e.why || 'reason not given')}</div>`}
    ${group([e.tp ? row({ icon: 'spark', cls: 'c-ai', t: 'Tech pack', v: e.tp, go: '/tp/' + e.tp }) : '', e.q ? row({ icon: 'rupee', cls: 'c-orange', t: 'Quotation', v: e.q, go: '/doc/quote/' + e.q }) : '', e.o ? row({ icon: 'factory', cls: 'c-green', t: 'Order', v: e.o, go: '/p/order/' + e.o }) : ''].filter(Boolean))}
    <div class="btns">${!e.tp && e.st !== 'Lost' ? `<button class="btn p" data-go="/tp/new?enq=${e.id}" >${ic('spark')}Make TDS with AI</button>` : ''}${e.st === 'New' ? `<button class="btn ${e.tp ? 'p' : 's'}" data-go="/s/quote/new?enq=${e.id}">${ic('rupee')}Make quotation</button>` : ''}${e.st === 'Quoted' ? `<button class="btn p" data-act="quoteWon" data-id="${e.q}">${ic('check')}Buyer said yes — make order</button>` : ''}</div>`,
  };
});
route(/^\/s\/quote\/new$/, () => {
  if (FRESH) { const e = Q.get('enq') ? EQ(Q.get('enq')) : null, tp = Q.get('tp') ? TP(Q.get('tp')) : e && e.tp ? TP(e.tp) : null; S.qEnq = e ? e.id : null; S.qTp = tp ? tp.id : null; S.qBuyer = e ? e.b : tp && tp.b ? tp.b : 'b5'; S.qProd = tp ? guessProd(tp) : e ? guessProd({ type: aiRead(e.t, defSpec('coverall'), 'coverall').type, spec: aiRead(e.t, defSpec('coverall'), 'coverall').sp }) : 'AS-IFR-CA'; S.qQty = e ? e.qty : tp ? tp.spec.qty : 50; if (Q.get('prod')) S.qProd = Q.get('prod'); S.qGst = null; }
  const p = PR(S.qProd), tp = S.qTp && TP(S.qTp), cost = tp ? bomCost(tp) : null;
  return {
    title: 'Quotation', back: ['Back', '/s'], tab: 'home', large: false, noTabs: true,
    note: ['New quotation', 'Product and rate come from the price list; quantity from the enquiry. If a tech pack is linked, its cost shows so Hussain sees the margin before sending. Makes a PDF with the TDS attached.'],
    body: `<div class="sec-h">Buyer</div><div class="chips" style="flex-wrap:wrap">${BUYERS.map(b => `<button class="chip ${S.qBuyer === b.id ? 'on' : ''}" data-act="set" data-k="qBuyer" data-v="${b.id}">${b.name.split(' ').slice(0, 2).join(' ')}</button>`).join('')}</div>
    <div class="sec-h">Product</div>${group([row({ lead: thumb(p.id), ind: 64, t: p.name, s: `${p.id} · ${p.spec}`, v: inr(p.price), act: 'set', data: 'data-k="qPick" data-v="1"' })])}
    ${S.qPick ? group(PRODUCTS.map(x => row({ lead: thumb(x.id), ind: 64, t: x.name, s: x.spec, v: inr(x.price), act: 'set', data: `data-k="qProd" data-v="${x.id}" onclick="S.qPick=0"` })), 'Choose product') : ''}
    ${group([`<div class="row"><span class="lbl">Quantity</span><input id="q-qty" inputmode="numeric" value="${S.qQty}"></div>`, `<div class="row"><span class="lbl">Rate ₹</span><input id="q-rate" inputmode="numeric" value="${p.price}"></div>`, `<div class="row"><span class="lbl">GST %</span><input id="q-gst" inputmode="decimal" value="${S.qGst ?? p.gst}"></div>`, `<div class="row"><span class="lbl">Valid till</span><input value="15 Jan 2027"></div>`], 'Terms', `GST for ${esc(p.name)} is ${p.gst}% (set in Products). Change it here for this quotation only. Freight extra.`)}
    <div class="chips">${[0, 5, 12, 18, 28].map(g => `<button class="chip ${(S.qGst ?? p.gst) === g ? 'on' : ''}" data-act="set" data-k="qGst" data-v="${g}">GST ${g}%</button>`).join('')}</div>
    ${cost ? `<div class="kv" style="margin-top:12px"><div><b>${inr(cost)}</b><span>Cost (${tp.id})</span></div><div><b>${inr(p.price)}</b><span>Rate</span></div><div><b style="color:var(--g)">${Math.round((p.price - cost) / p.price * 100)}%</b><span>Margin</span></div></div>` : ''}
    <div class="btns"><button class="btn p" data-act="saveQuote">${ic('pdf')}Make quotation PDF</button></div>`,
  };
});
route(/^\/s\/quotes$/, () => ({
  title: 'Quotations', back: ['Sales', '/s'], tab: 'home',
  note: ['Quotations', 'All quotations with status. Tap to open the PDF; Accepted ones became orders.'],
  body: group(QUOTES.map(q => row({ icon: 'rupee', cls: q.st === 'Accepted' ? 'c-green' : 'c-orange', t: B(q.b).name, s: `${q.id} · ${q.date} · ${PR(q.items[0][0]).name} × ${q.items[0][1]}`, v: `${inrS(q.items[0][1] * q.items[0][2])}<br>${stPill(q.st)}`, go: '/doc/quote/' + q.id }))),
}));
route(/^\/s\/buyers$/, () => ({
  title: 'Buyers', back: ['Sales', '/s'], tab: 'home',
  note: ['Buyers', 'Companies that buy from AAIRASAFE, with how fast they pay: green up to 30 days, yellow 31–45, red over 45.'],
  body: group(BUYERS.map(b => row({ lead: tl(buySig(b)), ind: 44, t: b.name, s: `${b.city} · ${b.ind}`, v: b.bal ? inrS(b.bal) : '—', go: '/s/buyer/' + b.id }))),
}));
route(/^\/s\/buyer\/(\w+)$/, id => {
  const b = B(id);
  return {
    title: b.name, back: ['Buyers', '/s/buyers'], tab: 'home', large: false, right: nbt('Edit', `data-go="/edit/buyer/${b.id}"`),
    note: ['Buyer', 'Contact, money due, and everything with this buyer: enquiries, tech packs, orders.'],
    body: `<div class="card"><b style="font-size:20px">${b.name}</b><div style="color:var(--l2);margin-top:2px">${b.kind || 'Direct buyer'} · ${b.city} · ${b.ind}</div><div style="margin-top:6px">${b.who} · ${b.phone}</div></div>${cfGroup('buyer', b)}<div style="height:12px"></div>
    <div class="actions"><div data-act="call" data-ph="${b.phone}">${ic('phone')}<span>Call</span></div><div data-act="wa" data-ph="${b.phone}">${ic('msg')}<span>WhatsApp</span></div><div data-go="/s/quote/new">${ic('rupee')}<span>Quote</span></div><div data-act="remind" data-b="${b.id}">${ic('bell')}<span>Remind</span></div></div>
    <div class="kv two" style="margin-top:12px"><div><b>${inr(b.bal)}</b><span>Due</span></div><div><b>${b.avg || '—'} ${b.avg ? 'days' : ''}</b><span>Average to pay</span></div></div>
    ${group(ENQS.filter(e => e.b === id).map(enqRow), 'Enquiries')}${group(TECHPACKS.filter(t => t.b === id).map(t => row({ lead: tpThumb(t), ind: 64, t: t.name, s: t.id, v: stPill(t.st), go: '/tp/' + t.id })), 'Tech packs')}${group(ORDERS.filter(o => o.b === id).map(ordRow), 'Orders')}${docsGroup(b)}`,
  };
});
route(/^\/s\/prices$/, () => ({
  title: 'Products', back: ['Back', '/s'], tab: 'home', right: nb('share', 'data-go="/doc/report/prices"') + nb('plus', 'data-go="/edit/product/new"'),
  note: ['Products', 'Every AAIRASAFE product with photo, price and GST %. Add new ones with +. “Shown to buyers” decides what dealers and direct buyers see in the app before they sign in. Tap a product to edit it, make its TDS with AI, or quote it.'],
  body: GROUPS.map(g => group(PRODUCTS.filter(p => p.grp === g.id).map(p => row({ lead: thumb(p.id), ind: 64, t: p.name, s: `${p.spec}<br>${inr(p.price)} + GST ${p.gst}%${p.show === false ? ' · hidden from buyers' : ''}`, go: '/s/product/' + p.id })), g.name)).join('') + '<div class="sec-f">Prices in INR, freight extra. Indicative — vary with fabric, design, quantity.</div>',
}));

/* ---------- Production ---------- */
const stageBar = o => `<span class="stbar">${STAGES.map(([k], i) => `<i class="${stIdx(o.stage) >= i ? 'on' : ''}"></i>`).join('')}</span>`;
const ordRow = o => row({ lead: thumb(o.p), ind: 64, t: `${B(o.b).name}`, s: `${o.id} · ${PR(o.p).name} · ${stName(o.stage)}<br>${stageBar(o)}`, v: `${o.qty}<br><small>due ${o.due}</small>`, vk: 1, go: '/p/order/' + o.id });
route(/^\/p$/, () => {
  const sig = STOCK.map(stockSig), c = s => sig.filter(x => x === s).length;
  return {
    title: 'Production', back: ['Home', '/'], tab: 'home',
    note: ['Production', 'Orders on the floor, stage by stage: fabric in → cutting → stitching → tape & finish → QC → packed → dispatched. Each order carries its tech pack, so the floor works from the approved Rev.'],
    body: `<div class="sec-h" style="padding-top:4px">Fabric & trims</div><div class="card" data-go="/p/stock" style="cursor:pointer"><div class="stackbar"><i style="flex:${c('g')};background:var(--g)"></i><i style="flex:${c('y')};background:var(--y)"></i><i style="flex:${c('r')};background:var(--r)"></i></div><div class="sigsum"><div>${tl('g')} ${c('g')} <span>good</span></div><div>${tl('y')} ${c('y')} <span>watch</span></div><div>${tl('r')} ${c('r')} <span>low</span></div></div></div>
    ${group(ORDERS.filter(o => o.stage !== 'sent').map(ordRow), 'On the floor')}${group(ORDERS.filter(o => o.stage === 'sent').map(ordRow), 'Dispatched')}
    ${group([row({ icon: 'layers', cls: 'c-teal', t: 'Fabric & trims', v: c('r') ? `${c('r')} low` : '', go: '/p/stock' }), row({ icon: 'spark', cls: 'c-ai', t: 'Tech packs', go: '/tp' }), row({ icon: 'award', cls: 'c-red', t: 'Test reports', go: '/c' })])}`,
  };
});
route(/^\/p\/order\/([\w-]+)$/, id => {
  const o = ORD(id) || ORDERS[0], i = stIdx(o.stage), tp = o.tp && TP(o.tp);
  return {
    title: o.id, back: ['Production', '/p'], tab: 'home', large: false, right: nbt('Edit', `data-go="/edit/order/${o.id}"`),
    note: ['Order on the floor', 'One order, one tracker. Rafiq moves it stage by stage from his phone; Hussain sees it live. The approved tech pack opens from here.'],
    body: `<div class="card" style="display:flex;gap:12px;align-items:center">${thumb(o.p, '')}<div><b style="font-size:17px">${PR(o.p).name}</b><div style="color:var(--l2);font-size:14px">${B(o.b).name} · ${o.col}<br>PO ${o.po} · due ${o.due}</div></div></div>
    <div class="kv" style="margin-top:12px"><div><b>${o.qty}</b><span>Ordered</span></div><div><b>${o.done}</b><span>${stName(o.stage)} done</span></div><div><b>${o.due}</b><span>Due</span></div></div>
    <div class="track">${STAGES.map(([k, n], j) => `<div class="tstep ${j < i ? 'done' : j === i ? 'now' : ''}"><i>${j < i ? ic('check') : j + 1}</i><div><b>${n}</b><span>${j < i ? 'Done' : j === i ? (['cut', 'stitch', 'tape', 'qc'].includes(k) ? `${o.done} of ${o.qty} done` : k === 'sent' ? (o.lr || 'Sent') : 'Now') : ''}</span></div></div>`).join('')}</div>
    ${group([tp ? row({ icon: 'spark', cls: 'c-ai', t: 'Tech pack', s: `${tp.name} · Rev ${String(tp.rev).padStart(2, '0')}`, go: '/doc/tpk/' + tp.id }) : row({ icon: 'spark', cls: 'c-gray', t: 'No tech pack linked', s: 'Make one in Studio', go: '/tp/new' }), row({ icon: 'building', cls: 'c-teal', t: B(o.b).name, go: '/s/buyer/' + o.b })])}${cfGroup('order', o)}${docsGroup(o)}
    <div class="btns">${['cut', 'stitch', 'tape', 'qc'].includes(o.stage) ? `<button class="btn s" data-act="addDone" data-id="${o.id}">${ic('plus')}Add pieces done</button>` : ''}${i < STAGES.length - 1 ? `<button class="btn p" data-act="nextStage" data-id="${o.id}">${ic('check')}Move to ${STAGES[i + 1][1]}</button>` : ''}</div>`,
  };
});
route(/^\/p\/stock$/, () => ({
  title: 'Fabric & trims', back: ['Production', '/p'], tab: 'home', right: nb('share', 'data-act="export" data-key="stock"') + nb('plus', 'data-act="stockNew"'),
  note: ['Fabric & trims', 'Stock with a minimum and a cost rate. Rates feed every tech pack’s cost. Tap to add stock or order from the supplier on WhatsApp.'],
  body: `${seg('stCat', [['Fabric', 'Fabric'], ['Trims', 'Trims']])}${group(STOCK.filter(s => s.cat === S.stCat).map(s => row({ lead: swatch(s), ind: 58, t: s.name, s: `${s.colName || '—'}${s.gsm ? ' · ' + s.gsm + ' GSM' : ''} · ₹${s.rate}/${s.unit}`, v: `<span style="color:${stockSig(s) === 'r' ? 'var(--r)' : 'inherit'}">${num(s.qty)}</span> <small>${stockSig(s) === 'r' ? 'low · min ' + num(s.min) : s.unit}</small>`, vk: 1, go: '/p/stock/' + s.id })))}`,
}));

/* ---------- Money ---------- */
route(/^\/a$/, () => {
  if (Q.get('pay') && FRESH) setTimeout(() => ACT.payIn({ dataset: {} }), 450);
  const l = BUYERS.filter(b => b.bal).sort((a, b) => b.avg - a.avg);
  return {
    title: 'Money', back: ['Home', '/'], tab: 'home', right: nb('plus', 'data-act="payIn"'),
    note: ['Money', 'Who owes what, oldest first, with one-tap WhatsApp reminders and payment entry. Invoices stay in the AAIRASAFE Invoice app already in use — this screen links to it instead of making a second invoice system.'],
    body: `<div class="kv two"><div><b>${inrS(recv())}</b><span>To receive</span></div><div><b style="color:var(--r)">${inrS(l.filter(b => buySig(b) === 'r').reduce((a, b) => a + b.bal, 0))}</b><span>Over 45 days</span></div></div>
    ${group(l.map(b => row({ lead: tl(buySig(b)), ind: 44, t: b.name, s: `${b.avg} days average · <a data-act="remind" data-b="${b.id}" style="color:var(--tint)">Remind</a>`, v: inr(b.bal), go: '/s/buyer/' + b.id })), 'Due from buyers')}
    ${group(PAYMENTS.map(p => row({ icon: 'wallet', cls: 'c-green', t: B(p.b).name, s: `${p.id} · ${p.date} · ${p.mode}`, v: inr(p.amt) })), 'Received')}
    ${group([row({ icon: 'receipt', cls: 'c-navy', t: 'Invoices', s: 'AAIRASAFE Invoice app', act: 'invoiceApp' })])}`,
  };
});

/* ---------- Test reports ---------- */
route(/^\/c$/, () => {
  const need = []; TECHPACKS.forEach(t => noRep(t).forEach(([s, l]) => { if (!need.some(n => n[0] === s && n[2] === t.spec.fab)) need.push([s, l, t.spec.fab]); }));
  return {
    title: 'Test Reports', back: ['Home', '/'], tab: 'home', right: nb('plus', 'data-act="repAdd"'),
    note: ['Test reports', 'The truth behind every TDS. A report is saved against a standard and a fabric. When one exists, the TDS says “Tested as per …” with the report number; when it doesn’t, the TDS says “Test report awaited”. Upload the report PDF or photo here. “Needed” lists standards the tech packs claim but no report covers yet.'],
    body: `${group(REPORTS.map(r => row({ lead: tl('g'), ind: 44, t: `${r.std} · ${r.lvl}`, s: `${SKS(r.fab).name}<br>${r.lab} · ${r.no} · valid till ${r.valid}${r.file ? ' · ' + esc(r.file.name) : r.sample ? ' · sample, no file' : ''}`, v: `<span style="color:${r.file ? 'var(--tint)' : 'var(--l3)'}">${ic('pdf')}</span>`, act: 'repOpen', data: `data-id="${r.id}"` })), 'On file', 'Tap a report to open, share or edit it.')}
    ${group(need.map(([s, l, f]) => row({ lead: tl('r'), ind: 44, t: `${s} · ${l}`, s: SKS(f).name, v: '<span style="color:var(--tint);font-size:15px">Add</span>', act: 'repAdd', data: `data-s="${s}" data-l="${esc(l)}" data-f="${f}"` })), 'Needed by tech packs', 'Send fabric to an accredited lab (e.g. NITRA Ghaziabad, BTRA Mumbai) and add the report here.')}
    ${group(Object.entries(STDS).map(([s, [c, d]]) => row({ t: s, s: d, v: `<small>${c}</small>` })), 'Standards the AI knows')}`,
  };
});

/* ---------- Tasks, alerts, me ---------- */
route(/^\/tasks$/, () => {
  const l = TASKS.filter(t => S.taskTab === 'mine' ? t.who === ME : t.who !== ME);
  return {
    title: 'Tasks', tab: 'tasks', right: nb('plus', 'data-act="task"'),
    note: ['Tasks', 'Give a task to anyone; they get a notification. Mine = given to Hussain.'],
    body: `${seg('taskTab', [['mine', 'Mine'], ['team', 'Team']])}${group(l.filter(t => !t.done).map(t => `<div class="row"><span class="check" data-act="doneTask" data-id="${t.id}">${ic('check')}</span><div class="t">${t.t}<small>${t.due} · ${S.taskTab === 'mine' ? 'from ' + ST(t.by).name : ST(t.who).name}</small></div></div>`))}${l.some(t => t.done) ? '' : '<!--'}${group(l.filter(t => t.done).map(t => `<div class="row done"><span class="check on" data-act="doneTask" data-id="${t.id}">${ic('check')}</span><div class="t">${t.t}<small>${t.due}</small></div></div>`), 'Done')}${l.some(t => t.done) ? '' : '-->'}`,
  };
});
route(/^\/alerts$/, () => ({
  title: 'Alerts', tab: 'alerts',
  note: ['Alerts', 'Push notifications in one place — new enquiries, AI drafts ready, fabric low, orders packed, payments in.'],
  body: ['Today', 'Yesterday'].map(d => group(ALERTS.filter(a => a.day === d).map(a => row({ icon: a.icon, cls: { r: 'c-red', o: 'c-orange', b: 'c-navy', g: 'c-green', p: 'c-ai' }[a.c], t: a.t, s: a.s, v: `<small>${a.time}</small>`, go: a.go })), d)).join(''),
}));
route(/^\/me$/, () => ({
  title: 'Me', tab: 'me',
  note: ['Me & settings', 'Profile, users and access, AI settings, firm details printed on every PDF, sign out.'],
  body: `<div class="card mecard"><span class="avwrap" data-act="photo">${meAv('lg')}<i>${ic('camera')}</i></span><div style="flex:1;min-width:0"><b style="font-size:20px;display:block">Hussain</b><div style="color:var(--l2);font-size:15px">Owner · AAIRASAFE</div><div style="font-size:15px;margin-top:4px"><span class="blue" data-act="photo" style="cursor:pointer">${S.photo ? 'Change photo' : 'Upload photo'}</span></div></div></div>
  ${group([row({ icon: 'users', cls: 'c-navy', t: 'Users & access', v: STAFF.filter(s => s.st !== 'Left').length, go: '/me/users' }), row({ icon: 'spark', cls: 'c-ai', t: 'AI settings', go: '/me/ai' }), row({ icon: 'tag', cls: 'c-red', t: 'Products', v: PRODUCTS.length, go: '/s/prices' }), row({ icon: 'table', cls: 'c-brown', t: 'Price lists', s: 'By party type', go: '/me/prices' }), row({ icon: 'building', cls: 'c-teal', t: 'Firm details', s: 'GSTIN, bank, invoice no.', go: '/me/firm' }), row({ icon: 'edit', cls: 'c-indigo', t: 'Custom fields', s: 'Add your own fields anywhere', go: '/me/fields' })])}
  ${group([row({ icon: 'out', cls: 'c-red', t: 'Sign out', act: 'signout' })])}`,
}));
route(/^\/me\/users$/, () => ({
  title: 'Users', back: ['Me', '/me'], tab: 'me',
  note: ['Users & access', 'Every staff login and which sections they see. Sales sees Studio and Sales; the floor sees Production; accounts sees Money.'],
  body: group(STAFF.map(s => row({ lead: `<span class="avatar sm" style="background:${s.c}">${s.ini}</span>`, ind: 54, t: s.name, s: `${s.role}${s.st === 'Left' ? ' · left' : ''}`, go: '/me/users/' + s.id }))),
}));
route(/^\/me\/users\/(\w+)$/, id => {
  const u = ST(id);
  return {
    title: u.name, back: ['Users', '/me/users'], tab: 'me', large: false,
    note: ['User', 'Login ID and password kept by the company, section access, and “Staff left” which signs the phone out and keeps all data.'],
    body: `<div class="card mecard"><span class="avatar lg" style="background:${u.c}">${u.ini}</span><div><b style="font-size:20px;display:block">${u.name}</b><div style="color:var(--l2);font-size:15px">${u.role}</div></div></div>
    ${group([row({ t: 'User ID', v: u.login }), row({ t: 'Password', v: u.pw }), row({ t: 'Status', v: u.st })], 'Login')}
    ${group(ALLMODS.map(m => `<div class="row"><div class="t">${m}</div><span class="sw ${u.access.includes(m) ? 'on' : ''}" data-act="tog" data-uid="${u.id}" data-m="${m}"></span></div>`), 'Access')}
    ${id !== ME && u.st !== 'Left' ? `<div class="btns"><button class="btn w red" data-act="staffLeft" data-id="${u.id}">${ic('out')}Staff left</button></div>` : ''}`,
  };
});
route(/^\/me\/ai$/, () => ({
  title: 'AI settings', back: ['Me', '/me'], tab: 'me',
  note: ['AI settings', 'Rules the AI follows on every tech pack. The honesty rule is locked on: no “complies” or “certified” without a test report on file.'],
  body: `${group([`<div class="row"><div class="t">Never write “certified” without a report<small>Locked on — no report = “Test report awaited”</small></div><span class="sw on" style="opacity:.5"></span></div>`, `<div class="row"><div class="t">Use AAIRASAFE size charts<small>Unless the buyer sends one</small></div><span class="sw on" data-act="tog"></span></div>`, `<div class="row"><div class="t">Pick fabric from stock first</div><span class="sw on" data-act="tog"></span></div>`, `<div class="row"><div class="t">Learn from my edits<small>Next drafts follow your changes</small></div><span class="sw on" data-act="tog"></span></div>`], 'Rules')}
  ${group([row({ t: 'Default branding', v: 'AAIRASAFE' }), row({ t: 'TDS length', v: '2 pages' }), row({ t: 'Tech pack length', v: '2 pages' })], 'Documents', 'Short on purpose: buyers read key specs only.')}
  ${group([row({ t: 'AI model', v: 'Claude · via company server' }), row({ t: 'Drafts this month', v: TECHPACKS.length })], 'Engine')}`,
}));
route(/^\/me\/firm$/, () => ({
  title: 'Firm details', back: ['Me', '/me'], tab: 'me',
  note: ['Firm details', 'Printed on every TDS (when branded), quotation and report. GSTIN and bank to be added.'],
  body: `<div class="card" style="text-align:center"><img src="assets/logo-h.png" alt="AAIRASAFE" style="width:86%"></div>${group([['Name', 'name'], ['Address', 'addr'], ['Phone', 'phone'], ['Email', 'mail'], ['Web', 'web'], ['GSTIN', 'gst'], ['Bank', 'bank']].map(([l, k]) => `<div class="row"><span class="lbl">${l}</span><input data-firm="${k}" value="${esc(FIRM[k])}"></div>`), '', 'Tap any line to change it. Saved as you type.')}`,
}));

/* ---------- PDF documents ---------- */
const brandHead = (tp, force) => {
  const br = force || tp.brand;
  if (br === 'aira') return `<div class="ph"><img src="assets/logo-h.png" alt="AAIRASAFE" style="height:30px"><div class="co"><b>AAIRASAFE</b>${FIRM.addr}<br>${FIRM.phone} · ${FIRM.mail}</div></div>`;
  if (br === 'buyer') return `<div class="ph" style="align-items:center"><div class="blogo">${tp.b ? esc(B(tp.b).name).toUpperCase() : 'BUYER'}<span>BUYER LOGO HERE</span></div><div class="co" style="color:#6e6e73">Prepared for<br><b style="color:#1c1c1e">${tp.b ? esc(B(tp.b).name) : 'Buyer'}</b></div></div>`;
  return `<div class="ph"><span class="nobrand">TECHNICAL DATA SHEET</span><div class="co" style="color:#6e6e73">Rev ${String(tp.rev).padStart(2, '0')}</div></div>`;
};
const docFloat = t => `<div class="toolbar"><button data-act="pdfSave">${ic('pdf')}PDF</button><button data-act="waDoc">${ic('msg')}WhatsApp</button><button class="p" data-act="share" data-t="${esc(t)}">${ic('share')}Share</button></div>`;
route(/^\/doc\/tds\/([\w-]+)$/, id => {
  const tp = TP(id) || TECHPACKS[0], sp = tp.spec, rv = `Rev ${String(tp.rev).padStart(2, '0')} · ${tp.date} 2026`;
  const feats = [sp.closure, sp.pockets, tapeText(sp.tape), sp.extra, sp.col[1] !== sp.col[0] ? `${colLabel(sp.col[1])} contrast yoke and cuffs` : null, sp.fr !== 'Not FR' ? 'Meta-aramid FR thread throughout' : null, sp.logo && !/^none/i.test(sp.logo) ? sp.logo : null].filter(Boolean);
  const foot = tp.brand === 'aira' ? `<div class="contact">${FIRM.phone} · ${FIRM.mail} · ${FIRM.web} · Lucknow, India</div>` : '<div style="margin-top:auto"></div>';
  return {
    title: 'TDS', back: ['Tech pack', '/tp/' + tp.id], noTabs: true, large: false,
    note: ['TDS · for the buyer', 'Two pages, key specs only — the way Hussain’s TDS files are made today. Page 1: drawing, features, fabric. Page 2: standards (“Tested as per …” with the report no., or “Test report awaited”), size chart, care. Header follows the branding switch: AAIRASAFE, buyer logo, or none.'],
    body: `<div class="pages"><div class="paper tds">${brandHead(tp)}
      <div class="tdsh"><div><span>TECHNICAL DATA SHEET</span><b>${esc(tp.name)}</b></div><em>${rv}<br>${esc(sp.colName)}</em></div>
      <div class="two">${sketch(sp, tp.type, 'front')}<div><div class="sh" style="margin-top:0">Key features</div><ul class="feat">${feats.map(f => `<li>${esc(f)}</li>`).join('')}</ul></div></div>
      <div class="sh">Fabric</div><table>${[['Fabric', sp.fabric], ['Composition', sp.comp], ['Weight', sp.gsm + ' GSM'], ['Weave', sp.weave], ['FR type', sp.fr], ['Colour', sp.colName]].map(([a, b]) => `<tr><td style="width:34%;color:#6e6e73">${a}</td><td>${esc(b)}</td></tr>`).join('')}</table>
      ${foot}<div class="pgno">1 / 2</div></div>
      <div class="paper tds">${brandHead(tp)}
      <div class="sh" style="margin-top:12px">Standards</div><table><tr><th>Standard</th><th>Country</th><th>Level</th><th class="r">Result</th></tr>${sp.stds.map(([s, l]) => { const r = repFor(s, sp.fab); return `<tr><td>${s}</td><td>${STDS[s] ? STDS[s][0] : ''}</td><td>${esc(l)}</td><td class="r ${r ? 'okr' : 'tg'}">${r ? `Tested as per ${s}<br><small>${r.lab.split(',')[0]} · ${r.no}</small>` : 'Test report awaited'}</td></tr>`; }).join('') || '<tr><td colspan="4">Not a flame-resistant garment</td></tr>'}</table>
      ${noRep(tp).length ? '<div class="cnote">Test report awaited = the garment is made to this level; the test report will be shared when received.</div>' : ''}
      <div class="sh">Size chart</div>${sizesFor(tp.type).map(t => szTable(t)).join('<div style="height:5px"></div>')}
      <div class="sh">Care</div><div>${careText(sp)}</div>
      ${foot}<div class="pgno">2 / 2</div></div></div><div style="height:90px"></div>`,
    float: docFloat('TDS · ' + tp.name), mount: el => prepPDF(el),
  };
});
route(/^\/doc\/tpk\/([\w-]+)$/, id => {
  const tp = TP(id) || TECHPACKS[0], sp = tp.spec, co = calloutText(sp, tp.type), b = bom(tp);
  return {
    title: 'Tech pack', back: ['Tech pack', '/tp/' + tp.id], noTabs: true, large: false,
    note: ['Tech pack · for the factory', 'What the cutting and stitching floor works from. Page 1: front and back drawings with numbered call-outs. Page 2: bill of material per piece, measurement spec with tolerance, and construction rules (FR thread only, stitch density, tape stitched + sealed). Always AAIRASAFE header — it is an internal document.'],
    body: `<div class="pages"><div class="paper tds">${brandHead(tp, 'aira')}
      <div class="tdsh"><div><span>TECH PACK · FOR PRODUCTION</span><b>${esc(tp.name)}</b></div><em>${tp.id} · Rev ${String(tp.rev).padStart(2, '0')}<br>${tp.b ? esc(B(tp.b).name) : 'Stock'} · ${sp.qty} ${tp.type === 'coverall' || tp.type === 'jacket' ? 'pcs' : 'sets'}</em></div>
      <div class="sk2"><div>${sketch(sp, tp.type, 'front', true)}FRONT</div><div>${sketch(sp, tp.type, 'back')}BACK</div></div>
      <div class="sh">Call-outs</div><table>${co.map(([a, c], i) => `<tr><td style="width:7%;color:#E3141B;font-weight:700">${i + 1}</td><td style="width:30%">${a}</td><td>${esc(c)}</td></tr>`).join('')}</table>
      <div class="pgno" style="margin-top:auto">1 / 2</div></div>
      <div class="paper tds">${brandHead(tp, 'aira')}
      <div class="sh" style="margin-top:12px">Bill of material · per piece</div><table><tr><th>Item</th><th>Spec</th><th class="r">Qty</th></tr>${b.filter(x => x[0] !== 'Making').map(([a, s, q, u]) => `<tr><td>${a}</td><td>${esc(s)}</td><td class="r">${num(q)} ${u}</td></tr>`).join('')}</table>
      <div class="sh">Measurements · tolerance</div>${sizesFor(tp.type).map(t => szTable(t, true)).join('<div style="height:5px"></div>')}
      <div class="sh">Construction</div><div class="cnote" style="font-size:8px;color:#1c1c1e;margin:0">${sp.fr !== 'Not FR' ? 'FR thread only — no polyester thread anywhere. ' : ''}10–12 stitches per inch. Main seams double needle, bartack at pocket corners and fly. Tape sewn on both edges${sp.fr !== 'Not FR' ? ' with FR thread' : ''}. Labels: main, size, care, standard. 1 pc per poly bag, 10 per carton, size-wise.</div>
      <div class="pgno" style="margin-top:auto">2 / 2</div></div></div><div style="height:90px"></div>`,
    float: docFloat('Tech pack · ' + tp.name), mount: el => prepPDF(el),
  };
});
route(/^\/doc\/(quote|report)\/([\w-]+)$/, (kind, id) => {
  let title, meta, head, rows, tot = null, back = ['Back', '/s'];
  if (kind === 'quote') {
    const q = QUOTES.find(x => x.id === id) || QUOTES[0], b = B(q.b), it = q.items[0], p = PR(it[0]); back = ['Quotations', '/s/quotes'];
    title = 'QUOTATION'; meta = [['Quotation', q.id], ['Date', q.date + ' 2026'], ['To', b.name], ['Valid till', q.valid]]; head = ['Product', 'Qty', 'Rate', 'Amount'];
    const g = it[3] ?? p.gst, sub = it[1] * it[2], gv = Math.round(sub * g / 100);
    rows = [[`${p.name}<br><small style="color:#6e6e73">${p.spec}${q.tp ? ' · TDS ' + q.tp + ' attached' : ''}</small>`, it[1], inr(it[2]), inr(sub)], ['Sub-total', '', '', inr(sub)], [`GST ${g}%`, '', '', inr(gv)], ['Freight extra, at actuals', '', '', '']]; tot = ['Total with GST', it[1], '', inr(sub + gv)];
  } else {
    const R = {
      prices: ['PRICE LIST', ['Product', 'Specification', 'Price'], PRODUCTS.map(p => [p.name, p.spec, inr(p.price)])],
      stock: ['FABRIC & TRIMS STOCK', ['Item', 'Min', 'Stock'], STOCK.map(s => [s.name, num(s.min), `${num(s.qty)} ${s.unit}`])],
    }[id] || ['REPORT', ['#'], []];
    title = R[0]; head = R[1]; rows = R[2]; meta = [['Report', R[0]], ['Date', '16 Dec 2026']];
  }
  return {
    title: kind === 'quote' ? id : 'Report', back, noTabs: true, large: false,
    note: ['PDF preview', 'AAIRASAFE logo, contact line, date. Share on WhatsApp or email, A4 portrait.'],
    body: `<div class="paper"><div class="ph"><img src="assets/logo-h.png" alt="AAIRASAFE" style="height:30px"><div class="co"><b>AAIRASAFE</b>${FIRM.addr}<br>${FIRM.phone} · GSTIN ${FIRM.gst}</div></div>
    <h4>${title}</h4><div class="meta">${meta.map(([k, v]) => `<div><span>${k}</span>${v}</div>`).join('')}</div>
    <table><tr>${head.map((h, i) => `<th class="${i === head.length - 1 ? 'r' : ''}">${h}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map((c, i) => `<td class="${i === r.length - 1 ? 'r' : ''}">${c}</td>`).join('')}</tr>`).join('')}${tot ? `<tr class="tot">${tot.map((c, i) => `<td class="${i === tot.length - 1 ? 'r' : ''}">${c}</td>`).join('')}</tr>` : ''}</table>
    <div class="foot"><span>${FIRM.phone} · ${FIRM.mail} · ${FIRM.web}</span><span class="sign">Authorised sign</span></div></div><div style="height:90px"></div>`,
    mount: el => prepPDF(el),
    float: kind === 'quote' && (QUOTES.find(x => x.id === id) || {}).st === 'Sent' ? `<div class="toolbar"><button data-act="waDoc">${ic('msg')}WhatsApp</button><button data-act="share" data-t="Quotation">${ic('share')}Share</button><button class="p" data-act="quoteWon" data-id="${id}">${ic('check')}Won</button></div>` : docFloat(title),
  };
});

/* ================= v3 (client notes 16 Dec): edit anything, documents, real PDFs, sheet import, products, buyer app ================= */
IC.upload = '<path d="M12 15V3M7 8l5-5 5 5"/><path d="M5 15v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4"/>';
const swatch = s => `<span class="swb" style="background:${s.col || '#D1D1D6'}">${stockSig(s) === 'r' ? '<i></i>' : ''}</span>`;
const kb = n => n > 1e6 ? (n / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1e3)) + ' KB';
const findRec = id => [BUYERS, ORDERS, TECHPACKS, REPORTS, PRODUCTS, STOCK, ENQS].map(l => l.find(x => x.id === id)).find(Boolean);
const AREAS = { buyer: 'Buyers', enq: 'Enquiries', order: 'Orders', stock: 'Fabric & trims', product: 'Products', report: 'Test reports' };

/* ---- files: pick, open, share ---- */
function pickFile(accept, cb, cam) {
  const i = document.createElement('input'); i.type = 'file'; i.accept = accept; if (cam) i.setAttribute('capture', 'environment'); i.style.display = 'none'; document.body.appendChild(i);
  i.addEventListener('change', () => { const f = i.files[0]; i.remove(); if (f) cb(f); }); i.click();
}
const fileRec = f => ({ name: f.name, size: f.size, type: f.type, url: URL.createObjectURL(f), blob: f });
function download(f) { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); }
function openFile(d) {
  if (!d) return hud('No file attached', 'alert');
  if (/^image\//.test(d.type)) return sheet(`<div class="sheet-h"><a data-act="closeOv">${ic('x')}</a><b>${esc(d.name)}</b><span></span></div><img src="${d.url}" alt="" style="width:100%;display:block;border-radius:12px;margin-bottom:20px">`);
  window.open(d.url, '_blank');
}
function shareFile(d) {
  if (!d) return hud('No file attached', 'alert');
  if (navigator.canShare && navigator.canShare({ files: [d.blob] })) return navigator.share({ files: [d.blob], title: d.name }).catch(() => { });
  download(d.blob); hud('File downloaded<br><small style="font-weight:400;color:var(--l2)">Attach it in WhatsApp</small>', 'msg');
}
const docsGroup = rec => group((rec.docs || []).map((d, i) => row({ icon: /^image/.test(d.type) ? 'image' : 'file', cls: 'c-gray', t: esc(d.name), s: kb(d.size), act: 'docOpen', data: `data-id="${rec.id}" data-i="${i}"` })).concat([`<div class="row center" data-act="docAdd" data-id="${rec.id}">${ic('clip')} Attach document</div>`]), 'Documents', (rec.docs || []).length ? '' : 'PO, drawings, lab reports, photos — PDF, Excel, Word or image.');
const cfGroup = (area, rec) => (FIELDS[area] || []).length ? group(FIELDS[area].map(([l]) => row({ t: esc(l), v: esc((rec.cf || {})[l] || '—') }))) : '';

/* ---- real PDFs: made from the page on screen, sent through the phone's share sheet (WhatsApp shows there with the PDF attached) ---- */
const LIBS = {};
const loadLib = src => LIBS[src] || (LIBS[src] = new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { delete LIBS[src]; no(new Error('load ' + src)); }; document.head.appendChild(s); }));
const PDFS = {};
const pdfName = p => { const [, , k, id] = p.split('/'), t = TP(id); return ((k === 'tds' ? `TDS - ${t ? t.name : id}` : k === 'tpk' ? `Tech pack - ${t ? t.name : id}` : k === 'quote' ? `Quotation ${id} - AAIRASAFE` : (typeof docTitle === 'function' && docTitle(k, id)) || `AAIRASAFE ${id}`).replace(/[\/\\:*?"<>|]+/g, '-')) + '.pdf'; };
async function makePDF(html, name) {
  await loadLib('assets/lib/html2canvas.min.js'); await loadLib('assets/lib/jspdf.umd.min.js');
  const box = document.createElement('div'); box.style.cssText = 'position:fixed;left:-5000px;top:0;width:420px;background:#fff;--brand:#1E2A78;--red:#E3141B'; box.innerHTML = html; document.body.appendChild(box);
  try {
    const pdf = new jspdf.jsPDF({ unit: 'mm', format: 'a4' }), W = 210, H = 297, papers = [...box.querySelectorAll('.paper')];
    for (let i = 0; i < papers.length; i++) {
      papers[i].style.margin = '0'; papers[i].style.boxShadow = 'none'; papers[i].style.borderRadius = '0';
      const cv = await html2canvas(papers[i], { scale: 3, backgroundColor: '#ffffff', logging: false });
      let w = W, h = cv.height * W / cv.width; if (h > H) { w = W * H / h; h = H; }
      if (i) pdf.addPage();
      pdf.addImage(cv.toDataURL('image/jpeg', .92), 'JPEG', (W - w) / 2, 0, w, h);
    }
    return new File([pdf.output('blob')], name, { type: 'application/pdf' });
  } finally { box.remove(); }
}
function prepPDF(el, wait = 650) {
  const p = curPath, html = [...el.querySelectorAll('.paper')].map(x => x.outerHTML).join(''), e = { file: null };
  e.pr = new Promise(r => setTimeout(r, wait)).then(() => makePDF(html, pdfName(p))).then(f => (e.file = f));
  e.pr.catch(() => { }); PDFS[p] = e; return e;
}
const docPhone = () => { const [, , k, id] = curPath.split('/'); const dp = typeof docPh === 'function' && docPh(k, id); if (dp) return dp; const q = k === 'quote' && QUOTES.find(x => x.id === id), t = (k === 'tds' || k === 'tpk') && TP(id), b = q ? B(q.b) : t && t.b ? B(t.b) : null; return b ? '91' + b.phone.replace(/\D/g, '').slice(-10) : ''; };
function doSend(how, f) {
  if (how === 'save') { download(f); return hud(`PDF saved<br><small style="font-weight:400;color:var(--l2)">${esc(f.name)}</small>`, 'pdf'); }
  if (navigator.canShare && navigator.canShare({ files: [f] })) return navigator.share({ files: [f], title: f.name }).catch(() => { });
  /* computer: no share sheet → save the PDF and open the buyer's WhatsApp chat */
  download(f);
  if (how === 'wa') { window.open(`https://wa.me/${docPhone()}?text=${encodeURIComponent(f.name.replace(/\.pdf$/, '') + ' — AAIRASAFE')}`, '_blank'); hud('PDF saved<br><small style="font-weight:400;color:var(--l2)">Attach it in the WhatsApp chat</small>', 'msg'); }
  else hud('PDF saved', 'pdf');
}
async function sendPDF(how) {
  if (!curPath || !curPath.startsWith('/doc/')) return hud('Open the document first', 'alert');
  const e = PDFS[curPath] || prepPDF(curEl, 0);
  if (e.file) return doSend(how, e.file);
  hud('Making PDF…', 'pdf');
  try { await e.pr; } catch (_) { return hud('Could not make the PDF', 'alert'); }
  sheet(`<div class="sheet-h"><a data-act="closeOv">${ic('x')}</a><b>PDF ready</b><span></span></div>${group([row({ icon: 'pdf', cls: 'c-red', t: esc(e.file.name), s: kb(e.file.size) })])}<div class="btns" style="padding-bottom:24px"><button class="btn p" data-act="pdfGo" data-h="${how}">${ic(how === 'save' ? 'pdf' : 'msg')}${how === 'save' ? 'Save PDF' : how === 'wa' ? 'Send on WhatsApp' : 'Share PDF'}</button></div>`);
}

/* ---- edit anything (like EHN One): one form per record, with custom fields ---- */
const PICK = { kind: ['Direct buyer', 'Dealer'], unit: ['nos', 'sets', 'pcs'], src: ['WhatsApp', 'Email', 'Visit', 'Tender', 'Call', 'App', 'Sheet'], cat: ['Fabric', 'Trims'], fr: ['Inherent', 'Treated', 'Not FR'], sunit: ['m', 'pcs', 'cones', 'kg'], st: ['New', 'Quoted', 'Won', 'Lost'] };
const FORMS = {
  buyer: { title: 'Buyer', req: 'name', list: () => BUYERS, newId: () => 'b' + (BUYERS.length + 1), back: r => '/s/buyer/' + r.id, del: '/s/buyers', blank: () => ({ name: '', kind: 'Direct buyer', who: '', phone: '', city: '', ind: '', gstin: '', bal: 0, avg: 0 }),
    f: [['name', 'Company'], ['kind', 'Type', 'pick', PICK.kind], ['who', 'Contact person'], ['phone', 'Phone', 'tel'], ['city', 'City'], ['ind', 'Industry'], ['gstin', 'GSTIN']] },
  enq: { title: 'Enquiry', req: 't', list: () => ENQS, back: r => '/s/enq/' + r.id, del: '/s/enq',
    f: [['b', 'Buyer', 'pick', () => BUYERS.map(b => [b.id, b.name])], ['t', 'What they want', 'area'], ['qty', 'Quantity', 'num'], ['unit', 'Unit', 'pick', PICK.unit], ['need', 'Need by'], ['src', 'Came by', 'pick', PICK.src], ['st', 'Stage', 'pick', PICK.st]] },
  order: { title: 'Order', list: () => ORDERS, back: r => '/p/order/' + r.id, del: '/p',
    f: [['qty', 'Ordered', 'num'], ['done', 'Done at this stage', 'num'], ['col', 'Colour'], ['po', 'Buyer PO'], ['due', 'Due date'], ['lr', 'LR / transport']] },
  stock: { title: 'Fabric / trim', req: 'name', list: () => STOCK, newId: r => (r.cat === 'Trims' ? 't-' : 'f-') + Date.now().toString(36), back: r => '/p/stock/' + r.id, del: '/p/stock', blank: () => ({ cat: Q.get('cat') || 'Fabric', name: '', colName: 'Navy', col: COLS.navy, comp: '', gsm: '', width: '', fr: 'Treated', supplier: '', unit: Q.get('cat') === 'Trims' ? 'pcs' : 'm', rate: '', min: '', qty: '' }),
    f: [['cat', 'Type', 'pick', PICK.cat], ['name', 'Name'], ['col', 'Colour', 'colour'], ['comp', 'Composition', 'text', 'Fabric'], ['gsm', 'GSM', 'num', 'Fabric'], ['width', 'Width (inch)', 'num', 'Fabric'], ['fr', 'FR type', 'pick', PICK.fr, 'Fabric'], ['supplier', 'Supplier'], ['unit', 'Unit', 'pick', PICK.sunit], ['rate', 'Rate ₹ / unit', 'num'], ['min', 'Minimum', 'num'], ['qty', 'In stock', 'num']] },
  product: { title: 'Product', req: 'name', list: () => PRODUCTS, newId: () => 'AS-NEW-' + String(PRODUCTS.length - 13).padStart(2, '0'), back: r => '/s/product/' + r.id, del: '/s/prices', blank: () => ({ name: '', grp: 'tfr', spec: '', type: 'coverall', price: '', gst: 5, col: [COLS.navy, COLS.navy], colName: 'Navy', stds: [], show: true }),
    f: [['photo', 'Photo', 'photo'], ['name', 'Name'], ['grp', 'Group', 'pick', () => GROUPS.map(g => [g.id, g.name])], ['type', 'Garment', 'pick', TYPES], ['spec', 'Specification'], ['price', 'Price ₹', 'num'], ['gst', 'GST %', 'gst'], ['col', 'Colour', 'colour'], ['stds', 'Standards', 'stds'], ['show', 'Show to buyers', 'bool']] },
  report: { title: 'Test report', req: 'no', list: () => REPORTS, newId: () => 'r' + Date.now().toString(36), back: () => '/c', del: '/c', blank: () => ({ std: Q.get('s') || 'EN ISO 11612', lvl: Q.get('l') || '', fab: Q.get('f') || 'f-ifr', lab: '', no: '', valid: '', file: null }),
    f: [['file', 'Report file', 'file'], ['std', 'Standard', 'pick', () => Object.keys(STDS)], ['lvl', 'Level / class'], ['fab', 'Fabric', 'pick', () => STOCK.filter(x => x.cat === 'Fabric').map(x => [x.id, x.name])], ['lab', 'Lab'], ['no', 'Report no.'], ['valid', 'Valid till']] },
};
const opts = o => (typeof o === 'function' ? o() : o).map(x => Array.isArray(x) ? x : [x, x]);
const fdShow = fl => !fl[4] || S.fd.cat === fl[4];
function fieldHTML([k, l, t = 'text', o]) {
  const v = S.fd[k] ?? '';
  if (t === 'pick') { const cur = opts(o).find(x => x[0] === v); return `<div class="row" data-act="fPick" data-k="${k}"><span class="lbl">${l}</span><div class="v" style="flex:1;color:var(--l2)">${esc(cur ? cur[1] : '—')}</div>${ic('chevR', 'chev')}</div>`; }
  if (t === 'area') return `<div class="row col"><span class="lbl" style="font-size:13px;color:var(--l2)">${l}</span><textarea data-fk="${k}" rows="3">${esc(v)}</textarea></div>`;
  if (t === 'bool') return `<div class="row"><div class="t">${l}</div><span class="sw ${v ? 'on' : ''}" data-act="fBool" data-k="${k}"></span></div>`;
  return `<div class="row"><span class="lbl">${l}</span><input data-fk="${k}" value="${esc(v)}" ${t === 'num' || t === 'gst' ? 'inputmode="decimal"' : t === 'tel' ? 'inputmode="tel"' : ''} placeholder="${t === 'num' ? '0' : ''}"></div>`;
}
route(/^\/edit\/(\w+)\/([\w-]+)$/, (k, id) => {
  const F = FORMS[k], isNew = id === 'new', rec = isNew ? null : F.list().find(x => x.id === id);
  if (FRESH || S.fdKey !== k + id) { const src = rec || F.blank(); S.fd = JSON.parse(JSON.stringify({ ...src, file: null, docs: null })); S.fd.file = src.file || null; S.fd.cf = { ...(src.cf || {}) }; S.fdKey = k + id; } S.fdKind = k;
  const fd = S.fd, main = F.f.filter(fl => !['photo', 'file', 'colour', 'gst', 'stds'].includes(fl[2]) && fdShow(fl));
  const has = t => F.f.some(fl => fl[2] === t);
  const photoTop = has('photo') ? `<div class="pslot" data-act="fPhoto" style="height:170px">${fd.photo ? `<img src="${fd.photo}" alt="">` : `<span style="display:flex;flex-direction:column;align-items:center;gap:6px">${ic('camera')}Add product photo<small style="color:var(--l2);font-weight:400">Without one, the app shows a drawing</small></span>`}</div>` : '';
  const fileTop = has('file') ? (fd.file ? group([row({ icon: /^image/.test(fd.file.type) ? 'image' : 'pdf', cls: 'c-red', t: esc(fd.file.name), s: kb(fd.file.size) + ' · tap to replace', act: 'fFile' })], 'Report file') : `<div class="sec-h">Report file</div><div class="pslot" data-act="fFile">${ic('upload')}Upload report — PDF or photo</div>`) : '';
  const colour = has('colour') ? `<div class="sec-h">Colour</div><div class="chips" style="flex-wrap:wrap">${Object.keys(COLS).filter(n => n !== 'blue').map(n => { const on = (Array.isArray(fd.col) ? fd.col[0] : fd.col) === COLS[n]; return `<button class="chip ${on ? 'on' : ''}" data-act="fCol" data-c="${n}"><span class="sw2" style="background:${COLS[n]};vertical-align:-3px;margin-right:6px"></span>${n.replace(/^\w/, c => c.toUpperCase())}</button>`; }).join('')}</div>${group([`<div class="row"><span class="lbl">Colour name</span><input data-fk="colName" value="${esc(fd.colName || '')}" placeholder="e.g. Navy / Orange"></div>`])}` : '';
  const gst = has('gst') ? group([`<div class="row"><span class="lbl">GST %</span><input data-fk="gst" inputmode="decimal" value="${esc(fd.gst)}"></div>`], 'GST', 'Used on every quotation for this product. Can be changed in a quotation too.') + `<div class="chips" style="padding-top:8px">${[0, 5, 12, 18, 28].map(g => `<button class="chip ${+fd.gst === g ? 'on' : ''}" data-act="fSet" data-k="gst" data-v="${g}">${g}%</button>`).join('')}</div>` : '';
  const stds = has('stds') ? group((fd.stds || []).map(([s, l]) => row({ t: s, s: esc(l), v: `<a data-act="fStdDel" data-s="${s}" style="color:var(--r);font-size:15px">Remove</a>` })).concat([`<div class="row center" data-act="fStdAdd">${ic('plusc')} Add standard</div>`]), 'Standards', 'Shown on the product page as “made to”. Test reports are separate.') : '';
  const cf = (FIELDS[k] || []).map(([l, t]) => `<div class="row"><span class="lbl">${esc(l)}</span><input data-cf="${esc(l)}" value="${esc(fd.cf[l] || '')}" ${t === 'number' ? 'inputmode="decimal"' : ''} placeholder="${t === 'date' ? 'e.g. 20 Jan' : t === 'yes/no' ? 'Yes / No' : ''}"></div>`);
  return {
    title: (isNew ? 'New ' : 'Edit ') + F.title.toLowerCase(), back: ['Cancel', isNew ? F.del : F.back(rec)], large: false, noTabs: true, right: nbt('Save', 'data-act="fSave"'),
    note: ['Edit', 'Every record can be changed, the same way as in EHN One: tap Save when done. “More details” holds the custom fields you add in Me → Custom fields.'],
    body: `${photoTop}${fileTop}${group(main.map(fieldHTML), has('photo') || has('file') ? 'Details' : '')}${colour}${gst}${stds}
    ${group(cf.concat([`<div class="row center" data-act="addField" data-area="${k}">${ic('plusc')} Add a field</div>`]), 'More details')}
    ${isNew ? '' : `<div style="height:22px"></div>${group([`<div class="row red" data-act="fDel">Delete ${F.title.toLowerCase()}</div>`])}`}<div style="height:30px"></div>`,
  };
});
route(/^\/me\/fields$/, () => ({
  title: 'Custom fields', back: ['Me', '/me'], tab: 'me',
  note: ['Custom fields', 'Like EHN One: add your own fields to buyers, enquiries, orders, fabric & trims, products and test reports. They show in the edit form under “More details” and on the record.'],
  body: Object.keys(AREAS).map(a => group(FIELDS[a].map(([f, t], i) => row({ t: esc(f), v: t, act: 'fieldDel', data: `data-area="${a}" data-i="${i}"` })).concat([`<div class="row center" data-act="addField" data-area="${a}">${ic('plusc')} Add field</div>`]), AREAS[a])).join(''),
}));

/* ---- fabric & trim detail ---- */
route(/^\/p\/stock\/([\w-]+)$/, id => {
  const s = SKS(id) || STOCK[0], sig = stockSig(s), d = [['Type', s.cat], ['Colour', s.colName], ['Composition', s.comp], ['GSM', s.gsm], ['Width', s.width ? s.width + '"' : ''], ['FR type', s.fr], ['Supplier', s.supplier], ['Unit', s.unit]].filter(x => x[1]);
  return {
    title: s.name, back: ['Fabric & trims', '/p/stock'], tab: 'home', large: false, right: nbt('Edit', `data-go="/edit/stock/${s.id}"`),
    note: ['Fabric / trim', 'Everything about one fabric or trim: colour, composition, GSM, width, FR type, supplier, rate and stock. Tap Edit to change anything.'],
    body: `<div class="card" style="display:flex;gap:14px;align-items:center"><span class="swb lg" style="background:${s.col || '#D1D1D6'}"></span><div><b style="font-size:18px;display:block">${esc(s.name)}</b><span style="color:var(--l2);font-size:15px">${esc(s.colName || '')}${s.supplier ? ' · ' + esc(s.supplier) : ''}</span></div></div>
    <div class="kv" style="margin-top:12px"><div><b style="color:${sig === 'r' ? 'var(--r)' : 'inherit'}">${num(s.qty)}</b><span>In stock · ${s.unit}</span></div><div><b>${num(s.min)}</b><span>Minimum</span></div><div><b>₹${num(s.rate)}</b><span>Rate / ${s.unit}</span></div></div>
    ${group(d.map(([a, b]) => row({ t: a, v: esc(String(b)) })), 'Details')}${cfGroup('stock', s)}
    <div class="btns two"><button class="btn s" data-act="stockIn" data-id="${s.id}">${ic('plus')}Stock in</button><button class="btn s" data-act="orderSup" data-id="${s.id}">${ic('msg')}Order</button></div>
    ${docsGroup(s)}`,
  };
});

/* ---- product (owner) ---- */
const prodBig = p => prodImg(p) ? `<img src="${prodImg(p)}" alt="" style="width:100%;height:230px;object-fit:contain;display:block">` : `<div style="height:230px;display:grid;place-items:center">${prodSketch(p, 'big')}</div>`;
route(/^\/s\/product\/([\w-]+)$/, id => {
  const p = PR(id) || PRODUCTS[0], n = ENQS.filter(e => e.prod === p.id).length;
  return {
    title: p.name, back: ['Products', '/s/prices'], tab: 'home', large: false, right: nbt('Edit', `data-go="/edit/product/${p.id}"`),
    note: ['Product', 'One product: photo, price, GST %, colour, standards. “Show to buyers” puts it in the buyer app. Make its TDS with AI or a quotation from here.'],
    body: `<div class="card" style="padding:10px">${prodBig(p)}</div>
    <div class="edh"><h2>${esc(p.name)}</h2><div>${esc(p.spec)} · ${GR(p.grp).name}</div></div>
    ${group([row({ t: 'Price', v: inr(p.price) }), row({ t: 'GST', v: p.gst + '%' }), row({ t: 'Colour', v: esc(p.colName || '—') }), row({ t: 'Garment', v: typeName(p.type) }), row({ t: 'Code', v: p.id })])}
    ${group([`<div class="row"><div class="t">Show to buyers<small>Dealers and direct buyers see it in the app</small></div><span class="sw ${p.show !== false ? 'on' : ''}" data-act="prodShow" data-id="${p.id}"></span></div>`, row({ t: 'See it as a buyer', go: '/shop/p/' + p.id }), n ? row({ t: 'Enquiries from the app', v: n, go: '/s/enq' }) : ''].filter(Boolean))}
    ${(p.stds || []).length ? group(p.stds.map(([s, l]) => row({ t: s, v: `<small>${esc(l)}</small>` })), 'Made to') : ''}${cfGroup('product', p)}
    <div class="btns two"><button class="btn p" data-go="/tp/new?prod=${p.id}">${ic('spark')}TDS with AI</button><button class="btn s" data-go="/s/quote/new?prod=${p.id}">${ic('rupee')}Quotation</button></div>`,
  };
});

/* ---- buyer app: products + enquiry, no sign-in ---- */
/* store: everything AAIRASAFE makes — by category, most ordered, special protection. No prices. */
const REP = { arc: 'AS-AF-C08', tfr: 'AS-FR-JK', ifr: 'AS-IFR-CA', e3: 'AS-E3-S47', ffw: 'AS-FF-CV', hv: 'AS-D3-J35', frd: 'AS-FRD-JK', den: 'AS-DN-JN', cot: 'AS-CC-001' };
const shopVis = () => PRODUCTS.filter(p => p.show !== false);
const pimg = p => prodImg(p) ? `<img src="${prodImg(p)}" alt="">` : prodSketch(p, 'mid');
const pcard = p => `<div class="pcard" data-go="/shop/p/${p.id}"><div class="pim">${pimg(p)}</div><b>${esc(p.name)}</b><span>${esc(p.spec)}</span></div>`;
const pgrid = l => `<div class="sgrid">${l.map(pcard).join('') || '<div class="empty" style="grid-column:1/3">No product found</div>'}</div>`;
const shopHelp = () => group([row({ icon: 'phone', cls: 'c-green', t: 'Call AAIRASAFE', s: FIRM.phone, act: 'shopCall' }), row({ icon: 'msg', cls: 'c-green', t: 'WhatsApp us', s: 'Photos, sizes, bulk orders', act: 'shopWa' }), row({ icon: 'mail', cls: 'c-blue', t: 'Need something else?', s: 'Tell us what you need', go: '/shop/ask/any' })], 'Talk to us');
const sizeText = t => ({ gloves: 'S, M, L, XL', balaclava: 'Free size', socks: 'Free size', apron: 'Standard · custom length', legguard: 'Free size · adjustable straps' })[t] || 'S to 3XL · custom on order';
route(/^\/shop$/, () => {
  const q = (S.shopQ || '').trim().toLowerCase(), vis = shopVis();
  const res = q ? vis.filter(p => `${p.name} ${p.spec} ${GR(p.grp).name} ${typeName(p.type)}`.toLowerCase().includes(q)) : null;
  return {
    title: 'Store', noTabs: true, cls: 'shop', back: ['Welcome', '/login'],
    note: ['Store', `What dealers and direct buyers see: all ${vis.length} products by category, the most-ordered ones and special protection. No prices. Every product has Send enquiry, Call and WhatsApp. Hussain chooses what shows here (Products → Show to buyers).`],
    body: `<label class="search">${ic('search')}<input id="shop-q" data-sq="1" placeholder="Search: arc 12 cal, coverall, molten…" value="${esc(S.shopQ || '')}" autocomplete="off"></label>
    ${res ? `<div class="sec-h">${res.length} result${res.length === 1 ? '' : 's'}</div>${pgrid(res)}` : `
    <div class="sec-h">Shop by category</div>
    <div class="cgrid">${GROUPS.map(g => { const n = vis.filter(p => p.grp === g.id).length; return n ? `<div class="ccard" data-go="/shop/c/${g.id}"><div class="pim">${pimg(PR(REP[g.id]) || vis.find(p => p.grp === g.id))}</div><b>${g.name}</b><span>${n} products</span></div>` : ''; }).join('')}</div>
    <div class="sec-h">Most ordered</div><div class="hscroll">${vis.filter(p => p.hot).map(pcard).join('')}</div>
    <div class="sec-h">Special protection</div><div class="hscroll">${vis.filter(p => p.special).map(pcard).join('')}</div>`}
    ${shopHelp()}<div class="sec-f" style="text-align:center;padding:6px 30px 40px">${FIRM.mail} · ${FIRM.web}</div>`,
  };
});
route(/^\/shop\/c\/(\w+)$/, gid => {
  const g = GR(gid) || GROUPS[0], all = shopVis().filter(p => p.grp === g.id), cals = [...new Set(all.filter(p => p.cal).map(p => String(p.cal)))];
  if (FRESH || !S.shopCal) S.shopCal = 'all';
  const l = all.filter(p => S.shopCal === 'all' || 'c' + p.cal === S.shopCal);
  const body = cals.length && S.shopCal === 'all' ? cals.map(c => `<div class="sec-h">${c} cal/cm²${c === '40' ? '' : ` · PPE Cat ${+c >= 25 ? 3 : 2}`}</div>${pgrid(all.filter(p => String(p.cal) === c))}`).join('') : pgrid(l);
  return {
    title: g.name, back: ['Store', '/shop'], noTabs: true,
    note: ['Store · category', gid === 'arc' ? 'Arc flash range by arc rating: tap 8, 12, 16, 25 or 40 cal to see that level only.' : 'One category of the store. Tap a product for details and Send enquiry.'],
    body: `<div class="csub">${g.sub} · ${all.length} products</div>${cals.length ? chips('shopCal', [['all', 'All'], ...cals.map(c => ['c' + c, c + ' cal'])], 'cal') : ''}${body}${shopHelp()}<div style="height:30px"></div>`,
  };
});
route(/^\/shop\/p\/([\w-]+)$/, id => {
  const p = PR(id) || PRODUCTS[0];
  return {
    title: p.name, back: [GR(p.grp).short || GR(p.grp).name, '/shop/c/' + p.grp], noTabs: true, large: false,
    note: ['Store · product', 'Photo or drawing, what it is, colour, sizes and the standards it is made to. Call goes to AAIRASAFE’s phone, WhatsApp opens a chat, Send enquiry fills a short form. No prices — AAIRASAFE quotes after the enquiry.'],
    body: `<div class="card pbig">${prodBig(p)}</div>
    <div class="edh"><h2>${esc(p.name)}</h2><div>${esc(p.spec)}</div></div>
    ${group([row({ t: 'Category', v: esc(GR(p.grp).name) }), row({ t: 'Type', v: typeName(p.type) }), row({ t: 'Colour', v: esc(p.colName || 'On request') + ' · others on request' }), row({ t: 'Sizes', v: sizeText(p.type) }), row({ t: 'Minimum order', v: '25 pcs' })])}
    ${(p.stds || []).length ? group(p.stds.map(([s, l]) => row({ t: s, s: STDS[s] ? STDS[s][1].split(' (')[0] : '', v: esc(l) })), 'Made to', 'Test reports are shared with the quotation.') : ''}
    <div style="height:110px"></div>`,
    float: `<div class="shopbar"><button class="btn w" data-act="shopCall">${ic('phone')}Call</button><button class="btn w" data-act="shopWa">${ic('msg')}WhatsApp</button><button class="btn p" data-go="/shop/ask/${p.id}">Send enquiry</button></div>`,
  };
});
route(/^\/shop\/ask\/([\w-]+)$/, id => {
  const p = PR(id); if (FRESH) S.shopKind = S.shopKind || 'Direct buyer';
  return {
    title: 'Send enquiry', back: ['Back', p ? '/shop/p/' + id : '/shop'], noTabs: true, large: false,
    note: ['Buyer app · enquiry', 'Short form, no account. Dealer or direct buyer, company, name, phone, city, quantity. Sending makes a New enquiry (source: App) and an alert for Hussain.'],
    body: `${p ? `<div class="card" style="display:flex;gap:12px;align-items:center">${thumb(p.id)}<div><b>${esc(p.name)}</b><div style="color:var(--l2);font-size:14px">${esc(p.spec)}</div></div></div>` : ''}
    <div class="sec-h">I am a</div>${seg('shopKind', [['Direct buyer', 'Direct buyer'], ['Dealer', 'Dealer']])}
    ${group([`<div class="row"><span class="lbl">Company</span><input id="sa-co" placeholder="Company name"></div>`, `<div class="row"><span class="lbl">Your name</span><input id="sa-who"></div>`, `<div class="row"><span class="lbl">Phone</span><input id="sa-ph" inputmode="tel" placeholder="10-digit mobile"></div>`, `<div class="row"><span class="lbl">City</span><input id="sa-city"></div>`])}
    ${group([`<div class="row"><span class="lbl">Quantity</span><input id="sa-qty" inputmode="numeric" placeholder="e.g. 100"></div>`, `<div class="row col"><textarea id="sa-msg" placeholder="${p ? 'Colour, logo, sizes, need by…' : 'What do you need? Garment, quantity, colour, standard…'}"></textarea></div>`], 'What you need')}
    <div class="btns"><button class="btn p" data-act="shopSend" data-p="${p ? p.id : ''}">Send enquiry</button></div><div class="sec-f" style="text-align:center">AAIRASAFE will call you within one working day.</div><div style="height:30px"></div>`,
  };
});
route(/^\/shop\/sent$/, () => {
  const e = EQ(Q.get('e')) || ENQS[0], b = B(e.b);
  return {
    title: 'Sent', noTabs: true, noNav: true,
    note: ['Buyer app · sent', 'The buyer sees this. In Hussain’s app the enquiry is already under Enquiries → New, with an alert.'],
    body: `<div class="sent"><span>${ic('check')}</span><h2>Enquiry sent</h2><p>Thank you${b.who ? ', ' + esc(b.who.split(',')[0]) : ''}. AAIRASAFE will call you on ${esc(b.phone)} within one working day.</p>
    <div class="btns" style="width:100%"><button class="btn p" data-go="/shop">See more products</button><button class="btn w" data-go="/s/enq/${e.id}">Mockup: see it in Hussain’s app</button></div></div>`,
  };
});

/* ---- import leads from a sheet (LMS) ---- */
const SAMPLE_SHEET = [['Company', 'Contact Person', 'Mobile', 'City', 'Requirement', 'Qty', 'Lead Source'], ['Vindhya Cement Works', 'R. Tiwari', '94251 30087', 'Satna', 'FR coverall 350 GSM, orange', 150, 'IndiaMART'], ['Ganga Power Projects', 'M. Singh', '98390 77215', 'Varanasi', 'Arc flash shirt & trouser 8 cal', 80, 'Trade fair'], ['Sunrise Pharma Labs', 'D. Patel', '97250 18843', 'Ahmedabad', 'IFR coverall, navy, anti-static', 60, 'Website'], ['Mehta Safety Traders (dealer)', 'N. Mehta', '98110 54420', 'Delhi', 'E3 jacket & trouser, dealer price list', 200, 'Referral']];
const COLMAP = [['phone', /phone|mobile|whats|cell|contact no|number/i], ['email', /e-?mail/i], ['qty', /qty|quantity|pcs|nos\b|units/i], ['who', /contact|person|owner|name of/i], ['city', /city|location|place|district|state|town/i], ['t', /product|requirement|need|item|enquiry|inquiry|message|remark|detail|description/i], ['src', /source|lead from|channel|via/i], ['name', /company|firm|organi[sz]ation|business|party|customer|client|name/i]];
function showImport(rows, fname) {
  rows = rows.filter(r => r.some(c => String(c).trim()));
  if (rows.length < 2) return hud('No rows found in the sheet', 'alert');
  const head = rows[0].map(String), map = {};
  head.forEach((h, i) => { const m = COLMAP.find(([k, re]) => re.test(h) && !(k in map)); if (m) map[m[0]] = i; });
  if (!('name' in map) && !('who' in map)) return hud('Could not find a company or name column', 'alert');
  const leads = rows.slice(1).map(r => { const g = k => k in map ? String(r[map[k]] ?? '').trim() : ''; const name = g('name') || g('who'); return { name, who: g('who'), phone: g('phone'), city: g('city'), t: g('t') || 'Enquiry from sheet', qty: parseInt(g('qty')) || 0, src: g('src'), dealer: /dealer|trader|distributor/i.test(name + ' ' + g('src')) }; }).filter(l => l.name);
  S.imp = leads;
  const L = { name: 'Company', who: 'Contact', phone: 'Phone', city: 'City', t: 'Requirement', qty: 'Quantity', src: 'Source', email: 'Email' };
  sheet(`<div class="sheet-h"><a data-act="closeOv">${ic('x')}</a><b>Import leads</b><a data-act="impOk" style="background:var(--tint);color:#fff">${ic('check')}</a></div>
  ${group([row({ icon: 'table', cls: 'c-green', t: esc(fname), s: `${leads.length} lead${leads.length > 1 ? 's' : ''} found` })])}
  ${group(Object.entries(map).map(([k, i]) => row({ t: L[k], v: `<small>from “${esc(head[i])}”</small>` })), 'Columns matched')}
  ${group(leads.slice(0, 4).map(l => row({ t: esc(l.name), s: `${esc(l.phone || '—')} · ${esc(l.city || '—')} · ${esc(l.t)}${l.qty ? ' · ' + l.qty : ''}` })), 'Preview', leads.length > 4 ? `and ${leads.length - 4} more` : '')}
  <div class="btns" style="padding-bottom:26px"><button class="btn p" data-act="impOk">Add ${leads.length} as new enquiries</button></div>`);
}
async function readSheet(f) {
  hud('Reading sheet…', 'table');
  try { await loadLib('assets/lib/xlsx.mini.min.js'); const wb = XLSX.read(await f.arrayBuffer()); showImport(XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, defval: '' }), f.name); }
  catch (_) { hud('Could not read this file', 'alert'); }
}

Object.assign(ACT, {
  pdfGo: a => { closeOv(); const e = PDFS[curPath]; e && e.file && doSend(a.dataset.h, e.file); },
  docAdd: a => { const r = findRec(a.dataset.id); pickFile('application/pdf,image/*,.doc,.docx,.xls,.xlsx,.csv', f => { r.docs = [...(r.docs || []), fileRec(f)]; refresh(); hud('Attached', 'clip'); }); },
  docOpen: a => { const r = findRec(a.dataset.id), i = +a.dataset.i, d = r.docs[i]; actionSheet(esc(d.name), [['Open', () => openFile(d), '', 'file'], ['Send on WhatsApp', () => shareFile(d), '', 'msg'], ['Remove', () => { r.docs.splice(i, 1); refresh(); }, 'red', 'del']]); },
  repOpen: a => { const r = REPORTS.find(x => x.id === a.dataset.id); actionSheet(`${r.std} · ${r.no}`, [...(r.file ? [['Open report', () => openFile(r.file), '', 'file'], ['Send on WhatsApp', () => shareFile(r.file), '', 'msg']] : [['Upload report file', () => pickFile('application/pdf,image/*', f => { r.file = fileRec(f); refresh(); hud('Report attached', 'clip'); }), '', 'upload']]), ['Edit', () => nav('/edit/report/' + r.id), '', 'edit']]); },
  stockNew: () => nav('/edit/stock/new?cat=' + S.stCat),
  enqAdd: () => actionSheet('Add enquiry', [['New enquiry', () => nav('/s/enq/new'), '', 'mail'], ['Import leads from a sheet', () => ACT.importSheet(), '', 'table']]),
  importSheet: () => actionSheet('Import leads', [['Choose Excel or CSV file', () => pickFile('.xlsx,.xls,.csv', readSheet), '', 'table'], ['Try with a sample sheet', () => showImport(SAMPLE_SHEET, 'Sample leads.xlsx'), '', 'file']]),
  impOk: () => {
    let n = 0;
    (S.imp || []).forEach(l => {
      let b = BUYERS.find(x => x.name.toLowerCase() === l.name.toLowerCase());
      if (!b) { b = { id: 'b' + (BUYERS.length + 1), name: l.name, kind: l.dealer ? 'Dealer' : 'Direct buyer', who: l.who, phone: l.phone, city: l.city, ind: '—', bal: 0, avg: 0 }; BUYERS.push(b); }
      ENQS.unshift({ id: 'EQ-' + (119 + ENQS.length - 5), b: b.id, t: l.t + (l.src ? ` (via ${l.src})` : ''), qty: l.qty || 0, unit: 'nos', need: '—', st: 'New', date: TODAY, src: 'Sheet' }); n++;
    });
    closeOv(); S.enqTab = 'New'; refresh(); banner(`${n} leads imported`, 'Added under Enquiries → New. Buyers made where new.');
  },
  /* edit form */
  fPick: a => { const k = a.dataset.k, fl = FORMS[S.fdKind].f.find(x => x[0] === k); const o = opts(fl[3]); actionSheet(fl[1], o.map(([v, l]) => [esc(l) + (S.fd[k] === v ? ' ✓' : ''), () => { S.fd[k] = v; refresh(); }])); },
  fSet: a => { S.fd[a.dataset.k] = isNaN(a.dataset.v) ? a.dataset.v : +a.dataset.v; refresh(); },
  fBool: a => { S.fd[a.dataset.k] = !S.fd[a.dataset.k]; refresh(); },
  fCol: a => { const h = COLS[a.dataset.c], nm = a.dataset.c.replace(/^\w/, c => c.toUpperCase()); if (Array.isArray(S.fd.col)) S.fd.col = [h, h]; else S.fd.col = h; S.fd.colName = nm; refresh(); },
  fPhoto: () => photoSheet('Product photo', src => { if (src) { S.fd.photo = src; refresh(); } }),
  fFile: () => actionSheet('Test report', [['Choose PDF or file', () => pickFile('application/pdf,image/*', f => { S.fd.file = fileRec(f); refresh(); }), '', 'file'], ['Take photo of the report', () => pickFile('image/*', f => { S.fd.file = fileRec(f); refresh(); }, true), '', 'camera']]),
  fStdAdd: () => actionSheet('Add standard', Object.keys(STDS).filter(s => !(S.fd.stds || []).some(x => x[0] === s)).map(s => [`${s} · ${STDS[s][0]}`, () => { S.fd.stds = [...(S.fd.stds || []), [s, '—']]; refresh(); }])),
  fStdDel: a => { S.fd.stds = S.fd.stds.filter(x => x[0] !== a.dataset.s); refresh(); },
  fSave: () => {
    const [k, id] = curPath.split('/').slice(2), F = FORMS[k], fd = S.fd;
    F.f.filter(fl => fl[2] === 'num' || fl[2] === 'gst').forEach(([key]) => { if (fd[key] !== '' && fd[key] != null) fd[key] = parseFloat(String(fd[key]).replace(/[^\d.]/g, '')) || 0; });
    const need = F.req && F.f.find(fl => fl[0] === F.req);
    if (need && !String(fd[need[0]] || '').trim()) return hud(`Enter ${need[1].toLowerCase()}`, 'alert');
    let rec;
    if (id === 'new') { rec = { ...fd, id: F.newId(fd) }; delete rec.docs; F.list().unshift(rec); }
    else { rec = F.list().find(x => x.id === id); const docs = rec.docs; Object.assign(rec, fd); rec.docs = docs; }
    S.fdKey = null; navR(F.back(rec)); hud('Saved');
  },
  fDel: () => { const [k, id] = curPath.split('/').slice(2), F = FORMS[k]; actionSheet(`Delete this ${F.title.toLowerCase()}?`, [['Delete', () => { const l = F.list(), i = l.findIndex(x => x.id === id); if (i >= 0) l.splice(i, 1); S.fdKey = null; CLEAR = true; nav(F.del); hud('Deleted', 'del'); }, 'red', 'del']]); },
  addField: a => { S.afArea = a.dataset.area; S.afType = 'text'; sheet(afSheet()); setTimeout(() => $('#af-n') && $('#af-n').focus(), 420); },
  afType: a => { S.afType = a.dataset.v; const v = $('#af-n').value; setSheet(afSheet()); $('#af-n').value = v; },
  afOk: () => { const n = $('#af-n').value.trim(); if (!n) return hud('Enter a field name', 'alert'); FIELDS[S.afArea].push([n, S.afType]); closeOv(); refresh(); hud('Field added'); },
  fieldDel: a => { const l = FIELDS[a.dataset.area], i = +a.dataset.i; actionSheet(esc(l[i][0]), [['Remove field', () => { l.splice(i, 1); refresh(); }, 'red', 'del']]); },
  prodShow: a => { const p = PR(a.dataset.id); p.show = p.show === false; refresh(); hud(p.show ? 'Shown to buyers' : 'Hidden from buyers'); },
  /* buyer app */
  shopWa: () => { const p = curPath.startsWith('/shop/p/') && PR(curPath.split('/').pop()); window.open(`https://wa.me/91${digits10(FIRM.phone)}?text=${encodeURIComponent('Hello AAIRASAFE, ' + (p ? 'I want to know about ' + p.name + ' (' + p.id + ')' : 'I want to know about your products'))}`, '_blank'); },
  shopCall: () => dial(FIRM.phone),
  shopSend: a => {
    const v = id => ($('#' + id).value || '').trim(), co = v('sa-co'), ph = v('sa-ph').replace(/[^\d ]/g, '');
    if (!co) return hud('Enter company name', 'alert'); if (ph.replace(/\D/g, '').length < 10) return hud('Enter a 10-digit phone', 'alert');
    const p = PR(a.dataset.p); let b = BUYERS.find(x => x.name.toLowerCase() === co.toLowerCase());
    if (!b) { b = { id: 'b' + (BUYERS.length + 1), name: co, kind: S.shopKind, who: v('sa-who'), phone: ph, city: v('sa-city'), ind: '—', bal: 0, avg: 0 }; BUYERS.push(b); }
    const id = 'EQ-' + (119 + ENQS.length - 5), msg = v('sa-msg'), qty = parseInt(v('sa-qty')) || 0;
    ENQS.unshift({ id, b: b.id, t: (p ? p.name : 'General enquiry') + (msg ? ' — ' + msg : ''), qty, unit: p && p.type !== 'coverall' ? 'sets' : 'nos', need: '—', st: 'New', date: TODAY, src: 'App', prod: p ? p.id : null });
    ALERTS.unshift({ day: 'Today', icon: 'mail', c: 'b', t: `New enquiry from app · ${co}`, s: `${S.shopKind} · ${p ? p.name : 'General'}${qty ? ' × ' + qty : ''}`, time: 'now', go: '/s/enq/' + id });
    updateBadges(); navR('/shop/sent?e=' + id);
  },
});
function afSheet() { return `<div class="sheet-h"><a data-act="closeOv">${ic('x')}</a><b>New field · ${AREAS[S.afArea]}</b><a data-act="afOk" style="background:var(--tint);color:#fff">${ic('check')}</a></div>${group([`<div class="row"><input id="af-n" style="text-align:left" placeholder="Field name, e.g. Shade no."></div>`])}<div class="sec-h">Type</div><div class="chips">${['text', 'number', 'date', 'yes/no'].map(t => `<button class="chip ${S.afType === t ? 'on' : ''}" data-act="afType" data-v="${t}">${t[0].toUpperCase() + t.slice(1)}</button>`).join('')}</div><div style="height:22px"></div>`; }
document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.fk && S.fd) S.fd[t.dataset.fk] = t.value;
  if (t.dataset.cf && S.fd) S.fd.cf[t.dataset.cf] = t.value;
  if (t.dataset.firm) FIRM[t.dataset.firm] = t.value;
  if (t.dataset.sq) { S.shopQ = t.value; refresh(); }
});

/* ================= chrome: tab bar, index, notes ================= */
function updateBadges() {
  const a = $('#tb-alerts'), t = $('#tb-tasks'), s = $('#tb-studio');
  if (a) { const n = ALERTS.filter(x => x.day === 'Today').length; a.textContent = n; a.style.display = n ? '' : 'none'; }
  if (t) { const n = TASKS.filter(x => x.who === ME && !x.done).length; t.textContent = n; t.style.display = n ? '' : 'none'; }
  if (s) { const n = draftN(); s.textContent = n; s.style.display = n ? '' : 'none'; }
}
$('#tabbar').innerHTML = [['home', 'home', 'Home', '/'], ['studio', 'spark', 'Studio', '/tp'], ['tasks', 'tasks', 'Tasks', '/tasks'], ['alerts', 'bell', 'Alerts', '/alerts'], ['me', 'user', 'Me', '/me']].map(([k, i, l, g]) => `<div class="tab" data-tab="${k}" data-go="${g}">${ic(i)}${l}${k === 'alerts' ? `<span class="tbadge" id="tb-${k}"></span>` : ''}</div>`).join('');
updateBadges();
const INDEX = [
  ['Start', [['Welcome', '/login'], ['Sign in', '/signin'], ['Home', '/']]],
  ['Store (no sign-in)', [['Store', '/shop'], ['Arc flash', '/shop/c/arc'], ['Molten metal', '/shop/c/e3'], ['Product', '/shop/p/AS-AF-KIT40'], ['Send enquiry', '/shop/ask/AS-AF-KIT40']]],
  ['Tech Pack Studio (AI)', [['Studio', '/tp'], ['New · from words', '/tp/new?from=text'], ['New · from photo', '/tp/new?from=photo'], ['New · from enquiry', '/tp/new?enq=EQ-118'], ['Editor (draft)', '/tp/TP-0022'], ['Editor (sent)', '/tp/TP-0021'], ['TDS for buyer', '/doc/tds/TP-0021'], ['Tech pack for factory', '/doc/tpk/TP-0021']]],
  ['Sales', [['Sales', '/s'], ['Enquiries', '/s/enq'], ['Enquiry', '/s/enq/EQ-117'], ['New enquiry', '/s/enq/new'], ['New quotation', '/s/quote/new?enq=EQ-118'], ['Quotations', '/s/quotes'], ['Quotation PDF', '/doc/quote/QT-0412'], ['Buyers', '/s/buyers'], ['Buyer', '/s/buyer/b2'], ['Products', '/s/prices'], ['Product', '/s/product/AS-E3-S47'], ['Edit product', '/edit/product/AS-E3-S47']]],
  ['Production', [['Production', '/p'], ['Order tracker', '/p/order/SO-2031'], ['Fabric & trims', '/p/stock'], ['Fabric detail', '/p/stock/f-470'], ['Add fabric', '/edit/stock/new']]],
  ['Money & reports', [['Money', '/a'], ['Test reports', '/c'], ['Upload test report', '/edit/report/new']]],
  ['Everyone', [['Tasks', '/tasks'], ['Alerts', '/alerts'], ['Me', '/me'], ['Users & access', '/me/users'], ['AI settings', '/me/ai'], ['Firm details', '/me/firm'], ['Custom fields', '/me/fields']]],
];
$('#index').innerHTML = INDEX.map(([h, l]) => `<h4>${h}</h4>${l.map(([t, g]) => `<a data-go="${g}" data-path="${g}">${t}</a>`).join('')}`).join('') + `<p class="hint">Tip: click inside the phone like a real app. In a tech pack, type a change in “Ask AI” at the bottom.</p>`;
document.body.classList.add('theme-a');
function setNotes(s, p) {
  const [t, b] = s.note || [s.title || 'Screen', ''];
  $('#n-title').textContent = t; $('#n-body').innerHTML = `<p>${b}</p>`; $('#mininote').innerHTML = `<b>${t}</b><br>${b}`;
  const full = location.hash.slice(1) || '/';
  $$('#index a').forEach(a => a.classList.toggle('on', a.dataset.path === full || (a.dataset.path === p && !$$('#index a').some(x => x.dataset.path === full))));
  document.title = `aairasafe1 — ${t}`;
}
function fit() {
  const d = $('#device'), w = $('#devwrap');
  if (innerWidth <= 600) { d.style.transform = ''; w.style.width = ''; w.style.height = ''; return; }
  const sc = Math.min(1, (innerHeight - 48) / 874);
  d.style.transform = `scale(${sc})`; w.style.width = 415 * sc + 'px'; w.style.height = 874 * sc + 'px';
}
addEventListener('resize', fit); fit();
go();
/* demo states for screenshots: ?demo=bom etc. (mockup only) */
const DEMOS = {
  bom: () => { S.tpTab = 'bom'; refresh(); }, std: () => { S.tpTab = 'std'; refresh(); }, sizes: () => { S.tpTab = 'sizes'; refresh(); }, back: () => { S.tpView = 'back'; refresh(); },
  ask: () => { $('#ask-in').value = 'navy and orange, add vertical shoulder tape'; ACT.ask({ dataset: {} }); },
  draft: () => { $('#n-text').value = 'Need 8 cal arc flash coverall, royal blue with red contrast, tape on arms and legs, company logo on chest and back, 75 nos'; ACT.aiDraft(); },
  done: () => { $('#n-text').value = 'Need 8 cal arc flash coverall, royal blue with red contrast, tape on arms and legs, company logo on chest and back, 75 nos'; ACT.aiDraft(); },
  ref: () => { $('#n-text').value = 'IFR coverall, red, reflective tape on arms and legs and vertical on shoulders, zip front, logo on chest, 100 nos'; ACT.aiDraft(); },
  p2: () => { const sc = $('.screen .scroll'); sc.scrollTop = sc.scrollHeight; },
  edit: () => ACT.tpEdit({ dataset: { f: 'colName' } }),
  imp: () => showImport(SAMPLE_SHEET, 'Sample leads.xlsx'),
  pd: () => ACT.addDone({ dataset: { id: 'SO-2031' } }),
  ask2: () => { $('#sa-co').value = 'Bharat Steel Fab'; $('#sa-ph').value = '98765 43210'; $('#sa-who').value = 'Vikas'; $('#sa-qty').value = '120'; ACT.shopSend({ dataset: { p: 'AS-AF-C08' } }); },
};
const DEMO = new URLSearchParams(location.search).get('demo'); if (DEMO && DEMOS[DEMO]) setTimeout(DEMOS[DEMO], 700);
