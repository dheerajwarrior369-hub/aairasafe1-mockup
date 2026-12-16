/* aairasafe1 mockup — sample data (kept small on purpose).
   Products and prices come from the AAIRASAFE indicative price list (Dec 2026).
   Buyers, enquiries, orders, stock, reports and money are made-up sample data for the mockup. */
'use strict';
const TODAY = '16 Dec';

/* product groups and products = the price list */
const GROUPS = [
  { id: 'arc', name: 'Arc Flash & Multi-hazard', c: '#E3141B' },
  { id: 'ifr', name: 'IFR (Inherent FR)', c: '#1E2A78' },
  { id: 'tfr', name: 'Treated FR Cotton', c: '#E8711C' },
  { id: 'e3', name: 'E3 & Basic Cotton', c: '#2F7D4F' },
];
/* gst = default GST % for this product (changeable per product and per quotation) */
const PRODUCTS = [
  { id: 'AS-AF-S08', grp: 'arc', name: 'Arc Flash Shirt & Trouser', spec: '8 cal · 240 GSM · Moda blend', price: 3000, type: 'set', ph: 'set-e3', gst: 18, col: ['#1E2A3F', '#E8711C'], colName: 'Navy / Orange', stds: [['IEC 61482-2', 'ATPV 8 cal/cm²'], ['NFPA 70E', 'PPE Cat 2'], ['EN ISO 11612', 'A1 B1 C1']], show: true },
  { id: 'AS-AF-C08', grp: 'arc', name: 'Arc Flash Coverall', spec: '8 cal · 240 GSM · Moda blend', price: 2800, type: 'coverall', ph: 'cov-or', gst: 18, col: ['#E8711C', '#E8711C'], colName: 'Orange', stds: [['IEC 61482-2', 'ATPV 8 cal/cm²'], ['NFPA 70E', 'PPE Cat 2'], ['EN ISO 11612', 'A1 B1 C1']], show: true },
  { id: 'AS-D3-J35', grp: 'arc', name: 'D3 Jacket & Trouser', spec: '350 GSM', price: 6000, type: 'jset', ph: 'jk-yl', gst: 18, col: ['#F4C714', '#1E2A3F'], colName: 'Yellow / Navy', stds: [['IEC 61482-2', 'ATPV 8 cal/cm²'], ['NFPA 70E', 'PPE Cat 2'], ['EN ISO 11612', 'A1 B1 C1']], show: true },
  { id: 'AS-IFR-SA', grp: 'ifr', name: 'IFR Shirt & Trouser · Arvind', spec: '93/5/2 · 150 GSM · Arvind fabric', price: 3500, type: 'set', gst: 18, col: ['#2348B8', '#2348B8'], colName: 'Royal blue', stds: [['EN ISO 11612', 'A1 B1 C1'], ['EN 1149-5', 'Anti-static']], show: true },
  { id: 'AS-IFR-CA', grp: 'ifr', name: 'IFR Coverall · Arvind', spec: '93/5/2 · Arvind fabric', price: 3300, type: 'coverall', ph: 'cov-bl', gst: 18, col: ['#2348B8', '#2348B8'], colName: 'Royal blue', stds: [['EN ISO 11612', 'A1 B1 C1'], ['EN 1149-5', 'Anti-static']], show: true },
  { id: 'AS-IFR-SO', grp: 'ifr', name: 'IFR Shirt & Trouser · other mill', spec: '93/5/2 · other mill fabric', price: 3300, type: 'set', gst: 18, col: ['#2348B8', '#2348B8'], colName: 'Royal blue', stds: [['EN ISO 11612', 'A1 B1 C1'], ['EN 1149-5', 'Anti-static']], show: true },
  { id: 'AS-IFR-CO', grp: 'ifr', name: 'IFR Coverall · other mill', spec: '93/5/2 · other mill fabric', price: 3000, type: 'coverall', gst: 18, col: ['#2348B8', '#2348B8'], colName: 'Royal blue', stds: [['EN ISO 11612', 'A1 B1 C1'], ['EN 1149-5', 'Anti-static']], show: true },
  { id: 'AS-TFR-S24', grp: 'tfr', name: 'Treated FR Shirt & Trouser', spec: '240 GSM cotton', price: 1600, type: 'set', gst: 5, col: ['#E8711C', '#E8711C'], colName: 'Orange', stds: [['EN ISO 11612', 'A1 B1 C1'], ['EN ISO 11611', 'Class 1']], show: true },
  { id: 'AS-TFR-C24', grp: 'tfr', name: 'Treated FR Coverall', spec: '240 GSM cotton', price: 1400, type: 'coverall', gst: 5, col: ['#E8711C', '#E8711C'], colName: 'Orange', stds: [['EN ISO 11612', 'A1 B1 C1'], ['EN ISO 11611', 'Class 1']], show: true },
  { id: 'AS-TFR-S35', grp: 'tfr', name: 'Treated FR Shirt & Trouser', spec: '350 GSM cotton', price: 2200, type: 'set', gst: 5, col: ['#E8711C', '#E8711C'], colName: 'Orange', stds: [['EN ISO 11612', 'A1 B1 C1'], ['EN ISO 11611', 'Class 1']], show: true },
  { id: 'AS-TFR-C35', grp: 'tfr', name: 'Treated FR Coverall', spec: '350 GSM cotton', price: 2100, type: 'coverall', gst: 5, col: ['#E8711C', '#E8711C'], colName: 'Orange', stds: [['EN ISO 11612', 'A1 B1 C1'], ['EN ISO 11611', 'Class 1']], show: true },
  { id: 'AS-E3-S47', grp: 'e3', name: 'E3 Jacket & Trouser', spec: '470 GSM', price: 2400, type: 'jset', ph: 'set-e3', gst: 5, col: ['#1E2A3F', '#E8711C'], colName: 'Navy / Orange', stds: [['EN ISO 11612', 'A1 B1 C1 E3 F1']], show: true },
  { id: 'AS-E3-C47', grp: 'e3', name: 'E3 Coverall', spec: '470 GSM', price: 2200, type: 'coverall', gst: 5, col: ['#1E2A3F', '#E8711C'], colName: 'Navy / Orange', stds: [['EN ISO 11612', 'A1 B1 C1 E3 F1']], show: true },
  { id: 'AS-CC-001', grp: 'e3', name: 'Basic Cotton Coverall', spec: 'Starting price; varies by design', price: 600, type: 'coverall', gst: 5, col: ['#2348B8', '#2348B8'], colName: 'Royal blue', stds: [], show: true },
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
