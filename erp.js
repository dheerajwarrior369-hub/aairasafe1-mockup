/* ================= v5 (16 Dec): the EHN One business modules for AAIRASAFE ================
   Take order → order receipt → floor → delivery challan → tax invoice → payment receipt → ledger.
   Purchase orders with approval, purchases, expenses, GST, reports, documents, finished goods,
   daily production, job-work challans, visits & beat, daily sales report, price lists.
   (EHN's Digital part is left out on purpose.) Loaded after app.js. */

const R2 = (re, fn) => { const i = ROUTES.findIndex(r => String(r[0]) === String(re)); if (i >= 0) ROUTES[i] = [re, fn]; else ROUTES.push([re, fn]); };
const enc = id => encodeURIComponent(id), dec = id => decodeURIComponent(id);
const sumSz = sz => Object.values(sz || {}).reduce((a, b) => a + (+b || 0), 0);
const szTxt = sz => Object.entries(sz || {}).filter(([, q]) => +q).map(([s, q]) => s === 'Free' ? `${q} free size` : /^[A-Z0-9]{1,3}$/.test(s) ? `${s} ${q}` : `${s} ${q}`).join(' · ');
const PT = name => PTYPES.find(t => t.name === name) || PTYPES[0];
const partyRate = (pid, b) => Math.round(PR(pid).price * (1 - PT(B(b).kind).disc / 100));
/* 8-digit HSN by garment and fibre (cotton vs man-made: IFR, aramid, Moda blend, FR hi-vis), as on AAIRASAFE's own invoice (cotton coverall = 62113200). CA to confirm before going live. */
const HSN = { coverall: ['62113200', '62113300'], kit: ['62113200', '62113300'], apron: ['62113200', '62113300'], set: ['62032200', '62032300'], jset: ['62032200', '62032300'], jacket: ['62033200', '62033300'], pant: ['62034200', '62034300'], shirt: ['62052000', '62053000'], tshirt: ['61091000', '61099020'], gloves: ['62160000', '62160000'], balaclava: ['65050090', '65050090'], legguard: ['63079090', '63079090'], socks: ['61159500', '61159600'] };
const mmf = p => ['arc', 'ifr', 'hv'].includes(p.grp) || /IFR|Inherent|Moda|aramid|FR knit/i.test(p.spec || '');
const hsnOf = p => p.hsn || (HSN[p.type] || HSN.coverall)[mmf(p) ? 1 : 0];
const hsnTxt = h => String(h).replace(/^(\d{4})(\d{2})(\d{2})$/, '$1 $2 $3');
const STC = { 'Uttar Pradesh': '09', Delhi: '07', Haryana: '06', Uttarakhand: '05', Bihar: '10', 'Madhya Pradesh': '23', Chhattisgarh: '22', Odisha: '21', Jharkhand: '20', 'West Bengal': '19', Gujarat: '24', Maharashtra: '27', Rajasthan: '08', Punjab: '03', Telangana: '36', 'Andhra Pradesh': '37', Karnataka: '29', 'Tamil Nadu': '33', Kerala: '32', Assam: '18' };
const interState = b => (B(b).state || FIRM.state) !== FIRM.state;
const szFor = p => ['balaclava', 'apron', 'legguard', 'socks'].includes(p.type) ? ['Free'] : SIZES;
const SUP = id => SUPPLIERS.find(s => s.id === id) || SUPPLIERS[0];
const nextNum = (ids, pre, pad = 4) => pre + String(Math.max(0, ...ids.filter(x => x.startsWith(pre)).map(x => +(x.match(/(\d+)$/) || [0, 0])[1])) + 1).padStart(pad, '0');
const sub2 = t => `<small style="font-weight:400;color:var(--l2)">${t}</small>`;
const thisMonth = d => /Dec$/.test(d);
const inp = (lbl, path, val, o = {}) => `<div class="row"><span class="lbl">${lbl}</span><input id="f-${path.replace(/\./g, '-')}" data-o="${path}" ${o.live ? 'data-live="1"' : ''} ${o.num ? 'inputmode="decimal"' : ''} value="${esc(val ?? '')}" placeholder="${o.ph || ''}"></div>`;

function inWords(n) {
  n = Math.round(n);
  const a = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const t = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  const w2 = x => x < 20 ? a[x] : t[Math.floor(x / 10)] + (x % 10 ? ' ' + a[x % 10] : '');
  const w3 = x => (x >= 100 ? a[Math.floor(x / 100)] + ' Hundred' + (x % 100 ? ' ' : '') : '') + (x % 100 ? w2(x % 100) : '');
  let s = ''; const cr = Math.floor(n / 1e7); n %= 1e7; const l = Math.floor(n / 1e5); n %= 1e5; const th = Math.floor(n / 1e3); n %= 1e3;
  if (cr) s += w3(cr) + ' Crore '; if (l) s += w2(l) + ' Lakh '; if (th) s += w2(th) + ' Thousand '; if (n) s += w3(n);
  return 'Rupees ' + (s.trim() || 'Zero') + ' Only';
}
/* bill maths: lines [pid, colour, sizes, rate, gst]; discount % on the lines; freight taxed at the highest line rate */
function billCalc(items, disc = 0, freight = 0, b) {
  disc = +disc || 0; freight = +freight || 0;
  const lines = items.map(([pid, col, sz, rate, gst]) => { const q = sumSz(sz), amt = q * (+rate || 0); return { pid, col, sz, q, rate: +rate || 0, gst: +gst || PR(pid).gst, amt, tx: amt * (1 - disc / 100) }; });
  const sub = lines.reduce((a, l) => a + l.amt, 0), dv = sub * disc / 100, taxable = sub - dv;
  const fg = freight ? Math.max(5, ...lines.map(l => l.gst)) : 0, by = {};
  lines.forEach(l => { by[l.gst] = (by[l.gst] || 0) + l.tx; }); if (freight) by[fg] = (by[fg] || 0) + freight;
  const tax = Object.entries(by).map(([r, base]) => ({ r: +r, base, t: base * r / 100 })).sort((x, y) => x.r - y.r);
  const gstT = tax.reduce((a, x) => a + x.t, 0), raw = taxable + freight + gstT, total = Math.round(raw);
  return { lines, sub, dv, taxable, freight, tax, gstT, total, ro: total - raw, inter: b ? interState(b) : false, pcs: lines.reduce((a, l) => a + l.q, 0) };
}
const invCalc = v => billCalc(v.items, v.disc, v.freight, v.b);
const ordCalc = o => billCalc(o.items, 0, 0, o.b);
const purCalc = p => { const base = p.items.reduce((a, [, q, r]) => a + q * r, 0), g = p.items.reduce((a, [, q, r, gs]) => a + q * r * (gs || 5) / 100, 0); return { base, g, total: Math.round(base + g) }; };
const SOST = o => o.stage === 'new' ? 'Order taken' : o.stage === 'packed' ? 'Packed' : o.stage === 'sent' ? 'Dispatched' : o.stage === 'done' ? 'Delivered' : 'In production';
const soPill = o => pill({ 'Order taken': 'b', 'In production': 'o', Packed: 'p', Dispatched: 'g', Delivered: 'n' }[SOST(o)], SOST(o));
const invSt = v => pill({ Paid: 'g', 'Part paid': 'o', Due: 'r' }[v.st] || 'n', v.st);
const openSO = () => ORDERS.filter(o => !['sent', 'done'].includes(o.stage)).length;
const toPay = () => SUPPLIERS.reduce((a, s) => a + s.bal, 0);
const salesMonth = (b) => INVOICES.filter(v => thisMonth(v.date) && (!b || v.b === b)).reduce((a, v) => a + invCalc(v).total, 0);
const fgLow = () => FG.filter(f => sumSz(f[2]) < f[3]).length;
const poWait = () => POS.filter(p => p.st === 'Awaiting approval').length;

/* rows */
const soRow = o => row({ lead: thumb(o.p), ind: 64, t: B(o.b).name, s: `${o.id} · ${o.date} · ${o.items.length} item${o.items.length > 1 ? 's' : ''}<br>${soPill(o)}`, v: `${o.qty} pcs<br><small>${inrS(ordCalc(o).total)}</small>`, vk: 1, go: '/s/order/' + o.id });
const invRow = v => row({ icon: 'receipt', cls: v.st === 'Paid' ? 'c-green' : v.st === 'Due' ? 'c-red' : 'c-orange', t: B(v.b).name, s: `${v.id} · ${v.date}`, v: `${inr(invCalc(v).total)}<br><small>${v.st}</small>`, vk: 1, go: '/doc/inv/' + enc(v.id) });
const rcRow = p => row({ icon: 'wallet', cls: 'c-green', t: B(p.b).name, s: `${p.id} · ${p.date} · ${p.mode}${p.ref ? ' · ' + p.ref : ''}`, v: inr(p.amt), go: '/doc/rc/' + p.id });
const dcRow = c => row({ icon: c.type === 'jw' ? 'clip' : 'truck', cls: c.type === 'jw' ? 'c-purple' : 'c-blue', t: c.type === 'jw' ? SUP(c.j).name : B(c.b).name, s: `${c.id} · ${c.date}${c.order ? ' · ' + c.order : ''}${c.type === 'jw' ? ' · ' + c.st : c.vehicle ? ' · ' + c.vehicle : ''}`, v: c.type === 'jw' ? `${c.mat[0][1]}<br><small>${c.mat[0][2]}</small>` : `${c.items.reduce((a, i) => a + sumSz(i[2]), 0)}<br><small>pcs</small>`, vk: 1, go: '/doc/dc/' + enc(c.id) });
const poRow = p => row({ icon: 'pkg', cls: p.st === 'Awaiting approval' ? 'c-orange' : p.st === 'Approved' ? 'c-blue' : 'c-green', t: SUP(p.sup).name, s: `${p.id} · ${p.date} · ${p.items.map(([s, q]) => `${SKS(s).name.split(' · ')[0]} ${num(q)} ${SKS(s).unit}`).join(', ')}`, v: p.st === 'Awaiting approval' ? pill('o', 'To approve') : '', go: '/p/po/' + p.id });

/* ---------- size sheet: one sheet for order lines, invoice lines, challan lines and finished goods ---------- */
function szSheet() {
  const c = S.cs, p = PR(c.pid), cus = Object.keys(c.sz).filter(k => k !== 'Free' && !SIZES.includes(k)), sizes = cus.length ? cus : szFor(p), tot = sumSz(c.sz);
  return `<div class="sheet-h"><a data-act="closeOv">${ic('x')}</a><b>${c.target === 'fg' ? 'Finished goods' : cus.length ? 'Quantity' : 'Pieces by size'}</b><a data-act="szOk" style="background:var(--tint);color:#fff">${ic('check')}</a></div>
  <div class="card" style="display:flex;gap:12px;align-items:center;margin:0 0 4px">${thumb(p.id)}<div style="min-width:0"><b style="font-size:16px">${esc(p.name)}</b><div style="color:var(--l2);font-size:13.5px">${p.id} · ${esc(p.spec)}</div></div></div>
  ${group(sizes.map(s => `<div class="row"><div class="t">${s === 'Free' ? 'Free size' : SIZES.includes(s) ? 'Size ' + s : s === 'Qty' ? 'Quantity' : esc(s)}</div><div class="step"><button data-act="szD" data-s="${s}" data-d="-5">−</button><input id="sz-${s.replace(/\W/g, '')}" data-szin="${s}" inputmode="numeric" value="${c.sz[s] || 0}"><button data-act="szD" data-s="${s}" data-d="5">+</button></div></div>`), '', '± 5 a tap, or type the number.')}
  ${c.target === 'fg' ? '' : group([`<div class="row"><span class="lbl">Colour</span><input id="sz-col" value="${esc(c.col || '')}"></div>`].concat(c.target === 'dc' ? [] : [`<div class="row"><span class="lbl">Rate ₹ / pc</span><input id="sz-rate" inputmode="decimal" value="${c.rate}"></div>`, `<div class="row"><span class="lbl">GST %</span><input id="sz-gst" inputmode="decimal" value="${c.gst}"></div>`]), '', c.target === 'dc' ? '' : `List price ${inr(p.price)}${c.b ? ` · ${B(c.b).kind} price ${inr(partyRate(p.id, c.b))}` : ''}`)}
  <div class="btns" style="padding-bottom:22px"><button class="btn p" data-act="szOk" id="sz-btn">${ic('check')}${c.target === 'fg' ? 'Save' : c.i === undefined ? 'Add' : 'Update'} · ${tot} pcs</button>${c.i !== undefined && c.target !== 'fg' ? `<button class="btn danger" data-act="szDel">${ic('del')}Remove line</button>` : ''}</div>`;
}
const szRead = () => { const c = S.cs; $$('[data-szin]').forEach(e => { c.sz[e.dataset.szin] = Math.max(0, +e.value || 0); }); const col = $('#sz-col'), r = $('#sz-rate'), g = $('#sz-gst'); if (col) c.col = col.value; if (r) c.rate = +r.value || 0; if (g) c.gst = +g.value || 0; };
const openSz = (target, pid, line, i, b) => { const p = PR(pid); S.cs = { target, pid, i, b, sz: { ...(line ? line[2] : target === 'qt' ? { Qty: 0 } : {}) }, col: line ? line[1] : p.colName, rate: line && line[3] !== undefined ? line[3] : b ? partyRate(pid, b) : p.price, gst: line && line[4] !== undefined ? line[4] : p.gst }; sheet(szSheet()); };
function pickSheet() {
  const q = (S.apQ || '').toLowerCase(), list = PRODUCTS.filter(p => (S.apG === 'all' || p.grp === S.apG) && (!q || (p.name + ' ' + p.id + ' ' + p.spec).toLowerCase().includes(q)));
  return `<div class="sheet-h"><a data-act="closeOv">${ic('x')}</a><b>Add product</b><span></span></div>
  <label class="search">${ic('search')}<input id="ap-q" data-apq="1" placeholder="Search ${PRODUCTS.length} products" value="${esc(S.apQ || '')}" autocomplete="off"></label>
  <div class="chips" style="margin:8px 0">${[['all', 'All']].concat(GROUPS.map(g => [g.id, g.short])).map(([v, l]) => `<button class="chip ${S.apG === v ? 'on' : ''}" data-act="apG" data-v="${v}">${l}</button>`).join('')}</div>
  ${group(list.slice(0, 40).map(p => row({ lead: thumb(p.id), ind: 64, t: esc(p.name), s: `${p.id} · ${inr(S.cs0 && S.cs0.b ? partyRate(p.id, S.cs0.b) : p.price)}`, act: 'apPick', data: `data-p="${p.id}"` })))}<div style="height:20px"></div>`;
}

/* ---------- Home ---------- */
const QK = [['bag', 'Take order', '/s/order/new'], ['rupee', 'Quotation', '/s/quote/new'], ['file', 'Proforma', '/a/pi/new'], ['truck', 'Challan', '/s/dc/new'], ['receipt', 'Tax invoice', '/a/inv/new'], ['wallet', 'Payment in', '/a/rc/new'], ['spark', 'AI TDS', '/tp/new'], ['pkg', 'Purchase order', '/p/po/new'], ['mail', 'Enquiry', '/s/enq/new']];
MODS.splice(0, MODS.length,
  { go: '/s', name: 'Sales', icon: 'store', cls: 'c-blue', sub: () => `${openSO()} open orders` },
  { go: '/p', name: 'Production', icon: 'factory', cls: 'c-orange', sub: () => `${floorN()} on the floor` },
  { go: '/a', name: 'Accounts', icon: 'rupee', cls: 'c-green', sub: () => `${inrS(recv())} to receive` },
  { go: '/tp', name: 'AI Studio', icon: 'spark', cls: 'c-ai', sub: () => 'TDS & tech packs' },
  { go: '/c', name: 'Test Reports', icon: 'award', cls: 'c-teal', sub: () => `${REPORTS.length} on file` },
  { go: '/s/prices', name: 'Products', icon: 'tag', cls: 'c-red', sub: () => `${PRODUCTS.length} products` });
const g2 = (rows, h, f) => rows.length ? group(rows, h, f) : '';
R2(/^\/$/, () => {
  const att = (c, icon, n, l, g) => `<div class="att" data-go="${g}"><span class="ai bg-${c}">${ic(icon)}</span><div><b>${n}</b><span>${l}</span></div></div>`;
  return {
    noNav: true, tab: 'home', title: 'Home', cls: 'homea',
    note: ['Home', 'Same daily screen as EHN One: the AAIRASAFE garment line-up with the logo and Hussain’s photo, cards for what needs action today (low stock, purchase orders to approve, open orders, money to receive, AI drafts), the six parts of the business, and quick shortcuts to make an order, challan, tax invoice, payment, AI TDS or purchase order.'],
    body: `<div class="hero-photo" data-go="/s/prices"><img src="assets/hero-lineup.jpg" alt="AAIRASAFE protective garments"><div class="hp-top"><span class="hp-logo"><img src="assets/logo-h.png" alt="AAIRASAFE"></span><span data-go="/me">${meAv()}</span></div></div>
    <div class="home-h"><div class="date">Wednesday, 16 December</div><h1>Good morning, Hussain</h1></div>
    <div class="hs">${att('r', 'alert', lowN() + fgLow(), 'Low stock', '/low')}${att('o', 'clock', poWait(), 'To approve', '/p/po')}${att('b', 'bag', openSO(), 'Open orders', '/s/orders')}${att('y', 'book', inrS(recv()), 'To receive', '/a/due')}${att('p', 'spark', draftN(), 'AI drafts', '/tp?f=Draft')}</div>
    <div class="mods">${MODS.map(m => `<div class="mod" data-go="${m.go}"><span class="ico md ${m.cls}">${ic(m.icon)}</span><div><b>${m.name}</b><small>${m.sub()}</small></div></div>`).join('')}</div>
    <div class="sec-h2">Quick</div><div class="quick g3">${QK.map(([i, l, g]) => `<div class="qa" data-go="${g}"><span>${ic(i)}</span><span>${l}</span></div>`).join('')}</div>`,
  };
});

/* ---------- Sales ---------- */
R2(/^\/s$/, () => {
  const tdy = BUYERS.filter(b => b.next === TODAY);
  return {
    title: 'Sales', back: ['Home', '/'], tab: 'home',
    note: ['Sales', 'Like EHN One: take an order at the party, share the order receipt, send it to the floor, make the delivery challan and tax invoice. Plus the B2B side: enquiries, AI tech pack, quotations. Below: new enquiries and today’s visits.'],
    body: `<div class="grid">${appI('/s/order/new', 'bag', 'c-blue', 'Take order')}${appI('/s/orders', 'checksq', 'c-green', 'Sales orders', ORDERS.filter(o => o.stage === 'new').length)}${appI('/s/dc', 'truck', 'c-teal', 'Delivery challan')}${appI('/a/inv', 'receipt', 'c-orange', 'Tax invoice')}${appI('/s/buyers', 'users', 'c-indigo', 'Parties')}${appI('/s/enq', 'mail', 'c-pink', 'Enquiries', newEnq())}${appI('/s/quotes', 'rupee', 'c-yellow', 'Quotations')}${appI('/tp', 'spark', 'c-ai', 'Tech packs')}${appI('/s/visits', 'pin', 'c-red', 'Visits & beat')}${appI('/s/dpr', 'chart', 'c-purple', 'Daily sales report')}${appI('/s/prices', 'tag', 'c-brown', 'Products')}${appI('/a/pi', 'file', 'c-gray', 'Proforma invoice', PROFORMAS.filter(v => v.st === 'Awaiting advance').length)}</div>
    ${g2(ENQS.filter(e => e.st === 'New').map(enqRow), 'New enquiries')}
    ${g2(tdy.map(b => row({ lead: tl(buySig(b)), ind: 44, t: b.name, s: `${b.kind} · ${b.city}${b.sm ? ' · ' + ST(b.sm).name.split(' (')[0] : ''}`, v: b.bal ? inrS(b.bal) : '', go: '/s/buyer/' + b.id })), 'Visits today')}`,
  };
});
R2(/^\/s\/buyers$/, () => {
  const q = (S.pq || '').toLowerCase(), list = BUYERS.filter(b => (S.pType === 'all' || b.kind === S.pType) && (!q || (b.name + b.city + b.who).toLowerCase().includes(q)));
  return {
    title: 'Parties', back: ['Sales', '/s'], tab: 'home', right: nb('plus', 'data-go="/edit/buyer/new"'),
    note: ['Parties', 'Every buyer by type: direct buyer, dealer, distributor, Govt / PSU, contractor. Each type has its own price list. The light shows how fast they pay: green up to 30 days, yellow 31–45, red over 45.'],
    body: `<label class="search">${ic('search')}<input id="q-pq" data-o="pq" data-live="1" placeholder="Search parties" value="${esc(S.pq || '')}" autocomplete="off"></label>
    ${group([row({ icon: 'plusc', cls: 'c-blue', t: 'Add party from GSTIN', s: 'Name, address and state fill in by themselves', act: 'gsNew' })])}
    ${chips('pType', [['all', 'All']].concat(PTYPES.map(t => [t.name, t.name])))}
    ${list.length ? group(list.map(b => row({ lead: tl(buySig(b)), ind: 44, t: b.name, s: `${b.kind} · ${b.city}`, v: b.bal ? inrS(b.bal) : '—', go: '/s/buyer/' + b.id }))) : `<div class="empty">No party found</div>`}`,
  };
});
R2(/^\/s\/buyer\/(\w+)$/, id => {
  const b = B(id), inter = interState(id), st = ORDERS.filter(o => o.b === id), iv = INVOICES.filter(v => v.b === id), pays = PAYMENTS.filter(p => p.b === id), vis = VISITS.filter(v => v.b === id);
  return {
    title: b.name, back: ['Parties', '/s/buyers'], tab: 'home', large: false, right: nbt('Edit', `data-go="/edit/buyer/${b.id}"`),
    note: ['Party', 'Like EHN One: payment signal, call / WhatsApp / map / visit, balance, take order and payment in one tap, then everything with this party: orders, invoices, payments, ledger, visits, enquiries and tech packs.'],
    body: `<div class="card" style="display:flex;gap:12px;align-items:center">${tl(buySig(b))}<div style="min-width:0"><b style="font-size:20px">${esc(b.name)}</b><div style="color:var(--l2);margin-top:2px">${esc(b.kind)} · ${esc(b.city)}${b.ind ? ' · ' + esc(b.ind) : ''}</div></div></div>
    <div class="actions" style="margin-top:12px"><div data-act="call" data-ph="${b.phone}">${ic('phone')}<span>Call</span></div><div data-act="wa" data-ph="${b.phone}">${ic('msg')}<span>WhatsApp</span></div><div data-act="mapGo" data-b="${b.id}">${ic('pin')}<span>Map</span></div><div data-act="visitIn" data-b="${b.id}">${ic('gps')}<span>Visit</span></div></div>
    <div class="kv" style="margin-top:12px"><div data-go="/a/ledger/${b.id}" style="cursor:pointer"><b style="color:${b.bal ? 'var(--r)' : 'inherit'}">${inrS(b.bal)}</b><span>Balance</span></div><div><b>${inrS(salesMonth(id))}</b><span>This month</span></div><div><b>${b.next || '—'}</b><span>Next visit</span></div></div>
    <div class="btns two"><button class="btn p" data-go="/s/order/new?b=${b.id}">${ic('bag')}Take order</button><button class="btn s" data-go="/a/rc/new?b=${b.id}">${ic('wallet')}Payment</button></div>
    ${group([row({ t: 'Contact', v: esc(b.who || '—') }), row({ t: 'Phone', v: esc(b.phone || '—') }), row({ t: 'GSTIN', v: esc(b.gstin || '—') }), row({ t: 'State', v: `${esc(b.state || FIRM.state)} · ${inter ? 'IGST' : 'CGST + SGST'}` }), row({ t: 'Address', v: `<small>${esc(b.addr || '—')}</small>` }), row({ t: 'Price list', v: `${esc(b.kind)}${PT(b.kind).disc ? ' · ' + PT(b.kind).disc + '% off' : ''}`, go: '/me/prices/' + PTYPES.indexOf(PT(b.kind)) }), row({ t: 'Salesman', v: b.sm ? ST(b.sm).name.split(' (')[0] : '—' })], 'Details')}
    ${cfGroup('buyer', b)}
    ${group([row({ icon: 'book', cls: 'c-brown', t: 'Ledger', s: 'Invoices, payments, running balance', v: inr(b.bal), go: '/a/ledger/' + b.id })])}
    ${st.length ? group(st.map(soRow), 'Orders') : ''}${iv.length ? group(iv.map(invRow), 'Invoices') : ''}${g2(QUOTES.filter(q => q.b === id).map(qtRow), 'Quotations')}${g2(PROFORMAS.filter(v => v.b === id).map(pfRow), 'Proforma invoices')}${pays.length ? group(pays.map(rcRow), 'Payments') : ''}
    ${vis.length ? group(vis.map(v => row({ icon: 'pin', cls: 'c-pink', t: `${v.date} · ${v.time}`, s: `${ST(v.by).name.split(' (')[0]} · ${esc(v.note)}`, v: v.order ? pill('g', 'Order') : '' })), 'Visits') : ''}
    ${group(ENQS.filter(e => e.b === id).map(enqRow), 'Enquiries')}${group(TECHPACKS.filter(t => t.b === id).map(t => row({ lead: tpThumb(t), ind: 64, t: t.name, s: t.id, v: stPill(t.st), go: '/tp/' + t.id })), 'Tech packs')}${docsGroup(b)}`,
  };
});

/* take order (EHN: product grid → review with rates → place → order receipt) */
R2(/^\/s\/order\/new$/, () => {
  if (FRESH && Q.get('b') && (!S.co || S.co.b !== Q.get('b'))) S.co = { b: Q.get('b'), cart: [] };
  if (!S.co) S.co = { b: null, cart: [] };
  const co = S.co;
  if (!co.b) {
    const q = (S.pq || '').toLowerCase();
    return {
      title: 'Take order', back: ['Sales', '/s'], tab: 'home', large: false,
      note: ['Take order · party', 'First pick the party. Their type decides the price list (dealer, distributor, PSU…).'],
      body: `<label class="search">${ic('search')}<input id="q-pq2" data-o="pq" data-live="1" placeholder="Search parties" value="${esc(S.pq || '')}" autocomplete="off"></label>${group([row({ icon: 'plusc', cls: 'c-blue', t: 'New party from GSTIN', s: 'Name and address fill in', act: 'coGst' })])}${group(BUYERS.filter(b => !q || (b.name + b.city).toLowerCase().includes(q)).map(b => row({ lead: tl(buySig(b)), ind: 44, t: b.name, s: `${b.kind} · ${b.city}`, act: 'coParty', data: `data-b="${b.id}"`, v: ic('chevR', 'chev') })), 'Order for')}`,
    };
  }
  const b = B(co.b), q = (S.coQ || '').toLowerCase(), list = PRODUCTS.filter(p => (S.coG === 'all' || p.grp === S.coG) && (!q || (p.name + ' ' + p.id + ' ' + p.spec).toLowerCase().includes(q)));
  const inCart = pid => co.cart.filter(l => l[0] === pid).reduce((a, l) => a + sumSz(l[2]), 0), c = billCalc(co.cart, 0, 0, co.b);
  return {
    title: 'Take order', back: ['Sales', '/s'], tab: 'home', large: false, noTabs: true,
    note: ['Take order', `Product grid at ${esc(b.kind)} prices. Tap a product, enter pieces size-wise (S to 3XL) and the colour; the rate can be changed. Then review and place the order.`],
    body: `<div class="card" style="display:flex;align-items:center;gap:10px">${tl(buySig(b))}<div style="flex:1;min-width:0"><b>${esc(b.name)}</b><div style="color:var(--l2);font-size:13.5px">${esc(b.kind)} price${PT(b.kind).disc ? ' · ' + PT(b.kind).disc + '% off' : ''}</div></div><button class="minib" data-act="coChange">Change</button></div>
    <label class="search" style="margin-top:12px">${ic('search')}<input id="q-co" data-o="coQ" data-live="1" placeholder="Search products" value="${esc(S.coQ || '')}" autocomplete="off"></label>
    ${chips('coG', [['all', 'All']].concat(GROUPS.map(g => [g.id, g.short])))}
    <div class="sgrid">${list.map(p => { const n = inCart(p.id); return `<div class="pcard" data-act="coAdd" data-p="${p.id}">${pimg(p)}<b>${esc(p.name)}</b><span>${inr(partyRate(p.id, co.b))}${n ? ` · <b style="color:var(--tint);display:inline">${n} pcs</b>` : ''}</span></div>`; }).join('')}</div><div style="height:96px"></div>`,
    float: co.cart.length ? `<div class="cartbar" data-go="/s/order/review"><div><b>${co.cart.length} item${co.cart.length > 1 ? 's' : ''} · ${c.pcs} pcs</b><br><span>${inr(c.taxable)} + GST</span></div><span class="go">Review${ic('chevR')}</span></div>` : '',
  };
});
R2(/^\/s\/order\/review$/, () => {
  if (!S.co || !S.co.b) return ROUTES.find(r => String(r[0]) === String(/^\/s\/order\/new$/))[1]();
  const co = S.co, b = B(co.b), c = billCalc(co.cart, 0, 0, co.b);
  if (co.due === undefined) { co.due = '10 Jan'; co.po = ''; co.note = ''; }
  return {
    title: 'Review order', back: ['Products', '/s/order/new'], tab: 'home', large: false, noTabs: true,
    note: ['Review order', 'Every line can be changed: sizes, colour, rate (“+ Add rate” in EHN). Add the buyer’s PO number and delivery date, then place the order. The order receipt goes on WhatsApp.'],
    body: `<div class="card"><b>${esc(b.name)}</b><div style="color:var(--l2);font-size:14px">${esc(b.kind)} · ${esc(b.city)} · ${c.inter ? 'IGST' : 'CGST + SGST'}</div></div>
    ${co.cart.length ? group(co.cart.map((l, i) => row({ lead: thumb(l[0]), ind: 64, t: esc(PR(l[0]).name), s: `${esc(l[1])} · ${szTxt(l[2])}<br>${sumSz(l[2])} × ${inr(l[3])} · GST ${l[4]}%`, v: inr(sumSz(l[2]) * l[3]), vk: 1, act: 'coEdit', data: `data-i="${i}"` })).concat([row({ icon: 'plus', cls: 'c-gray', t: '<span style="color:var(--tint)">Add product</span>', go: '/s/order/new' })]), 'Items', 'Tap a line to change sizes, colour or rate.') : `<div class="empty">No items yet</div>`}
    ${group([row({ t: 'Order date', v: TODAY + ' 2026' }), inp('Delivery by', 'co.due', co.due), inp('Buyer PO no.', 'co.po', co.po, { ph: 'Optional' }), inp('Note', 'co.note', co.note, { ph: 'e.g. logo on chest' })], 'Order')}
    ${group([row({ t: 'Taxable value', v: inr(c.taxable) }), row({ t: 'GST', v: inr(c.gstT) }), row({ t: '<b>Total</b>', v: `<b>${inr(c.total)}</b>` })])}
    <div class="btns"><button class="btn p" data-act="coPlace" ${co.cart.length ? '' : 'disabled style="opacity:.4"'}>${ic('check')}Place order</button></div><div style="height:30px"></div>`,
  };
});
R2(/^\/s\/order\/done\/([\w-]+)$/, id => {
  const o = ORD(id) || ORDERS[0], c = ordCalc(o);
  return {
    title: 'Order placed', noTabs: true, noNav: true,
    note: ['Order placed', 'Same as EHN One: share the order receipt on WhatsApp straight away, open it, or send the order to the floor.'],
    body: `<div class="sent" style="padding-top:110px"><span>${ic('check')}</span><h2>Order placed</h2><p>${o.id} · ${esc(B(o.b).name)}<br>${o.qty} pcs · ${inr(c.total)} with GST</p></div>
    <div class="btns"><button class="btn p" data-act="soShare" data-id="${o.id}">${ic('msg')}Share receipt on WhatsApp</button><button class="btn s" data-go="/doc/order/${o.id}">${ic('pdf')}View order receipt</button><button class="btn w" data-act="soFloor" data-id="${o.id}">${ic('factory')}Send to the floor</button><button class="btn w" data-go="/s/buyer/${o.b}">Back to ${esc(B(o.b).name)}</button></div>`,
  };
});
R2(/^\/s\/orders$/, () => {
  const T = { Open: o => !['sent', 'done'].includes(o.stage), Dispatched: o => o.stage === 'sent', Delivered: o => o.stage === 'done' }, list = ORDERS.filter(T[S.soTab]);
  return {
    title: 'Sales orders', back: ['Sales', '/s'], tab: 'home', right: nb('plus', 'data-go="/s/order/new"'),
    note: ['Sales orders', 'Order taken → in production → packed → dispatched → delivered. Open an order to send it to the floor, make the delivery challan or the tax invoice.'],
    body: `${seg('soTab', [['Open', `Open · ${ORDERS.filter(T.Open).length}`], ['Dispatched', 'Dispatched'], ['Delivered', 'Delivered']])}${list.length ? group(list.map(soRow)) : `<div class="empty">${ic('bag')}<br>Nothing here</div>`}`,
  };
});
R2(/^\/s\/order\/(SO-\d+)$/, id => {
  const o = ORD(id) || ORDERS[0], b = B(o.b), c = ordCalc(o), steps = ['Order taken', 'In production', 'Packed', 'Dispatched', 'Delivered'], k = steps.indexOf(SOST(o));
  const dcs = CHALLANS.filter(x => x.order === o.id), ivs = INVOICES.filter(v => v.order === o.id), tp = o.tp && TP(o.tp);
  const btn = [];
  if (o.stage === 'new') btn.push(`<button class="btn p" data-act="soFloor" data-id="${o.id}">${ic('factory')}Send to the floor</button>`);
  if (o.stage === 'packed') btn.push(`<button class="btn p" data-go="/s/dc/new?o=${o.id}">${ic('truck')}Make delivery challan</button>`);
  if (['packed', 'sent', 'done'].includes(o.stage) && !ivs.length) btn.push(`<button class="btn ${o.stage === 'packed' ? 's' : 'p'}" data-go="/a/inv/new?o=${o.id}">${ic('receipt')}Make tax invoice</button>`);
  if (o.stage === 'sent') btn.push(`<button class="btn s" data-act="soDeliv" data-id="${o.id}">${ic('check')}Mark delivered</button>`);
  const opf = PROFORMAS.find(v => v.o === o.id);
  if (opf) btn.push(`<button class="btn w" data-go="/doc/pi/${enc(opf.id)}">${ic('file')}Proforma ${opf.id.split('-').pop()}</button>`);
  else if (['new', 'fabric', 'cut', 'stitch', 'tape', 'qc', 'packed'].includes(o.stage)) btn.push(`<button class="btn w" data-go="/a/pi/new?o=${o.id}">${ic('file')}Make proforma invoice</button>`);
  btn.push(`<button class="btn w" data-go="/doc/order/${o.id}">${ic('pdf')}Order receipt</button>`);
  if (o.stage === 'new') btn.push(`<button class="btn danger" data-act="soDel" data-id="${o.id}">${ic('del')}Delete order</button>`);
  return {
    title: o.id, back: ['Orders', '/s/orders'], tab: 'home', large: false, right: nbt('Edit', `data-go="/edit/order/${o.id}"`),
    note: ['Sales order', 'One order from party to payment. “Make delivery challan” fills the challan from this order; “Make tax invoice” fills the invoice from the challan. Production stages show from the floor tracker.'],
    body: `<div class="card"><b style="font-size:18px">${esc(b.name)}</b><div style="color:var(--l2);font-size:14px">${o.date} · by ${ST(o.by || 'hu').name.split(' (')[0]}${o.po ? ' · PO ' + esc(o.po) : ''} · due ${o.due}</div></div>
    <div class="track">${steps.map((n, j) => `<div class="tstep ${j < k ? 'done' : j === k ? 'now' : ''}"><i>${j < k ? ic('check') : j + 1}</i><div><b>${n}</b><span>${j === 1 && k === 1 ? `${stName(o.stage)} · ${o.done} of ${o.qty}` : j === 3 && o.lr ? esc(o.lr) : ''}</span></div></div>`).join('')}</div>
    ${group(o.items.map(l => row({ lead: thumb(l[0]), ind: 64, t: esc(PR(l[0]).name), s: `${esc(l[1])} · ${szTxt(l[2])}`, v: `${sumSz(l[2])} × ${inr(l[3])}`, vk: 1 })), 'Items')}
    ${group([row({ t: 'Taxable value', v: inr(c.taxable) }), row({ t: `GST${c.inter ? ' (IGST)' : ' (CGST + SGST)'}`, v: inr(c.gstT) }), row({ t: '<b>Total</b>', v: `<b>${inr(c.total)}</b>` })])}
    ${group([o.stage !== 'new' ? row({ icon: 'factory', cls: 'c-orange', t: 'Floor tracker', s: `${stName(o.stage)}${['cut', 'stitch', 'tape', 'qc'].includes(o.stage) ? ` · ${o.done} of ${o.qty}` : ''}`, go: '/p/order/' + o.id }) : '', tp ? row({ icon: 'spark', cls: 'c-ai', t: 'Tech pack', s: tp.name, go: '/doc/tpk/' + tp.id }) : ''].concat(dcs.map(dcRow), ivs.map(invRow)).filter(Boolean))}
    <div class="btns">${btn.join('')}</div><div style="height:30px"></div>`,
  };
});

/* delivery challans + job-work challans */
R2(/^\/s\/dc$/, () => (FRESH && Q.get('t') && (S.dcTab = Q.get('t')), {
  title: 'Challans', back: ['Sales', '/s'], tab: 'home', right: nb('plus', `data-go="/s/dc/new${S.dcTab === 'jw' ? '?t=jw' : ''}"`),
  note: ['Challans', 'Delivery challans go with the goods to the buyer (vehicle, transporter, LR, e-way bill). Job-work challans send cut pieces and trims to stitching units and track what comes back.'],
  body: `${seg('dcTab', [['dc', 'Delivery'], ['jw', 'Job work']])}${group(CHALLANS.filter(c => c.type === S.dcTab).map(dcRow))}`,
}));
R2(/^\/s\/dc\/new$/, () => {
  if (FRESH || !S.dc) {
    const o = Q.get('o') && ORD(Q.get('o'));
    if (Q.get('t') === 'jw') { const f = ORDERS.find(x => ['cut', 'stitch'].includes(x.stage)) || ORDERS[1]; S.dc = { type: 'jw', j: 'j1', order: f.id, mat: [[`Cut pieces · ${PR(f.p).name}, ${f.col.toLowerCase()}`, f.qty - f.done, 'pcs'], ['FR reflective tape 50 mm', 0, 'm'], ['Meta-aramid thread Tex 40', 0, 'cones']], vehicle: '' }; }
    else S.dc = { type: 'dc', b: o ? o.b : (ORDERS.find(x => x.stage === 'packed') || ORDERS[0]).b, order: o ? o.id : (ORDERS.find(x => x.stage === 'packed') || {}).id || '', items: o ? o.items.map(l => [l[0], l[1], { ...l[2] }]) : [], vehicle: '', trans: '', lr: '', eway: '' };
    if (S.dc.type === 'dc' && !S.dc.items.length && S.dc.order) S.dc.items = ORD(S.dc.order).items.map(l => [l[0], l[1], { ...l[2] }]);
  }
  const d = S.dc, jw = d.type === 'jw', no = nextNum(CHALLANS.map(c => c.id), jw ? 'AS/JW-' : 'AS/DC-');
  const party = jw ? group(SUPPLIERS.filter(s => s.kind === 'Job worker').map(s => row({ lead: `<span class="radio ${d.j === s.id ? 'on' : ''}"></span>`, ind: 50, t: s.name, s: s.city, act: 'dcJ', data: `data-j="${s.id}"` })), 'Job worker')
    : group([row({ icon: 'building', cls: 'c-teal', t: esc(B(d.b).name), s: `${esc(B(d.b).addr || B(d.b).city)} · GSTIN ${esc(B(d.b).gstin || '—')}`, act: 'dcParty', v: '<span style="color:var(--tint);font-size:15px">Change</span>' })], 'To');
  const ords = ORDERS.filter(o => (jw ? ['fabric', 'cut', 'stitch', 'tape'].includes(o.stage) : o.b === d.b && !['done'].includes(o.stage)));
  return {
    title: jw ? 'Job-work challan' : 'Delivery challan', back: ['Challans', '/s/dc'], tab: 'home', large: false, noTabs: true,
    note: ['New challan', 'EHN-style challan form: party, auto challan number, against which order, items size-wise (from the order, editable), vehicle, transporter, LR and e-way bill. Saving marks the order dispatched and makes the PDF.'],
    body: `<div class="seg">${[['dc', 'Delivery'], ['jw', 'Job work']].map(([v, l]) => `<button class="${d.type === v ? 'on' : ''}" data-act="dcType" data-v="${v}">${l}</button>`).join('')}</div>
    ${party}
    ${group([row({ t: 'Challan no.', v: no }), row({ t: 'Date', v: TODAY + ' 2026' })])}
    ${ords.length ? `<div class="sec-h">Against order</div><div class="chips">${ords.map(o => `<button class="chip ${d.order === o.id ? 'on' : ''}" data-act="dcOrder" data-o="${o.id}">${o.id}${jw ? ' · ' + B(o.b).city : ''}</button>`).join('')}</div>` : ''}
    ${jw ? group(d.mat.map((m, i) => `<div class="row"><div class="t">${esc(m[0])}</div><input style="max-width:70px;text-align:right" data-o="dc.mat.${i}.1" inputmode="decimal" value="${m[1]}"><span style="color:var(--l2);margin-left:6px">${m[2]}</span></div>`), 'Material sent', 'Returnable · goods come back after stitching.')
      : d.items.length ? group(d.items.map((l, i) => row({ lead: thumb(l[0]), ind: 64, t: esc(PR(l[0]).name), s: `${esc(l[1])} · ${szTxt(l[2])}`, v: `${sumSz(l[2])}<br><small>pcs</small>`, vk: 1, act: 'dcEdit', data: `data-i="${i}"` })), 'Items', 'From the order. Tap a line to send part quantity.') : `<div class="empty">Pick an order to fill the items</div>`}
    ${group([inp('Vehicle no.', 'dc.vehicle', d.vehicle, { ph: 'UP32 AB 1234' })].concat(jw ? [] : [inp('Transporter', 'dc.trans', d.trans, { ph: 'e.g. TCI Freight' }), inp('LR no.', 'dc.lr', d.lr, { ph: 'Optional' }), inp('E-way bill no.', 'dc.eway', d.eway, { ph: 'Needed above ₹50,000' })]), 'Transport')}
    <div class="btns"><button class="btn p" data-act="dcSave">${ic('check')}Save & make PDF</button></div><div style="height:30px"></div>`,
  };
});

/* visits & beat, daily sales report */
R2(/^\/s\/visits$/, () => {
  const days = ['14 Dec', '15 Dec', '16 Dec', '17 Dec', '18 Dec', '19 Dec', '20 Dec'], wk = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], d = S.vDay;
  const plan = BUYERS.filter(b => b.next === d), done = VISITS.filter(v => v.date === d);
  return {
    title: 'Visits & beat', back: ['Sales', '/s'], tab: 'home',
    note: ['Visits & beat', 'EHN beat summary: the day strip, parties planned for the day (from “next visit”) and visits done with GPS, photo and note. Check in from here or from the party page.'],
    body: `<div class="dstrip">${days.map((x, i) => `<button class="${x === d ? 'on' : ''}" data-act="set" data-k="vDay" data-v="${x}"><small>${wk[i]}</small><b>${x.split(' ')[0]}</b></button>`).join('')}</div>
    <div class="kv"><div><b>${plan.length}</b><span>Planned</span></div><div><b>${done.length}</b><span>Visited</span></div><div><b>${done.filter(v => v.order).length}</b><span>With order</span></div></div>
    ${plan.length ? group(plan.map(b => row({ lead: tl(buySig(b)), ind: 44, t: b.name, s: `${b.city} · ${ST(b.sm || 'im').name.split(' (')[0]}`, v: done.some(v => v.b === b.id) ? pill('g', 'Visited') : `<button class="minib" data-act="visitIn" data-b="${b.id}">Check in</button>` })), 'Planned') : ''}
    ${done.length ? group(done.map(v => row({ icon: v.order ? 'bag' : 'pin', cls: v.order ? 'c-green' : 'c-pink', t: B(v.b).name, s: `${v.time} · ${ST(v.by).name.split(' (')[0]}${v.gps ? ' · GPS' : ''}${v.photo ? ' · photo' : ''}<br>${esc(v.note)}`, go: '/s/buyer/' + v.b })), 'Visited') : `<div class="empty">No visits on ${d}</div>`}`,
  };
});
R2(/^\/s\/dpr$/, () => {
  const sm = STAFF.filter(s => s.access.includes('Sales') && s.id !== 'hu');
  return {
    title: 'Daily sales report', back: ['Sales', '/s'], tab: 'home', right: exportBtn('orders'),
    note: ['Daily sales report (DPR)', 'For each salesperson today: visits, productive visits (with an order), orders and their value, enquiries added.'],
    body: `<div class="sec-h" style="padding-top:4px">${TODAY} 2026</div>${sm.map(s => { const v = VISITS.filter(x => x.by === s.id && x.date === TODAY), o = ORDERS.filter(x => x.by === s.id && x.date === TODAY); return `<div class="card" style="margin-bottom:12px"><div style="display:flex;align-items:center;gap:10px;margin-bottom:10px"><span class="avatar sm" style="background:${s.c}">${s.ini}</span><b style="font-size:17px">${s.name}</b></div><div class="kv" style="margin:0;grid-template-columns:repeat(4,1fr)"><div style="background:var(--fill)"><b>${v.length}</b><span>Visits</span></div><div style="background:var(--fill)"><b>${v.filter(x => x.order).length}</b><span>Productive</span></div><div style="background:var(--fill)"><b>${o.length}</b><span>Orders</span></div><div style="background:var(--fill)"><b>${inrS(o.reduce((a, x) => a + ordCalc(x).taxable, 0))}</b><span>Value</span></div></div></div>`; }).join('')}`,
  };
});

/* ---------- Accounts ---------- */
R2(/^\/a$/, () => {
  if (Q.get('pay') && FRESH) setTimeout(() => navR('/a/rc/new'), 50);
  const od = BUYERS.filter(b => buySig(b) === 'r' && b.bal).length;
  return {
    title: 'Accounts', back: ['Home', '/'], tab: 'home',
    note: ['Accounts', 'Everything from EHN One’s accounting: GST tax invoices, payment receipts, udhari, party ledgers, purchases, supplier payments, expenses, GST summary, reports and the documents folder.'],
    body: `<div class="bigcard" data-go="/a/due"><div class="k">UDHARI · TO RECEIVE</div><div class="big-num">${inr(recv())}</div><div class="s">${od} part${od === 1 ? 'y' : 'ies'} overdue</div><div class="two"><div data-go="/a/pay"><b>${inrS(toPay())}</b><span>To pay suppliers</span></div><div data-go="/a/reports"><b>${inrS(salesMonth())}</b><span>Sales this month</span></div></div></div>
    <div class="grid" style="padding-top:18px">${appI('/a/inv', 'receipt', 'c-orange', 'Tax invoice')}${appI('/a/pi', 'file', 'c-pink', 'Proforma')}${appI('/a/rc', 'wallet', 'c-green', 'Payment in')}${appI('/a/due', 'book', 'c-yellow', 'Udhari', od || '')}${appI('/a/pur', 'bag', 'c-teal', 'Purchases')}${appI('/a/pay', 'rupee', 'c-purple', 'Pay suppliers')}${appI('/a/exp', 'clip', 'c-brown', 'Expenses')}${appI('/a/gst', 'table', 'c-indigo', 'GST')}${appI('/a/reports', 'chart', 'c-blue', 'Reports')}${appI('/s/quotes', 'tag', 'c-red', 'Quotations')}${appI('/docs', 'file', 'c-gray', 'Documents')}${appI('/me/firm', 'building', 'c-navy', 'Firm & bank')}</div>
    ${g2(INVOICES.slice(0, 4).map(invRow), 'Latest invoices')}
    ${g2(PAYMENTS.slice(0, 3).map(rcRow), 'Latest payments')}`,
  };
});
R2(/^\/a\/inv$/, () => {
  const q = (S.ivq || '').toLowerCase(), list = INVOICES.filter(v => (S.invTab === 'All' || (S.invTab === 'Paid' ? v.st === 'Paid' : v.st !== 'Paid')) && (!q || (v.id + B(v.b).name).toLowerCase().includes(q)));
  return {
    title: 'Tax invoices', back: ['Accounts', '/a'], tab: 'home', right: nb('plus', 'data-go="/a/inv/new"'),
    note: ['Tax invoices', 'GST tax invoices with HSN, CGST + SGST inside Uttar Pradesh and IGST outside, discount, freight and e-way bill. Saving adds to the party balance.'],
    body: `<label class="search">${ic('search')}<input id="q-ivq" data-o="ivq" data-live="1" placeholder="Search invoices" value="${esc(S.ivq || '')}" autocomplete="off"></label>${seg('invTab', [['All', 'All'], ['Due', 'Due'], ['Paid', 'Paid']])}${list.length ? group(list.map(invRow)) : '<div class="empty">No invoice</div>'}`,
  };
});
R2(/^\/a\/inv\/new$/, () => {
  if (FRESH || !S.iv) {
    const o = Q.get('o') && ORD(Q.get('o')), dc = o && CHALLANS.find(c => c.order === o.id);
    S.iv = o ? { b: o.b, order: o.id, dc: dc ? dc.id : '', po: o.po || '', items: (dc ? dc.items : o.items).map(l => { const ol = o.items.find(x => x[0] === l[0]) || l; return [l[0], l[1], { ...l[2] }, ol[3] ?? PR(l[0]).price, ol[4] ?? PR(l[0]).gst]; }), disc: 0, freight: 0, eway: dc ? dc.eway || '' : '', lr: dc ? [dc.trans, dc.lr].filter(Boolean).join(' · ') : '' }
      : { b: Q.get('b') || 'b1', order: '', dc: '', po: '', items: [], disc: 0, freight: 0, eway: '', lr: '' };
    const pfx = Q.get('pf') && PF(Q.get('pf'));
    if (pfx) S.iv = { b: pfx.b, order: pfx.o || '', dc: '', po: pfx.po || '', pf: pfx.id, items: pfx.items.map(l => [l[0], l[1], { ...l[2] }, l[3], l[4]]), disc: pfx.disc, freight: pfx.freight, eway: '', lr: '' };
  }
  const v = S.iv, b = B(v.b), c = invCalc(v), no = nextNum(INVOICES.map(x => x.id), FIRM.invPre);
  const taxRows = c.inter ? c.tax.map(t => row({ t: `IGST ${t.r}%`, v: inr(t.t) })) : c.tax.flatMap(t => [row({ t: `CGST ${t.r / 2}%`, v: inr(t.t / 2) }), row({ t: `SGST ${t.r / 2}%`, v: inr(t.t / 2) })]);
  return {
    title: 'Tax invoice', back: ['Invoices', '/a/inv'], tab: 'home', large: false, noTabs: true,
    note: ['New tax invoice', 'Like EHN’s bill form: party, auto invoice number, items with editable rate and GST, discount %, freight, e-way bill. Place of supply decides CGST + SGST or IGST. Made from an order, it fills itself from the delivery challan.'],
    body: `${group([row({ icon: 'building', cls: 'c-teal', t: esc(b.name), s: `${esc(b.addr || b.city || '')}<br>GSTIN ${esc(b.gstin || '—')} · ${esc(b.state || FIRM.state)} → ${c.inter ? 'IGST' : 'CGST + SGST'}`, act: 'ivParty', v: '<span style="color:var(--tint);font-size:15px">Change</span>' })], 'Bill to')}
    ${group([row({ t: 'Invoice no.', v: no }), row({ t: 'Date', v: TODAY + ' 2026' }), v.order ? row({ t: 'Against order', v: v.order + (v.dc ? ' · ' + v.dc : '') }) : '', v.pf ? row({ t: 'Against proforma', v: v.pf }) : '', inp('Buyer PO no.', 'iv.po', v.po, { ph: 'Optional' })].filter(Boolean))}
    ${group(v.items.map((l, i) => row({ lead: thumb(l[0]), ind: 64, t: esc(PR(l[0]).name), s: `HSN ${hsnOf(PR(l[0]))} · ${esc(l[1])} · ${szTxt(l[2])}<br>${sumSz(l[2])} × ${inr(l[3])} · GST ${l[4]}%`, v: inr(sumSz(l[2]) * l[3]), vk: 1, act: 'ivEdit', data: `data-i="${i}"` })).concat([row({ icon: 'plus', cls: 'c-gray', t: '<span style="color:var(--tint)">Add product</span>', act: 'ivAdd' })]), 'Items', 'Tap a line to change sizes, rate or GST.')}
    ${group([inp('Discount %', 'iv.disc', v.disc || '', { num: 1, live: 1, ph: '0' }), inp('Freight ₹', 'iv.freight', v.freight || '', { num: 1, live: 1, ph: '0' }), inp('E-way bill no.', 'iv.eway', v.eway, { ph: 'Needed above ₹50,000' }), inp('Transport / LR', 'iv.lr', v.lr, { ph: 'Optional' })], 'Charges & transport')}
    ${group([row({ t: 'Sub-total', v: inr(c.sub) }), c.dv ? row({ t: `Discount ${v.disc}%`, v: '− ' + inr(c.dv) }) : '', c.freight ? row({ t: 'Freight', v: inr(c.freight) }) : ''].concat(taxRows, [Math.abs(c.ro) >= .01 ? row({ t: 'Round off', v: c.ro.toFixed(2) }) : '', row({ t: '<b>Invoice total</b>', v: `<b>${inr(c.total)}</b>` })]).filter(Boolean), 'Total', esc(inWords(c.total)))}
    <div class="btns"><button class="btn p" data-act="ivSave" ${v.items.length ? '' : 'disabled style="opacity:.4"'}>${ic('check')}Save & make PDF</button></div><div style="height:30px"></div>`,
  };
});
R2(/^\/a\/rc$/, () => ({
  title: 'Payments in', back: ['Accounts', '/a'], tab: 'home', right: nb('plus', 'data-go="/a/rc/new"'),
  note: ['Payment receipts', 'Every payment received, with mode (cash, UPI, NEFT, RTGS, cheque) and reference. Each makes a receipt PDF for the party and lowers their balance.'],
  body: `<div class="kv two"><div><b>${inrS(PAYMENTS.filter(p => thisMonth(p.date)).reduce((a, p) => a + p.amt, 0))}</b><span>Received · Dec</span></div><div><b>${inrS(recv())}</b><span>Still to receive</span></div></div>${group(PAYMENTS.map(rcRow), 'Receipts')}`,
}));
R2(/^\/a\/rc\/new$/, () => {
  if (FRESH || !S.rc) { const b = Q.get('b') || (BUYERS.find(x => x.bal) || BUYERS[0]).id; S.rc = { b, amt: '', ref: '', inv: (INVOICES.find(v => v.b === b && v.st !== 'Paid') || {}).id || '' }; S.rcMode = 'NEFT'; }
  const r = S.rc, b = B(r.b), open = INVOICES.filter(v => v.b === r.b && v.st !== 'Paid');
  return {
    title: 'Payment received', back: ['Payments', '/a/rc'], tab: 'home', large: false, noTabs: true,
    note: ['Receive payment', 'EHN payment receipt: party, amount, mode and reference, against which invoice. Saving lowers the balance, marks the invoice paid or part paid, and makes the receipt PDF.'],
    body: `${group([row({ lead: tl(buySig(b)), ind: 44, t: esc(b.name), s: `Balance ${inr(b.bal)}`, act: 'rcParty', v: '<span style="color:var(--tint);font-size:15px">Change</span>' })], 'From')}
    ${group([`<div class="row"><span class="lbl">Amount ₹</span><input id="f-rc-amt" data-o="rc.amt" inputmode="decimal" placeholder="${b.bal || 0}" value="${esc(r.amt)}" style="font-size:22px;font-weight:700"></div>`])}
    <div class="sec-h">Mode</div>${chips('rcMode', ['Cash', 'UPI', 'NEFT', 'RTGS', 'Cheque'].map(m => [m, m]))}
    ${group([inp(S.rcMode === 'Cheque' ? 'Cheque no.' : 'Reference / UTR', 'rc.ref', r.ref, { ph: S.rcMode === 'Cash' ? 'Optional' : '' }), row({ t: 'Date', v: TODAY + ' 2026' })])}
    ${open.length ? `<div class="sec-h">Against invoice</div><div class="chips">${open.map(v => `<button class="chip ${r.inv === v.id ? 'on' : ''}" data-act="rcInv" data-v="${esc(v.id)}">${v.id.split('/').pop()} · ${inrS(invCalc(v).total)}</button>`).join('')}<button class="chip ${!r.inv ? 'on' : ''}" data-act="rcInv" data-v="">On account</button></div>` : ''}
    <div class="btns"><button class="btn p" data-act="rcSave">${ic('check')}Save & make receipt</button></div>`,
  };
});
R2(/^\/a\/due$/, () => {
  const l = BUYERS.filter(b => b.bal).sort(S.dueSort === 'high' ? (a, b) => b.bal - a.bal : S.dueSort === 'az' ? (a, b) => a.name.localeCompare(b.name) : (a, b) => b.avg - a.avg);
  return {
    title: 'Udhari', back: ['Accounts', '/a'], tab: 'home', right: exportBtn('due'),
    note: ['Udhari (outstanding)', 'Who owes what, sorted oldest, highest or A–Z. One-tap WhatsApp reminder, Receive opens the payment form, the row opens the party ledger.'],
    body: `<div class="card"><div class="big-num">${inr(recv())}</div><div style="color:var(--l2);font-size:14px;margin-top:4px">to receive from ${l.length} parties · ${inrS(l.filter(b => buySig(b) === 'r').reduce((a, b) => a + b.bal, 0))} over 45 days</div></div>
    ${chips('dueSort', [['old', 'Oldest'], ['high', 'Highest'], ['az', 'A–Z']])}
    ${group(l.map(b => row({ lead: tl(buySig(b)), ind: 44, t: b.name, s: `${b.avg} days average · <a data-act="remind" data-b="${b.id}" style="color:var(--tint)">Remind</a> · <a data-act="goRc" data-b="${b.id}" style="color:var(--tint)">Receive</a>`, v: inr(b.bal), go: '/a/ledger/' + b.id })))}`,
  };
});
const ledger = id => {
  const b = B(id), ev = [];
  INVOICES.filter(v => v.b === id).forEach(v => ev.push({ d: v.date, t: `Tax invoice ${v.id}`, dr: invCalc(v).total, go: '/doc/inv/' + enc(v.id) }));
  PAYMENTS.filter(p => p.b === id).forEach(p => ev.push({ d: p.date, t: `Receipt ${p.id} · ${p.mode}`, cr: p.amt, go: '/doc/rc/' + p.id }));
  ev.sort((x, y) => parseInt(x.d) - parseInt(y.d));
  const open = b.bal - ev.reduce((a, e) => a + (e.dr || 0) - (e.cr || 0), 0); let run = open;
  ev.forEach(e => { run += (e.dr || 0) - (e.cr || 0); e.bal = run; });
  return { b, ev, open };
};
R2(/^\/a\/ledger\/(\w+)$/, id => {
  const { b, ev, open } = ledger(id);
  return {
    title: 'Ledger', back: [b.name.split(' ')[0], '/s/buyer/' + id], tab: 'home', large: false, right: nb('share', `data-go="/doc/ledger/${id}"`),
    note: ['Party ledger', 'Opening balance, every invoice (debit) and payment (credit), running balance. Share it as a statement PDF.'],
    body: `<div class="card"><b style="font-size:18px">${esc(b.name)}</b><div class="big-num" style="margin-top:6px">${inr(b.bal)}</div><div style="color:var(--l2);font-size:14px">balance due · ${b.avg} days average</div></div>
    ${group([row({ t: 'Opening balance', s: '1 Dec 2026', v: inr(open) })].concat(ev.map(e => row({ t: e.t, s: e.d, v: `<span style="color:${e.dr ? 'var(--r)' : 'var(--g)'}">${e.dr ? '+ ' + inr(e.dr) : '− ' + inr(e.cr)}</span><br><small>${inr(e.bal)}</small>`, vk: 1, go: e.go }))), 'December')}
    <div class="btns two"><button class="btn s" data-go="/doc/ledger/${id}">${ic('pdf')}Statement</button><button class="btn p" data-go="/a/rc/new?b=${id}">${ic('wallet')}Receive</button></div>`,
  };
});
R2(/^\/a\/pur$/, () => ({
  title: 'Purchases', back: ['Accounts', '/a'], tab: 'home', right: nb('plus', 'data-go="/a/pur/new"'),
  note: ['Purchases', 'Supplier bills for fabric and trims. Entering a bill adds the stock and what AAIRASAFE owes the supplier. Comes straight from a received purchase order.'],
  body: `<div class="kv two"><div><b>${inrS(PURCHASES.filter(p => thisMonth(p.date)).reduce((a, p) => a + purCalc(p).total, 0))}</b><span>Bought · Dec</span></div><div data-go="/a/pay" style="cursor:pointer"><b>${inrS(toPay())}</b><span>To pay</span></div></div>
  ${group(PURCHASES.map(p => row({ icon: 'bag', cls: 'c-orange', t: SUP(p.sup).name, s: `${p.id} · bill ${esc(p.bill)} · ${p.date}${p.po ? ' · ' + p.po : ''}<br>${p.items.map(([s, q]) => `${SKS(s).name.split(' · ')[0]} ${num(q)} ${SKS(s).unit}`).join(', ')}`, v: inr(purCalc(p).total), go: '/p/sup/' + p.sup })), 'Bills')}`,
}));
R2(/^\/a\/pur\/new$/, () => {
  if (FRESH || !S.pb) { const po = Q.get('po') && POS.find(p => p.id === Q.get('po')); S.pb = { sup: po ? po.sup : 's1', po: po ? po.id : '', bill: '', items: po ? po.items.map(([s, q]) => [s, q, SKS(s).rate, 5]) : [] }; }
  const p = S.pb, c = purCalc(p);
  return {
    title: 'Purchase bill', back: ['Purchases', '/a/pur'], tab: 'home', large: false, noTabs: true,
    note: ['Enter purchase bill', 'Supplier, their bill number, items with quantity, rate and GST. Saving adds the stock and the supplier balance, and closes the purchase order.'],
    body: `<div class="sec-h">Supplier</div><div class="chips">${SUPPLIERS.filter(s => s.kind === 'Supplier').map(s => `<button class="chip ${p.sup === s.id ? 'on' : ''}" data-act="pbSup" data-v="${s.id}">${s.name}</button>`).join('')}</div>
    ${group([inp('Supplier bill no.', 'pb.bill', p.bill, { ph: 'As on their bill' }), row({ t: 'Date', v: TODAY + ' 2026' }), p.po ? row({ t: 'Against PO', v: p.po }) : ''].filter(Boolean))}
    ${group(p.items.map((it, i) => `<div class="row" style="flex-wrap:wrap;gap:6px"><div class="t" style="flex-basis:100%">${esc(SKS(it[0]).name)}<small>${SKS(it[0]).colName || ''}</small></div><span class="lbl" style="min-width:0">Qty</span><input data-o="pb.items.${i}.1" data-live="1" id="pbq-${i}" inputmode="decimal" value="${it[1]}" style="max-width:70px"><span style="color:var(--l2)">${SKS(it[0]).unit}</span><span class="lbl" style="min-width:0;margin-left:10px">₹</span><input data-o="pb.items.${i}.2" data-live="1" id="pbr-${i}" inputmode="decimal" value="${it[2]}" style="max-width:70px"></div>`).concat([row({ icon: 'plus', cls: 'c-gray', t: '<span style="color:var(--tint)">Add item</span>', act: 'pbAdd' })]), 'Items', 'GST 5% on fabric and trims (change in the bill if different).')}
    ${group([row({ t: 'Taxable value', v: inr(c.base) }), row({ t: 'GST', v: inr(c.g) }), row({ t: '<b>Bill total</b>', v: `<b>${inr(c.total)}</b>` })])}
    <div class="btns"><button class="btn p" data-act="pbSave">${ic('check')}Save bill · add stock</button></div><div style="height:30px"></div>`,
  };
});
R2(/^\/a\/pay$/, () => ({
  title: 'Pay suppliers', back: ['Accounts', '/a'], tab: 'home',
  note: ['Supplier payments', 'What AAIRASAFE owes each supplier and job worker, with one-tap payment entry.'],
  body: `<div class="card"><div class="big-num">${inr(toPay())}</div><div style="color:var(--l2);font-size:14px;margin-top:4px">to pay suppliers and job workers</div></div>
  ${group(SUPPLIERS.filter(s => s.bal).map(s => row({ icon: s.kind === 'Job worker' ? 'clip' : 'bag', cls: s.kind === 'Job worker' ? 'c-purple' : 'c-orange', t: s.name, s: `${s.kind} · ${s.city} · <a data-act="spPay" data-s="${s.id}" style="color:var(--tint)">Pay</a>`, v: inr(s.bal), go: '/p/sup/' + s.id })), 'To pay')}
  ${group(SUPPAY.map(p => row({ icon: 'rupee', cls: 'c-purple', t: SUP(p.sup).name, s: `${p.id} · ${p.date} · ${p.mode}${p.ref ? ' · ' + p.ref : ''}`, v: inr(p.amt) })), 'Paid')}`,
}));
R2(/^\/a\/exp$/, () => {
  if (Q.get('add') && FRESH) setTimeout(() => ACT.expAdd(), 350);
  const m = EXPENSES.filter(e => thisMonth(e.date)), tot = m.reduce((a, e) => a + e.amt, 0), cats = EXCATS.map(c => [c, m.filter(e => e.cat === c).reduce((a, e) => a + e.amt, 0)]).filter(x => x[1]).sort((a, b) => b[1] - a[1]);
  return {
    title: 'Expenses', back: ['Accounts', '/a'], tab: 'home', right: nb('plus', 'data-act="expAdd"'),
    note: ['Expenses', 'Wages, job work, power, freight, testing and the rest, with mode and a photo of the bill. Totals by head for the month.'],
    body: `<div class="card"><div class="big-num">${inr(tot)}</div><div style="color:var(--l2);font-size:14px;margin-top:4px">spent in December</div><div class="stackbar" style="margin-top:12px">${cats.map(([, v], i) => `<i style="flex:${v};background:${['#FF9500', '#AF52DE', '#0A84FF', '#34C759', '#FF3B30', '#5AC8FA', '#8E8E93'][i % 7]}"></i>`).join('')}</div></div>
    ${group(cats.map(([c, v]) => row({ t: c, v: inr(v) })), 'By head')}
    ${group(EXPENSES.map(e => row({ icon: 'clip', cls: 'c-brown', t: `${e.cat} · ${esc(e.note)}`, s: `${e.id} · ${e.date} · ${e.mode} · ${ST(e.by).name.split(' (')[0]}${e.photo ? ' · bill photo' : ''}`, v: inr(e.amt) })), 'All')}`,
  };
});
const gstMonth = () => {
  const o = { c: 0, s: 0, i: 0, sales: 0 }, n = { c: 0, s: 0, i: 0, buy: 0 };
  INVOICES.filter(v => thisMonth(v.date)).forEach(v => { const c = invCalc(v); o.sales += c.taxable + c.freight; if (c.inter) o.i += c.gstT; else { o.c += c.gstT / 2; o.s += c.gstT / 2; } });
  PURCHASES.filter(p => thisMonth(p.date)).forEach(p => { const c = purCalc(p); n.buy += c.base; if (SUP(p.sup).state !== FIRM.state) n.i += c.g; else { n.c += c.g / 2; n.s += c.g / 2; } });
  return { o, n, net: (o.c + o.s + o.i) - (n.c + n.s + n.i) };
};
R2(/^\/a\/gst$/, () => {
  const { o, n, net } = gstMonth();
  return {
    title: 'GST · December', back: ['Accounts', '/a'], tab: 'home', right: exportBtn('gst'),
    note: ['GST summary', 'Output GST from the tax invoices, input GST from purchase bills, and the net to pay for the month. A starting point for the CA’s GSTR-1 and GSTR-3B, not a filing.'],
    body: `<div class="card"><div class="big-num">${inr(Math.max(0, net))}</div><div style="color:var(--l2);font-size:14px;margin-top:4px">${net >= 0 ? 'GST to pay for December' : 'input credit carried forward: ' + inr(-net)}</div></div>
    ${group([row({ t: 'Sales (taxable)', v: inr(o.sales) }), row({ t: 'CGST', v: inr(o.c) }), row({ t: 'SGST', v: inr(o.s) }), row({ t: 'IGST', v: inr(o.i) })], 'Output · on sales', `${INVOICES.filter(v => thisMonth(v.date)).length} tax invoices`)}
    ${group([row({ t: 'Purchases (taxable)', v: inr(n.buy) }), row({ t: 'CGST', v: inr(n.c) }), row({ t: 'SGST', v: inr(n.s) }), row({ t: 'IGST', v: inr(n.i) })], 'Input · on purchases', `${PURCHASES.filter(p => thisMonth(p.date)).length} purchase bills`)}
    ${group([row({ icon: 'msg', cls: 'c-green', t: 'Send to CA on WhatsApp', s: 'Sales register, purchase register, GST summary', act: 'export', data: 'data-key="gst"' })], '', 'Sample numbers from the sample invoices. HSN codes and rates to be confirmed by your CA.')}`,
  };
});
R2(/^\/a\/reports$/, () => ({
  title: 'Reports', back: ['Accounts', '/a'], tab: 'home',
  note: ['Reports & export', 'Every register as PDF or Excel for the chosen period: sales, purchases, GST, udhari, stock, finished goods, expenses, production, orders.'],
  body: `${chips('rng', [['m', 'This month'], ['lm', 'Last month'], ['q', 'Quarter'], ['fy', 'FY 26-27']])}
  ${group([['receipt', 'c-green', 'Sales register', 'sales'], ['bag', 'c-orange', 'Purchase register', 'purchase'], ['table', 'c-indigo', 'GST summary', 'gst'], ['book', 'c-red', 'Udhari / outstanding', 'due'], ['wallet', 'c-teal', 'Payments received', 'rc'], ['clip', 'c-brown', 'Expenses', 'exp']].map(([i, c, t, k]) => row({ icon: i, cls: c, t, act: 'export', data: `data-key="${k}"`, v: ic('share') })), 'Money')}
  ${group([['bag', 'c-navy', 'Sales orders', 'orders'], ['layers', 'c-teal', 'Fabric & trims stock', 'stock'], ['box', 'c-orange', 'Finished goods', 'fg'], ['factory', 'c-purple', 'Daily production', 'prod'], ['tag', 'c-red', 'Price list', 'prices']].map(([i, c, t, k]) => row({ icon: i, cls: c, t, act: 'export', data: `data-key="${k}"`, v: ic('share') })), 'Business')}`,
}));

/* documents folder (EHN /docs) */
const DOCF = () => [
  ['inv', 'Tax invoices', 'receipt', 'c-green', INVOICES.map(v => [v.id, B(v.b).name, v.date, '/doc/inv/' + enc(v.id)])],
  ['pi', 'Proforma invoices', 'file', 'c-pink', PROFORMAS.map(v => [v.id, B(v.b).name, v.date, '/doc/pi/' + enc(v.id)])],
  ['dc', 'Delivery challans', 'truck', 'c-blue', CHALLANS.filter(c => c.type === 'dc').map(c => [c.id, B(c.b).name, c.date, '/doc/dc/' + enc(c.id)])],
  ['jw', 'Job-work challans', 'clip', 'c-purple', CHALLANS.filter(c => c.type === 'jw').map(c => [c.id, SUP(c.j).name, c.date, '/doc/dc/' + enc(c.id)])],
  ['ord', 'Order receipts', 'bag', 'c-navy', ORDERS.map(o => [o.id, B(o.b).name, o.date, '/doc/order/' + o.id])],
  ['quote', 'Quotations', 'rupee', 'c-orange', QUOTES.map(q => [q.id, B(q.b).name, q.date, '/doc/quote/' + q.id])],
  ['rc', 'Payment receipts', 'wallet', 'c-teal', PAYMENTS.map(p => [p.id, B(p.b).name, p.date, '/doc/rc/' + p.id])],
  ['po', 'Purchase orders', 'pkg', 'c-brown', POS.filter(p => p.st !== 'Awaiting approval').map(p => [p.id, SUP(p.sup).name, p.date, '/doc/po/' + p.id])],
  ['tds', 'TDS & tech packs', 'spark', 'c-ai', TECHPACKS.map(t => [t.id, t.name, t.date, '/doc/tds/' + t.id])],
  ['rep', 'Test reports', 'award', 'c-red', REPORTS.map(r => [r.no, r.std, r.valid, '/c'])],
];
R2(/^\/docs$/, () => {
  const q = (S.dq || '').toLowerCase(), F = DOCF();
  return {
    title: 'Documents', back: ['Home', '/'], tab: 'home',
    note: ['Documents', 'Every PDF the app makes, in folders: tax invoices, challans, order receipts, quotations, receipts, purchase orders, TDS and test reports. Search across all of them.'],
    body: `<label class="search">${ic('search')}<input id="q-dq" data-o="dq" data-live="1" placeholder="Search all documents" value="${esc(S.dq || '')}" autocomplete="off"></label>
    ${q ? group(F.flatMap(([, n, i, c, l]) => l.filter(d => (d[0] + ' ' + d[1]).toLowerCase().includes(q)).map(d => row({ icon: i, cls: c, t: esc(d[0]), s: `${n} · ${esc(d[1])} · ${d[2]}`, go: d[3] }))), 'Found') : group(F.map(([k, n, i, c, l]) => row({ icon: i, cls: c, t: n, v: l.length, go: '/docs/' + k })))}`,
  };
});
R2(/^\/docs\/(\w+)$/, k => {
  const f = DOCF().find(x => x[0] === k) || DOCF()[0];
  return { title: f[1], back: ['Documents', '/docs'], tab: 'home', note: ['Folder', 'Tap to open the PDF, then share on WhatsApp.'], body: group(f[4].map(d => row({ icon: 'pdf', cls: 'c-red', t: esc(d[0]), s: `${esc(d[1])} · ${d[2]}`, go: d[3] }))) };
});

/* ---------- Production ---------- */
R2(/^\/p$/, () => {
  const F = ['fabric', 'cut', 'stitch', 'tape', 'qc'];
  return {
    title: 'Production', back: ['Home', '/'], tab: 'home',
    note: ['Production', 'Like EHN One: fabric & trims, purchase orders with approval, finished goods, daily production, low stock, job work and suppliers in one grid. Below: new orders to start, orders on the floor stage by stage, and packed orders ready to dispatch.'],
    body: `<div class="grid">${appI('/p/stock', 'layers', 'c-teal', 'Fabric & trims')}${appI('/p/po', 'file', 'c-brown', 'Purchase orders', poWait())}${appI('/p/fg', 'pkg', 'c-green', 'Finished goods')}${appI('/p/daily', 'chart', 'c-purple', 'Daily production')}${appI('/low', 'alert', 'c-red', 'Low stock', lowN() + fgLow())}${appI('/s/dc?t=jw', 'clip', 'c-indigo', 'Job work challan')}${appI('/p/sup', 'building', 'c-gray', 'Suppliers')}${appI('/tp', 'spark', 'c-ai', 'Tech packs')}${appI('/c', 'award', 'c-orange', 'Test reports')}</div>
    ${g2(ORDERS.filter(o => o.stage === 'new').map(ordRow), 'New orders · to start')}${g2(ORDERS.filter(o => F.includes(o.stage)).map(ordRow), 'On the floor')}${g2(ORDERS.filter(o => o.stage === 'packed').map(ordRow), 'Packed · ready to dispatch')}`,
  };
});
R2(/^\/p\/po$/, () => {
  if (FRESH && Q.get('t')) S.poTab = Q.get('t');
  return {
    title: 'Purchase orders', back: ['Production', '/p'], tab: 'home', right: nb('plus', 'data-go="/p/po/new"'),
    note: ['Purchase orders', 'Like EHN One: anyone can raise a PO for fabric or trims; Hussain approves it; only then the PDF goes to the supplier on WhatsApp. “Mark received” turns it into a purchase bill and adds the stock.'],
    body: `${seg('poTab', [['Awaiting approval', `To approve${poWait() ? ' · ' + poWait() : ''}`], ['Approved', 'Approved'], ['Received', 'Received']])}${POS.filter(p => p.st === S.poTab).length ? group(POS.filter(p => p.st === S.poTab).map(poRow)) : '<div class="empty">Nothing here</div>'}`,
  };
});
R2(/^\/p\/po\/new$/, () => {
  if (FRESH || !S.po) { const low = STOCK.filter(s => stockSig(s) === 'r'); const sup = low.length ? (SUPPLIERS.find(x => SKS(low[0].id).supplier.startsWith(x.name.split(' ')[0])) || SUPPLIERS[0]).id : 's1'; S.po = { sup, note: '', items: Q.get('low') ? low.filter(s => (SUPPLIERS.find(x => s.supplier.startsWith(x.name.split(' ')[0])) || {}).id === sup).map(s => [s.id, Math.ceil((s.min * 1.5 - s.qty) / 10) * 10]) : [] }; }
  const p = S.po, val = p.items.reduce((a, [s, q]) => a + q * SKS(s).rate, 0);
  return {
    title: 'New purchase order', back: ['POs', '/p/po'], tab: 'home', large: false, noTabs: true,
    note: ['New purchase order', 'Supplier, items and quantity. The PO PDF to the supplier shows quantity only (rates stay inside). Raised by staff, it waits for Hussain’s approval.'],
    body: `<div class="sec-h">Supplier</div><div class="chips">${SUPPLIERS.filter(s => s.kind === 'Supplier').map(s => `<button class="chip ${p.sup === s.id ? 'on' : ''}" data-act="poSup" data-v="${s.id}">${s.name}</button>`).join('')}</div>
    ${group(p.items.map((it, i) => `<div class="row">${swatch(SKS(it[0]))}<div class="t">${esc(SKS(it[0]).name)}<small>stock ${num(SKS(it[0]).qty)} · min ${num(SKS(it[0]).min)} ${SKS(it[0]).unit}</small></div><input data-o="po.items.${i}.1" id="poq-${i}" inputmode="decimal" value="${it[1]}" style="max-width:64px;text-align:right"><span style="color:var(--l2);margin-left:4px">${SKS(it[0]).unit}</span></div>`).concat([row({ icon: 'plus', cls: 'c-gray', t: '<span style="color:var(--tint)">Add item</span>', act: 'poAdd' })]), 'Items', `Estimated value ${inr(val)} at stock rates.`)}
    ${group([inp('Note to supplier', 'po.note', p.note, { ph: 'e.g. same shade as last lot' })])}
    <div class="btns"><button class="btn p" data-act="poSave" ${p.items.length ? '' : 'disabled style="opacity:.4"'}>${ic('check')}Save & approve</button></div><div style="height:30px"></div>`,
  };
});
R2(/^\/p\/po\/(PO-\d+)$/, id => {
  const p = POS.find(x => x.id === id) || POS[0], s = SUP(p.sup), val = p.items.reduce((a, [k, q]) => a + q * SKS(k).rate, 0);
  return {
    title: p.id, back: ['POs', '/p/po'], tab: 'home', large: false,
    note: ['Purchase order', 'Approve or reject. Once approved, send the PDF (quantity only) to the supplier on WhatsApp. When the goods come, “Mark received” opens the purchase bill with the items filled in.'],
    body: `<div class="card"><b style="font-size:18px">${esc(s.name)}</b><div style="color:var(--l2);font-size:14px">${p.date} · raised by ${ST(p.by).name.split(' (')[0]}${p.note ? ' · ' + esc(p.note) : ''}</div><div style="margin-top:8px">${pill(p.st === 'Awaiting approval' ? 'o' : p.st === 'Approved' ? 'b' : 'g', p.st)}</div></div>
    ${group(p.items.map(([k, q]) => row({ lead: swatch(SKS(k)), ind: 58, t: esc(SKS(k).name), s: `${num(q)} ${SKS(k).unit} × ₹${SKS(k).rate}`, v: inr(q * SKS(k).rate) })), 'Items', `Estimated ${inr(val)} + GST`)}
    <div class="btns">${p.st === 'Awaiting approval' ? `<button class="btn p" data-act="poApprove" data-id="${p.id}">${ic('check')}Approve</button><button class="btn danger" data-act="poReject" data-id="${p.id}">${ic('x')}Reject</button>` : p.st === 'Approved' ? `<button class="btn p" data-go="/doc/po/${p.id}">${ic('msg')}Send PDF to supplier</button><button class="btn s" data-go="/a/pur/new?po=${p.id}">${ic('box')}Mark received</button>` : `<button class="btn s" data-go="/doc/po/${p.id}">${ic('pdf')}View PDF</button>`}</div>`,
  };
});
R2(/^\/low$/, () => ({
  title: 'Low stock', back: ['Home', '/'], tab: 'home',
  note: ['Low stock', 'Fabric, trims and ready garments below their minimum. One tap makes a purchase order for the supplier.'],
  body: `${group(STOCK.filter(s => stockSig(s) === 'r').map(s => row({ lead: swatch(s), ind: 58, t: esc(s.name), s: `${s.supplier} · min ${num(s.min)} ${s.unit}`, v: `<span style="color:var(--r)">${num(s.qty)}</span><br><small>${s.unit}</small>`, vk: 1, go: '/p/stock/' + s.id })), 'Fabric & trims')}
  ${group(FG.filter(f => sumSz(f[2]) < f[3]).map(f => row({ lead: thumb(f[0]), ind: 64, t: esc(PR(f[0]).name), s: `${f[1]} · min ${f[3]}`, v: `<span style="color:var(--r)">${sumSz(f[2])}</span><br><small>pcs</small>`, vk: 1, go: '/p/fg' })), 'Finished goods')}
  <div class="btns"><button class="btn p" data-go="/p/po/new?low=1">${ic('pkg')}Make purchase order</button></div>`,
}));
R2(/^\/p\/fg$/, () => ({
  title: 'Finished goods', back: ['Production', '/p'], tab: 'home', right: exportBtn('fg'),
  note: ['Finished goods', 'Ready garments kept for daily-demand items, size-wise, with a minimum. Tap to update after packing or dispatch.'],
  body: `<div class="kv two"><div><b>${FG.reduce((a, f) => a + sumSz(f[2]), 0)}</b><span>Pieces ready</span></div><div><b style="color:${fgLow() ? 'var(--r)' : 'inherit'}">${fgLow()}</b><span>Below minimum</span></div></div>
  ${group(FG.map((f, i) => row({ lead: thumb(f[0]), ind: 64, t: esc(PR(f[0]).name), s: `${f[1]} · ${szTxt(f[2])}`, v: `<span style="color:${sumSz(f[2]) < f[3] ? 'var(--r)' : 'inherit'}">${sumSz(f[2])}</span><br><small>min ${f[3]}</small>`, vk: 1, act: 'fgEdit', data: `data-i="${i}"` })))}`,
}));
R2(/^\/p\/daily$/, () => {
  const days = ['10 Dec', '11 Dec', '12 Dec', '13 Dec', '14 Dec', '15 Dec', '16 Dec'], wk = ['Thu', 'Fri', 'Sat', 'Sun', 'Mon', 'Tue', 'Wed'], list = DAILY.filter(d => d.date === S.dpDay);
  return {
    title: 'Daily production', back: ['Production', '/p'], tab: 'home', right: nb('plus', 'data-act="dpAdd"'),
    note: ['Daily production', 'Rafiq enters pieces done per line and stage each evening. Entries against an order move its tracker; entries for stock add to finished goods.'],
    body: `<div class="dstrip">${days.map((x, i) => `<button class="${x === S.dpDay ? 'on' : ''}" data-act="set" data-k="dpDay" data-v="${x}"><small>${wk[i]}</small><b>${x.split(' ')[0]}</b></button>`).join('')}</div>
    <div class="kv two"><div><b>${list.reduce((a, d) => a + d.pcs, 0)}</b><span>Pieces</span></div><div><b>${list.length}</b><span>Entries</span></div></div>
    ${list.length ? group(list.map(d => row({ icon: 'factory', cls: 'c-purple', t: d.order ? `${d.order} · ${B(ORD(d.order).b).name}` : `Stock · ${PR(d.p).name}`, s: `${stName(d.stage)} · ${esc(d.line)}`, v: `${d.pcs}<br><small>pcs</small>`, vk: 1 }))) : `<div class="empty">No entry on ${S.dpDay}</div>`}`,
  };
});
R2(/^\/p\/sup$/, () => ({
  title: 'Suppliers', back: ['Production', '/p'], tab: 'home', right: nb('plus', 'data-go="/edit/supplier/new"'),
  note: ['Suppliers & job workers', 'Fabric and trim suppliers, and the stitching units that do job work, with what is owed to each.'],
  body: `${seg('supTab', [['Supplier', 'Suppliers'], ['Job worker', 'Job workers']])}${group(SUPPLIERS.filter(s => s.kind === S.supTab).map(s => row({ icon: s.kind === 'Job worker' ? 'clip' : 'bag', cls: s.kind === 'Job worker' ? 'c-purple' : 'c-orange', t: s.name, s: `${s.city}${s.gstin ? ' · GSTIN ' + s.gstin : ''}`, v: s.bal ? inrS(s.bal) : '—', go: '/p/sup/' + s.id })))}`,
}));
R2(/^\/p\/sup\/(\w+)$/, id => {
  const s = SUP(id);
  return {
    title: s.name, back: ['Suppliers', '/p/sup'], tab: 'home', large: false, right: nbt('Edit', `data-go="/edit/supplier/${s.id}"`),
    note: ['Supplier', 'Contact, balance to pay, purchase orders, bills and job-work challans.'],
    body: `<div class="card"><b style="font-size:20px">${esc(s.name)}</b><div style="color:var(--l2);margin-top:2px">${s.kind} · ${esc(s.city)}, ${esc(s.state)}${s.gstin ? ' · GSTIN ' + esc(s.gstin) : ''}</div></div>
    <div class="actions" style="margin-top:12px;grid-template-columns:repeat(3,1fr)"><div data-act="call" data-ph="${s.phone}">${ic('phone')}<span>Call</span></div><div data-act="wa" data-ph="${s.phone}">${ic('msg')}<span>WhatsApp</span></div><div data-act="spPay" data-s="${s.id}">${ic('rupee')}<span>Pay</span></div></div>
    <div class="kv two" style="margin-top:12px"><div><b>${inr(s.bal)}</b><span>To pay</span></div><div><b>${inrS(PURCHASES.filter(p => p.sup === id).reduce((a, p) => a + purCalc(p).total, 0))}</b><span>Bought</span></div></div>
    ${group(POS.filter(p => p.sup === id).map(poRow), 'Purchase orders')}${group(PURCHASES.filter(p => p.sup === id).map(p => row({ icon: 'bag', cls: 'c-orange', t: `Bill ${esc(p.bill)}`, s: `${p.id} · ${p.date}`, v: inr(purCalc(p).total) })), 'Bills')}${group(CHALLANS.filter(c => c.j === id).map(dcRow), 'Job-work challans')}${group(SUPPAY.filter(p => p.sup === id).map(p => row({ icon: 'rupee', cls: 'c-purple', t: `${p.date} · ${p.mode}`, s: p.id, v: inr(p.amt) })), 'Paid')}`,
  };
});

/* ---------- Me: price lists, firm ---------- */
R2(/^\/me\/prices$/, () => ({
  title: 'Price lists', back: ['Me', '/me'], tab: 'me',
  note: ['Price lists', 'One price list per party type, as in EHN One. Set it as a % off the product list price; rates can still be changed on any order or invoice.'],
  body: group(PTYPES.map((t, i) => row({ icon: t.icon, cls: t.cls, t: t.name, s: `${BUYERS.filter(b => b.kind === t.name).length} parties`, v: t.disc ? `${t.disc}% off` : 'List price', go: '/me/prices/' + i })), '', 'Tap a type to change its discount or share its price list.'),
}));
R2(/^\/me\/prices\/(\d+)$/, i => {
  const t = PTYPES[+i] || PTYPES[0];
  return {
    title: t.name, back: ['Price lists', '/me/prices'], tab: 'me', large: false, right: exportBtn('prices'),
    note: ['Price list', `${t.name} price = list price less ${t.disc}%. Change the % and every ${t.name.toLowerCase()} order uses the new rates.`],
    body: `${group([`<div class="row"><div class="t">Discount on list price</div><div class="step"><button data-act="ptDisc" data-i="${i}" data-d="-1">−</button><input value="${t.disc}%" readonly><button data-act="ptDisc" data-i="${i}" data-d="1">+</button></div></div>`])}
    ${GROUPS.map(g => group(PRODUCTS.filter(p => p.grp === g.id).map(p => row({ t: esc(p.name), s: p.id, v: `${inr(Math.round(p.price * (1 - t.disc / 100)))}${t.disc ? `<br><small style="text-decoration:line-through">${inr(p.price)}</small>` : ''}`, vk: 1 })), g.name)).join('')}`,
  };
});
R2(/^\/me\/firm$/, () => ({
  title: 'Firm details', back: ['Me', '/me'], tab: 'me',
  note: ['Firm details', 'Printed on every tax invoice, challan, receipt, PO, quotation, proforma and TDS. Taken from AAIRASAFE’s own invoice settings: GSTIN 09AIFPH5809R1ZM, PAN, IEC and the Axis Bank account.'],
  body: `<div class="card" style="text-align:center"><img src="assets/logo-h.png" alt="AAIRASAFE" style="width:86%"></div>${group([['Name', 'name'], ['Address', 'addr'], ['State', 'state'], ['Phone', 'phone'], ['Email', 'mail'], ['Web', 'web']].map(([l, k]) => k === 'addr' ? `<div class="row col"><span class="lbl" style="font-size:13px;color:var(--l2)">Address</span><textarea data-firm="addr" rows="2">${esc(FIRM.addr)}</textarea></div>` : `<div class="row"><span class="lbl">${l}</span><input data-firm="${k}" value="${esc(FIRM[k])}"></div>`), 'Firm')}
  ${group([['GSTIN', 'gst'], ['PAN', 'pan'], ['IEC', 'iec'], ['Bank', 'bankName'], ['Account no.', 'acNo'], ['IFSC', 'ifsc'], ['Branch', 'branch'], ['SWIFT', 'swift'], ['Invoice no. starts', 'invPre']].map(([l, k]) => `<div class="row"><span class="lbl">${l}</span><input data-firm="${k}" value="${esc(FIRM[k])}"></div>`), 'Tax & bank')}
  ${group([`<div class="row col"><span class="lbl" style="font-size:13px;color:var(--l2)">Terms on invoice</span><textarea data-firm="terms" rows="3">${esc(FIRM.terms)}</textarea></div>`], '', 'Saved as you type.')}`,
}));

/* ---------- PDFs ---------- */
const pHead = () => `<div class="ph"><img src="assets/logo-h.png" alt="AAIRASAFE" style="height:30px"><div class="co"><b>AAIRASAFE</b>${FIRM.addr}<br>${FIRM.phone} · ${FIRM.mail}<br>GSTIN ${FIRM.gst} · ${FIRM.state} (${FIRM.sc})</div></div>`;
const pTable = (head, rows, tot) => `<table><tr>${head.map((h, i) => `<th class="${i >= head.length - 2 && i ? 'r' : ''}">${h}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map((c, i) => `<td class="${i >= r.length - 2 && i ? 'r' : ''}">${c}</td>`).join('')}</tr>`).join('')}${tot ? `<tr class="tot">${tot.map((c, i) => `<td class="${i >= tot.length - 2 && i ? 'r' : ''}">${c}</td>`).join('')}</tr>` : ''}</table>`;
const pSign = (l = "Receiver's sign") => `<div class="foot"><span class="sign">${l}</span><span class="sign">For AAIRASAFE</span></div>`;
const docS = (title, back, paper, note, extra) => ({ title, back, noTabs: true, large: false, note: ['PDF · ' + note[0], note[1]], body: `<div class="paper">${paper}</div><div style="height:90px"></div>`, mount: el => prepPDF(el), float: extra || docFloat(title) });
const partyBox = (h, b) => `<div><span>${h}</span><b>${esc(b.name)}</b><br>${esc(b.addr || b.city || '')}${b.gstin ? '<br>GSTIN ' + esc(b.gstin) : ''}<br>State ${esc(b.state || FIRM.state)} (${STC[b.state || FIRM.state] || '—'})</div>`;
R2(/^\/doc\/inv\/([^/]+)$/, k => {
  const v = INVOICES.find(x => x.id === dec(k)) || INVOICES[0], b = B(v.b), c = invCalc(v);
  const taxR = c.inter ? c.tax.map(t => [`IGST ${t.r}% on ${inr(t.base)}`, inr(t.t)]) : c.tax.flatMap(t => [[`CGST ${t.r / 2}% on ${inr(t.base)}`, inr(t.t / 2)], [`SGST ${t.r / 2}% on ${inr(t.base)}`, inr(t.t / 2)]]);
  const sum = [['Total', inr(c.sub)]].concat(c.dv ? [[`Less discount ${v.disc}%`, '− ' + inr(c.dv)]] : [], c.freight ? [['Freight', inr(c.freight)]] : [], [['Taxable value', inr(c.taxable + c.freight)]], taxR, Math.abs(c.ro) >= .01 ? [['Round off', c.ro.toFixed(2)]] : []);
  return docS(v.id.split('/').pop(), ['Invoices', '/a/inv'], `${pHead()}<h4>TAX INVOICE <small style="font-weight:500;letter-spacing:0;color:#6e6e73">· original for recipient</small></h4>
  <div class="meta">${partyBox('Bill to', b)}<div><span>Invoice</span><b>${v.id}</b><br>Date ${v.date} 2026${v.po ? '<br>Buyer PO ' + esc(v.po) : ''}${v.order ? '<br>Order ' + v.order : ''}${v.dc ? ' · Challan ' + v.dc : ''}${v.pf ? '<br>Proforma ' + v.pf : ''}${v.eway ? '<br>E-way bill ' + esc(v.eway) : ''}${v.lr ? '<br>' + esc(v.lr) : ''}</div></div>
  ${pTable(['#', 'Description of goods', 'HSN', 'Qty', 'Rate', 'Amount'], c.lines.map((l, i) => [i + 1, `${esc(PR(l.pid).name)}<br><small style="color:#6e6e73">${esc(l.col)} · ${szTxt(l.sz)} · GST ${l.gst}%</small>`, hsnOf(PR(l.pid)), l.q, inr(l.rate), inr(l.amt)]))}
  <table class="tsum">${sum.map(([a, x]) => `<tr><td>${a}</td><td class="r">${x}</td></tr>`).join('')}<tr class="tot"><td>Grand total</td><td class="r">${inr(c.total)}</td></tr></table>
  <div class="words">${inWords(c.total)}</div>
  <div class="meta" style="margin-top:8px"><div><span>Bank</span>${esc(FIRM.bank)} · IFSC ${esc(FIRM.ifsc)}</div><div><span>Terms</span>${esc(FIRM.terms)}</div></div>
  ${pSign('Customer sign')}`, ['Tax invoice', `GST tax invoice, A4. ${c.inter ? 'Party outside UP → IGST.' : 'Party in UP → CGST + SGST.'} HSN per product (sample codes, confirm with your CA). Amount in words, bank, terms, sign.`]);
});
R2(/^\/doc\/dc\/([^/]+)$/, k => {
  const d = CHALLANS.find(x => x.id === dec(k)) || CHALLANS[0], jw = d.type === 'jw', to = jw ? SUP(d.j) : B(d.b), o = d.order && ORD(d.order);
  const tbl = jw ? pTable(['#', 'Material', 'Qty', 'Unit'], d.mat.map((m, i) => [i + 1, esc(m[0]), num(m[1]), m[2]]))
    : pTable(['#', 'Item', 'HSN', 'Sizes', 'Pcs'], d.items.map((l, i) => [i + 1, `${esc(PR(l[0]).name)}<br><small style="color:#6e6e73">${esc(l[1])}</small>`, hsnOf(PR(l[0])), szTxt(l[2]), sumSz(l[2])]), ['', 'Total pieces', '', '', d.items.reduce((a, l) => a + sumSz(l[2]), 0)]);
  return docS(d.id.split('/').pop(), ['Challans', '/s/dc'], `${pHead()}<h4>${jw ? 'JOB WORK CHALLAN' : 'DELIVERY CHALLAN'}</h4>
  <div class="meta">${partyBox(jw ? 'To job worker' : 'Deliver to', { ...to, addr: to.addr || to.city })}<div><span>Challan</span><b>${d.id}</b><br>Date ${d.date} 2026${o ? `<br>Order ${o.id}${o.po ? ' · PO ' + esc(o.po) : ''}` : ''}${d.vehicle ? '<br>Vehicle ' + esc(d.vehicle) : ''}${d.trans ? '<br>' + esc(d.trans) + (d.lr ? ' · ' + esc(d.lr) : '') : ''}${d.eway ? '<br>E-way bill ' + esc(d.eway) : ''}</div></div>
  ${tbl}<p style="margin-top:10px;color:#6e6e73">${jw ? 'Returnable. Material sent for job work (stitching) and to be returned to AAIRASAFE after processing.' : 'Goods sent against the order above. Tax invoice follows.'}</p>
  ${pSign()}`, [jw ? 'Job-work challan' : 'Delivery challan', 'A4 challan: party, order and PO, vehicle, transporter, LR, e-way bill, items size-wise. Share on WhatsApp with the driver and the party.']);
});
R2(/^\/doc\/order\/(SO-\d+)$/, id => {
  const o = ORD(id) || ORDERS[0], b = B(o.b), c = ordCalc(o);
  return docS(o.id, ['Order', '/s/order/' + o.id], `${pHead()}<h4>ORDER RECEIPT</h4>
  <div class="meta">${partyBox('Party', b)}<div><span>Order</span><b>${o.id}</b><br>Date ${o.date} 2026<br>Delivery by ${o.due}${o.po ? '<br>Buyer PO ' + esc(o.po) : ''}<br>Taken by ${ST(o.by || 'hu').name.split(' (')[0]}</div></div>
  ${pTable(['#', 'Item', 'Sizes', 'Pcs', 'Rate', 'Amount'], c.lines.map((l, i) => [i + 1, `${esc(PR(l.pid).name)}<br><small style="color:#6e6e73">${esc(l.col)}</small>`, szTxt(l.sz), l.q, inr(l.rate), inr(l.amt)]))}
  <table class="tsum"><tr><td>Taxable value</td><td class="r">${inr(c.taxable)}</td></tr><tr><td>GST</td><td class="r">${inr(c.gstT)}</td></tr><tr class="tot"><td>Total</td><td class="r">${inr(c.total)}</td></tr></table>
  ${o.note ? `<p style="margin-top:8px">Note: ${esc(o.note)}</p>` : ''}<p style="margin-top:8px;color:#6e6e73">This is an order confirmation, not a tax invoice.</p>${pSign('Party sign')}`, ['Order receipt', 'Sent to the party on WhatsApp right after the order is placed.']);
});
R2(/^\/doc\/rc\/([\w-]+)$/, id => {
  const p = PAYMENTS.find(x => x.id === id) || PAYMENTS[0], b = B(p.b);
  return docS(p.id, ['Payments', '/a/rc'], `${pHead()}<h4>PAYMENT RECEIPT</h4>
  <div class="meta">${partyBox('Received from', b)}<div><span>Receipt</span><b>${p.id}</b><br>Date ${p.date} 2026<br>Mode ${p.mode}${p.ref ? '<br>Ref ' + esc(p.ref) : ''}${p.inv ? '<br>Against invoice ' + p.inv : ''}</div></div>
  <div style="text-align:center;margin:22px 0 6px"><div style="font-size:28px;font-weight:700;color:var(--brand)">${inr(p.amt)}</div><div class="words" style="text-align:center">${inWords(p.amt)}</div></div>
  <p style="text-align:center;color:#6e6e73">Balance after this payment: ${inr(b.bal)}</p>${pSign('')}`, ['Payment receipt', 'Receipt for the party: amount in figures and words, mode, reference, invoice and balance after.']);
});
R2(/^\/doc\/po\/(PO-\d+)$/, id => {
  const p = POS.find(x => x.id === id) || POS[0], s = SUP(p.sup);
  return docS(p.id, ['PO', '/p/po/' + p.id], `${pHead()}<h4>PURCHASE ORDER</h4>
  <div class="meta">${partyBox('To supplier', { ...s, addr: s.addr || s.city })}<div><span>PO</span><b>${p.id}</b><br>Date ${p.date} 2026<br>Deliver to AAIRASAFE, ${esc(FIRM.addr)}<br>Approved by Hussain</div></div>
  ${pTable(['#', 'Item', 'Colour', 'Qty'], p.items.map(([k, q], i) => [i + 1, `${esc(SKS(k).name)}${SKS(k).comp ? `<br><small style="color:#6e6e73">${esc(SKS(k).comp)}</small>` : ''}`, SKS(k).colName || '—', `${num(q)} ${SKS(k).unit}`]))}
  ${p.note ? `<p style="margin-top:10px">Note: ${esc(p.note)}</p>` : ''}<p style="margin-top:8px;color:#6e6e73">Rates as agreed. Please send the lot’s test certificate and shade card with the goods.</p>${pSign('Supplier sign')}`, ['Purchase order', 'Quantity only, like EHN One. Goes to the supplier on WhatsApp after approval.']);
});
R2(/^\/doc\/ledger\/(\w+)$/, id => {
  const { b, ev, open } = ledger(id);
  return docS('Statement', ['Ledger', '/a/ledger/' + id], `${pHead()}<h4>STATEMENT OF ACCOUNT</h4>
  <div class="meta">${partyBox('Party', b)}<div><span>Period</span>1 Dec – ${TODAY} 2026<br>Balance due <b>${inr(b.bal)}</b></div></div>
  ${pTable(['Date', 'Particulars', 'Debit', 'Credit', 'Balance'], [['1 Dec', 'Opening balance', '', '', inr(open)]].concat(ev.map(e => [e.d, e.t, e.dr ? inr(e.dr) : '', e.cr ? inr(e.cr) : '', inr(e.bal)])), ['', 'Closing balance', '', '', inr(b.bal)])}${pSign('')}`, ['Statement', 'Party ledger as a PDF to send with a payment reminder.']);
});
/* more report keys on the existing /doc/report route */
const REP2 = {
  sales: () => ['SALES REGISTER', ['Invoice', 'Party', 'Taxable', 'Total'], INVOICES.map(v => { const c = invCalc(v); return [`${v.id}<br><small>${v.date}</small>`, B(v.b).name, inr(c.taxable + c.freight), inr(c.total)]; })],
  purchase: () => ['PURCHASE REGISTER', ['Bill', 'Supplier', 'Taxable', 'Total'], PURCHASES.map(p => { const c = purCalc(p); return [`${esc(p.bill)}<br><small>${p.date}</small>`, SUP(p.sup).name, inr(c.base), inr(c.total)]; })],
  gst: () => { const { o, n, net } = gstMonth(); return ['GST SUMMARY · DECEMBER 2026', ['Head', 'CGST', 'SGST', 'IGST'], [['Output (sales)', inr(o.c), inr(o.s), inr(o.i)], ['Input (purchases)', inr(n.c), inr(n.s), inr(n.i)], ['Net to pay', '', '', inr(Math.max(0, net))]]]; },
  due: () => ['OUTSTANDING (UDHARI)', ['Party', 'Avg days', 'Due'], BUYERS.filter(b => b.bal).sort((a, b) => b.avg - a.avg).map(b => [b.name, b.avg, inr(b.bal)])],
  rc: () => ['PAYMENTS RECEIVED', ['Receipt', 'Party', 'Mode', 'Amount'], PAYMENTS.map(p => [`${p.id}<br><small>${p.date}</small>`, B(p.b).name, p.mode, inr(p.amt)])],
  exp: () => ['EXPENSES', ['Date', 'Head', 'Note', 'Amount'], EXPENSES.map(e => [e.date, e.cat, esc(e.note), inr(e.amt)])],
  orders: () => ['SALES ORDERS', ['Order', 'Party', 'Status', 'Pcs'], ORDERS.map(o => [`${o.id}<br><small>${o.date}</small>`, B(o.b).name, SOST(o), o.qty])],
  fg: () => ['FINISHED GOODS', ['Product', 'Colour', 'Sizes', 'Pcs'], FG.map(f => [PR(f[0]).name, f[1], szTxt(f[2]), sumSz(f[2])])],
  prod: () => ['DAILY PRODUCTION', ['Date', 'Order / item', 'Stage', 'Pcs'], DAILY.map(d => [d.date, d.order || PR(d.p).name, stName(d.stage), d.pcs])],
};
(() => {
  const i = ROUTES.findIndex(r => String(r[0]) === String(/^\/doc\/(quote|report)\/([\w-]+)$/)), old = ROUTES[i][1];
  ROUTES[i][1] = (kind, id) => {
    if (kind === 'quote') return quoteDoc(id);
    if (kind !== 'report' || !REP2[id]) return old(kind, id);
    const [t, head, rows] = REP2[id]();
    return docS('Report', ['Reports', '/a/reports'], `${pHead()}<h4>${t}</h4><div class="meta"><div><span>Report</span>${t}</div><div><span>Date</span>${TODAY} 2026</div></div>${pTable(head, rows)}<div class="foot"><span>${FIRM.phone} · ${FIRM.mail} · ${FIRM.web}</span><span class="sign">Authorised sign</span></div>`, ['Report', 'A4 report from the app data. PDF or Excel, share with the CA on WhatsApp.']);
  };
})();
function docPh(k, id) {
  id = dec(id || '');
  const p = x => x ? '91' + digits10(x.phone) : '';
  if (k === 'inv') return p(B((INVOICES.find(v => v.id === id) || {}).b));
  if (k === 'dc') { const c = CHALLANS.find(x => x.id === id) || {}; return p(c.type === 'jw' ? SUP(c.j) : B(c.b)); }
  if (k === 'order') return p(B((ORD(id) || {}).b));
  if (k === 'rc') return p(B((PAYMENTS.find(x => x.id === id) || {}).b));
  if (k === 'po') return p(SUP((POS.find(x => x.id === id) || {}).sup));
  if (k === 'ledger') return p(B(id));
  if (k === 'quote') return p(B((QUOTES.find(x => x.id === id) || {}).b));
  if (k === 'pi') return p(B((PF(id) || {}).b));
  return '';
}
function docTitle(k, id) {
  id = dec(id || '');
  return { inv: `Tax Invoice ${id}`, dc: `Challan ${id}`, order: `Order ${id} - AAIRASAFE`, rc: `Payment Receipt ${id}`, po: `Purchase Order ${id} - AAIRASAFE`, ledger: `Statement - ${B(id).name}`, quote: `Quotation ${id} - AAIRASAFE`, pi: `Proforma Invoice ${id}` }[k] || '';
}

/* ---------- edit forms: parties, suppliers, orders ---------- */
PICK.kind.splice(0, PICK.kind.length, ...PTYPES.map(t => t.name));
FORMS.buyer.blank = () => ({ name: '', kind: 'Direct buyer', who: '', phone: '', city: '', state: FIRM.state, addr: '', ind: '', gstin: '', sm: 'im', next: '', bal: 0, avg: 0 });
FORMS.buyer.f = [['name', 'Company'], ['kind', 'Party type', 'pick', PICK.kind], ['who', 'Contact person'], ['phone', 'Phone', 'tel'], ['addr', 'Address'], ['city', 'City'], ['state', 'State', 'pick', STATES], ['gstin', 'GSTIN'], ['ind', 'Industry'], ['sm', 'Salesman', 'pick', () => STAFF.filter(s => s.access.includes('Sales')).map(s => [s.id, s.name])], ['next', 'Next visit'], ['bal', 'Opening balance ₹', 'num']];
FORMS.supplier = { title: 'Supplier', req: 'name', list: () => SUPPLIERS, newId: () => 's' + Date.now().toString(36), back: r => '/p/sup/' + r.id, del: '/p/sup', blank: () => ({ kind: 'Supplier', name: '', city: '', state: FIRM.state, phone: '', gstin: '', bal: 0 }),
  f: [['kind', 'Type', 'pick', ['Supplier', 'Job worker']], ['name', 'Name'], ['phone', 'Phone', 'tel'], ['city', 'City'], ['state', 'State', 'pick', STATES], ['gstin', 'GSTIN'], ['bal', 'Balance to pay ₹', 'num']] };
AREAS.supplier = 'Suppliers';
FORMS.order.back = r => '/s/order/' + r.id; FORMS.order.del = '/s/orders';
FORMS.order.f = [['po', 'Buyer PO'], ['due', 'Delivery by'], ['note', 'Note'], ['done', 'Done at this stage', 'num'], ['lr', 'LR / transport']];
FORMS.product.f.splice(5, 0, ['hsn', 'HSN code']);
ALLMODS.splice(ALLMODS.indexOf('Money'), 1, 'Accounts'); STAFF.forEach(s => { const i = s.access.indexOf('Money'); if (i >= 0) s.access[i] = 'Accounts'; });

/* ---------- state defaults ---------- */
Object.assign(S, { pType: 'all', coG: 'all', apG: 'all', soTab: 'Open', dcTab: 'dc', invTab: 'All', dueSort: 'old', rng: 'm', poTab: 'Awaiting approval', supTab: 'Supplier', vDay: TODAY, dpDay: TODAY, rcMode: 'NEFT', exCat: 'Wages', exMode: 'Cash', dpSt: 'stitch' });
const setPath = (path, val) => { const k = path.split('.'); let o = S; for (let i = 0; i < k.length - 1; i++) o = o[k[i]]; const last = k[k.length - 1]; o[last] = typeof o[last] === 'number' ? (+val || 0) : val; };
document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.o) { setPath(t.dataset.o, t.value); if (t.dataset.live) refresh(); }
  if (t.dataset.szin && S.cs) { S.cs.sz[t.dataset.szin] = Math.max(0, +t.value || 0); const btn = $('#sz-btn'); if (btn) btn.lastChild.textContent = btn.lastChild.textContent.replace(/\d+ pcs/, sumSz(S.cs.sz) + ' pcs'); }
  if (t.dataset.apq) { S.apQ = t.value; setSheet(pickSheet()); const n = $('#ap-q'); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }
});

/* ---------- actions ---------- */
const nextSO = () => 'SO-' + (Math.max(...ORDERS.map(o => +o.id.slice(3))) + 1);
Object.assign(ACT, {
  mapGo: a => { const b = B(a.dataset.b); window.open('https://maps.google.com/?q=' + encodeURIComponent(`${b.addr || ''} ${b.city}`), '_blank'); },
  coParty: a => { S.co = { b: a.dataset.b, cart: [] }; refresh(); },
  coChange: () => { S.co.b = null; refresh(); },
  coAdd: a => { const i = S.co.cart.findIndex(l => l[0] === a.dataset.p); openSz('co', a.dataset.p, i >= 0 ? S.co.cart[i] : null, i >= 0 ? i : undefined, S.co.b); },
  coEdit: a => { const i = +a.dataset.i; openSz('co', S.co.cart[i][0], S.co.cart[i], i, S.co.b); },
  szD: a => { szRead(); const s = a.dataset.s; S.cs.sz[s] = Math.max(0, (S.cs.sz[s] || 0) + +a.dataset.d); setSheet(szSheet()); },
  szOk: () => {
    szRead(); const c = S.cs, sz = {}; Object.entries(c.sz).forEach(([k, v]) => { if (+v) sz[k] = +v; });
    if (c.target === 'fg') { FG[c.i][2] = sz; closeOv(); refresh(); return hud('Stock updated'); }
    if (!sumSz(sz)) return hud('Enter pieces', 'alert');
    const line = c.target === 'dc' ? [c.pid, c.col, sz] : [c.pid, c.col, sz, c.rate, c.gst], L = szL(c.target);
    if (c.i === undefined) L.push(line); else L[c.i] = line;
    closeOv(); refresh(); hud(`${sumSz(sz)} pcs`);
  },
  szDel: () => { const c = S.cs, L = szL(c.target); L.splice(c.i, 1); closeOv(); refresh(); hud('Removed', 'del'); },
  coPlace: () => {
    const co = S.co; if (!co.cart.length) return; const id = nextSO();
    const o = { id, b: co.b, date: TODAY, by: ME, items: co.cart.map(l => [l[0], l[1], { ...l[2] }, l[3], l[4]]), stage: 'new', done: 0, due: co.due || '10 Jan', po: co.po || '', note: co.note || '' };
    o.p = o.items[0][0]; o.col = o.items[0][1]; o.qty = o.items.reduce((a, l) => a + sumSz(l[2]), 0);
    ORDERS.unshift(o); const v = VISITS.find(x => x.b === co.b && x.date === TODAY); if (v) v.order = true;
    ALERTS.unshift({ day: 'Today', icon: 'bag', c: 'b', t: `Order ${id} · ${B(co.b).name}`, s: `${o.qty} pcs · ${inr(ordCalc(o).total)}`, time: 'now', go: '/s/order/' + id });
    S.co = null; updateBadges(); navR('/s/order/done/' + id);
  },
  soShare: a => { nav('/doc/order/' + a.dataset.id); setTimeout(() => sendPDF('wa'), 500); },
  soFloor: a => { const o = ORD(a.dataset.id); o.stage = 'fabric'; o.done = 0; refresh(); banner('Sent to the floor', `${o.id} · Rafiq sees it in Production`); if (curPath.startsWith('/s/order/done')) navR('/s/order/' + o.id); },
  soDeliv: a => { const o = ORD(a.dataset.id); o.stage = 'done'; refresh(); hud('Delivered'); },
  soDel: a => actionSheet('Delete this order?', [['Delete order', () => { const i = ORDERS.findIndex(o => o.id === a.dataset.id); ORDERS.splice(i, 1); navR('/s/orders'); hud('Deleted', 'del'); }, 'red', 'del']]),
  dcType: a => { const t = a.dataset.v; if (S.dc.type === t) return; nav('/s/dc/new' + (t === 'jw' ? '?t=jw' : '')); },
  dcJ: a => { S.dc.j = a.dataset.j; refresh(); },
  dcParty: () => actionSheet('Deliver to', BUYERS.map(b => [b.name, () => { S.dc.b = b.id; const o = ORDERS.find(x => x.b === b.id && x.stage === 'packed'); S.dc.order = o ? o.id : ''; S.dc.items = o ? o.items.map(l => [l[0], l[1], { ...l[2] }]) : []; refresh(); }])),
  dcOrder: a => { const o = ORD(a.dataset.o); S.dc.order = o.id; if (S.dc.type === 'dc') S.dc.items = o.items.map(l => [l[0], l[1], { ...l[2] }]); else S.dc.mat[0] = [`Cut pieces · ${PR(o.p).name}, ${o.col.toLowerCase()}`, o.qty - o.done, 'pcs']; refresh(); },
  dcEdit: a => { const i = +a.dataset.i; openSz('dc', S.dc.items[i][0], S.dc.items[i], i); },
  dcSave: () => {
    const d = S.dc, jw = d.type === 'jw';
    if (!jw && !d.items.length) return hud('No items', 'alert');
    const id = nextNum(CHALLANS.map(c => c.id), jw ? 'AS/JW-' : 'AS/DC-');
    CHALLANS.unshift(jw ? { id, type: 'jw', j: d.j, date: TODAY, order: d.order, mat: d.mat.filter(m => +m[1]).map(m => [m[0], +m[1], m[2]]), back: 0, vehicle: d.vehicle, st: 'At job worker' } : { id, type: 'dc', b: d.b, date: TODAY, order: d.order, items: d.items, vehicle: d.vehicle, trans: d.trans, lr: d.lr, eway: d.eway });
    if (!jw && d.order) { const o = ORD(d.order); o.stage = 'sent'; o.lr = [d.lr, d.trans].filter(Boolean).join(' · ') || o.lr; }
    if (jw) { const j = SUP(d.j); ALERTS.unshift({ day: 'Today', icon: 'clip', c: 'p', t: `Job work out · ${j.name}`, s: d.mat[0][0], time: 'now', go: '/doc/dc/' + enc(id) }); }
    S.dc = null; navR('/doc/dc/' + enc(id)); setTimeout(() => banner(jw ? 'Job-work challan saved' : 'Challan saved · order dispatched', `${id}${!jw && d.order ? ' · make the tax invoice next' : ''}`), 700);
  },
  ivParty: () => actionSheet('Bill to', BUYERS.map(b => [b.name, () => { S.iv.b = b.id; S.iv.items = S.iv.items.map(l => [l[0], l[1], l[2], partyRate(l[0], b.id), l[4]]); refresh(); }])),
  ivAdd: () => { S.cs0 = { b: S.iv.b }; S.apQ = ''; sheet(pickSheet()); },
  apG: a => { S.apG = a.dataset.v; setSheet(pickSheet()); },
  apPick: a => { closeOv(true); openSz('iv', a.dataset.p, null, undefined, S.iv.b); },
  ivEdit: a => { const i = +a.dataset.i; openSz('iv', S.iv.items[i][0], S.iv.items[i], i, S.iv.b); },
  ivSave: () => {
    const v = S.iv; if (!v.items.length) return;
    const id = nextNum(INVOICES.map(x => x.id), FIRM.invPre), inv = { id, b: v.b, date: TODAY, order: v.order, dc: v.dc, po: v.po, items: v.items, disc: +v.disc || 0, freight: +v.freight || 0, eway: v.eway, lr: v.lr, pf: v.pf || '', st: 'Due' };
    INVOICES.unshift(inv); const t = invCalc(inv).total; B(v.b).bal += t;
    S.iv = null; navR('/doc/inv/' + enc(id)); setTimeout(() => banner('Tax invoice saved', `${id} · ${inr(t)} added to ${B(inv.b).name}’s balance`), 700);
  },
  rcParty: () => actionSheet('Payment from', BUYERS.map(b => [`${b.name}${b.bal ? ' · ' + inrS(b.bal) : ''}`, () => { S.rc = { b: b.id, amt: '', ref: '', inv: (INVOICES.find(v => v.b === b.id && v.st !== 'Paid') || {}).id || '' }; refresh(); }])),
  rcInv: a => { S.rc.inv = a.dataset.v; const v = INVOICES.find(x => x.id === a.dataset.v); if (v && !S.rc.amt) S.rc.amt = String(invCalc(v).total); refresh(); },
  goRc: a => nav('/a/rc/new?b=' + a.dataset.b),
  rcSave: () => {
    const r = S.rc, amt = Math.round(+String(r.amt).replace(/[^\d.]/g, '')); if (!amt) return hud('Enter the amount', 'alert');
    const id = nextNum(PAYMENTS.map(p => p.id), 'RC-'); PAYMENTS.unshift({ id, b: r.b, amt, date: TODAY, mode: S.rcMode, ref: r.ref, inv: r.inv });
    const b = B(r.b); b.bal = Math.max(0, b.bal - amt);
    if (r.inv) { const v = INVOICES.find(x => x.id === r.inv), paid = PAYMENTS.filter(p => p.inv === v.id).reduce((a, p) => a + p.amt, 0); v.st = paid >= invCalc(v).total ? 'Paid' : 'Part paid'; }
    ALERTS.unshift({ day: 'Today', icon: 'rupee', c: 'o', t: `Payment received ${inr(amt)}`, s: `${b.name} · ${S.rcMode}`, time: 'now', go: '/doc/rc/' + id });
    S.rc = null; updateBadges(); navR('/doc/rc/' + id);
  },
  pbSup: a => { S.pb.sup = a.dataset.v; refresh(); },
  pbAdd: () => actionSheet('Add item', STOCK.map(s => [s.name, () => { S.pb.items.push([s.id, 0, s.rate, 5]); refresh(); }])),
  pbSave: () => {
    const p = S.pb; if (!p.items.some(i => +i[1])) return hud('Enter quantity', 'alert');
    const id = nextNum(PURCHASES.map(x => x.id), 'PB-'), bill = { id, sup: p.sup, bill: p.bill || '—', date: TODAY, po: p.po, items: p.items.filter(i => +i[1]).map(i => [i[0], +i[1], +i[2], i[3]]) };
    PURCHASES.unshift(bill); bill.items.forEach(([s, q]) => { SKS(s).qty += q; }); SUP(p.sup).bal += purCalc(bill).total;
    if (p.po) { const po = POS.find(x => x.id === p.po); if (po) po.st = 'Received'; }
    S.pb = null; navR('/a/pur'); banner('Purchase bill saved', `${SUP(bill.sup).name} · stock added · ${inr(purCalc(bill).total)} to pay`);
  },
  spPay: a => { const s = SUP(a.dataset.s); S.spS = s.id; S.spMode = 'NEFT'; sheet(spSheet()); },
  spOk: () => { const amt = Math.round(+$('#sp-amt').value || 0); if (!amt) return hud('Enter the amount', 'alert'); const s = SUP(S.spS); SUPPAY.unshift({ id: nextNum(SUPPAY.map(p => p.id), 'SP-'), sup: s.id, amt, date: TODAY, mode: S.spMode, ref: $('#sp-ref').value }); s.bal = Math.max(0, s.bal - amt); closeOv(); refresh(); hud(`Paid ${inr(amt)}`); },
  spMode: a => { S.spMode = a.dataset.v; const amt = $('#sp-amt').value, ref = $('#sp-ref').value; setSheet(spSheet()); $('#sp-amt').value = amt; $('#sp-ref').value = ref; },
  expAdd: () => { S.exPhoto = null; sheet(expSheet()); },
  exPick: a => { const k = a.dataset.k; S[k] = a.dataset.v; const amt = $('#ex-amt').value, note = $('#ex-note').value; setSheet(expSheet()); $('#ex-amt').value = amt; $('#ex-note').value = note; },
  exPhoto: () => pickFile('image/*', f => { S.exPhoto = fileRec(f); const amt = $('#ex-amt').value, note = $('#ex-note').value; setSheet(expSheet()); $('#ex-amt').value = amt; $('#ex-note').value = note; }, true),
  exOk: () => { const amt = Math.round(+$('#ex-amt').value || 0); if (!amt) return hud('Enter the amount', 'alert'); EXPENSES.unshift({ id: nextNum(EXPENSES.map(e => e.id), 'EX-'), date: TODAY, cat: S.exCat, amt, mode: S.exMode, note: $('#ex-note').value || S.exCat, by: ME, photo: S.exPhoto }); closeOv(); if (curPath !== '/a/exp') navR('/a/exp'); else refresh(); hud(`Expense ${inr(amt)}`); },
  poSup: a => { S.po.sup = a.dataset.v; refresh(); },
  poAdd: () => actionSheet('Add item', STOCK.map(s => [`${s.name}${stockSig(s) === 'r' ? ' · low' : ''}`, () => { S.po.items.push([s.id, Math.max(10, Math.ceil((s.min * 1.5 - s.qty) / 10) * 10)]); refresh(); }])),
  poSave: () => { const p = S.po, id = nextNum(POS.map(x => x.id), 'PO-'); POS.unshift({ id, sup: p.sup, date: TODAY, items: p.items.filter(i => +i[1]).map(i => [i[0], +i[1]]), st: 'Approved', by: ME, note: p.note }); S.po = null; S.poTab = 'Approved'; navR('/p/po/' + id); banner('Purchase order approved', `${id} · send the PDF to ${SUP(POS[0].sup).name}`); },
  poApprove: a => { const p = POS.find(x => x.id === a.dataset.id); p.st = 'Approved'; refresh(); banner('Approved', `${p.id} · ${ST(p.by).name.split(' (')[0]} is told · send the PDF to the supplier`); },
  poReject: a => actionSheet('Reject this PO?', [['Reject', () => { const i = POS.findIndex(x => x.id === a.dataset.id); POS.splice(i, 1); navR('/p/po'); hud('Rejected', 'x'); }, 'red', 'x']]),
  fgEdit: a => { const i = +a.dataset.i; openSz('fg', FG[i][0], FG[i], i); },
  dpAdd: () => { S.dpO = (ORDERS.find(o => ['cut', 'stitch', 'tape', 'qc'].includes(o.stage)) || {}).id || 'stock'; sheet(dpSheet()); },
  dpPick: a => { S[a.dataset.k] = a.dataset.v; const p = $('#dp-pcs').value, l = $('#dp-line').value; setSheet(dpSheet()); $('#dp-pcs').value = p; $('#dp-line').value = l; },
  dpOk: () => {
    const pcs = Math.round(+$('#dp-pcs').value || 0); if (!pcs) return hud('Enter pieces', 'alert');
    const e = { id: nextNum(DAILY.map(d => d.id), 'DP-'), date: TODAY, stage: S.dpSt, pcs, line: $('#dp-line').value || 'Line 1', by: ME };
    if (S.dpO === 'stock') { e.p = FG[0][0]; if (S.dpSt === 'packed') FG[0][2].L = (FG[0][2].L || 0) + pcs; } else { e.order = S.dpO; const o = ORD(S.dpO); if (o.stage === S.dpSt) o.done = Math.min(o.qty, o.done + pcs); }
    DAILY.unshift(e); S.dpDay = TODAY; closeOv(); refresh(); hud(`${pcs} pcs entered`);
  },
  visitIn: a => { S.vb = a.dataset.b; S.vNext = '+7'; S.vPhoto = null; S.vOrder = false; sheet(visitSheet()); },
  vPick: a => { S.vNext = a.dataset.v; const n = $('#v-note').value; setSheet(visitSheet()); $('#v-note').value = n; },
  vPhoto: () => pickFile('image/*', f => { S.vPhoto = fileRec(f); const n = $('#v-note').value; setSheet(visitSheet()); $('#v-note').value = n; }, true),
  vOk: () => {
    const b = B(S.vb), nx = { '+3': '19 Dec', '+7': '23 Dec', '+15': '31 Dec' }[S.vNext];
    VISITS.unshift({ id: nextNum(VISITS.map(v => v.id), 'VS-'), b: b.id, date: TODAY, by: ME, time: new Date().toTimeString().slice(0, 5), note: $('#v-note').value || 'Visit', gps: true, photo: !!S.vPhoto, order: false });
    b.next = nx; closeOv(); refresh(); actionSheet(`Checked in at ${b.name}`, [['Take order now', () => nav('/s/order/new?b=' + b.id), '', 'bag'], ['Receive payment', () => nav('/a/rc/new?b=' + b.id), '', 'wallet']]);
  },
  ptDisc: a => { const t = PTYPES[+a.dataset.i]; t.disc = Math.max(0, Math.min(60, t.disc + +a.dataset.d)); refresh(); },
});
const spSheet = () => { const s = SUP(S.spS); return `<div class="sheet-h"><a data-act="closeOv">${ic('x')}</a><b>Pay ${esc(s.name)}</b><a data-act="spOk" style="background:var(--tint);color:#fff">${ic('check')}</a></div>${group([`<div class="row"><span class="lbl">Amount ₹</span><input id="sp-amt" inputmode="decimal" placeholder="${s.bal}" style="font-size:22px;font-weight:700"></div>`, `<div class="row"><span class="lbl">Reference</span><input id="sp-ref" placeholder="UTR / cheque no."></div>`], '', `To pay ${inr(s.bal)}`)}<div class="chips" style="padding-bottom:24px">${['Cash', 'UPI', 'NEFT', 'RTGS', 'Cheque'].map(m => `<button class="chip ${S.spMode === m ? 'on' : ''}" data-act="spMode" data-v="${m}">${m}</button>`).join('')}</div>`; };
const expSheet = () => `<div class="sheet-h"><a data-act="closeOv">${ic('x')}</a><b>New expense</b><a data-act="exOk" style="background:var(--tint);color:#fff">${ic('check')}</a></div>
  ${group([`<div class="row"><span class="lbl">Amount ₹</span><input id="ex-amt" inputmode="decimal" placeholder="0" style="font-size:22px;font-weight:700"></div>`, `<div class="row"><span class="lbl">Note</span><input id="ex-note" placeholder="e.g. UPPCL bill"></div>`])}
  <div class="sec-h">Head</div><div class="chips">${EXCATS.map(c => `<button class="chip ${S.exCat === c ? 'on' : ''}" data-act="exPick" data-k="exCat" data-v="${c}">${c}</button>`).join('')}</div>
  <div class="sec-h">Paid by</div><div class="chips">${['Cash', 'UPI', 'NEFT', 'Cheque'].map(c => `<button class="chip ${S.exMode === c ? 'on' : ''}" data-act="exPick" data-k="exMode" data-v="${c}">${c}</button>`).join('')}</div>
  ${group([row({ icon: 'camera', cls: 'c-gray', t: S.exPhoto ? esc(S.exPhoto.name) : 'Photo of the bill', s: S.exPhoto ? 'Attached' : 'Optional', act: 'exPhoto' })])}<div style="height:20px"></div>`;
const dpSheet = () => { const fl = ORDERS.filter(o => ['cut', 'stitch', 'tape', 'qc', 'packed'].includes(o.stage)); return `<div class="sheet-h"><a data-act="closeOv">${ic('x')}</a><b>Production entry</b><a data-act="dpOk" style="background:var(--tint);color:#fff">${ic('check')}</a></div>
  <div class="sec-h">For</div><div class="chips">${fl.map(o => `<button class="chip ${S.dpO === o.id ? 'on' : ''}" data-act="dpPick" data-k="dpO" data-v="${o.id}">${o.id} · ${B(o.b).city}</button>`).join('')}<button class="chip ${S.dpO === 'stock' ? 'on' : ''}" data-act="dpPick" data-k="dpO" data-v="stock">For stock</button></div>
  <div class="sec-h">Stage</div><div class="chips">${['cut', 'stitch', 'tape', 'qc', 'packed'].map(k => `<button class="chip ${S.dpSt === k ? 'on' : ''}" data-act="dpPick" data-k="dpSt" data-v="${k}">${stName(k)}</button>`).join('')}</div>
  ${group([`<div class="row"><span class="lbl">Pieces</span><input id="dp-pcs" inputmode="numeric" placeholder="0" style="font-size:22px;font-weight:700"></div>`, `<div class="row"><span class="lbl">Line / karigar</span><input id="dp-line" placeholder="Line 1 · Salma"></div>`])}<div style="height:20px"></div>`; };
const visitSheet = () => { const b = B(S.vb); return `<div class="sheet-h"><a data-act="closeOv">${ic('x')}</a><b>Visit · ${esc(b.name)}</b><a data-act="vOk" style="background:var(--tint);color:#fff">${ic('check')}</a></div>
  ${group([row({ icon: 'gps', cls: 'c-green', t: 'Location captured', s: `${esc(b.city)} · at check-in time` }), row({ icon: 'camera', cls: 'c-gray', t: S.vPhoto ? esc(S.vPhoto.name) : 'Photo at the party', s: S.vPhoto ? 'Attached' : 'Shop, site or visiting card', act: 'vPhoto' })])}
  ${group([`<div class="row col"><textarea id="v-note" rows="3" placeholder="What happened? Need, sizes, follow-up…"></textarea></div>`], 'Note')}
  <div class="sec-h">Next visit</div><div class="chips" style="padding-bottom:24px">${[['+3', 'In 3 days'], ['+7', 'In a week'], ['+15', 'In 15 days']].map(([v, l]) => `<button class="chip ${S.vNext === v ? 'on' : ''}" data-act="vPick" data-v="${v}">${l}</button>`).join('')}</div>`; };

/* ---------- index, refresh the first screen ---------- */
/* ================= v7 (16 Dec): quotations with many products + proforma invoice =================
   Quotation → (buyer accepts) → proforma invoice → advance received → sales order → challan → tax invoice.
   Quotation and proforma lines use the same format as the tax invoice: [pid, colour, sizes or {Qty: n}, rate, gst]. */
QUOTES.forEach(q => {
  q.items = q.items.map(it => typeof it[2] === 'object' ? it : [it[0], q.tp ? TP(q.tp).spec.colName : PR(it[0]).colName, { Qty: it[1] }, it[2], it[3] ?? PR(it[0]).gst]);
  Object.assign(q, { disc: q.disc || 0, freight: q.freight || 0, pay: q.pay || '50% advance with PO, balance before dispatch', del: q.del || '3–4 weeks from PO' });
});
(q => q && q.items.push(['AS-MM-LG35', PR('AS-MM-LG35').colName, { Qty: 200 }, PR('AS-MM-LG35').price, PR('AS-MM-LG35').gst]))(QUOTES.find(q => q.id === 'QT-0412'));
const PROFORMAS = [
  { id: 'AS/PI-0021', b: 'b7', date: '15 Dec', q: '', o: '', po: 'BSD/PO/0457', items: [['AS-AF-SH08', 'Navy', { M: 20, L: 30, XL: 20, '2XL': 10 }], ['AS-AF-PT08', 'Navy', { M: 20, L: 30, XL: 20, '2XL': 10 }]].map(l => l.concat([partyRate(l[0], 'b7'), PR(l[0]).gst])), disc: 0, freight: 1500, adv: 50, valid: '30 Dec', pay: '50% advance with PO, balance before dispatch', st: 'Awaiting advance' },
  { id: 'AS/PI-0018', b: 'b2', date: '05 Dec', q: 'QT-0405', o: 'SO-2031', po: 'NRL/PUR/7781', items: ORD('SO-2031').items.map(l => [l[0], l[1], { ...l[2] }, l[3], l[4]]), disc: 0, freight: 0, adv: 30, valid: '20 Dec', pay: '30% advance with PO, balance against delivery', st: 'Converted', rc: '' },
];
const qtCalc = q => billCalc(q.items, q.disc, q.freight, q.b);
const pfCalc = v => billCalc(v.items, v.disc, v.freight, v.b);
const pfAdvAmt = v => Math.round(pfCalc(v).total * (v.adv || 0) / 100);
const PF = id => PROFORMAS.find(x => x.id === id);
const pfPill = v => pill({ 'Awaiting advance': 'o', 'Advance received': 'b', Issued: 'b', Converted: 'g' }[v.st] || 'n', v.st);
const qtRow = q => { const c = qtCalc(q); return row({ icon: 'rupee', cls: q.st === 'Accepted' ? 'c-green' : q.st === 'Lost' ? 'c-gray' : 'c-orange', t: B(q.b).name, s: `${q.id} · ${q.date} · ${q.items.length} item${q.items.length > 1 ? 's' : ''}<br>${stPill(q.st)}`, v: `${inrS(c.total)}<br><small>${c.pcs} pcs</small>`, vk: 1, go: '/doc/quote/' + q.id }); };
const pfRow = v => row({ icon: 'file', cls: 'c-pink', t: B(v.b).name, s: `${v.id} · ${v.date}${v.q ? ' · ' + v.q : ''}<br>${pfPill(v)}`, v: `${inrS(pfCalc(v).total)}<br><small>${v.adv ? 'advance ' + v.adv + '%' : 'no advance'}</small>`, vk: 1, go: '/doc/pi/' + enc(v.id) });
const szL = t => ({ co: S.co && S.co.cart, dc: S.dc && S.dc.items, qt: S.qt && S.qt.items, pf: S.pf && S.pf.items }[t] || S.iv.items);
/* the order is made from quotation / proforma lines: a plain quantity becomes "as per size list" */
const mkOrder = (b, items, x = {}) => {
  const id = 'SO-' + (Math.max(...ORDERS.map(o => +o.id.slice(3))) + 1), d = 1 - (+x.disc || 0) / 100, its = items.map(l => [l[0], l[1], Object.fromEntries(Object.entries(l[2]).map(([k, n]) => [k === 'Qty' ? 'As per size list' : k, n])), Math.round(l[3] * d * 100) / 100, l[4]]);
  ORDERS.unshift({ id, b, date: TODAY, by: ME, items: its, stage: 'new', done: 0, due: '20 Jan', po: x.po || 'Buyer PO awaited', tp: x.tp || undefined, p: its[0][0], col: its[0][1], qty: its.reduce((a, l) => a + sumSz(l[2]), 0) });
  return id;
};
/* shared pieces of the three bill forms */
const billLines = (items, act, addAct, f) => group(items.map((l, i) => row({ lead: thumb(l[0]), ind: 64, t: esc(PR(l[0]).name), s: `HSN ${hsnOf(PR(l[0]))} · ${esc(l[1])} · ${szTxt(l[2])}<br>${sumSz(l[2])} × ${inr(l[3])} · GST ${l[4]}%`, v: inr(sumSz(l[2]) * l[3]), vk: 1, act, data: `data-i="${i}"` })).concat([row({ icon: 'plus', cls: 'c-gray', t: '<span style="color:var(--tint)">Add product</span>', act: addAct })]), 'Items', f || 'Tap a line to change quantity, rate or GST.');
const billTot = (c, disc, label, extra = []) => group([row({ t: 'Sub-total', v: inr(c.sub) }), c.dv ? row({ t: `Discount ${disc}%`, v: '− ' + inr(c.dv) }) : '', c.freight ? row({ t: 'Freight', v: inr(c.freight) }) : ''].concat(c.inter ? c.tax.map(t => row({ t: `IGST ${t.r}%`, v: inr(t.t) })) : c.tax.flatMap(t => [row({ t: `CGST ${t.r / 2}%`, v: inr(t.t / 2) }), row({ t: `SGST ${t.r / 2}%`, v: inr(t.t / 2) })]), [Math.abs(c.ro) >= .01 ? row({ t: 'Round off', v: c.ro.toFixed(2) }) : '', row({ t: `<b>${label}</b>`, v: `<b>${inr(c.total)}</b>` })], extra).filter(Boolean), 'Total', esc(inWords(c.total)));
const pSum = (c, disc) => {
  const taxR = c.inter ? c.tax.map(t => [`IGST ${t.r}% on ${inr(t.base)}`, inr(t.t)]) : c.tax.flatMap(t => [[`CGST ${t.r / 2}% on ${inr(t.base)}`, inr(t.t / 2)], [`SGST ${t.r / 2}% on ${inr(t.base)}`, inr(t.t / 2)]]);
  return [['Total', inr(c.sub)]].concat(c.dv ? [[`Less discount ${disc}%`, '− ' + inr(c.dv)]] : [], c.freight ? [['Freight', inr(c.freight)]] : [], [['Taxable value', inr(c.taxable + c.freight)]], taxR, Math.abs(c.ro) >= .01 ? [['Round off', c.ro.toFixed(2)]] : []);
};
const pLines = c => pTable(['#', 'Description of goods', 'HSN', 'Qty', 'Rate', 'Amount'], c.lines.map((l, i) => [i + 1, `${esc(PR(l.pid).name)}<br><small style="color:#6e6e73">${esc(l.col)}${l.sz.Qty ? '' : ' · ' + szTxt(l.sz)} · GST ${l.gst}%</small>`, hsnOf(PR(l.pid)), l.q, inr(l.rate), inr(l.amt)]));
const tbar = (t, act, id, label, icon = 'check') => `<div class="toolbar"><button data-act="waDoc">${ic('msg')}WhatsApp</button><button data-act="share" data-t="${esc(t)}">${ic('share')}Share</button><button class="p" data-act="${act}" data-id="${esc(id)}">${ic(icon)}${label}</button></div>`;

/* ---------- quotations ---------- */
R2(/^\/s\/quotes$/, () => {
  const list = QUOTES.filter(q => S.qtTab === 'all' || q.st === S.qtTab);
  return {
    title: 'Quotations', back: ['Sales', '/s'], tab: 'home', right: nb('plus', 'data-go="/s/quote/new"'),
    note: ['Quotations', 'Every quotation with its status. A quotation can have many products. When the buyer accepts, make a proforma invoice for the advance, or the sales order straight away.'],
    body: `${seg('qtTab', [['Sent', `Open · ${QUOTES.filter(q => q.st === 'Sent').length}`], ['Accepted', 'Accepted'], ['all', 'All']])}${list.length ? group(list.map(qtRow)) : '<div class="empty">No quotation</div>'}`,
  };
});
R2(/^\/s\/quote\/new$/, () => {
  if (FRESH || !S.qt) {
    const e = Q.get('enq') ? EQ(Q.get('enq')) : null, tp = Q.get('tp') ? TP(Q.get('tp')) : e && e.tp ? TP(e.tp) : null, b = Q.get('b') || (e ? e.b : tp && tp.b ? tp.b : 'b5');
    const ai = e && !tp ? aiRead(e.t, defSpec('coverall'), 'coverall') : null, pid = Q.get('prod') || (tp ? guessProd(tp) : ai ? guessProd({ type: ai.type, spec: ai.sp }) : null), qty = e ? e.qty : tp ? tp.spec.qty : 50;
    S.qt = { b, enq: e ? e.id : '', tp: tp ? tp.id : '', items: pid ? [[pid, tp ? tp.spec.colName : ai && ai.sp.colName || PR(pid).colName, { Qty: qty }, partyRate(pid, b), PR(pid).gst]] : [], disc: 0, freight: 0, valid: '15 Jan', pay: '50% advance with PO, balance before dispatch', del: '3–4 weeks from PO' };
  }
  const v = S.qt, b = B(v.b), c = qtCalc(v), tp = v.tp && TP(v.tp), cost = tp ? bomCost(tp) : null, l0 = v.items[0];
  return {
    title: 'Quotation', back: ['Quotations', '/s/quotes'], tab: 'home', large: false, noTabs: true,
    note: ['New quotation', 'Like the tax invoice form: buyer, many products (rate from the buyer’s price list, can be changed), quantity, GST per product, discount, freight, payment and delivery terms. If a tech pack is linked, its cost and margin show before sending. Makes a quotation PDF for WhatsApp.'],
    body: `${group([row({ icon: 'building', cls: 'c-teal', t: esc(b.name), s: `${esc(b.kind)} price list · ${esc(b.state || FIRM.state)} → ${c.inter ? 'IGST' : 'CGST + SGST'}`, act: 'qtParty', v: '<span style="color:var(--tint);font-size:15px">Change</span>' })], 'Quotation to')}
    ${group([row({ t: 'Quotation no.', v: nextNum(QUOTES.map(x => x.id), 'QT-') }), row({ t: 'Date', v: TODAY + ' 2026' }), v.enq ? row({ t: 'Against enquiry', v: v.enq }) : '', tp ? row({ t: 'TDS attached', v: tp.id }) : '', inp('Valid till', 'qt.valid', v.valid)].filter(Boolean))}
    ${billLines(v.items, 'qtEdit', 'qtAdd')}
    ${cost && l0 ? `<div class="kv" style="margin-top:0;margin-bottom:4px"><div><b>${inr(cost)}</b><span>Cost (${tp.id})</span></div><div><b>${inr(l0[3])}</b><span>Rate</span></div><div><b style="color:${l0[3] > cost ? 'var(--g)' : 'var(--r)'}">${Math.round((l0[3] - cost) / l0[3] * 100)}%</b><span>Margin</span></div></div>` : ''}
    ${group([inp('Discount %', 'qt.disc', v.disc || '', { num: 1, live: 1, ph: '0' }), inp('Freight ₹', 'qt.freight', v.freight || '', { num: 1, live: 1, ph: 'Extra, at actuals' }), inp('Payment', 'qt.pay', v.pay), inp('Delivery', 'qt.del', v.del)], 'Terms')}
    ${billTot(c, v.disc, 'Quotation total')}
    <div class="btns"><button class="btn p" data-act="saveQuote" ${v.items.length ? '' : 'disabled style="opacity:.4"'}>${ic('pdf')}Make quotation PDF</button></div><div style="height:30px"></div>`,
  };
});
const quoteDoc = id => d9Quote(id);
const quoteDocV7 = id => {
  const q = QUOTES.find(x => x.id === id) || QUOTES[0], b = B(q.b), c = qtCalc(q), e = ENQS.find(x => x.q === q.id);
  return docS(q.id, ['Quotations', '/s/quotes'], `${pHead()}<h4>QUOTATION</h4>
  <div class="meta">${partyBox('Quotation to', b)}<div><span>Quotation</span><b>${q.id}</b><br>Date ${q.date} 2026<br>Valid till ${esc(q.valid)}${e ? '<br>Your enquiry ' + e.id + ' · ' + e.date : ''}${q.tp ? '<br>TDS ' + q.tp + ' attached' : ''}</div></div>
  ${pLines(c)}
  <table class="tsum">${pSum(c, q.disc).map(([a, x]) => `<tr><td>${a}</td><td class="r">${x}</td></tr>`).join('')}<tr class="tot"><td>Total with GST</td><td class="r">${inr(c.total)}</td></tr></table>
  <div class="words">${inWords(c.total)}</div>
  <div class="meta" style="margin-top:8px"><div><span>Payment</span>${esc(q.pay)}</div><div><span>Delivery</span>${esc(q.del)}${c.freight ? '' : '<br>Freight extra, at actuals'}</div></div>
  <div class="foot"><span>${FIRM.phone} · ${FIRM.mail}</span><span class="sign">For AAIRASAFE</span></div>`,
  ['Quotation', `A4 quotation: many products, HSN, rate, GST (${c.inter ? 'IGST, party outside UP' : 'CGST + SGST, party in UP'}), total in words, payment and delivery terms. When the buyer accepts: proforma invoice or sales order.`],
  q.st === 'Sent' ? tbar('Quotation', 'quoteWon', q.id, 'Accepted') : docFloat('Quotation ' + q.id));
};

/* ---------- proforma invoice ---------- */
R2(/^\/a\/pi$/, () => {
  const list = PROFORMAS.filter(v => S.pfTab === 'all' || (S.pfTab === 'open' ? v.st !== 'Converted' : v.st === 'Converted'));
  return {
    title: 'Proforma invoices', back: ['Accounts', '/a'], tab: 'home', right: nb('plus', 'data-go="/a/pi/new"'),
    note: ['Proforma invoices', 'For buyers who pay an advance or need a document to raise their PO (Govt / PSU, new parties). Not a tax invoice: it does not go into GST or the party balance. Advance received makes a payment receipt; then it becomes the sales order and, at dispatch, the tax invoice.'],
    body: `${seg('pfTab', [['open', `Open · ${PROFORMAS.filter(v => v.st !== 'Converted').length}`], ['Converted', 'Converted'], ['all', 'All']])}${list.length ? group(list.map(pfRow)) : '<div class="empty">No proforma invoice</div>'}`,
  };
});
R2(/^\/a\/pi\/new$/, () => {
  if (FRESH || !S.pf) {
    const q = Q.get('q') && QUOTES.find(x => x.id === Q.get('q')), o = Q.get('o') && ORD(Q.get('o')), src = q || o;
    S.pf = src ? { b: src.b, q: q ? q.id : '', o: o ? o.id : '', po: o ? o.po || '' : '', items: src.items.map(l => [l[0], l[1], { ...l[2] }, l[3], l[4]]), disc: q ? q.disc : 0, freight: q ? q.freight : 0, adv: 50, valid: '30 Dec', pay: q ? q.pay : '50% advance with PO, balance before dispatch' }
      : { b: Q.get('b') || 'b7', q: '', o: '', po: '', items: [], disc: 0, freight: 0, adv: 50, valid: '30 Dec', pay: '50% advance with PO, balance before dispatch' };
  }
  const v = S.pf, b = B(v.b), c = pfCalc(v), adv = Math.round(c.total * v.adv / 100);
  return {
    title: 'Proforma invoice', back: ['Proforma', '/a/pi'], tab: 'home', large: false, noTabs: true,
    note: ['New proforma invoice', 'Same form as the tax invoice: party, items, GST (CGST + SGST in UP, IGST outside), discount, freight. Plus the advance to ask for. Made from a quotation or order, it fills itself.'],
    body: `${group([row({ icon: 'building', cls: 'c-teal', t: esc(b.name), s: `${esc(b.addr || b.city || '')}<br>GSTIN ${esc(b.gstin || '—')} · ${esc(b.state || FIRM.state)} → ${c.inter ? 'IGST' : 'CGST + SGST'}`, act: 'pfParty', v: '<span style="color:var(--tint);font-size:15px">Change</span>' })], 'Bill to')}
    ${group([row({ t: 'Proforma no.', v: nextNum(PROFORMAS.map(x => x.id), 'AS/PI-') }), row({ t: 'Date', v: TODAY + ' 2026' }), v.q ? row({ t: 'Against quotation', v: v.q }) : '', v.o ? row({ t: 'Against order', v: v.o }) : '', inp('Buyer PO no.', 'pf.po', v.po, { ph: 'Optional' }), inp('Valid till', 'pf.valid', v.valid)].filter(Boolean))}
    ${billLines(v.items, 'pfEdit', 'pfAdd', 'Tap a line to change sizes, rate or GST.')}
    ${group([inp('Discount %', 'pf.disc', v.disc || '', { num: 1, live: 1, ph: '0' }), inp('Freight ₹', 'pf.freight', v.freight || '', { num: 1, live: 1, ph: '0' })], 'Charges')}
    <div class="sec-h">Advance</div><div class="chips">${[0, 25, 30, 50, 100].map(n => `<button class="chip ${v.adv === n ? 'on' : ''}" data-act="pfPct" data-v="${n}">${n ? n + '%' : 'None'}</button>`).join('')}</div>
    ${group([inp('Payment terms', 'pf.pay', v.pay)])}
    ${billTot(c, v.disc, 'Proforma total', v.adv ? [row({ t: `<b style="color:var(--tint)">Advance to pay now · ${v.adv}%</b>`, v: `<b style="color:var(--tint)">${inr(adv)}</b>` })] : [])}
    <div class="btns"><button class="btn p" data-act="pfSave" ${v.items.length ? '' : 'disabled style="opacity:.4"'}>${ic('check')}Save & make PDF</button></div><div style="height:30px"></div>`,
  };
});
R2(/^\/doc\/pi\/([^/]+)$/, k => {
  const v = PF(dec(k)) || PROFORMAS[0], b = B(v.b), c = pfCalc(v), adv = pfAdvAmt(v);
  return docS(v.id.split('/').pop(), ['Proforma', '/a/pi'], `${pHead()}<h4>PROFORMA INVOICE <small style="font-weight:500;letter-spacing:0;color:#6e6e73">· not a tax invoice</small></h4>
  <div class="meta">${partyBox('Bill to', b)}<div><span>Proforma</span><b>${v.id}</b><br>Date ${v.date} 2026<br>Valid till ${esc(v.valid)}${v.q ? '<br>Quotation ' + v.q : ''}${v.po ? '<br>Buyer PO ' + esc(v.po) : ''}${v.o ? '<br>Order ' + v.o : ''}</div></div>
  ${pLines(c)}
  <table class="tsum">${pSum(c, v.disc).map(([a, x]) => `<tr><td>${a}</td><td class="r">${x}</td></tr>`).join('')}<tr class="tot"><td>Grand total</td><td class="r">${inr(c.total)}</td></tr>${adv ? `<tr class="tot"><td>Advance payable now · ${v.adv}%</td><td class="r">${inr(adv)}</td></tr>` : ''}</table>
  <div class="words">${inWords(c.total)}</div>
  <div class="meta" style="margin-top:8px"><div><span>Pay to</span>AAIRASAFE<br>${esc(FIRM.bank)} · IFSC ${esc(FIRM.ifsc)}</div><div><span>Terms</span>${esc(v.pay)}. Tax invoice will be issued at dispatch.</div></div>
  ${pSign('Accepted by buyer')}`,
  ['Proforma invoice', `A4 proforma: same layout as the tax invoice, marked “not a tax invoice”, with the advance to pay and AAIRASAFE’s bank details. ${c.inter ? 'Party outside UP → IGST.' : 'Party in UP → CGST + SGST.'} Share on WhatsApp so the buyer can pay or raise the PO.`],
  tbar('Proforma invoice', 'pfNext', v.id, v.st === 'Awaiting advance' ? 'Advance in' : 'Next', v.st === 'Awaiting advance' ? 'wallet' : 'chevR'));
});

/* ---------- actions ---------- */
Object.assign(ACT, {
  qtParty: () => actionSheet('Quotation to', BUYERS.map(b => [b.name, () => { S.qt.b = b.id; S.qt.items = S.qt.items.map(l => [l[0], l[1], l[2], partyRate(l[0], b.id), l[4]]); refresh(); }])),
  qtAdd: () => { S.cs0 = { b: S.qt.b, target: 'qt' }; S.apQ = ''; sheet(pickSheet()); },
  qtEdit: a => { const i = +a.dataset.i; openSz('qt', S.qt.items[i][0], S.qt.items[i], i, S.qt.b); },
  pfParty: () => actionSheet('Bill to', BUYERS.map(b => [b.name, () => { S.pf.b = b.id; S.pf.items = S.pf.items.map(l => [l[0], l[1], l[2], partyRate(l[0], b.id), l[4]]); refresh(); }])),
  pfAdd: () => { S.cs0 = { b: S.pf.b, target: 'pf' }; S.apQ = ''; sheet(pickSheet()); },
  pfEdit: a => { const i = +a.dataset.i; openSz('pf', S.pf.items[i][0], S.pf.items[i], i, S.pf.b); },
  pfPct: a => { S.pf.adv = +a.dataset.v; refresh(); },
  apPick: a => { closeOv(true); const t = (S.cs0 && S.cs0.target) || 'iv'; openSz(t, a.dataset.p, null, undefined, t === 'qt' ? S.qt.b : t === 'pf' ? S.pf.b : S.iv.b); },
  saveQuote: () => {
    const v = S.qt; if (!v || !v.items.length) return hud('Add a product', 'alert');
    const id = nextNum(QUOTES.map(x => x.id), 'QT-'), q = { id, b: v.b, date: TODAY, items: v.items, disc: +v.disc || 0, freight: +v.freight || 0, st: 'Sent', tp: v.tp || null, valid: v.valid, pay: v.pay, del: v.del };
    QUOTES.unshift(q); const e = v.enq && EQ(v.enq); if (e) { e.st = 'Quoted'; e.q = id; }
    S.qt = null; navR('/doc/quote/' + id); setTimeout(() => banner('Quotation ready', `${id} · ${B(q.b).name} · ${inr(qtCalc(q).total)} with GST`), 600);
  },
  quoteWon: a => {
    const q = QUOTES.find(x => x.id === a.dataset.id); if (!q) return;
    actionSheet(`${q.id} · buyer accepted`, [
      ['Make proforma invoice', () => nav('/a/pi/new?q=' + q.id), '', 'file'],
      ['Make sales order now', () => ACT.qtOrder({ dataset: { id: q.id } }), '', 'bag'],
      ['Buyer said no', () => { q.st = 'Lost'; const e = ENQS.find(x => x.q === q.id); if (e) { e.st = 'Lost'; e.why = e.why || 'Did not accept the quotation'; } refresh(); hud('Marked lost'); }, 'red', 'x'],
    ]);
  },
  qtOrder: a => {
    const q = QUOTES.find(x => x.id === a.dataset.id), id = mkOrder(q.b, q.items, { tp: q.tp, disc: q.disc }); q.st = 'Accepted'; q.o = id;
    const e = ENQS.find(x => x.q === q.id); if (e) { e.st = 'Won'; e.o = id; }
    navR('/s/order/' + id); setTimeout(() => banner('Sales order made', `${id} · ${B(q.b).name} · from ${q.id}`), 600);
  },
  pfSave: () => {
    const v = S.pf; if (!v.items.length) return;
    const id = nextNum(PROFORMAS.map(x => x.id), 'AS/PI-'), pf = { id, b: v.b, date: TODAY, q: v.q, o: v.o, po: v.po, items: v.items, disc: +v.disc || 0, freight: +v.freight || 0, adv: v.adv, valid: v.valid, pay: v.pay, st: v.adv ? 'Awaiting advance' : 'Issued' };
    PROFORMAS.unshift(pf); const q = v.q && QUOTES.find(x => x.id === v.q); if (q) q.st = 'Accepted';
    S.pf = null; navR('/doc/pi/' + enc(id)); setTimeout(() => banner('Proforma invoice ready', `${id} · ${inr(pfCalc(pf).total)}${pf.adv ? ' · advance ' + inr(pfAdvAmt(pf)) : ''}`), 700);
  },
  pfNext: a => {
    const v = PF(a.dataset.id); if (!v) return; const adv = pfAdvAmt(v), opts = [];
    if (v.st === 'Awaiting advance') opts.push([`Advance received · ${inr(adv)}`, () => ACT.pfAdvIn({ dataset: { id: v.id } }), '', 'wallet']);
    opts.push(v.o ? [`Open order ${v.o}`, () => nav('/s/order/' + v.o), '', 'bag'] : ['Make sales order', () => ACT.pfOrder({ dataset: { id: v.id } }), '', 'bag']);
    opts.push(['Make tax invoice', () => nav('/a/inv/new?pf=' + enc(v.id)), '', 'receipt']);
    actionSheet(v.id, opts);
  },
  pfAdvIn: a => {
    const v = PF(a.dataset.id), amt = pfAdvAmt(v), id = nextNum(PAYMENTS.map(p => p.id), 'RC-');
    PAYMENTS.unshift({ id, b: v.b, date: TODAY, amt, mode: 'NEFT', ref: 'Advance · ' + v.id }); B(v.b).bal -= amt; v.st = 'Advance received'; v.rc = id;
    refresh(); banner('Advance received', `${inr(amt)} from ${B(v.b).name} · receipt ${id}`);
  },
  pfOrder: a => {
    const v = PF(a.dataset.id), q = v.q && QUOTES.find(x => x.id === v.q), id = mkOrder(v.b, v.items, { po: v.po, tp: q && q.tp, disc: v.disc });
    v.o = id; v.st = 'Converted'; if (q) { q.st = 'Accepted'; q.o = id; const e = ENQS.find(x => x.q === q.id); if (e) { e.st = 'Won'; e.o = id; } }
    navR('/s/order/' + id); setTimeout(() => banner('Sales order made', `${id} · from proforma ${v.id}`), 600);
  },
});
Object.assign(S, { qtTab: 'Sent', pfTab: 'open' });

/* ================= v8 (16 Dec): AAIRASAFE's own details + party from GSTIN =================
   Firm details from AAIRASAFE's invoice app (invoice.digimonksmedia.com settings).
   GSTIN: official mod-36 check, state and PAN read from the number. Name and address come from the
   GST portal in the real app (needs a GST Suvidha Provider API); here a small sample directory stands in. */
Object.assign(FIRM, {
  addr: 'Khasra No. 161, Shakurpur, Nilmatha, Lucknow 226002', city: 'Lucknow', gst: '09AIFPH5809R1ZM', pan: 'AIFPH5809R', iec: 'AIFPH5809R',
  bank: 'Axis Bank · A/c 921020029999213 · Telibagh, Lucknow', ifsc: 'UTIB0003008', swift: 'AXISINBB',
  terms: 'Goods remain the property of AAIRASAFE till paid. Pay only into the bank account on this invoice. Subject to Lucknow jurisdiction.',
});
Object.assign(STC, { 'Jammu & Kashmir': '01', 'Himachal Pradesh': '02', Chandigarh: '04', Sikkim: '11', 'Arunachal Pradesh': '12', Nagaland: '13', Manipur: '14', Mizoram: '15', Tripura: '16', Meghalaya: '17', 'Dadra & Nagar Haveli and Daman & Diu': '26', Goa: '30', Lakshadweep: '31', Puducherry: '34', 'Andaman & Nicobar': '35', Ladakh: '38' });
['Puducherry', 'Goa', 'Himachal Pradesh', 'Jammu & Kashmir', 'Chandigarh', 'Assam', 'Tripura', 'Meghalaya', 'Ladakh'].forEach(n => { if (!STATES.includes(n)) STATES.push(n); });
const STN = Object.fromEntries(Object.entries(STC).map(([n, c]) => [c, n]));
const GCH = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const gstChk = f => { let s = 0; for (let i = 0; i < 14; i++) { const p = GCH.indexOf(f[i]) * (i % 2 ? 2 : 1); s += Math.floor(p / 36) + p % 36; } return GCH[(36 - s % 36) % 36]; };
const gstNorm = g => (g || '').replace(/\s+/g, '').toUpperCase();
function gstCheck(v) {
  const g = gstNorm(v);
  if (g.length !== 15) return { ok: false, msg: `${g.length} of 15 characters` };
  if (!/^[0-9]{2}[A-Z0-9]{10}[0-9A-Z]Z[0-9A-Z]$/.test(g)) return { ok: false, msg: 'This is not a GSTIN — check the number' };
  if (!STN[g.slice(0, 2)]) return { ok: false, msg: `Unknown state code ${g.slice(0, 2)}` };
  if (gstChk(g.slice(0, 14)) !== g[14]) return { ok: false, msg: 'Last character does not match — a digit is wrong' };
  return { ok: true, state: STN[g.slice(0, 2)], pan: g.slice(2, 12) };
}
/* sample GSTINs get a correct check character, so they pass the check */
BUYERS.concat(SUPPLIERS).forEach(x => { if (x.gstin && x.gstin.length === 15) x.gstin = x.gstin.slice(0, 14) + gstChk(x.gstin.slice(0, 14)); });
const gs14 = (f, name, addr, city, state) => [f + gstChk(f), { name, addr, city, state }];
const GSTDIR = Object.fromEntries([
  gs14('09AIFPH5809R1Z', 'AAIRASAFE', FIRM.addr, 'Lucknow', 'Uttar Pradesh'),
  gs14('24AAKCN4417F1Z', 'Narmada Fabrication Works Pvt Ltd', 'Plot 214, GIDC Makarpura, Vadodara 390010', 'Vadodara', 'Gujarat'),
  gs14('20AAJCS8261K1Z', 'Subarna Rail Engineering Ltd', 'Adityapur Industrial Area, Phase 6, Jamshedpur 832109', 'Jamshedpur', 'Jharkhand'),
  gs14('09AAMFG3390D1Z', 'Gomti Power Services', '17/4 Transport Nagar, Lucknow 226012', 'Lucknow', 'Uttar Pradesh'),
]);
const SAMPLE_GST = Object.keys(GSTDIR).slice(1);
function gstLookup(v) {
  const g = gstNorm(v), have = BUYERS.find(b => b.gstin === g), sup = SUPPLIERS.find(s => s.gstin === g);
  if (have) return { have, name: have.name, addr: have.addr || have.city, city: have.city, state: have.state };
  if (sup) return { sup, name: sup.name, addr: sup.addr || sup.city, city: sup.city, state: sup.state };
  return GSTDIR[g] || null;
}

/* ---- edit forms: GSTIN first; typing it fills name, address, city and state ---- */
FORMS.buyer.f = [['gstin', 'GSTIN']].concat(FORMS.buyer.f.filter(f => f[0] !== 'gstin'));
FORMS.supplier.f = FORMS.supplier.f.filter(f => f[0] !== 'gstin'); FORMS.supplier.f.splice(1, 0, ['gstin', 'GSTIN'], ['addr', 'Address']);
fieldHTML = (old => f => {
  if (f[0] !== 'gstin' || !['buyer', 'supplier'].includes(S.fdKind)) return old(f);
  const v = S.fd.gstin || '', c = v ? gstCheck(v) : null;
  return `<div class="row"><span class="lbl">GSTIN</span><input id="f-gstin" data-fk="gstin" data-gstf="1" value="${esc(v)}" maxlength="15" autocapitalize="characters" autocomplete="off" placeholder="Type it — name & address fill in"></div>`
    + (c && v.length === 15 ? `<div class="row"><div class="t" style="font-size:14px;color:${c.ok ? 'var(--g)' : 'var(--r)'}">${c.ok ? `✓ Valid · ${c.state} · PAN ${c.pan}` : c.msg}</div></div>` : '');
})(fieldHTML);
document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.gstf && S.fd) {
    const g = gstNorm(t.value); if (t.value !== g) t.value = g; S.fd.gstin = g;
    if (g.length !== 15) return;
    const c = gstCheck(g); if (!c.ok) { refresh(); return hud(c.msg, 'alert'); }
    const r = gstLookup(g);
    if (r && r.have && S.fdKind === 'buyer' && r.have.id !== S.fd.id) { refresh(); return banner('Already a party', `${r.have.name} has this GSTIN`); }
    Object.assign(S.fd, { state: c.state }, r ? { name: r.name, addr: r.addr, city: r.city } : {});
    refresh(); hud(r ? 'Filled from GST' : 'State filled from GSTIN', r ? 'check' : 'pin');
  }
  if (t.dataset.gsq && S.gs) {
    S.gs.v = gstNorm(t.value); setSheet(gsSheet());
    const n = $('#gs-in'); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); }
  }
});

/* ---- "New party from GSTIN" sheet, used wherever a party is picked ---- */
const gsOpen = cb => { S.gs = { v: '', kind: 'Direct buyer', cb }; sheet(gsSheet()); setTimeout(() => { const n = $('#gs-in'); if (n) n.focus(); }, 350); };
function gsSheet() {
  const g = S.gs, c = g.v.length === 15 ? gstCheck(g.v) : null, r = c && c.ok ? gstLookup(g.v) : null;
  const msg = !g.v ? 'Type or paste the GSTIN. The party’s name, address and state fill in from the GST portal.' : !c ? `${g.v.length} of 15 characters` : c.ok ? `✓ Valid · ${c.state} · PAN ${c.pan}` : `<span style="color:var(--r)">${c.msg}</span>`;
  let res = '';
  if (r && r.have) res = `${group([row({ icon: 'building', cls: 'c-teal', t: esc(r.name), s: `Already a party · ${esc(r.city)}`, v: '<span style="color:var(--tint);font-size:15px">Use</span>', act: 'gsUse' })])}`;
  else if (r) res = `${group([row({ t: `<b>${esc(r.name)}</b>`, s: esc(r.addr) }), row({ t: 'State', v: `${esc(r.state)} (${g.v.slice(0, 2)}) · ${r.state === FIRM.state ? 'CGST + SGST' : 'IGST'}` }), row({ t: 'PAN', v: c.pan }), row({ t: 'GST status', v: pill('g', 'Active · Regular') })], 'From the GST portal')}
    <div class="sec-h">Party type</div><div class="chips" style="flex-wrap:wrap">${PTYPES.map(t => `<button class="chip ${g.kind === t.name ? 'on' : ''}" data-act="gsKind" data-v="${esc(t.name)}">${esc(t.name)}</button>`).join('')}</div>
    <div class="btns"><button class="btn p" data-act="gsAdd">${ic('check')}Add party & use</button></div>`;
  else if (c && c.ok) res = `<div class="card" style="font-size:14.5px;color:var(--l2);line-height:1.4">The GSTIN is valid (${esc(c.state)}). This mockup has only sample GST records, so the name and address don’t fill in for this one. In the real app they come from the GST portal.<br><br>Try a sample: ${SAMPLE_GST.map(s => `<a data-act="gsTry" data-v="${s}" style="color:var(--tint);cursor:pointer">${s}</a>`).join(', ')}</div>`;
  else if (!g.v) res = `<div class="sec-f" style="padding-top:4px">Samples to try: ${SAMPLE_GST.map(s => `<a data-act="gsTry" data-v="${s}" style="color:var(--tint);cursor:pointer">${s}</a>`).join(', ')}</div>`;
  return `<div class="sheet-h"><a data-act="closeOv">${ic('x')}</a><b>Party from GSTIN</b><span></span></div>
  <div class="group"><div class="row"><span class="lbl">GSTIN</span><input id="gs-in" data-gsq="1" value="${esc(g.v)}" maxlength="15" autocapitalize="characters" autocomplete="off" placeholder="15 characters"></div></div>
  <div class="sec-f">${msg}</div>${res}<div style="height:24px"></div>`;
}
const pickParty = (title, set, label = b => b.name) => actionSheet(title, [['New party from GSTIN', () => gsOpen(set), '', 'plusc']].concat(BUYERS.map(b => [label(b), () => set(b.id)])));
Object.assign(ACT, {
  gsTry: a => { S.gs.v = a.dataset.v; setSheet(gsSheet()); },
  gsKind: a => { S.gs.kind = a.dataset.v; setSheet(gsSheet()); },
  gsUse: () => { const r = gstLookup(S.gs.v), cb = S.gs.cb; closeOv(); setTimeout(() => cb(r.have.id), 300); },
  gsAdd: () => {
    const g = S.gs, r = gstLookup(g.v), c = gstCheck(g.v), id = 'b' + Date.now().toString(36);
    BUYERS.push({ id, name: r.name, kind: g.kind, who: '', phone: '', city: r.city, state: c.state, addr: r.addr, gstin: g.v, ind: '', sm: '', next: '', bal: 0, avg: 0, cf: {} });
    const cb = g.cb; closeOv(); setTimeout(() => { cb(id); banner('Party added from GSTIN', `${r.name} · ${r.city}, ${c.state} · ${g.kind}`); }, 300);
  },
  gsNew: () => gsOpen(id => nav('/s/buyer/' + id)),
  ivParty: () => pickParty('Bill to', id => { S.iv.b = id; S.iv.items = S.iv.items.map(l => [l[0], l[1], l[2], partyRate(l[0], id), l[4]]); refresh(); }),
  qtParty: () => pickParty('Quotation to', id => { S.qt.b = id; S.qt.items = S.qt.items.map(l => [l[0], l[1], l[2], partyRate(l[0], id), l[4]]); refresh(); }),
  pfParty: () => pickParty('Bill to', id => { S.pf.b = id; S.pf.items = S.pf.items.map(l => [l[0], l[1], l[2], partyRate(l[0], id), l[4]]); refresh(); }),
  dcParty: () => pickParty('Deliver to', id => { S.dc.b = id; const o = ORDERS.find(x => x.b === id && x.stage === 'packed'); S.dc.order = o ? o.id : ''; S.dc.items = o ? o.items.map(l => [l[0], l[1], { ...l[2] }]) : []; refresh(); }),
  coGst: () => gsOpen(id => { S.co = { b: id, cart: [] }; refresh(); }),
});

/* ================= v9 (16 Dec): professional, easy documents =================
   One look for every PDF: logo + title badge, firm strip with GSTIN/PAN, labelled boxes, clean items table,
   HSN-wise tax summary, navy grand-total band, bank + terms + signature boxes, footer. */
Object.assign(FIRM, { bankName: 'Axis Bank', acName: 'AAIRASAFE', acNo: '921020029999213', branch: 'Telibagh, Lucknow 226025' });
const stOf = b => `${esc(b.state || FIRM.state)} (${STC[b.state || FIRM.state] || '—'})`;
const d9Head = (title, tag, tagCls = '') => `<div class="d9h"><img src="assets/logo-h.png" alt="AAIRASAFE"><div class="d9t"><b>${title}</b>${tag ? `<span class="${tagCls}">${tag}</span>` : ''}</div></div>
<div class="d9firm"><b>AAIRASAFE</b> · ${esc(FIRM.addr)}<br>GSTIN <b>${esc(FIRM.gst)}</b> · PAN ${esc(FIRM.pan)} · ${esc(FIRM.state)} (${FIRM.sc}) · ${esc(FIRM.phone)} · ${esc(FIRM.mail)}</div>`;
const d9Party = (h, b) => `<div class="d9box"><span class="d9l">${h}</span><b>${esc(b.name)}</b><p>${esc(b.addr || b.city || '')}</p><dl>${b.gstin ? `<dt>GSTIN</dt><dd>${esc(b.gstin)}</dd>` : ''}<dt>State</dt><dd>${stOf(b)}</dd>${b.phone ? `<dt>Phone</dt><dd>${esc(b.phone)}</dd>` : ''}</dl></div>`;
const d9Info = (h, kv, cls = '') => `<div class="d9box ${cls}"><span class="d9l">${h}</span><dl>${kv.filter(x => x && x[1]).map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl></div>`;
const d9Items = c => `<table class="d9tb"><thead><tr><th>#</th><th>Item</th><th>HSN</th><th class="r">Qty</th><th class="r">Rate</th><th class="r">GST</th><th class="r">Amount</th></tr></thead><tbody>${c.lines.map((l, i) => `<tr><td>${i + 1}</td><td><b>${esc(PR(l.pid).name)}</b><small>${esc(l.col)}${l.sz.Qty ? '' : ' · ' + szTxt(l.sz)}</small></td><td>${hsnOf(PR(l.pid))}</td><td class="r">${l.q}</td><td class="r">${inr(l.rate)}</td><td class="r">${l.gst}%</td><td class="r">${inr(l.amt)}</td></tr>`).join('')}</tbody>
<tfoot><tr><td></td><td>Total</td><td></td><td class="r">${c.pcs} pcs</td><td></td><td></td><td class="r">${inr(c.sub)}</td></tr></tfoot></table>`;
function d9Hsn(c) {
  const g = {};
  c.lines.forEach(l => { const k = hsnOf(PR(l.pid)) + '|' + l.gst; g[k] = (g[k] || 0) + l.tx; });
  if (c.freight) { const fg = Math.max(5, ...c.lines.map(l => l.gst)); g['Freight|' + fg] = (g['Freight|' + fg] || 0) + c.freight; }
  const rows = Object.entries(g).map(([k, base]) => { const [h, r] = k.split('|'), t = base * r / 100; return c.inter ? [h, inr(base), `${r}%`, inr(t)] : [h, inr(base), `${r / 2}% · ${inr(t / 2)}`, `${r / 2}% · ${inr(t / 2)}`, inr(t)]; });
  const head = c.inter ? ['HSN', 'Taxable', 'IGST', 'Tax'] : ['HSN', 'Taxable', 'CGST', 'SGST', 'Tax'];
  return `<span class="d9l" style="margin-top:2px">Tax by HSN · ${c.inter ? 'IGST (party outside UP)' : 'CGST + SGST (party in UP)'}</span><table class="d9tb sm"><thead><tr>${head.map((h, i) => `<th class="${i ? 'r' : ''}">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => `<td class="${i ? 'r' : ''}">${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}
const d9Tot = (c, disc, label, extra = '') => `<div class="d9box f d9sum"><table>${pSum(c, disc).map(([a, x]) => `<tr><td>${a.replace(/ on ₹[\d,.]+/, '')}</td><td class="r">${x}</td></tr>`).join('')}</table><div class="d9gt"><span>${label}</span><b>${inr(c.total)}</b></div>${extra}</div>`;
const d9Words = c => `<div class="d9words"><span class="d9l">Amount in words</span>${esc(inWords(c.total))}</div>`;
const d9Bank = (h = 'Bank details') => d9Info(h, [['Bank', esc(FIRM.bankName)], ['A/c name', esc(FIRM.acName)], ['A/c no.', `<b>${esc(FIRM.acNo)}</b>`], ['IFSC', `<b>${esc(FIRM.ifsc)}</b>`], ['Branch', esc(FIRM.branch)]]);
const d9Sign = (l = 'Authorised signatory') => `<div class="d9box d9sig"><span class="d9l">For AAIRASAFE</span><div class="d9sline">${l}</div></div>`;
const d9Terms = t => `<div class="d9box"><span class="d9l">Terms</span><ol class="d9ol">${t.filter(Boolean).map(x => `<li>${x}</li>`).join('')}</ol></div>`;
const d9Foot = l => `<div class="d9foot"><span>${l}</span><span>Computer-generated document · ${esc(FIRM.web)}</span></div>`;
const d9Doc = (title, back, paper, note, extra) => { const d = docS(title, back, paper, note, extra); d.body = d.body.replace('<div class="paper">', '<div class="paper d9">'); return d; };
const pos = b => `${esc(b.state || FIRM.state)} (${STC[b.state || FIRM.state] || '—'})`;

/* tax invoice */
R2(/^\/doc\/inv\/([^/]+)$/, k => {
  const v = INVOICES.find(x => x.id === dec(k)) || INVOICES[0], b = B(v.b), c = invCalc(v);
  return d9Doc(v.id.split('/').pop(), ['Invoices', '/a/inv'], `${d9Head('TAX INVOICE', 'Original for recipient')}
  <div class="d9g c2">${d9Party('Bill to', b)}${d9Info('Invoice details', [['Invoice no.', `<b>${v.id}</b>`], ['Date', v.date + ' 2026'], ['Place of supply', pos(b)], ['Buyer PO', v.po && esc(v.po)], ['Order', v.order], ['Challan', v.dc], ['Proforma', v.pf], ['E-way bill', v.eway && esc(v.eway)], ['Transport', v.lr && esc(v.lr)], ['Reverse charge', 'No']], 'f')}</div>
  ${d9Items(c)}
  <div class="d9g c2w"><div>${d9Words(c)}${d9Hsn(c)}</div>${d9Tot(c, v.disc, 'Grand total')}</div>
  <div class="d9g c3">${d9Bank()}${d9Terms(['Goods remain the property of AAIRASAFE till paid in full.', 'Pay only into the bank account on this invoice.', `Interest @18% p.a. after the due date.`, 'Subject to Lucknow jurisdiction.'])}${d9Sign()}</div>
  ${d9Foot('Certified that the particulars given above are true and correct.')}`, ['Tax invoice', `GST tax invoice, A4: AAIRASAFE’s GSTIN and PAN, party with GSTIN and place of supply, HSN per product, tax by HSN (${c.inter ? 'IGST, party outside UP' : 'CGST + SGST, party in UP'}), amount in words, bank, terms, signature.`]);
});

/* proforma invoice: same look + what to pay now */
R2(/^\/doc\/pi\/([^/]+)$/, k => {
  const v = PF(dec(k)) || PROFORMAS[0], b = B(v.b), c = pfCalc(v), adv = pfAdvAmt(v);
  const pay = adv ? `<div class="d9pay"><div><span>Advance to pay now</span><b>${inr(adv)}</b><small>${v.adv}% of ${inr(c.total)}</small></div><ol><li>Pay <b>${inr(adv)}</b> to AAIRASAFE, Axis Bank A/c <b>${esc(FIRM.acNo)}</b>, IFSC <b>${esc(FIRM.ifsc)}</b>.</li><li>Send the payment slip or UTR on WhatsApp.</li><li>Production starts. Tax invoice comes with the goods.</li></ol></div>`
    : `<div class="d9pay"><div><span>Payment</span><b>${esc(v.pay)}</b></div><ol><li>Confirm this proforma or send your PO.</li><li>Production starts on confirmation.</li><li>Tax invoice comes with the goods.</li></ol></div>`;
  return d9Doc(v.id.split('/').pop(), ['Proforma', '/a/pi'], `${d9Head('PROFORMA INVOICE', 'Not a tax invoice', 'g')}
  <div class="d9g c2">${d9Party('Bill to', b)}${d9Info('Proforma details', [['Proforma no.', `<b>${v.id}</b>`], ['Date', v.date + ' 2026'], ['Valid till', esc(v.valid)], ['Place of supply', pos(b)], ['Quotation', v.q], ['Buyer PO', v.po && esc(v.po)], ['Order', v.o]], 'f')}</div>
  ${pay}${d9Items(c)}
  <div class="d9g c2w"><div>${d9Words(c)}${d9Hsn(c)}</div>${d9Tot(c, v.disc, 'Grand total', adv ? `<div class="d9adv"><span>Advance now · ${v.adv}%</span><b>${inr(adv)}</b></div><div class="d9adv m"><span>Balance before dispatch</span><b>${inr(c.total - adv)}</b></div>` : '')}</div>
  <div class="d9g c3">${d9Bank('Pay to')}${d9Terms([esc(v.pay) + '.', 'Prices valid till ' + esc(v.valid) + '.', 'Tax invoice is issued at dispatch.', 'Subject to Lucknow jurisdiction.'])}${d9Sign()}</div>
  ${d9Foot('Accepted by buyer: sign and send back, or reply OK on WhatsApp.')}`,
  ['Proforma invoice', `A4 proforma in the same look as the tax invoice, marked “Not a tax invoice”. The orange box says in one line what to pay now and how. ${c.inter ? 'IGST, party outside UP.' : 'CGST + SGST, party in UP.'}`],
  tbar('Proforma invoice', 'pfNext', v.id, v.st === 'Awaiting advance' ? 'Advance in' : 'Next', v.st === 'Awaiting advance' ? 'wallet' : 'chevR'));
});

/* quotation */
function d9Quote(id) {
  const q = QUOTES.find(x => x.id === id) || QUOTES[0], b = B(q.b), c = qtCalc(q), e = ENQS.find(x => x.q === q.id);
  return d9Doc(q.id, ['Quotations', '/s/quotes'], `${d9Head('QUOTATION', 'Valid till ' + esc(q.valid))}
  <div class="d9g c2">${d9Party('Quotation to', b)}${d9Info('Quotation details', [['Quotation no.', `<b>${q.id}</b>`], ['Date', q.date + ' 2026'], ['Valid till', esc(q.valid)], ['Your enquiry', e && `${e.id} · ${e.date}`], ['TDS', q.tp && q.tp + ' attached'], ['Payment', esc(q.pay)], ['Delivery', esc(q.del)]], 'f')}</div>
  ${d9Items(c)}
  <div class="d9g c2w"><div>${d9Words(c)}${d9Hsn(c)}</div>${d9Tot(c, q.disc, 'Total with GST')}</div>
  <div class="d9pay n"><div><span>To order</span><b>Reply OK</b></div><ol><li>Reply OK on WhatsApp or send your PO.</li><li>We send a proforma invoice for the advance.</li><li>Need a sample first? Ask — we send one.</li></ol></div>
  <div class="d9g c2">${d9Terms([`Payment: ${esc(q.pay)}.`, `Delivery: ${esc(q.del)}.`, c.freight ? '' : 'Freight extra, at actuals.', 'GST as shown; HSN per product.'])}${d9Sign()}</div>
  ${d9Foot(`${esc(FIRM.phone)} · ${esc(FIRM.mail)}`)}`,
  ['Quotation', `A4 quotation in the new look: many products, HSN, GST (${c.inter ? 'IGST, party outside UP' : 'CGST + SGST, party in UP'}), total in words, and a “to order” box. When the buyer accepts: proforma invoice or sales order.`],
  q.st === 'Sent' ? tbar('Quotation', 'quoteWon', q.id, 'Accepted') : docFloat('Quotation ' + q.id));
}

/* delivery / job-work challan: size grid, big piece count */
R2(/^\/doc\/dc\/([^/]+)$/, k => {
  const d = CHALLANS.find(x => x.id === dec(k)) || CHALLANS[0], jw = d.type === 'jw', to = jw ? SUP(d.j) : B(d.b), o = d.order && ORD(d.order);
  let tbl, strip;
  if (jw) {
    tbl = `<table class="d9tb"><thead><tr><th>#</th><th>Material</th><th class="r">Qty</th><th class="r">Unit</th></tr></thead><tbody>${d.mat.map((m, i) => `<tr><td>${i + 1}</td><td><b>${esc(m[0])}</b></td><td class="r">${num(m[1])}</td><td class="r">${m[2]}</td></tr>`).join('')}</tbody></table>`;
    strip = [['Items', d.mat.length], ['Type', 'Returnable']];
  } else {
    const used = SIZES.filter(s => d.items.some(l => +l[2][s])), other = d.items.some(l => Object.keys(l[2]).some(s => !SIZES.includes(s) && +l[2][s])), pcs = d.items.reduce((a, l) => a + sumSz(l[2]), 0);
    const oth = sz => Object.entries(sz).filter(([s, q]) => !SIZES.includes(s) && +q).reduce((a, [, q]) => a + +q, 0);
    tbl = `<table class="d9tb"><thead><tr><th>#</th><th>Item</th>${used.map(s => `<th class="r">${s}</th>`).join('')}${other ? '<th class="r">Other</th>' : ''}<th class="r">Pcs</th></tr></thead><tbody>${d.items.map((l, i) => `<tr><td>${i + 1}</td><td><b>${esc(PR(l[0]).name)}</b><small>${esc(l[1])} · HSN ${hsnOf(PR(l[0]))}</small></td>${used.map(s => `<td class="r">${+l[2][s] || '—'}</td>`).join('')}${other ? `<td class="r">${oth(l[2]) || '—'}</td>` : ''}<td class="r"><b>${sumSz(l[2])}</b></td></tr>`).join('')}</tbody>
    <tfoot><tr><td></td><td>Total</td>${used.map(s => `<td class="r">${d.items.reduce((a, l) => a + (+l[2][s] || 0), 0) || '—'}</td>`).join('')}${other ? `<td class="r">${d.items.reduce((a, l) => a + oth(l[2]), 0)}</td>` : ''}<td class="r">${pcs}</td></tr></tfoot></table>`;
    strip = [['Total pieces', pcs], ['Items', d.items.length], ['Order', o ? o.id : '—']];
  }
  return d9Doc(d.id.split('/').pop(), ['Challans', '/s/dc'], `${d9Head(jw ? 'JOB WORK CHALLAN' : 'DELIVERY CHALLAN', jw ? 'Returnable' : 'Not a tax invoice', 'g')}
  <div class="d9g c2">${d9Party(jw ? 'To job worker' : 'Deliver to', { ...to, addr: to.addr || to.city })}${d9Info('Challan details', [['Challan no.', `<b>${d.id}</b>`], ['Date', d.date + ' 2026'], ['Order', o && o.id], ['Buyer PO', o && o.po && esc(o.po)], ['Vehicle', d.vehicle && esc(d.vehicle)], ['Transporter', d.trans && esc(d.trans) + (d.lr ? ' · ' + esc(d.lr) : '')], ['E-way bill', d.eway && esc(d.eway)]], 'f')}</div>
  <div class="d9strip">${strip.map(([a, x]) => `<div><span>${a}</span><b>${x}</b></div>`).join('')}</div>
  ${tbl}
  <div class="d9note">${jw ? 'Material sent for job work (stitching). To be returned to AAIRASAFE after processing, with this challan.' : 'Goods sent against the order above. Please count the pieces size-wise and sign below. Tax invoice follows.'}</div>
  <div class="d9g c2"><div class="d9box d9sig"><span class="d9l">Received in good condition</span><div class="d9sline">Receiver’s name, sign &amp; stamp</div></div>${d9Sign()}</div>
  ${d9Foot(jw ? 'Job-work challan under GST rule 55.' : 'Delivery challan under GST rule 55.')}`,
  [jw ? 'Job-work challan' : 'Delivery challan', 'A4 challan in the new look: pieces by size in a grid (easy to count at the gate), total pieces, vehicle, transporter, LR, e-way bill, receiver’s sign.']);
});

/* order receipt, payment receipt, purchase order: same look */
R2(/^\/doc\/order\/(SO-\d+)$/, id => {
  const o = ORD(id) || ORDERS[0], b = B(o.b), c = ordCalc(o);
  return d9Doc(o.id, ['Order', '/s/order/' + o.id], `${d9Head('ORDER RECEIPT', 'Not a tax invoice', 'g')}
  <div class="d9g c2">${d9Party('Party', b)}${d9Info('Order details', [['Order no.', `<b>${o.id}</b>`], ['Date', o.date + ' 2026'], ['Delivery by', o.due], ['Buyer PO', o.po && esc(o.po)], ['Taken by', ST(o.by || 'hu').name.split(' (')[0]]], 'f')}</div>
  ${d9Items(c)}
  <div class="d9g c2w"><div>${d9Words(c)}${o.note ? `<div class="d9note">Note: ${esc(o.note)}</div>` : ''}</div>${d9Tot(c, 0, 'Order total')}</div>
  <div class="d9g c2">${d9Terms(['This confirms your order. It is not a tax invoice.', 'Tax invoice and challan come with the goods.'])}${d9Sign()}</div>
  ${d9Foot('Thank you for your order.')}`, ['Order receipt', 'Sent to the party on WhatsApp right after the order is placed. Same look as the invoice.']);
});
R2(/^\/doc\/rc\/([\w-]+)$/, id => {
  const p = PAYMENTS.find(x => x.id === id) || PAYMENTS[0], b = B(p.b);
  return d9Doc(p.id, ['Payments', '/a/rc'], `${d9Head('PAYMENT RECEIPT', 'Thank you')}
  <div class="d9g c2">${d9Party('Received from', b)}${d9Info('Receipt details', [['Receipt no.', `<b>${p.id}</b>`], ['Date', p.date + ' 2026'], ['Mode', p.mode], ['Reference', p.ref && esc(p.ref)], ['Against invoice', p.inv]], 'f')}</div>
  <div class="d9big"><span>Amount received</span><b>${inr(p.amt)}</b><em>${esc(inWords(p.amt))}</em></div>
  <div class="d9strip"><div><span>Balance after this payment</span><b>${inr(b.bal)}</b></div></div>
  <div class="d9g c2"><div></div>${d9Sign()}</div>
  ${d9Foot('Receipt is valid subject to realisation of the payment.')}`, ['Payment receipt', 'Receipt for the party: amount in figures and words, mode, reference, invoice and balance after.']);
});
R2(/^\/doc\/po\/(PO-\d+)$/, id => {
  const p = POS.find(x => x.id === id) || POS[0], s = SUP(p.sup);
  return d9Doc(p.id, ['PO', '/p/po/' + p.id], `${d9Head('PURCHASE ORDER', 'Approved')}
  <div class="d9g c2">${d9Party('To supplier', { ...s, addr: s.addr || s.city })}${d9Info('PO details', [['PO no.', `<b>${p.id}</b>`], ['Date', p.date + ' 2026'], ['Deliver to', 'AAIRASAFE, ' + esc(FIRM.addr)], ['Approved by', 'Hussain']], 'f')}</div>
  <table class="d9tb"><thead><tr><th>#</th><th>Item</th><th>Colour</th><th class="r">Qty</th></tr></thead><tbody>${p.items.map(([k, q], i) => `<tr><td>${i + 1}</td><td><b>${esc(SKS(k).name)}</b>${SKS(k).comp ? `<small>${esc(SKS(k).comp)}</small>` : ''}</td><td>${SKS(k).colName || '—'}</td><td class="r">${num(q)} ${SKS(k).unit}</td></tr>`).join('')}</tbody></table>
  ${p.note ? `<div class="d9note">Note: ${esc(p.note)}</div>` : ''}
  <div class="d9g c2">${d9Terms(['Rates as agreed.', 'Send the lot’s test certificate and shade card with the goods.', 'Bill to AAIRASAFE, GSTIN ' + esc(FIRM.gst) + '.'])}${d9Sign()}</div>
  ${d9Foot('Please quote this PO number on your invoice and challan.')}`, ['Purchase order', 'Quantity only, like EHN One. Goes to the supplier on WhatsApp after approval.']);
});

/* ================= v9 store: easy — select, get sample, place order ================= */
const STEPS3 = (cls = '') => `<div class="steps3 ${cls}"><div><i>1</i><b>Select</b><span>Pick a garment</span></div><div><i>2</i><b>Get sample</b><span>Check it in hand</span></div><div><i>3</i><b>Place order</b><span>We make &amp; deliver</span></div></div>`;
R2(/^\/login$/, () => ({
  noNav: true, noTabs: true, cls: 'white', title: 'Welcome',
  note: ['Start', 'The first screen has two doors. Buyers and dealers tap “Enter the store”: select a garment, get a sample, place the order — no account. The AAIRASAFE team taps “Sign in”.'],
  body: `<div class="welcome"><img class="mlogo" src="assets/logo-h.png" alt="AAIRASAFE"><p>Protective garments</p>
  <div class="wpics">${['cov-or', 'set-e3', 'jk-yl'].map(x => `<span><img src="assets/p/${x}.jpg" alt=""></span>`).join('')}</div>
  ${STEPS3('w')}
  <div class="wbtns"><div class="wbtn p" data-go="/shop"><span class="wic">${ic('bag')}</span><div><b>Enter the store</b><small>Select · get a sample · place order</small></div>${ic('chevR', 'chev')}</div>
  <div class="wbtn" data-go="/signin"><span class="wic">${ic('lock')}</span><div><b>Sign in</b><small>For AAIRASAFE team</small></div>${ic('chevR', 'chev')}</div></div>
  <div class="wfoot">${FIRM.phone} · ${FIRM.web}</div></div>`,
}));
R2(/^\/shop$/, () => {
  const q = (S.shopQ || '').trim().toLowerCase(), vis = shopVis(), gs = GROUPS.filter(g => vis.some(p => p.grp === g.id));
  if (!S.shopG || (S.shopG !== 'all' && !gs.some(g => g.id === S.shopG))) S.shopG = 'all';
  const res = q ? vis.filter(p => `${p.name} ${p.spec} ${GR(p.grp).name} ${typeName(p.type)}`.toLowerCase().includes(q)) : null;
  const list = vis.filter(p => S.shopG === 'all' || p.grp === S.shopG).sort((a, b) => (b.hot || 0) - (a.hot || 0));
  return {
    title: 'Store', noTabs: true, cls: 'shop', back: ['Welcome', '/login'],
    note: ['Store', `What buyers and dealers see: all ${vis.length} products Hussain manages in Products (anything added there with “Show to buyers” on shows here at once). Three easy steps: select, get a sample, place order. No prices — AAIRASAFE quotes.`],
    body: `${STEPS3()}<label class="search">${ic('search')}<input id="shop-q" data-sq="1" placeholder="Search: arc 12 cal, coverall, molten…" value="${esc(S.shopQ || '')}" autocomplete="off"></label>
    ${res ? `<div class="sec-h">${res.length} result${res.length === 1 ? '' : 's'}</div>${pgrid(res)}` : `
    <div class="sec-h">Most ordered</div><div class="hscroll">${vis.filter(p => p.hot).map(pcard).join('')}</div>
    <div class="sec-h">All products · ${vis.length}</div>
    <div class="chips" style="flex-wrap:nowrap;overflow-x:auto;padding:0 16px 10px">${[['all', 'All']].concat(gs.map(g => [g.id, g.short || g.name])).map(([k, l]) => `<button class="chip ${S.shopG === k ? 'on' : ''}" data-act="shopG" data-v="${k}">${esc(l)}</button>`).join('')}</div>
    ${pgrid(list)}`}
    ${shopHelp()}<div class="sec-f" style="text-align:center;padding:6px 30px 40px">${FIRM.mail} · ${FIRM.web}</div>`,
  };
});
R2(/^\/shop\/p\/([\w-]+)$/, id => {
  const p = PR(id) || PRODUCTS[0];
  return {
    title: p.name, back: ['Store', '/shop'], noTabs: true, large: false,
    note: ['Store · product', 'Photo or drawing, what it is, colour, sizes and the standards it is made to. Two big buttons: Get sample (one piece to check) and Place order (quantity and sizes). WhatsApp opens a chat. No prices — AAIRASAFE quotes.'],
    body: `<div class="card pbig">${prodBig(p)}</div>
    <div class="edh"><h2>${esc(p.name)}</h2><div>${esc(p.spec)}</div></div>
    ${STEPS3('sm')}
    ${group([row({ t: 'Category', v: esc(GR(p.grp).name) }), row({ t: 'Type', v: typeName(p.type) }), row({ t: 'Colour', v: esc(p.colName || 'On request') + ' · others on request' }), row({ t: 'Sizes', v: sizeText(p.type) }), row({ t: 'Minimum order', v: '25 pcs' }), row({ t: 'Sample', v: '1 piece · 3–5 days' })])}
    ${(p.stds || []).length ? group(p.stds.map(([s, l]) => row({ t: s, s: STDS[s] ? STDS[s][1].split(' (')[0] : '', v: esc(l) })), 'Made to', 'Test reports are shared with the quotation.') : ''}
    <div style="height:110px"></div>`,
    float: `<div class="shopbar s3"><button class="btn w" data-act="shopWa" aria-label="WhatsApp">${ic('msg')}</button><button class="btn w" data-go="/shop/ask/${p.id}?k=sample">Get sample</button><button class="btn p" data-go="/shop/ask/${p.id}?k=order">Place order</button></div>`,
  };
});
R2(/^\/shop\/ask\/([\w-]+)$/, id => {
  const p = PR(id), k = Q.get('k') || 'ask'; if (FRESH) S.shopKind = S.shopKind || 'Direct buyer';
  S.askK = k;
  const T = { sample: ['Get a sample', 'Send sample request', 'Where to send it, colour and size you want…'], order: ['Place order', 'Send order', 'Colour, logo, sizes (S–3XL), need by…'], ask: ['Send enquiry', 'Send enquiry', p ? 'Colour, logo, sizes, need by…' : 'What do you need? Garment, quantity, colour, standard…'] }[k] || [];
  return {
    title: T[0], back: ['Back', p ? '/shop/p/' + id : '/shop'], noTabs: true, large: false,
    note: ['Buyer app · ' + T[0].toLowerCase(), 'Short form, no account. Sending makes a New enquiry (source: App, marked Sample or Order) and an alert for Hussain.'],
    body: `${p ? `<div class="card" style="display:flex;gap:12px;align-items:center">${thumb(p.id)}<div><b>${esc(p.name)}</b><div style="color:var(--l2);font-size:14px">${esc(p.spec)}</div></div></div>` : ''}
    <div class="sec-h">I am a</div>${seg('shopKind', [['Direct buyer', 'Direct buyer'], ['Dealer', 'Dealer']])}
    ${group([`<div class="row"><span class="lbl">Company</span><input id="sa-co" placeholder="Company name"></div>`, `<div class="row"><span class="lbl">Your name</span><input id="sa-who"></div>`, `<div class="row"><span class="lbl">Phone</span><input id="sa-ph" inputmode="tel" placeholder="10-digit mobile"></div>`, `<div class="row"><span class="lbl">City</span><input id="sa-city"></div>`])}
    ${group([k === 'sample' ? `<div class="row"><span class="lbl">Sample</span><input id="sa-qty" value="1" inputmode="numeric"></div>` : `<div class="row"><span class="lbl">Quantity</span><input id="sa-qty" inputmode="numeric" placeholder="e.g. 100 pcs"></div>`, `<div class="row col"><textarea id="sa-msg" placeholder="${T[2]}"></textarea></div>`], k === 'sample' ? 'Your sample' : 'What you need')}
    <div class="btns"><button class="btn p" data-act="shopSend" data-p="${p ? p.id : ''}">${T[1]}</button></div><div class="sec-f" style="text-align:center">${k === 'sample' ? 'AAIRASAFE will call to confirm the address. Sample reaches you in 3–5 days.' : 'AAIRASAFE will call you within one working day.'}</div><div style="height:30px"></div>`,
  };
});
ACT.shopSend = (old => a => {
  const n = ENQS.length; old(a);
  if (ENQS.length > n && S.askK && S.askK !== 'ask') { const e = ENQS[0], lab = S.askK === 'sample' ? 'Sample request' : 'Order'; e.t = `${lab}: ${e.t}`; e.kind = S.askK; if (ALERTS[0]) ALERTS[0].t = ALERTS[0].t.replace('New enquiry from app', lab === 'Order' ? 'New order from app' : 'Sample request from app'); }
})(ACT.shopSend);
ACT.shopG = a => { S.shopG = a.dataset.v; refresh(); };
R2(/^\/shop\/sent$/, () => {
  const e = EQ(Q.get('e')) || ENQS[0], b = B(e.b), k = e.kind;
  return {
    title: 'Sent', noTabs: true, noNav: true,
    note: ['Buyer app · sent', 'The buyer sees this. In Hussain’s app it is already under Enquiries → New, with an alert.'],
    body: `<div class="sent"><span>${ic('check')}</span><h2>${k === 'sample' ? 'Sample request sent' : k === 'order' ? 'Order sent' : 'Enquiry sent'}</h2><p>Thank you${b.who ? ', ' + esc(b.who.split(',')[0]) : ''}. AAIRASAFE will call you on ${esc(b.phone)} within one working day${k === 'sample' ? ' to confirm where to send the sample' : k === 'order' ? ' with the quotation and proforma' : ''}.</p>
    <div class="btns" style="width:100%"><button class="btn p" data-go="/shop">See more products</button><button class="btn w" data-go="/s/enq/${e.id}">Mockup: see it in Hussain’s app</button></div></div>`,
  };
});

INDEX.splice(0, INDEX.length,
  ['Start', [['Welcome', '/login'], ['Sign in', '/signin'], ['Home', '/'], ['Low stock', '/low']]],
  ['Store (no sign-in)', [['Store', '/shop'], ['Arc flash', '/shop/c/arc'], ['Product', '/shop/p/AS-AF-KIT40'], ['Send enquiry', '/shop/ask/AS-AF-KIT40']]],
  ['Tech Pack Studio (AI)', [['Studio', '/tp'], ['New · from words', '/tp/new?from=text'], ['Editor (draft)', '/tp/TP-0022'], ['TDS for buyer', '/doc/tds/TP-0021'], ['Tech pack for factory', '/doc/tpk/TP-0021']]],
  ['Sales', [['Sales', '/s'], ['Parties', '/s/buyers'], ['Party profile', '/s/buyer/b6'], ['Take order', '/s/order/new?b=b6'], ['Sales orders', '/s/orders'], ['Order detail', '/s/order/SO-2025'], ['Order receipt', '/doc/order/SO-2033'], ['Delivery challan (new)', '/s/dc/new?o=SO-2025'], ['Challans', '/s/dc'], ['Challan PDF', '/doc/dc/' + enc('AS/DC-0091')], ['Visits & beat', '/s/visits'], ['Daily sales report', '/s/dpr'], ['Enquiries', '/s/enq'], ['Quotations', '/s/quotes'], ['New quotation', '/s/quote/new?enq=EQ-118'], ['Quotation PDF', '/doc/quote/QT-0412'], ['Products', '/s/prices']]],
  ['Accounts', [['Accounts', '/a'], ['Tax invoices', '/a/inv'], ['New tax invoice', '/a/inv/new?o=SO-2025'], ['Tax invoice PDF', '/doc/inv/' + enc('AS/26-27/0148')], ['Proforma invoices', '/a/pi'], ['New proforma', '/a/pi/new?q=QT-0412'], ['Proforma PDF', '/doc/pi/' + enc('AS/PI-0021')], ['Payment in', '/a/rc/new?b=b2'], ['Receipt PDF', '/doc/rc/RC-0311'], ['Udhari', '/a/due'], ['Party ledger', '/a/ledger/b6'], ['Purchases', '/a/pur'], ['Pay suppliers', '/a/pay'], ['Expenses', '/a/exp'], ['GST summary', '/a/gst'], ['Reports', '/a/reports'], ['Documents', '/docs']]],
  ['Production', [['Production', '/p'], ['Order tracker', '/p/order/SO-2031'], ['Fabric & trims', '/p/stock'], ['Purchase orders', '/p/po'], ['PO to approve', '/p/po/PO-0061'], ['PO PDF', '/doc/po/PO-0060'], ['Finished goods', '/p/fg'], ['Daily production', '/p/daily'], ['Job-work challan', '/s/dc/new?t=jw'], ['Suppliers', '/p/sup'], ['Test reports', '/c']]],
  ['Everyone', [['Tasks', '/tasks'], ['Alerts', '/alerts'], ['Me', '/me'], ['Users & access', '/me/users'], ['Price lists', '/me/prices'], ['Firm details', '/me/firm'], ['Custom fields', '/me/fields']]],
);
$('#index').innerHTML = INDEX.map(([h, l]) => `<h4>${h}</h4>${l.map(([t, g]) => `<a data-go="${g}" data-path="${g}">${t}</a>`).join('')}`).join('') + `<p class="hint">Tip: click inside the phone like a real app. Take an order → send to floor → challan → tax invoice → payment.</p>`;
go();
