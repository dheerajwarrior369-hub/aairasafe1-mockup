/* aairasafe1 mockup — sample data (kept small on purpose).
   Products and prices come from the AAIRASAFE indicative price list (Dec 2026).
   Buyers, enquiries, orders, stock, reports and money are made-up sample data for the mockup. */
'use strict';
const TODAY = '16 Dec';

/* product groups and products = the price list */
const GROUPS = [
  { id: 'arc', short: 'Arc Flash', name: 'Arc Flash', sub: '8, 12, 16, 25 and 40 cal/cm²', c: '#E3141B' },
  { id: 'tfr', short: 'FR Cotton', name: 'FR · Treated Cotton', sub: 'Shirt, pant, jacket, coverall, apron', c: '#E8711C' },
  { id: 'ifr', short: 'IFR', name: 'IFR · Inherent FR', sub: 'Shirt, pant, jacket, coverall, apron', c: '#1E2A78' },
  { id: 'e3', short: 'Molten', name: 'Molten Metal Protection', sub: '350 GSM IFR, 350 & 470 GSM FR, socks', c: '#6B4A2E' },
  { id: 'ffw', short: 'Flash Fire', name: 'Flash Fire & Welding', sub: 'NFPA 2112 and EN ISO 11611', c: '#B23A1E' },
  { id: 'hv', short: 'Hi-Vis', name: 'Low-Light Visibility', sub: 'FR hi-vis with reflective tape', c: '#C9A400' },
  { id: 'frd', short: 'FR Denim', name: 'FR Denim Series', sub: 'Jeans, shirt, jacket', c: '#2E4A6E' },
  { id: 'den', short: 'Denim', name: 'Denim Series', sub: 'Jeans, shirt, jacket, coverall', c: '#4E6E9C' },
  { id: 'cot', short: 'Cotton', name: 'Cotton Workwear', sub: 'Coverall, shirt, pant, apron', c: '#2F7D4F' },
];
/* sample range from the client's list (16 Dec). Prices are sample. gst = 5% up to ₹2,500, else 18% — changeable per product and per quotation.
   hot = daily demand (shown first in the store) · special = special protection */
const NV = '#1E2A3F', OR = '#E8711C', RB = '#2348B8', KH = '#9A8A62', GY = '#6E7378', YL = '#F4C714', RD = '#B8322A', BR = '#7A5A36', DN = '#34507A', DL = '#5577A6', GN = '#2F6B4F';
const arcStd = cal => [['IEC 61482-2', `ATPV ${cal} cal/cm²`], ['NFPA 70E', `PPE Cat ${cal >= 40 ? 4 : cal >= 25 ? 3 : 2}`]];
const S11612 = [['EN ISO 11612', 'A1 B1 C1']], SIFR = [['EN ISO 11612', 'A1 B1 C1'], ['EN 1149-5', 'Anti-static']], STFR = [['EN ISO 11612', 'A1 B1 C1'], ['EN ISO 11611', 'Class 1']];
const P = (id, grp, name, spec, price, type, col, colName, stds, x = {}) => ({ id, grp, name, spec, price, type, gst: price <= 2500 ? 5 : 18, col: [col[0], col[1] || col[0]], colName, stds, show: true, ...x });
const ARC_ITEMS = [['SH', 'Shirt', 'shirt', 1900], ['PT', 'Pant', 'pant', 1700], ['JK', 'Jacket', 'jacket', 3400], ['TS', 'T-Shirt', 'tshirt', 1400], ['GL', 'Fabric Gloves', 'gloves', 650], ['BC', 'Balaclava', 'balaclava', 750]];
const ARC_CAL = [[8, 1, NV, 'Navy'], [12, 1.3, RB, 'Royal blue'], [16, 1.6, KH, 'Khaki'], [25, 2.3, NV, 'Navy']];
const PRODUCTS = [
  P('AS-AF-S08', 'arc', 'Arc Flash Shirt & Trouser', '8 cal · 240 GSM · Moda blend', 3000, 'set', [NV, OR], 'Navy / Orange', [...arcStd(8), ['EN ISO 11612', 'A1 B1 C1']], { ph: 'set-e3', cal: 8, hot: 1 }),
  P('AS-AF-C08', 'arc', 'Arc Flash Coverall', '8 cal · 240 GSM · Moda blend', 2800, 'coverall', [OR], 'Orange', [...arcStd(8), ['EN ISO 11612', 'A1 B1 C1']], { ph: 'cov-or', cal: 8, hot: 1 }),
  ...ARC_CAL.flatMap(([cal, k, col, cn]) => ARC_ITEMS.filter(([c]) => !(cal === 16 && c === 'SH')).map(([c, n, t, pr]) =>
    P(`AS-AF-${c}${String(cal).padStart(2, '0')}`, 'arc', `Arc Flash ${n}`, `${cal} cal/cm² · ${t === 'gloves' ? 'arc-rated fabric gloves' : t === 'balaclava' ? 'arc-rated FR knit' : t === 'tshirt' ? 'arc-rated FR knit' : 'inherent FR'}`, Math.round(pr * k / 50) * 50, t, [col], cn, arcStd(cal),
      { cal, ...(cal === 8 && c === 'JK' ? { ph: 'jk-nv' } : {}), ...(cal === 8 && (c === 'SH' || c === 'PT') ? { hot: 1 } : {}), ...(cal === 25 && c === 'JK' ? { special: 1 } : {}) }))),
  P('AS-AF-KIT40', 'arc', 'Arc Flash Kit · 40 cal', '40 cal/cm² · coat, bib trouser, hood with face shield, gloves', 38000, 'kit', [KH], 'Khaki', arcStd(40), { cal: 40, special: 1 }),

  P('AS-TFR-S24', 'tfr', 'FR Shirt & Trouser', '240 GSM cotton · FR treated', 1600, 'set', [OR], 'Orange', STFR, { hot: 1 }),
  P('AS-TFR-C24', 'tfr', 'FR Coverall', '240 GSM cotton · FR treated', 1400, 'coverall', [OR], 'Orange', STFR, { hot: 1 }),
  P('AS-TFR-S35', 'tfr', 'FR Shirt & Trouser', '350 GSM cotton · FR treated', 2200, 'set', [OR], 'Orange', STFR),
  P('AS-TFR-C35', 'tfr', 'FR Coverall', '350 GSM cotton · FR treated', 2100, 'coverall', [OR], 'Orange', STFR),
  P('AS-FR-SH', 'tfr', 'FR Shirt', '240 / 350 GSM cotton · FR treated', 850, 'shirt', [NV], 'Navy', STFR),
  P('AS-FR-PT', 'tfr', 'FR Pant', '240 / 350 GSM cotton · FR treated', 800, 'pant', [NV], 'Navy', STFR),
  P('AS-FR-JK', 'tfr', 'FR Jacket', '350 GSM cotton · FR treated', 1500, 'jacket', [NV, OR], 'Navy / Orange', STFR),
  P('AS-FR-AP', 'tfr', 'FR Apron', '350 GSM cotton · FR treated', 450, 'apron', [OR], 'Orange', STFR),

  P('AS-IFR-SA', 'ifr', 'IFR Shirt & Trouser · Arvind', '93/5/2 · 150 GSM · Arvind fabric', 3500, 'set', [RB], 'Royal blue', SIFR, { hot: 1 }),
  P('AS-IFR-CA', 'ifr', 'IFR Coverall · Arvind', '93/5/2 · Arvind fabric', 3300, 'coverall', [RB], 'Royal blue', SIFR, { ph: 'cov-bl', hot: 1 }),
  P('AS-IFR-SO', 'ifr', 'IFR Shirt & Trouser · other mill', '93/5/2 · other mill fabric', 3300, 'set', [RB], 'Royal blue', SIFR),
  P('AS-IFR-CO', 'ifr', 'IFR Coverall · other mill', '93/5/2 · other mill fabric', 3000, 'coverall', [RB], 'Royal blue', SIFR),
  P('AS-IFR-SH', 'ifr', 'IFR Shirt', '93/5/2 · 150 GSM', 1800, 'shirt', [RB], 'Royal blue', SIFR),
  P('AS-IFR-PT', 'ifr', 'IFR Pant', '93/5/2 · 150 GSM', 1700, 'pant', [NV], 'Navy', SIFR),
  P('AS-IFR-JK', 'ifr', 'IFR Jacket', '93/5/2 · 220 GSM', 3200, 'jacket', [NV], 'Navy', SIFR),
  P('AS-IFR-AP', 'ifr', 'IFR Apron', '93/5/2 · 220 GSM', 1100, 'apron', [NV], 'Navy', SIFR),

  P('AS-MM-JK35', 'e3', 'Molten Metal Jacket', '350 GSM · IFR', 4200, 'jacket', [GY], 'Grey', [['EN ISO 11612', 'A1 B1 C1 D2 E2']]),
  P('AS-MM-TR35', 'e3', 'Molten Metal Trouser', '350 GSM · IFR', 3600, 'pant', [GY], 'Grey', [['EN ISO 11612', 'A1 B1 C1 D2 E2']]),
  P('AS-MM-LG35', 'e3', 'Molten Metal Leg Guard', '350 GSM · IFR · strap fastening', 1400, 'legguard', [GY], 'Grey', [['EN ISO 11612', 'A1 B1 C1 D2 E2']], { special: 1 }),
  P('AS-E3-S47', 'e3', 'Molten Series Jacket & Trouser', '470 GSM · FR · E3', 2400, 'jset', [NV, OR], 'Navy / Orange', [['EN ISO 11612', 'A1 B1 C1 E3 F1']], { ph: 'set-e3', hot: 1 }),
  P('AS-E3-C47', 'e3', 'Molten Series Coverall', '470 GSM · FR · E3', 2200, 'coverall', [NV, OR], 'Navy / Orange', [['EN ISO 11612', 'A1 B1 C1 E3 F1']]),
  P('AS-MS-JK47', 'e3', 'Molten Series Jacket', '470 GSM · FR · E3', 1500, 'jacket', [NV, OR], 'Navy / Orange', [['EN ISO 11612', 'A1 B1 C1 E3 F1']]),
  P('AS-MS-TR47', 'e3', 'Molten Series Trouser', '470 GSM · FR · E3', 1100, 'pant', [NV], 'Navy', [['EN ISO 11612', 'A1 B1 C1 E3 F1']]),
  P('AS-M35-JK', 'e3', 'Molten Jacket', '350 GSM · FR', 1250, 'jacket', [BR], 'Brown', [['EN ISO 11612', 'A1 B1 C1 E2']]),
  P('AS-M35-TR', 'e3', 'Molten Trouser', '350 GSM · FR', 950, 'pant', [BR], 'Brown', [['EN ISO 11612', 'A1 B1 C1 E2']]),
  P('AS-M35-CV', 'e3', 'Molten Coverall', '350 GSM · FR', 1900, 'coverall', [BR], 'Brown', [['EN ISO 11612', 'A1 B1 C1 E2']]),
  P('AS-MM-SOCK', 'e3', 'Molten Socks', 'FR knit · over-ankle, worn under boots', 350, 'socks', [GY], 'Grey', [], { special: 1 }),

  P('AS-FF-CV', 'ffw', 'Flash Fire Coverall', 'Inherent FR · 200 GSM', 3600, 'coverall', [RD], 'Red', [['NFPA 2112', 'Flash fire'], ['EN ISO 11612', 'A1 B1 C1']], { hot: 1 }),
  P('AS-FF-ST', 'ffw', 'Flash Fire Shirt & Trouser', 'Inherent FR · 200 GSM', 3800, 'set', [NV], 'Navy', [['NFPA 2112', 'Flash fire'], ['EN ISO 11612', 'A1 B1 C1']]),
  P('AS-WD-JK', 'ffw', 'Welding Jacket', '350 GSM FR cotton', 1600, 'jacket', [BR], 'Brown', [['EN ISO 11611', 'Class 2'], ['EN ISO 11612', 'A1 B1 C1']], { special: 1 }),
  P('AS-WD-CV', 'ffw', 'Welding Coverall', '350 GSM FR cotton', 2100, 'coverall', [NV], 'Navy', [['EN ISO 11611', 'Class 2'], ['EN ISO 11612', 'A1 B1 C1']]),
  P('AS-WD-AP', 'ffw', 'Welding Apron', '350 GSM FR cotton', 500, 'apron', [BR], 'Brown', [['EN ISO 11611', 'Class 2']]),

  P('AS-D3-J35', 'hv', 'D3 Jacket & Trouser', '350 GSM · FR hi-vis, reflective tape', 6000, 'jset', [YL, NV], 'Yellow / Navy', [['EN ISO 20471', 'Class 2'], ...arcStd(8), ['EN ISO 11612', 'A1 B1 C1']], { ph: 'jk-yl' }),
  P('AS-HV-CV', 'hv', 'FR Hi-Vis Coverall', 'FR · reflective tape on chest, arms, legs', 2600, 'coverall', [OR], 'Orange', [['EN ISO 20471', 'Class 3'], ['EN ISO 11612', 'A1 B1 C1']], { hot: 1 }),
  P('AS-HV-JK', 'hv', 'FR Hi-Vis Jacket', 'FR · reflective tape', 2400, 'jacket', [YL, NV], 'Yellow / Navy', [['EN ISO 20471', 'Class 2'], ['EN ISO 11612', 'A1 B1 C1']]),
  P('AS-HV-ST', 'hv', 'FR Hi-Vis Shirt & Trouser', 'FR · reflective tape', 2900, 'set', [OR, NV], 'Orange / Navy', [['EN ISO 20471', 'Class 2'], ['EN ISO 11612', 'A1 B1 C1']]),

  P('AS-FRD-JN', 'frd', 'FR Denim Jeans', 'FR denim · 14 oz', 2300, 'pant', [DN], 'Indigo', S11612, { special: 1 }),
  P('AS-FRD-SH', 'frd', 'FR Denim Shirt', 'FR denim · 8 oz', 2100, 'shirt', [DN], 'Indigo', S11612),
  P('AS-FRD-JK', 'frd', 'FR Denim Jacket', 'FR denim · 14 oz', 3200, 'jacket', [DN], 'Indigo', S11612),

  P('AS-DN-JN', 'den', 'Denim Jeans', 'Cotton denim · 12 oz', 900, 'pant', [DL], 'Mid blue', []),
  P('AS-DN-SH', 'den', 'Denim Shirt', 'Cotton denim · 6 oz', 750, 'shirt', [DL], 'Mid blue', []),
  P('AS-DN-JK', 'den', 'Denim Jacket', 'Cotton denim · 12 oz', 1300, 'jacket', [DL], 'Mid blue', []),
  P('AS-DN-CV', 'den', 'Denim Coverall', 'Cotton denim · 10 oz', 1400, 'coverall', [DL], 'Mid blue', []),

  P('AS-CC-001', 'cot', 'Cotton Coverall', 'Cotton drill 240 GSM · price varies by design', 600, 'coverall', [RB], 'Royal blue', [], { hot: 1 }),
  P('AS-CC-ST', 'cot', 'Cotton Shirt & Trouser', 'Cotton drill 240 GSM', 700, 'set', [NV], 'Navy', []),
  P('AS-CC-SH', 'cot', 'Cotton Shirt', 'Cotton drill 200 GSM', 380, 'shirt', [KH], 'Khaki', []),
  P('AS-CC-PT', 'cot', 'Cotton Pant', 'Cotton drill 240 GSM', 360, 'pant', [NV], 'Navy', []),
  P('AS-CC-AP', 'cot', 'Cotton Apron', 'Cotton drill 300 GSM', 180, 'apron', [GN], 'Green', []),
];

/* buyers (sample) — avg = average days to pay */
const BUYERS = [
  { id: 'b1', name: 'Sigma Power Services', city: 'Raipur', ind: 'Power plant', who: 'R. Verma, Safety Head', phone: '98270 11223', bal: 186000, avg: 38, kind: 'Direct buyer' },
  { id: 'b2', name: 'Nova Refineries Ltd', city: 'Vadodara', ind: 'Refinery', who: 'P. Shah, Purchase', phone: '98250 44110', bal: 412000, avg: 62, kind: 'Direct buyer' },
  { id: 'b3', name: 'Kalinga Steel Works', city: 'Rourkela', ind: 'Steel plant', who: 'S. Mohanty, Stores', phone: '94370 55601', bal: 0, avg: 14, kind: 'Direct buyer' },
  { id: 'b4', name: 'Urja Grid Contractors', city: 'Lucknow', ind: 'Electrical contractor', who: 'A. Khan, Owner', phone: '99350 20214', bal: 54000, avg: 21, kind: 'Dealer' },
  { id: 'b5', name: 'Deccan Chem Industries', city: 'Hyderabad', ind: 'Chemical plant', who: 'K. Rao, EHS', phone: '98490 33781', bal: 0, avg: 0, kind: 'Direct buyer' },
];

/* enquiries → quote → order */
const ENQS = [
  { id: 'EQ-118', b: 'b5', t: 'IFR coverall, navy, 93/5/2, reflective tape on arms and legs', qty: 120, unit: 'nos', need: '15 Jan', st: 'New', date: '16 Dec', src: 'Email' },
  { id: 'EQ-117', b: 'b1', t: 'Arc flash shirt & trouser, 8 cal, HRC 2, company logo on chest', qty: 60, unit: 'sets', need: '10 Jan', st: 'New', date: '15 Dec', src: 'WhatsApp', tp: 'TP-0022' },
  { id: 'EQ-115', b: 'b3', t: 'E3 jacket & trouser 470 GSM, navy/orange, for melting shop', qty: 200, unit: 'sets', need: '31 Jan', st: 'Quoted', date: '12 Dec', src: 'Visit', q: 'QT-0412', tp: 'TP-0021' },
  { id: 'EQ-112', b: 'b2', t: 'Treated FR coverall 350 GSM, orange, size-wise as per list', qty: 300, unit: 'nos', need: '05 Jan', st: 'Won', date: '04 Dec', q: 'QT-0405', o: 'SO-2031', tp: 'TP-0019' },
  { id: 'EQ-109', b: 'b4', t: 'Basic cotton coverall, royal blue, 25 nos', qty: 25, unit: 'nos', need: '20 Dec', st: 'Lost', date: '01 Dec', why: 'Price — went with local tailor' },
];
const QUOTES = [
  { id: 'QT-0412', b: 'b3', date: '13 Dec', items: [['AS-E3-S47', 200, 2350, 5]], st: 'Sent', tp: 'TP-0021', valid: '12 Jan' },
  { id: 'QT-0405', b: 'b2', date: '05 Dec', items: [['AS-TFR-C35', 300, 2050, 5]], st: 'Accepted', tp: 'TP-0019', valid: '04 Jan' },
  { id: 'QT-0398', b: 'b1', date: '28 Nov', items: [['AS-AF-C08', 40, 2800, 18]], st: 'Accepted', valid: '28 Dec' },
];
/* order stages on the floor */
const STAGES = [['fabric', 'Fabric in'], ['cut', 'Cutting'], ['stitch', 'Stitching'], ['tape', 'Tape & finish'], ['qc', 'QC'], ['packed', 'Packed'], ['sent', 'Dispatched']];
const ORDERS = [
  { id: 'SO-2031', b: 'b2', p: 'AS-TFR-C35', qty: 300, col: 'Orange', stage: 'stitch', done: 140, due: '05 Jan', tp: 'TP-0019', po: 'NRL/PUR/7781' },
  { id: 'SO-2028', b: 'b1', p: 'AS-AF-C08', qty: 40, col: 'Navy', stage: 'qc', done: 40, due: '22 Dec', po: 'SPS/26/1190' },
  { id: 'SO-2025', b: 'b3', p: 'AS-E3-C47', qty: 80, col: 'Navy / Orange', stage: 'packed', done: 80, due: '18 Dec', po: 'KSW-PO-5512' },
  { id: 'SO-2019', b: 'b4', p: 'AS-TFR-S24', qty: 50, col: 'Royal blue', stage: 'sent', done: 50, due: '10 Dec', po: 'UGC-114', lr: 'LR 88213 · VRL' },
];

/* fabric & trims — rate is cost price, used for tech-pack costing */
const STOCK = [
  { id: 'f-ifr', cat: 'Fabric', name: 'IFR 93/5/2 · 150 GSM (Arvind)', qty: 420, min: 600, unit: 'm', rate: 610, colName: 'Navy', col: '#1E2A3F', comp: '93% meta-aramid, 5% para-aramid, 2% anti-static', gsm: 150, width: 60, fr: 'Inherent', supplier: 'Arvind Ltd' },
  { id: 'f-moda', cat: 'Fabric', name: 'Moda blend 240 GSM · arc 8 cal', qty: 950, min: 500, unit: 'm', rate: 520, colName: 'Royal blue', col: '#2348B8', comp: 'Modacrylic / cotton blend', gsm: 240, width: 60, fr: 'Inherent', supplier: 'Shree FR Fabrics' },
  { id: 'f-t24', cat: 'Fabric', name: 'FR treated cotton 240 GSM', qty: 1300, min: 800, unit: 'm', rate: 265, colName: 'Orange', col: '#E8711C', comp: '100% cotton, FR treated', gsm: 240, width: 58, fr: 'Treated', supplier: 'Lucknow Textiles' },
  { id: 'f-t35', cat: 'Fabric', name: 'FR treated cotton 350 GSM', qty: 520, min: 700, unit: 'm', rate: 340, colName: 'Orange', col: '#E8711C', comp: '100% cotton, FR treated', gsm: 350, width: 58, fr: 'Treated', supplier: 'Lucknow Textiles' },
  { id: 'f-470', cat: 'Fabric', name: 'FR cotton 470 GSM twill (E3)', qty: 760, min: 600, unit: 'm', rate: 395, colName: 'Navy', col: '#1E2A3F', comp: '100% cotton, durable FR finish', gsm: 470, width: 58, fr: 'Treated', supplier: 'Kanpur Weaves' },
  { id: 'f-cot', cat: 'Fabric', name: 'Cotton drill 240 GSM', qty: 1800, min: 800, unit: 'm', rate: 150, colName: 'Royal blue', col: '#2348B8', comp: '100% cotton drill', gsm: 240, width: 58, fr: 'Not FR', supplier: 'Local mill' },
  { id: 't-tape', cat: 'Trims', name: 'FR reflective tape 50 mm', qty: 1450, min: 1000, unit: 'm', rate: 38, colName: 'Silver', col: '#C8CCD2', supplier: 'Delhi Trims' },
  { id: 't-thr', cat: 'Trims', name: 'Meta-aramid thread Tex 40', qty: 14, min: 20, unit: 'cones', rate: 1450, colName: 'Navy', col: '#1E2A3F', supplier: 'Delhi Trims' },
  { id: 't-zip', cat: 'Trims', name: 'Brass zip 5 no. (coverall 28")', qty: 380, min: 300, unit: 'pcs', rate: 46, colName: 'Brass', col: '#B08D3C', supplier: 'Surat Zips' },
  { id: 't-snap', cat: 'Trims', name: 'Brass press buttons', qty: 4200, min: 3000, unit: 'pcs', rate: 3, colName: 'Brass', col: '#B08D3C', supplier: 'Local' },
];

/* test reports on file — the AI only writes a report no. on a TDS when a report is here */
const REPORTS = [
  { id: 'r1', std: 'EN ISO 11612', lvl: 'A1 B1 C1 E3 F1', fab: 'f-470', lab: 'NITRA, Ghaziabad', no: 'NITRA/TT/26/1184', valid: '30 Sep 2027', sample: true, file: null },
  { id: 'r2', std: 'EN ISO 11612', lvl: 'A1 B1 C1', fab: 'f-t35', lab: 'BTRA, Mumbai', no: 'BTRA/FR/2026/447', valid: '12 Mar 2027', sample: true, file: null },
];
/* standards the AI knows — country and what it covers */
const STDS = {
  'EN ISO 11612': ['Europe', 'Heat & flame (A flame spread · B convective · C radiant · D/E molten metal · F contact)'],
  'EN ISO 11611': ['Europe', 'Welding & allied processes (Class 1 / Class 2)'],
  'IEC 61482-2': ['International', 'Electric arc · ATPV / ELIM in cal/cm²'],
  'NFPA 2112': ['USA', 'Flash fire garments'],
  'NFPA 70E': ['USA', 'Arc flash PPE category (HRC 1–4)'],
  'EN 1149-5': ['Europe', 'Anti-static'],
  'EN ISO 20471': ['Europe', 'High visibility (Class 1–3)'],
  'IS 15748': ['India', 'FR protective clothing (BIS)'],
};

/* tech packs / TDS — spec is the AI draft, ai = fields the AI filled */
const TECHPACKS = [
  { id: 'TP-0021', name: 'E3 Jacket & Trouser 470 GSM', type: 'jset', b: 'b3', rev: 2, st: 'Sent', date: '13 Dec', brand: 'aira',
    spec: { fabric: 'FR cotton 470 GSM twill (E3)', fab: 'f-470', comp: '100% cotton, durable FR finish', gsm: 470, weave: '3/1 twill', fr: 'Treated (durable)', col: ['#1E2A3F', '#E8711C'], colName: 'Navy / Orange', tape: ['legs'], closure: 'Concealed press buttons', pockets: '2 chest flap pockets, 2 cargo pockets', extra: 'Orange waist band with 2 press buttons', stds: [['EN ISO 11612', 'A1 B1 C1 E3 F1'], ['EN ISO 11611', 'Class 2']], sizes: 'jset', qty: 200, logo: 'Aairasafe logo · left chest' },
    ai: ['comp', 'weave', 'stds', 'closure'] },
  { id: 'TP-0019', name: 'Treated FR Coverall 350 GSM', type: 'coverall', b: 'b2', rev: 1, st: 'Approved', date: '05 Dec', brand: 'buyer',
    spec: { fabric: 'FR treated cotton 350 GSM', fab: 'f-t35', comp: '100% cotton, FR treated', gsm: 350, weave: 'Drill', fr: 'Treated', col: ['#E8711C', '#E8711C'], colName: 'Orange', tape: ['chest', 'arms', 'legs'], closure: 'Brass zip under flap', pockets: '2 chest, 2 side, 1 back', extra: 'Elastic at back waist', stds: [['EN ISO 11612', 'A1 B1 C1']], sizes: 'top', qty: 300, logo: 'Buyer logo · left chest + back' },
    ai: ['comp', 'stds'] },
  { id: 'TP-0022', name: 'Arc Flash Shirt & Trouser 8 cal', type: 'set', b: 'b1', rev: 1, st: 'Draft', date: '15 Dec', brand: 'buyer',
    spec: { fabric: 'Moda blend 240 GSM · arc 8 cal', fab: 'f-moda', comp: 'Inherent FR Moda blend', gsm: 240, weave: 'Twill', fr: 'Inherent', col: ['#2348B8', '#2348B8'], colName: 'Royal blue', tape: [], closure: 'Concealed buttons', pockets: '2 chest flap pockets', extra: 'Hand-tear-free FR thread throughout', stds: [['IEC 61482-2', 'ATPV 8 cal/cm²'], ['NFPA 70E', 'PPE Cat 2'], ['NFPA 2112', '—']], sizes: 'set', qty: 60, logo: 'Buyer logo · left chest' },
    ai: ['comp', 'weave', 'stds', 'closure', 'pockets'] },
];

const STAFF = [
  { id: 'hu', name: 'Hussain', ini: 'H', c: '#1E2A78', role: 'Owner', login: '91318 32039', pw: 'as@2741', access: ['Studio', 'Sales', 'Production', 'Money', 'Reports'], st: 'Active' },
  { id: 'sa', name: 'Sana (Sales)', ini: 'S', c: '#E3141B', role: 'Sales & enquiries', login: '98390 11821', pw: 'as@5512', access: ['Studio', 'Sales'], st: 'Active' },
  { id: 'ra', name: 'Rafiq (Floor)', ini: 'R', c: '#E8711C', role: 'Production in-charge', login: '93351 66010', pw: 'as@3307', access: ['Production'], st: 'Active' },
  { id: 'ne', name: 'Neha (Accounts)', ini: 'N', c: '#2F7D4F', role: 'Accounts', login: '97210 43198', pw: 'as@8823', access: ['Money'], st: 'Active' },
];
const TASKS = [
  { id: 't1', t: 'Send quote to Deccan Chem — EQ-118 IFR coverall', who: 'sa', by: 'hu', due: 'Today', done: false },
  { id: 't2', t: 'Approve TDS TP-0022 for Sigma Power', who: 'hu', by: 'sa', due: 'Today', done: false },
  { id: 't3', t: 'Order 300 m IFR fabric from Arvind', who: 'hu', by: 'ra', due: 'Tomorrow', done: false },
  { id: 't4', t: 'QC sign-off SO-2028 (40 arc flash coveralls)', who: 'ra', by: 'hu', due: '18 Dec', done: false },
  { id: 't5', t: 'Follow up Nova Refineries ₹4.12 L payment', who: 'ne', by: 'hu', due: 'Today', done: true },
];
const ALERTS = [
  { day: 'Today', icon: 'mail', c: 'b', t: 'New enquiry · Deccan Chem', s: 'IFR coverall × 120 · need by 15 Jan', time: '9:12', go: '/s/enq/EQ-118' },
  { day: 'Today', icon: 'spark', c: 'p', t: 'AI draft ready · TP-0022', s: 'Arc flash shirt & trouser · check and approve', time: '8:40', go: '/tp/TP-0022' },
  { day: 'Today', icon: 'alert', c: 'r', t: 'IFR fabric below minimum', s: '420 m left · minimum 600 m', time: '8:00', go: '/p/stock' },
  { day: 'Yesterday', icon: 'box', c: 'g', t: 'SO-2025 packed', s: 'Kalinga Steel · 80 E3 coveralls · ready to dispatch', time: '17:30', go: '/p/order/SO-2025' },
  { day: 'Yesterday', icon: 'rupee', c: 'o', t: 'Payment received ₹96,000', s: 'Urja Grid Contractors · NEFT', time: '12:05', go: '/a' },
];
const PAYMENTS = [
  { id: 'RC-0311', b: 'b4', amt: 96000, date: '15 Dec', mode: 'NEFT' },
  { id: 'RC-0309', b: 'b1', amt: 150000, date: '09 Dec', mode: 'RTGS' },
];
const FIRM = { name: 'AAIRASAFE', addr: 'Lucknow, Uttar Pradesh, India', phone: '+91 91318 32039', mail: 'india@aairasafe.com', web: 'aairasafe.com', gst: 'To be added', bank: 'To be added' };

/* custom fields the owner adds (EHN One style): area → [label, type] */
const FIELDS = { buyer: [['Payment terms', 'text']], enq: [], order: [], stock: [['Shade / lot no.', 'text']], product: [], report: [] };
