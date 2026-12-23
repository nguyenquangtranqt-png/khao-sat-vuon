'use strict';
{
// Link máy chủ (Google Apps Script, dữ liệu về Google Sheet của Việt Farm). Để trống = chạy bản demo: số giả, lưu trên máy.
const API = 'https://script.google.com/macros/s/AKfycbyjL9Q5uMqmNg4nGmCNiURBuxQElXrymMkj30TbqJFC2cNKZZjVeWuCR7zz9fR9WlGM/exec';
const DEMO = !API;
const VER = (DEMO ? 'demo ' : '') + '2.8 (23/12/2026)';
const KEY = DEMO ? 'ksv_demo_v1' : 'ksv_v2', UKEY = DEMO ? 'ksv_user' : 'ksv_ma';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const today = () => ymd(new Date());
const addD = n => { const d = new Date(); d.setDate(d.getDate()+n); return ymd(d); };
const pd = s => { const [a,b,c] = String(s).split('-').map(Number); return new Date(a, b-1, c); };
const dm = s => s ? `${s.slice(8,10)}/${s.slice(5,7)}` : '';
const dmy = s => s ? `${s.slice(8,10)}/${s.slice(5,7)}/${s.slice(0,4)}` : '';
const diff = s => Math.round((pd(s) - pd(today())) / 864e5);
// Số: "12.000" / "12000" = mười hai nghìn; "2,5" / "2.5" = hai phẩy năm
const num = v => { let s = String(v ?? '').replace(/\s/g,'');
  if (/^[1-9]\d{0,2}((\.\d{3})+|(,\d{3})+)$/.test(s)) s = s.replace(/[.,]/g,''); else if (s.includes(',')) s = s.replace(/\./g,'').replace(',', '.');
  const n = Number(s); return isFinite(n) ? n : 0; };
// Số thập phân (diện tích): "1,5" hay "1.5" đều là 1,5
const numDec = v => { const s = String(v ?? '').trim().replace(/\s/g,'').replace(',', '.'); const n = Number(s); return s && isFinite(n) ? n : 0; };
const fmt = n => Math.round(Number(n)||0).toLocaleString('vi-VN');
const tan = kg => ((Number(kg)||0)/1000).toLocaleString('vi-VN', {maximumFractionDigits:1});
const now = () => { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())} ${pad(d.getDate())}/${pad(d.getMonth()+1)}/${d.getFullYear()}`; };
// iPhone/iPad (iPad đời mới tự nhận là máy Mac có màn cảm ứng)
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const IOS_HOW = 'iPhone: mở bằng Safari → bấm nút Chia sẻ (ô vuông có mũi tên lên, ở thanh dưới) → kéo xuống chọn "Thêm vào MH chính" → Thêm. Nên làm, để iPhone không tự xóa dữ liệu của app.';
const COLORS = ['#1e6b3a','#e8772e','#2f6fd0','#b8379a','#8a6d00','#0f8b8d','#c0392b','#6b4fbb'];
const CL = ['Loại 1','Loại 2','Loại 3','Hỗn hợp'];

const I = {
  cal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/></svg>',
  plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  list:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M7 12h10M10 18h4"/></svg>',
  pin:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M15 6l-6 6 6 6"/></svg>',
  menu:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/></svg>',
  cam:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
  img:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/></svg>',
  leaf:'<svg viewBox="0 0 24 24" width="46" height="46" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"><path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15"/><path d="M5 19c3-4 6-7 10-9"/></svg>',
  dl:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
  route:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 11l18-8-8 18-2-8z"/></svg>',
  edit:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>'
};

/* ---------- Danh mục cây: mã hàng công ty + số ngày từ trồng đến thu ----------
   ma: mã hàng (để khớp kế hoạch kinh doanh) · td: số ngày từ trồng (xuống cây con/gieo) đến lúc bắt đầu thu
   tk: số ngày thu kéo dài · tam: số ngày là số tham khảo chung, chưa được thu mua xác nhận */
const DM_DEF = {
  'Cà chua':{ma:'RQ0206', td:75, tk:60}, 'Bắp cải':{ma:'RL0103', td:90, tk:15}, 'Cà rốt':{ma:'RC0401', td:90, tk:15},
  'Khoai tây':{ma:'RC0703', td:90, tk:15}, 'Cải thảo':{ma:'RL0201', td:65, tk:10}, 'Bơ 034':{ma:'', td:'', tk:''},
  'Sầu riêng':{ma:'', td:'', tk:''}, 'Dâu tây':{ma:'', td:75, tk:150}};
/* ---------- Danh sách sản phẩm NCC được chọn (chỉ tên + đơn vị; mã hàng không để trong code công khai) ----------
   dvt: 'kg' hoặc 'cây'. Quản lý tải lại file danh sách sản phẩm trong menu → Danh mục cây để thay. */
const SP_DEF = [["BAP CAI TIM","kg"],["BAP CAI TRAI TIM","kg"],["BAP CAI TRANG","kg"],["BAP CAI TRANG MỀM","kg"],["BAU CANH","kg"],["BI DAO XANH","kg"],["BI DO","kg"],["BI HAT DAU","kg"],["BI HAT DE","kg"],["BI HO LO","kg"],["BI HOANG GIA","kg"],["BI NU","kg"],["BI NGOI XANH","kg"],["BI NHAT NON","kg"],["BI PUMKIN BAP (HALLOWEEN)","kg"],["BI THIEN NGA","kg"],["BONG CAI TRANG","kg"],["BONG CAI XANH","kg"],["BONG CAI XANH BABY","kg"],["CA CHUA BEEFSTEAK","kg"],["CA CHUA BI","kg"],["CA CHUA CHERRY CAM SUA","kg"],["CA CHUA SOCOLA","kg"],["CA CHUA CHERRY MIX","kg"],["CA CHUA DA LAT","kg"],["CA CHUA FARCIES","kg"],["CA CHUA ROSEBERRY CHUM","kg"],["CA ROT","kg"],["CA ROT BABY","kg"],["CA TIM","kg"],["CAI BO XOI","kg"],["CAI CAU VONG","kg"],["CAI CUC","kg"],["CAI HOA HONG","kg"],["CAI NGOT","kg"],["CAI THAO BABY","cây"],["CAI THAO DA LAT","kg"],["CAI THAO HOA TIEN","kg"],["CAI THIA","kg"],["CAI XOAN (KALE)","kg"],["CAN TAY","kg"],["CAY SA","kg"],["CU CAI TRANG","kg"],["CU DEN","kg"],["CHANH VANG","kg"],["DAU COVE","kg"],["DAU COVE NHAT","kg"],["DUA LEO BABY","kg"],["DUA LEO MINI","kg"],["DUA LEO NHAT","kg"],["DUA LEO THUONG","kg"],["HANH PARO","kg"],["HANH TAY","kg"],["HANH TAY DALAT F2","kg"],["HANH TAY TIM","kg"],["KHOAI LANG MAT","kg"],["KHOAI LANG NHAT","kg"],["KHOAI LANG NHAT XUAT KHAU","kg"],["KHOAI MO","kg"],["KHOAI MON","kg"],["KHOAI TAY BI","kg"],["KHOAI TAY HONG","kg"],["KHOAI TAY VANG","kg"],["LA E","kg"],["LA ME","kg"],["MANG TAY XANH","kg"],["NGO NEP MOCHI TIM","kg"],["NGO NEP MOCHI TRANG","kg"],["NHA DAM","kg"],["OT CHUONG BABY","kg"],["OT CHUONG DO","kg"],["OT CHUONG VANG","kg"],["OT CHUONG XANH","kg"],["OT CHUONG DO LOAI 2","kg"],["OT CHUONG MAU","kg"],["OT CHUONG MAU SIZE NHO","kg"],["OT CHUONG PALERMO","kg"],["QUA SUSU","kg"],["SU HAO XANH","kg"],["TỎI CỦ","kg"],["TRAI BAP LON","cây"],["XA LACH FRISEE","kg"],["XA LACH LOLO TIM","kg"],["XA LACH LOLO XANH","kg"],["XA LACH LOLO XANH OLMETIE","kg"],["XA LACH LO LO XANH GIONG HAN QUOC","kg"],["XA LACH LOLO XANH THUY CANH","kg"],["XA LACH LOLO XANH THUY CANH (CAY)","cây"],["XA LACH MO","kg"],["XA LACH MO THUY CANH (CAY)","cây"],["XA LACH MY (ICEBERG)","kg"],["Xà lách Radichio","kg"],["XA LACH ROCKET","kg"],["XA LACH ROMAINE","kg"],["XA LACH THUY TINH","kg"],["XA LACH THUY TINH THUY CANH (CAY)","cây"],["OT HIEM","kg"],["NGÒ RÍ","kg"],["KHOAI SO","kg"],["xạ hương","kg"],["hương thảo","kg"]];
const spSeed = () => SP_DEF.map(([ten, dvt]) => ({ten, dvt}));
// NCC giả cho bản demo (mã 6 số). Bản thật: quản lý tạo trong menu → Tài khoản NCC, mã lưu ở máy chủ.
const NCC_DEMO = [{ten:'NCC Hoàng Phát', pin:'482915', ncc:true}, {ten:'NCC Lâm Viên', pin:'730264', ncc:true}];
const SAI_MAX = 5, SAI_KHOA = 15;   // nhập sai mã 5 lần thì khóa 15 phút
// Bỏ dấu, chữ thường: để gõ "bap cai" hay "bắp cải" đều tìm ra
const khongDau = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase().trim();
const LECH = 7;   // NCC báo ngày thu lệch quá số ngày này so với dự kiến thì tô đỏ
// Kế hoạch giả cho bản demo (kg/tháng, Bắc và Nam). Bản thật: quản lý tải file kế hoạch năm lên.
function fakeKH(){
  const base = {RQ0206:[26000,22000,'CA CHUA DA LAT'], RL0103:[40000,32000,'BAP CAI TRANG'], RC0401:[22000,30000,'CA ROT'], RC0703:[30000,26000,'KHOAI TAY VANG'], RL0201:[24000,30000,'CAI THAO DA LAT']};
  const kh = {MB:{}, MN:{}, ten:{}, file:'Số giả (demo)', luc:'', nam:new Date().getFullYear(), gia:true};
  Object.entries(base).forEach(([ma, b], i) => { kh.ten[ma] = b[2];
    kh.MB[ma] = Array.from({length:12}, (_, m) => Math.round(b[0] * (1 + .12 * Math.sin(m + i)))); kh.MN[ma] = Array.from({length:12}, (_, m) => Math.round(b[1] * (1 + .12 * Math.cos(m + i)))); });
  return kh;
}

/* ---------- Dữ liệu (demo: lưu trên máy; bản thật: Google Sheet) ---------- */
let D;
function seed(){
  const vung = [
    {ten:'Đơn Dương', lat:11.752, lng:108.545},
    {ten:'Đức Trọng', lat:11.735, lng:108.373},
    {ten:'Lạc Dương', lat:12.003, lng:108.425},
    {ten:'Bảo Lộc', lat:11.548, lng:107.808}];
  const mk = (id, chu, sdt, dt, vi, dlat, dlng, xa, nv, ngay, cay) => ({id, chu, sdt, dt, vung:vung[vi].ten,
    lat:+(vung[vi].lat+dlat).toFixed(6), lng:+(vung[vi].lng+dlng).toFixed(6), ss:6, tinh:'Lâm Đồng', xa, nv, ngay, gio:'08:30', anh:[], ls:[],
    cay:cay.map(c => ({loai:c[0], goc:c[1], nt:c[10] == null ? '' : addD(c[10]), bd:addD(c[2]), kt:addD(c[3]), sl:c[4], vf:c[5], gia:c[6], cl:c[7], ban:c[8]||'', gc:c[9]||''}))});
  return {
    nv:[{ten:'Đại ka', pin:'1111', ql:true},{ten:'Tuấn', pin:'2222'},{ten:'Hằng', pin:'3333'}, ...NCC_DEMO.map(x => ({...x}))],
    sp:spSeed(),
    cay:['Cà chua','Bắp cải','Cà rốt','Khoai tây','Cải thảo','Bơ 034','Sầu riêng','Dâu tây'],
    dm:Object.fromEntries(Object.entries(DM_DEF).map(([k,x]) => [k, {...x, tam:true}])), kh:fakeKH(),
    vung, q:[],
    vuon:[
      {...mk('V001','Nguyễn Văn Hai','0912 345 101',1.5,0,.004,.006,'Xã Ka Đô','Tuấn',addD(-12),[['Cà chua',3000,-2,20,12000,8000,9000,'Loại 1','Thương lái Đà Lạt','',-77],['Cải thảo',0,15,35,6000,4000,4500,'Loại 2','','',-50]]), ncc:'NCC Hoàng Phát'},
      mk('V002','Trần Thị Lan','0987 222 202',2,0,-.01,.012,'Xã Quảng Lập','Hằng',addD(-8),[['Bắp cải',0,4,25,20000,15000,5500,'Loại 1','','',-100]]),
      mk('V003',"K'Brăn",'0909 333 303',3,3,.006,-.01,"Phường B'Lao",'Tuấn',addD(-20),[['Bơ 034',450,9,70,30000,20000,28000,'Loại 1','Vựa Bảo Lộc','Trái to, đều']]),
      {...mk('V004','Lê Văn Phúc','0933 444 404',1.2,1,.008,-.004,'Xã Hiệp Thạnh','Hằng',addD(-5),[['Cà chua',2500,22,48,8000,6000,9500,'Loại 2','','',-53],['Cà rốt',0,30,50,10000,7000,6000,'Loại 1','','',-48]]), ncc:'NCC Hoàng Phát'},
      mk('V005','Phạm Thị Hoa','0977 555 505',4,3,-.012,.014,'Xã Lộc An','Đại ka',addD(-30),[['Sầu riêng',220,26,75,15000,10000,75000,'Loại 1','Chưa bán ai']]),
      {...mk('V006','Đinh Công Sơn','0918 666 606',0.8,2,.003,.005,'Xã Lạc Dương','Tuấn',addD(-3),[['Dâu tây',0,1,60,3000,2000,90000,'Loại 1','Bán lẻ du khách']]), ncc:'NCC Lâm Viên'},
      mk('V007','Võ Thị Mai','0965 777 707',2.5,1,-.006,.01,'Xã N\'Thol Hạ','Đại ka',addD(-15),[['Khoai tây',0,6,28,25000,18000,12000,'Loại 2','','',-84]]),
      mk('V008','Bùi Văn Tâm','0938 888 808',1.8,0,.012,-.008,'Xã Ka Đơn','Hằng',addD(-2),[['Bắp cải',0,40,65,18000,12000,5000,'Hỗn hợp','','',-50],['Cà chua',2000,12,40,7000,5000,9000,'Loại 1']])
    ]};
}
function load(){
  let raw = null; try { raw = localStorage.getItem(KEY); D = JSON.parse(raw); } catch(e) { D = null; }
  // Dữ liệu trên máy bị hỏng: cất bản hỏng sang chỗ khác trước khi nạp lại, để còn cứu được.
  if (raw && (!D || !Array.isArray(D.vuon))) { try { localStorage.setItem(KEY + '_hong_' + Date.now(), raw); } catch(e) {} }
  if (!D || !Array.isArray(D.vuon)) D = DEMO ? seed() : {vuon:[], nv:[], cay:[], dm:{}, sp:[], vung:[], kh:null, q:[]};
  // Dữ liệu từ bản cũ (chưa có danh mục cây / kế hoạch): bổ sung, không đụng số vườn.
  if (!D.dm) D.dm = {};
  if (!D.db || typeof D.db !== 'object') D.db = {};
  if (!Array.isArray(D.q) || D.q.some(x => typeof x !== 'object')) D.q = [];
  if (!Array.isArray(D.hong)) D.hong = [];
  D.cay.forEach(x => { if (!D.dm[x]) D.dm[x] = DM_DEF[x] ? {...DM_DEF[x], tam:true} : {ma:'', td:'', tk:''}; });
  if (!D.kh && DEMO) D.kh = fakeKH();
  // Bản 1.7: thêm danh sách sản phẩm cho NCC và tài khoản NCC giả.
  if (!Array.isArray(D.sp)) D.sp = spSeed();
  if (DEMO && !D.nv.some(n => n.ncc)) D.nv.push(...NCC_DEMO.map(x => ({...x})));
}
// Mã vườn: thời gian + số ngẫu nhiên, để 2 máy cùng nhập một lúc không trùng mã
const newId = p => p + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase();
function save(){ try { localStorage.setItem(KEY, JSON.stringify(D)); return true; } catch(e) { toast('Bộ nhớ máy đầy: bớt ảnh rồi lưu lại'); return false; } }
const vById = id => D.vuon.find(v => v.id === id);

/* ---------- Ảnh chờ gửi: cất trong IndexedDB (kho lớn của trình duyệt), localStorage chỉ ghi "idb:mã" ----------
   localStorage chỉ ~5 MB, vài vườn có ảnh lúc mất sóng là đầy. Máy không có IndexedDB thì để ảnh như cũ. */
const IMG = {};
let idbP = null;
function idbOpen(){ return idbP || (idbP = new Promise((ok, no) => { try { const r = indexedDB.open('ksv_anh', 1); r.onupgradeneeded = () => r.result.createObjectStore('a'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); } catch(e) { no(e); } })); }
async function idbDo(mode, fn){ const db = await idbOpen(); return new Promise((ok, no) => { const tx = db.transaction('a', mode), rq = fn(tx.objectStore('a')); tx.oncomplete = () => ok(rq && rq.result); tx.onerror = () => no(tx.error); tx.onabort = () => no(tx.error); }); }
const anhSrc = a => String(a).startsWith('idb:') ? (IMG[a.slice(4)] || '') : a;
async function anhCat(data){ const k = newId('A'); try { await idbDo('readwrite', st => st.put(data, k)); IMG[k] = data; return 'idb:' + k; } catch(e) { return data; } }
async function anhLay(a){ const k = a.slice(4); if (IMG[k]) return IMG[k]; try { const d = await idbDo('readonly', st => st.get(k)); if (d) IMG[k] = d; return d || ''; } catch(e) { return ''; } }
function anhRefs(){
  const R = new Set(), add = L => (L || []).forEach(a => { if (String(a).startsWith('idb:')) R.add(a.slice(4)); });
  D.vuon.forEach(v => add(v.anh)); D.q.forEach(o => o.v && add(o.v.anh)); (D.hong || []).forEach(h => h.v && add(h.v.anh)); if (S.F) add(S.F.anh);
  try { const d = JSON.parse(localStorage.getItem(KEY + '_nhap')); if (d) add(d.anh); } catch(e) {}
  try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('ksv_cho_')) { const c = JSON.parse(localStorage.getItem(k)); (c.q || []).forEach(o => o.v && add(o.v.anh)); (c.hong || []).forEach(h => h.v && add(h.v.anh)); } } } catch(e) {}
  return R;
}
// Mở app: nạp ảnh đang chờ vào bộ nhớ để hiện lên, xóa ảnh không còn ai dùng.
async function anhNap(){
  if (!window.indexedDB) return;
  try {
    const R = anhRefs(), keys = await idbDo('readonly', st => st.getAllKeys());
    for (const k of keys || []) { if (R.has(k)) await anhLay('idb:' + k); else await idbDo('readwrite', st => st.delete(k)); }
    if (R.size && S.u) render();
  } catch(e) {}
}
// Ảnh đã lên Drive: thay "idb:mã" bằng link ở mọi chỗ, rồi xóa bản trên máy.
function anhThay(a, url){
  const f = L => { if (L) for (let i = 0; i < L.length; i++) if (L[i] === a) L[i] = url; };
  D.vuon.forEach(v => f(v.anh)); D.q.forEach(o => o.v && f(o.v.anh)); (D.hong || []).forEach(h => h.v && f(h.v.anh)); if (S.F) f(S.F.anh);
}

/* ---------- Gửi / nhận với máy chủ (bản thật) ----------
   Mọi thay đổi (lưu vườn, xóa, danh mục…) xếp vào hàng chờ D.q, lưu trên máy trước, rồi gửi lần lượt.
   Mất sóng thì nằm chờ, có sóng lại tự gửi. Máy chủ tự kiểm tra quyền, không tin app. */
class ApiErr extends Error { constructor(m, k){ super(m); this.k = k; } }
async function api(act, data = {}){
  const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 45000);
  let j;
  try {
    const r = await fetch(API, {method:'POST', body:JSON.stringify({...data, act, ma:data.ma || S.ma}), signal:ctl.signal});
    j = await r.json();
  } catch(e) { S.off = true; updPill(); throw new ApiErr('Mất sóng hoặc máy chủ chưa trả lời. Thử lại sau.', 'mang'); }
  finally { clearTimeout(tm); }
  if (S.off) { S.off = false; updPill(); }
  if (!j.ok && j.loi === 'ma' && act !== 'vao') { dangXuat(j.tb || 'Mã đăng nhập không còn dùng được. Liên hệ Việt Farm.'); }
  if (!j.ok) throw new ApiErr(j.tb || 'Máy chủ báo lỗi', j.loi || 'loi');
  return j;
}
function push(op){
  op.op = newId('O'); D.q.push(op);
  if (!save()) { D.q.pop(); return false; }
  updPill(); flush(); return true;
}
let flushing = false;
async function flush(){
  if (flushing || !D.q.length) { updPill(); return; }
  if (DEMO) { if (!S.off) { D.q = []; save(); } updPill(); return; }
  flushing = true; let n = 0, hong = false;
  try {
    while (D.q.length) {
      const op = D.q[0];
      try { await sendOp(op); D.q.shift(); save(); n++; }
      catch(e) {
        if (e.k === 'mang' || e.k === 'cham') break;        // mất sóng / đang tạm khóa: để nguyên, lát gửi lại
        if (e.k === 'ma') return;                           // bị đăng xuất (hàng chờ được cất lại, đăng nhập lại thì gửi tiếp)
        if (e.k === 'tam' && (op.thu = (op.thu || 0) + 1) < 8) { save(); break; }   // máy chủ trục trặc tạm: thử lại sau
        // Bị từ chối hẳn (sai quyền, vườn vừa có người khác sửa…): cất bản của người nhập vào "chưa lưu được" để mở lại, không bỏ mất.
        D.q.shift(); hongThem(op, e.message); save(); hong = true;
        toast(op.act === 'luu' ? 'Có 1 lần lưu chưa được Việt Farm nhận. Xem dòng đỏ ở màn hình Mùa vụ.' : 'Việt Farm không nhận thao tác vừa rồi: ' + e.message, 9000);
      }
    }
  } finally { flushing = false; updPill(); }
  if (hong && !D.q.length) { taiVe(); return; }
  if ((n || hong) && !D.q.length) { if (!dangNhap()) render(); }
}
// Đang gõ dở (vườn hoặc dự báo) thì không vẽ lại màn hình, khỏi mất chỗ đang gõ
const dangNhap = () => !S.open && ((S.F && S.tab === 'them') || (S.dbF && S.tab === 'db'));
function hongThem(op, tb){
  if (op.act !== 'luu' || !op.v) return;
  D.hong = (D.hong || []).concat([{t:now(), id:op.v.id, chu:op.v.chu, tb, ghi:op.ghi || [], v:op.v, moi:!!op.moi}]).slice(-20);
}
async function sendOp(op){
  if (op.act === 'luu') {
    // Ảnh gửi riêng từng tấm trước, máy chủ trả về link ảnh trên Google Drive
    for (let i = 0; i < op.v.anh.length; i++) {
      const a = String(op.v.anh[i]);
      if (a.startsWith('idb:')) {
        const data = await anhLay(a);
        if (!data) { op.v.anh.splice(i--, 1); save(); continue; }   // ảnh trên máy đã mất (bị xóa dữ liệu): bỏ ảnh đó, vẫn gửi vườn
        const j = await api('anh', {id:op.v.id, data}); anhThay(a, j.url); save();
        delete IMG[a.slice(4)]; idbDo('readwrite', st => st.delete(a.slice(4))).catch(() => {});
      } else if (a.startsWith('data:')) { const j = await api('anh', {id:op.v.id, data:a}); op.v.anh[i] = j.url; save(); }
    }
  }
  const j = await api(op.act, op);
  if (j.v) { const k = D.vuon.findIndex(x => x.id === j.v.id); if (k >= 0) D.vuon[k] = j.v; else D.vuon.push(j.v); }
  if (j.bo) D.vuon = D.vuon.filter(x => x.id !== j.bo);
  if (j.nv) D.nv = j.nv;
  if (j.dbk) D.db[j.dbk] = j.dbv;
}
// Lấy số mới nhất từ máy chủ (gửi hết phần chờ trước, để không ghi đè cái đang chờ)
let taiLuc = 0;
async function taiVe(bao){
  if (DEMO || !S.u) return;
  await flush(); if (D.q.length) { if (bao) toast('Còn phần chưa gửi được. Có sóng app tự gửi.'); return; }
  try {
    const j = await api('tai');
    ['vuon','nv','cay','dm','sp','vung','kh','db'].forEach(k => { if (j[k] !== undefined) D[k] = j[k]; });
    // Trong lúc chờ số về mà người dùng vừa lưu/xóa: áp lại, để vườn vừa lưu không biến mất trên máy.
    D.q.forEach(o => {
      if (o.act === 'luu' && o.v) { const k = D.vuon.findIndex(x => x.id === o.v.id), old = k >= 0 ? D.vuon[k] : null, nv = {...o.v, ls:old ? old.ls : []}; if (old && old.xoa) nv.xoa = old.xoa; if (k >= 0) D.vuon[k] = nv; else D.vuon.push(nv); }
      else if (o.act === 'xoa') { const v = vById(o.id); if (v) v.xoa = {ai:S.u.ten, t:now()}; }
      else if (o.act === 'khoiphuc') { const v = vById(o.id); if (v) delete v.xoa; }
      else if (o.act === 'vandung') { const v = vById(o.id); if (v) v.kiem = today(); }
      else if (o.act === 'dubao') { const k = o.id + '|' + o.loai; D.db[k] = dbTron(D.db[k] || {}, o); }
      else if (o.act === 'spthem') { if (!D.sp.some(x => x.ten === o.ten)) D.sp.push({ten:o.ten, dvt:o.dvt, ma:o.maHang}); }
      else if (o.act === 'xoahan') D.vuon = D.vuon.filter(x => x.id !== o.id);
    });
    D.me = j.u; S.u = j.u; taiLuc = Date.now(); save();
    if (!dangNhap()) render(); else updPill();
    if (bao) toast('Đã lấy số mới nhất');
  } catch(e) { if (bao && e.k !== 'ma') toast(e.message, 6000); }
}
function dangXuat(tb){
  // Còn phần chưa gửi (vd quản lý vừa đổi mã): cất riêng theo tên, đăng nhập lại đúng tên là gửi tiếp, không mất.
  if (!DEMO && D.me && (D.q.length || (D.hong || []).length)) {
    try { const k = 'ksv_cho_' + D.me.ten, c = JSON.parse(localStorage.getItem(k) || 'null') || {q:[], hong:[]};
      localStorage.setItem(k, JSON.stringify({q:c.q.concat(D.q), hong:(c.hong || []).concat(D.hong || [])})); } catch(e) {}
  }
  stopGps(); S.u = null; S.ma = ''; S.menu = false; S.open = null; S.F = null; dbDong();
  try { localStorage.removeItem(UKEY); localStorage.removeItem(KEY + '_nhap'); if (!DEMO) localStorage.removeItem(KEY); } catch(x) {}
  if (!DEMO) load();
  render(); if (tb) setTimeout(() => { const e = $('#perr'); if (e) e.textContent = tb; }, 80);
}

/* ---------- Trạng thái màn hình ---------- */
const S = {u:null, ma:'', tab:'sap', open:null, F:null, menu:false, off:false, gps:null, mapCay:'', mv:'', lt:'v', locAlt:null, f:{c:'',v:'',m:'',n:'',q:''}};
let M = null, PM = null, watchId = null, gpsTimer = null, installEvt = null;

function toast(t, ms){ const e = $('#toast'); e.textContent = t; e.style.display = 'block'; clearTimeout(e._t); e._t = setTimeout(() => e.style.display = 'none', ms || 3200); }
const isQL = () => !!(S.u && S.u.ql);
const isNCC = () => !!(S.u && S.u.ncc);
const isTM = () => !!(S.u && S.u.tm);   // thu mua: sửa được mọi vườn, mọi dự báo; không xóa vườn người khác, không thấy mã
/* ---------- QUYỀN ----------
   Quản lý: xem, sửa, xóa mọi vườn; thùng rác; danh mục; tài khoản NCC; tải Excel.
   Thu mua (tm): như cộng tác viên nhưng sửa được mọi vườn và mọi dự báo.
   Nhân viên VF, cộng tác viên: xem hết; sửa/xóa vườn và dự báo của vườn mình nhập.
   NCC: chỉ thấy vườn gắn tên NCC mình (tự nhập hoặc VF nhập cho), thêm/sửa được, KHÔNG xóa, không tải Excel,
        không thấy tổng hợp, kế hoạch, ô nội bộ VF. Bản thật: máy chủ cũng chặn y hệt (không chỉ ẩn trên app). */
const visible = v => !isNCC() || v.ncc === S.u.ten;
const canEdit = v => isQL() || isTM() || (S.u && (isNCC() ? v.ncc === S.u.ten : v.nv === S.u.ten));
const canDel = v => isQL() || (S.u && !isNCC() && v.nv === S.u.ten);
const nccList = () => D.nv.filter(n => n.ncc);
const live = () => D.vuon.filter(v => !v.xoa && visible(v));
// Loại cây: NCC chỉ chọn trong danh sách sản phẩm; nhân viên chọn được cả cây trong danh mục riêng.
const spNames = () => D.sp.map(x => x.ten);
const allCay = () => [...new Set([...D.cay, ...spNames()])];
const cayChon = () => isNCC() ? spNames() : allCay();
const unitOf = loai => { const x = D.sp.find(p => p.ten === loai); return x ? x.dvt : 'kg'; };
const isKg = loai => unitOf(loai) === 'kg';
// Số lượng theo đơn vị: món kg hiện tấn, món cây hiện số cây
const qty = (loai, x) => isKg(loai) ? `${tan(x)} tấn` : `${fmt(x)} cây`;

/* ---------- Đăng nhập ---------- */
function vLogin(){
  return `<div class="login"><div class="logo">${I.leaf}</div><h1>Khảo sát vườn</h1><p class="mut" style="margin:0">Việt Farm</p>
  <label for="pin" style="margin-top:28px">Nhập mã đăng nhập</label>
  <input id="pin" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="one-time-code" autocorrect="off" spellcheck="false" name="ma-vuon">
  <p class="mut xs" style="margin:4px 0 0">${DEMO ? 'Nhân viên Việt Farm: 4 số · Nhà cung cấp: 6 số' : 'Gồm 6 chữ số'}</p>
  <p id="perr" class="err"></p>
  <button class="btn" data-act="login">Vào app</button>
  ${!DEMO ? '<p class="hint">Mã do Việt Farm cấp. Quên mã, cần giúp: gọi hoặc Zalo <b>0353 484 914</b> (Nguyễn Quang Trà).</p>' : ''}
  ${DEMO ? `<p class="hint">Bản demo, số liệu giả.<br>PIN thử: 1111 (Đại ka, quản lý) · 2222 (Tuấn) · 3333 (Hằng)<br>NCC thử: ${nccList().map(n => `${esc(n.pin)} (${esc(n.ten)}${n.khoa ? ', đang khóa' : ''})`).join(' · ')}</p>` : ''}</div>`;
}
// Đếm số lần nhập sai (demo: lưu trên máy; bản thật: máy chủ đếm, nên đổi máy cũng không dò tiếp được).
const SKEY = 'ksv_sai';
function saiGet(){ try { return JSON.parse(localStorage.getItem(SKEY)) || {n:0, den:0}; } catch(e) { return {n:0, den:0}; } }
function saiSet(x){ try { localStorage.setItem(SKEY, JSON.stringify(x)); } catch(e) {} }
let dangVao = false;
async function doLogin(){
  if (dangVao) return;
  const p = $('#pin').value.trim(), err = t => { $('#perr').textContent = t; $('#pin').value = ''; };
  if (!DEMO) {
    if (!/^\d{6}$/.test(p)) { $('#perr').textContent = 'Mã gồm đúng 6 chữ số'; return; }
    dangVao = true; const b = $('[data-act="login"]'); if (b) b.textContent = 'Đang vào…';
    try {
      const j = await api('vao', {ma:p});
      S.ma = p; S.u = j.u; D.me = j.u;
      try { const k = 'ksv_cho_' + j.u.ten, c = JSON.parse(localStorage.getItem(k) || 'null');
        if (c) { D.q = (c.q || []).concat(D.q); D.hong = (c.hong || []).concat(D.hong || []); if (save()) localStorage.removeItem(k); } } catch(e) {}
      save(); try { localStorage.setItem(UKEY, p); } catch(e) {}
      S.tab = 'sap'; render(); taiVe();
    } catch(e) { err(e.message); }
    finally { dangVao = false; const b2 = $('[data-act="login"]'); if (b2) b2.textContent = 'Vào app'; }
    return;
  }
  const k = saiGet(); if (k.den > Date.now()) { err(`Nhập sai nhiều lần. Thử lại sau ${Math.ceil((k.den - Date.now()) / 60000)} phút.`); return; }
  if (!/^(\d{4}|\d{6})$/.test(p)) { $('#perr').textContent = 'Mã gồm 4 số (nhân viên) hoặc 6 số (nhà cung cấp)'; return; }
  const u = D.nv.find(n => n.pin === p);
  if (!u) { k.n++; if (k.n >= SAI_MAX) { k.n = 0; k.den = Date.now() + SAI_KHOA * 60000; saiSet(k); err(`Sai ${SAI_MAX} lần. Tạm khóa ${SAI_KHOA} phút.`); return; }
    saiSet(k); err(`Sai mã. Còn ${SAI_MAX - k.n} lần thử. Hỏi Việt Farm để lấy mã.`); return; }
  if (u.khoa) { err('Tài khoản này đang bị khóa. Liên hệ Việt Farm.'); return; }
  saiSet({n:0, den:0});
  S.u = u; try { localStorage.setItem(UKEY, u.ten); } catch(e) {}
  S.tab = 'sap'; render();
}

/* ---------- Khung chung ---------- */
const TABS = [['sap','Mùa vụ',I.cal],['them','Thêm vườn',I.plus],['loc','Danh sách',I.list],['map','Bản đồ',I.pin]];
const tabs = () => isNCC() ? TABS : [TABS[0], ['db','Dự báo',I.route], ...TABS.slice(1)];
function render(){
  if (S.F && $('[data-f]')) sync();
  if (M) { M.remove(); M = null; }
  if (PM) { PM.remove(); PM = null; }
  if (!S.u) { S.loginT = Date.now(); $('#app').innerHTML = vLogin(); setTimeout(() => $('#pin') && $('#pin').focus(), 50); return; }
  let title, body;
  if (S.open) { const v = vById(S.open), ok = v && visible(v) && (!v.xoa || isQL()); title = ok ? v.chu : 'Vườn'; body = ok ? vDetail(v) : '<p class="empty">Vườn này đã bị xóa.</p>'; }
  else if (S.tab === 'rac' && isQL()) { title = 'Thùng rác'; body = vRac(); }
  else if (S.tab === 'dm' && isQL()) { title = 'Danh mục cây & kế hoạch'; body = vDM(); }
  else if (S.tab === 'tk' && isQL()) { title = 'Tài khoản'; body = vTK(); }
  else if (S.tab === 'them') { title = S.F && S.F.id ? 'Sửa vườn' : 'Thêm vườn'; body = vForm(); }
  else if (S.tab === 'db' && !isNCC()) { title = S.dbF ? 'Cập nhật dự báo' : 'Dự báo sản lượng'; body = vDB(); }
  else if (S.tab === 'loc') { title = 'Danh sách vườn'; body = vLoc(); }
  else if (S.tab === 'map') { title = 'Bản đồ vườn'; body = vMap(); }
  else { title = 'Mùa vụ'; body = vSap(); }
  const q = D.q.length;
  $('#app').innerHTML = `${DEMO ? '<div class="demo">Bản demo · số liệu giả · lưu trên máy này</div>' : ''}
  <header>${S.open ? `<button class="ib" data-act="back" aria-label="Quay lại">${I.back}</button>` : ''}
    <h1>${esc(title)}<small>${esc(S.u.ten)}${isQL() ? ' · quản lý' : isTM() ? ' · thu mua' : isNCC() ? ' · nhà cung cấp' : ''}</small></h1>
    <button class="pill ${S.off ? 'off' : ''}" data-act="${DEMO ? 'net' : 'tai'}">${pillTxt()}</button>
    <button class="ib" data-act="menu" aria-label="Thêm">${I.menu}</button>
    ${S.menu ? vMenu() : ''}</header>
  <main>${body}</main>
  <nav class="nav" style="grid-template-columns:repeat(${tabs().length},1fr)">${tabs().map(t => `<button class="${!S.open && S.tab === t[0] ? 'on' : ''}" data-tab="${t[0]}">${t[2]}${t[1]}</button>`).join('')}</nav>`;
  if (!S.open && S.tab === 'map') drawMap();
  if (!S.open && S.tab === 'loc') drawLoc();
  if (!S.open && S.tab === 'them' && S.pick) initPick();
  saveDraft();
}
function vMenu(){
  return `<div class="menu">
  ${!DEMO ? '<button data-act="tai">Lấy số mới nhất</button>' : ''}
  ${isQL() ? '<button data-tab="tk">Tài khoản (nhân viên, NCC)</button>' : ''}
  ${isQL() ? '<button data-tab="dm">Danh mục cây & kế hoạch năm</button>' : ''}
  ${isQL() ? `<button data-tab="rac">Thùng rác (${D.vuon.filter(v => v.xoa).length})</button>` : ''}
  ${installEvt ? '<button data-act="install">Cài app ra màn hình chính</button>' : '<button data-act="howinstall">Cách cài app ra màn hình chính</button>'}
  ${DEMO ? '<button data-act="net">Giả lập mất sóng / có sóng</button><button data-act="reset">Xóa hết, làm lại số demo</button>' : ''}
  ${S.doiTen ? `<div style="padding:6px 12px"><label for="tenmoi">Tên mới của bạn</label><input id="tenmoi" value="${esc(S.u.ten)}" autocomplete="off"><button class="btn" data-act="doiten" style="margin-top:6px">Lưu tên</button></div>` : '<button data-act="doitenmo">Đổi tên của tôi</button>'}
  <button data-act="logout">Đăng xuất</button>
  <p class="mut xs" style="margin:6px 12px">Phiên bản ${VER}</p></div>`;
}

/* ---------- Mùa vụ ---------- */
function pairs(){ const r = []; live().forEach(v => v.cay.forEach(c => r.push({v, c}))); return r; }
// Trạng thái mùa vụ (sếp chốt 22-12-2026): tự tính theo ngày thu, 3 trạng thái, mỗi trạng thái 1 màu.
const TT = {sap:['#e0b000','Sắp thu','#1b1b1b'], dang:['#1e8a45','Đang thu','#fff'], xong:['#e8772e','Đã thu xong','#1b1b1b']};
const ttCay = c => { const t = today(); return c.kt < t ? 'xong' : c.bd <= t ? 'dang' : 'sap'; };
// Nhiều loại cây cùng một chỗ: còn cây đang thu thì là đang thu, rồi tới sắp thu, hết mới là đã thu xong
const ttNhom = cay => { const T = cay.map(ttCay); return ['dang','sap','xong'].find(k => T.includes(k)) || 'xong'; };
const dmn = s => s && s.slice(0,4) !== today().slice(0,4) ? dmy(s) : dm(s);   // khác năm nay thì ghi cả năm cho khỏi nhầm
function ttGhi(c){
  const k = ttCay(c); if (k === 'xong') return `xong ngày ${dmn(c.kt)}`;
  if (k === 'sap') return `còn ${diff(c.bd)} ngày tới ngày thu`;
  const n = diff(c.kt); return n ? `còn thu được ${n} ngày` : 'hôm nay là ngày thu cuối';
}
// Tab lọc: Tất cả + 3 trạng thái. ds = trạng thái của từng dòng (để đếm), chon = đang chọn ('' = tất cả)
function nutMau(act, ds, chon){
  chon = chon || '';
  return `<div class="tts">${[['', ['#56665b','Tất cả','#fff']], ...Object.entries(TT)].map(([k,[m,t,ch]]) => `<button class="${chon === k ? 'on' : ''}" style="--m:${m};--ch:${ch}" data-act="${act}" data-v="${k}" aria-pressed="${chon === k}"><b>${k ? ds.filter(x => x === k).length : ds.length}</b>${t}</button>`).join('')}</div>`;
}
function card(v, c){
  const [mau, tenTT] = TT[ttCay(c)], con = ttCay(c) !== 'xong';
  const l = lech(c), dai = diffD(c.bd, c.kt);
  const lt = (con && l != null && Math.abs(l) > LECH ? `<span class="tag e">Cần kiểm lại: lệch ${Math.abs(l)} ngày</span> ` : '') + (con && dai > 183 ? `<span class="tag e">Cần kiểm lại: thu dài ${dai} ngày</span> ` : '')
    + (v.nccSua && !isNCC() ? '<span class="tag e">NCC vừa sửa</span>' : '');
  return `<button class="card" data-open="${esc(v.id)}" style="border-left:7px solid ${mau};background:linear-gradient(${mau}1f,${mau}1f),var(--card)"><div class="sm ttn"><i style="background:${mau}"></i>${tenTT} · ${ttGhi(c)}</div><div class="ct"><b>${esc(v.chu)}</b><span class="tag">${esc(c.loai)}</span></div>
  <div class="mut xs">${esc(v.vung)} · thu ${dmn(c.bd)} → ${dmn(c.kt)}</div>${lt ? `<div style="margin:4px 0">${lt}</div>` : ''}
  <div class="sm">Bán cho Việt Farm <b>${qty(c.loai, c.vf)}</b> <span class="mut">/ dự kiến ${qty(c.loai, c.sl)}${c.gia ? ` · ${fmt(c.gia)}đ/${unitOf(c.loai)}` : ''}</span></div></button>`;
}
// Lần lưu bị máy chủ từ chối: hiện dòng đỏ, giữ nguyên bản người nhập để mở lại lưu tiếp.
function vHong(id){
  const H = (D.hong || []).map((h, i) => ({...h, i})).filter(h => !id || h.id === id);
  if (!H.length) return '';
  return `<div class="box e"><b>${H.length} lần lưu chưa được Việt Farm nhận</b>${H.map(h => `<div style="margin-top:8px;border-top:1px solid rgba(0,0,0,.12);padding-top:6px">
    <b>${esc(h.chu)}</b> <span class="xs">· ${esc(h.t)}</span><br><span class="sm">${esc(h.tb)}</span>
    ${h.ghi.length ? `<br><span class="xs">Phần bạn đã sửa: ${h.ghi.map(esc).join('; ')}</span>` : ''}
    <div class="row" style="margin-top:6px"><button class="btn" data-act="honglai" data-i="${h.i}">Mở lại để lưu</button><button class="btn2" data-act="hongbo" data-i="${h.i}">Bỏ</button></div></div>`).join('')}</div>`;
}
function vSap(){
  const mv = S.mv || '', P = pairs(), K = P.map(p => ttCay(p.c));
  const xep = {dang:(a,b) => a.c.kt.localeCompare(b.c.kt), sap:(a,b) => a.c.bd.localeCompare(b.c.bd), xong:(a,b) => b.c.kt.localeCompare(a.c.kt)};
  const out = (mv ? [mv] : ['dang','sap','xong']).map(k => { const L = P.filter((p, i) => K[i] === k).sort(xep[k]);
    return L.length ? `<h2>${TT[k][1]} <span class="mut sm">(${L.length})</span></h2>` + L.map(p => card(p.v, p.c)).join('') : ''; }).join('');
  const ns = isNCC() ? 0 : live().filter(v => v.nccSua).length;
  const top = (ns ? `<button class="box w card" data-act="xemsua" style="text-align:left"><b>${ns} vườn nhà cung cấp vừa sửa</b><br><span class="xs">Bấm để xem và kiểm lại</span></button>` : '')
    + (!DEMO && D.q.length ? `<div class="box w sm">${D.q.length} thay đổi đang chờ gửi về Việt Farm. Có sóng app tự gửi, đừng xóa app.</div>` : '');
  const trong = mv && P.length ? `<div class="empty">Không có vườn nào ở trạng thái "${TT[mv][1]}".</div>`
    : `<div class="empty">Chưa có vườn nào. Bấm nút dưới để nhập vườn đầu tiên.<br><br><button class="btn" data-tab="them">${I.plus}Thêm vườn</button></div>`;
  return (P.length ? nutMau('ttsap', K, mv) : '') + vHong() + (mv ? '' : top + vNhacDB() + vHoiSo() + (isNCC() ? '' : '<button class="btn2" data-act="bantin" style="margin:0 0 12px">Bản tin tuần tới (ảnh gửi Zalo)</button>')) + (out || trong);
}

// Còn 7 ngày tới ngày thu mà hơn 7 ngày chưa ai kiểm số thì hỏi lại.
function vHoiSo(){
  const t = today(), t7 = addD(7), cu = addD(-7);
  const R = live().filter(v => canEdit(v) && (v.kiem || v.ngay) <= cu && v.cay.some(c => c.bd > t && c.bd <= t7));
  return R.length ? `<div class="box w"><b>${R.length} vườn sắp thu: số còn đúng không?</b>${R.map(v => `<div style="margin-top:8px;border-top:1px solid rgba(0,0,0,.12);padding-top:8px">
    <b>${esc(v.chu)}</b>${v.cay.filter(c => c.bd > t && c.bd <= t7).map(c => `<br><span class="sm">${esc(c.loai)} · thu ${dm(c.bd)} · bán cho VF ${qty(c.loai, c.vf)} / dự kiến ${qty(c.loai, c.sl)}</span>`).join('')}
    <div class="row" style="margin-top:6px"><button class="btn" data-act="vandung" data-id="${esc(v.id)}">Vẫn đúng</button><button class="btn2" data-act="edit" data-id="${esc(v.id)}">Sửa số</button></div></div>`).join('')}</div>` : '';
}
function vanDung(id){
  const v = vById(id); if (!v || !canEdit(v)) return;
  const cu = JSON.stringify(D);
  v.kiem = today(); (v.ls = v.ls || []).push({t:now(), ai:S.u.ten, ghi:['Xác nhận số vẫn đúng']});
  if (!push({act:'vandung', id})) { D = JSON.parse(cu); toast('Chưa lưu được. Thử lại.'); return; }
  render(); toast('Đã ghi: số vẫn đúng');
}

/* ---------- Bản tin tuần (ảnh gửi Zalo) ---------- */
// Chỉ có số tổng theo loại cây, không có tên chủ vườn, SĐT, giá.
let banTinAnh = null;
function banTin(){
  const P = pairs(), W = weekly(P, 2), w = W[1], nam = D.kh && D.kh.nam;
  const co = Object.entries(w.by).filter(e => e[1] >= 100).sort((a,b) => b[1] - a[1]);
  const dong = co.map(([k,x]) => [k, `${tan(x)} tấn`, `${new Set(P.filter(p => p.c.loai === k && p.c.bd <= w.e && p.c.kt >= w.s).map(p => p.v.id)).size} vườn`]);
  const het = D.kh ? thieuRows(W, 'ALL')[1].rows.filter(r => r.t >= 100).sort((a,b) => b.t - a.t) : [], thieu = het.slice(0, 12);
  const L = [['h', 'Hàng vườn dự kiến bán cho Việt Farm']];
  if (dong.length) dong.forEach(d => L.push(['d', d[0], d[1], d[2]])); else L.push(['m', 'Chưa có vườn nào thu trong tuần này.']);
  if (D.kh) { L.push(['h', 'Còn thiếu so kế hoạch (cả 2 miền)']);
    if (thieu.length) thieu.forEach(r => L.push(['r', r.x, `${tan(r.t)} tấn`, `KH ${tan(r.k)}`])); else L.push(['m', 'Không thiếu món nào.']);
    if (het.length > thieu.length) L.push(['m', `Còn ${het.length - thieu.length} món thiếu ít hơn, xem trong app.`]);
    if (+w.e.slice(0,4) > nam) L.push(['m', `Chưa có kế hoạch năm ${nam + 1}: tạm dùng kế hoạch ${nam}.`]); }
  L.push(['m', `Số ước tính từ vườn đã khảo sát, lập ${now()}.`]);
  if (D.kh && D.kh.gia) L.push(['m', 'BẢN THỬ: kế hoạch là số giả.']);
  const cv = document.createElement('canvas'), W0 = 1080, cao = k => k === 'h' ? 96 : 62;
  cv.width = W0; cv.height = 210 + L.reduce((s,x) => s + cao(x[0]), 0) + 40;
  const g = cv.getContext('2d'), chu = (t, x, y, f, mau, can, rong) => { g.font = f + " 'Be Vietnam Pro',system-ui,sans-serif"; g.fillStyle = mau; g.textAlign = can || 'left'; g.fillText(t, x, y, rong); };
  g.fillStyle = '#fff'; g.fillRect(0, 0, W0, cv.height); g.fillStyle = '#1e6b3a'; g.fillRect(0, 0, W0, 170);
  chu('VIỆT FARM', 48, 68, '600 34px', '#d8efe0'); chu(`Hàng sắp thu tuần ${dm(w.s)} – ${dm(w.e)}`, 48, 132, '600 52px', '#fff', 'left', 984);
  let y = 200;
  L.forEach(([k, a, b, c]) => { const h = cao(k);
    if (k === 'h') chu(a, 48, y + 66, '600 38px', '#15201a');
    else if (k === 'm') chu(a, 48, y + 42, '400 30px', '#56665b', 'left', 984);
    else { g.fillStyle = '#d9e2d8'; g.fillRect(48, y + h - 1, 984, 1); chu(a, 48, y + 42, '400 34px', '#15201a', 'left', 500); chu(b, 800, y + 42, '600 34px', k === 'r' ? '#b42318' : '#1e6b3a', 'right'); chu(c, 1032, y + 42, '400 28px', '#56665b', 'right', 200); }
    y += h; });
  banTinAnh = {cv, ten:`ban-tin-tuan-${w.s}.png`};
  const url = cv.toDataURL('image/png'), o = document.createElement('div');
  o.id = 'bantin'; o.style.cssText = 'position:fixed;inset:0;background:var(--bg);z-index:2500;overflow:auto;padding:12px';
  o.innerHTML = `<div style="max-width:560px;margin:0 auto"><div class="row" style="margin-bottom:10px"><button class="btn" data-act="bantingui">Gửi / tải ảnh</button><button class="btn2" data-act="bantindong">Đóng</button></div><img src="${url}" alt="Bản tin tuần" style="width:100%;border:1px solid var(--line);border-radius:10px"></div>`;
  document.body.appendChild(o);
}
function guiBanTin(){
  if (!banTinAnh) return;
  banTinAnh.cv.toBlob(b => {
    const f = new File([b], banTinAnh.ten, {type:'image/png'});
    if (navigator.canShare && navigator.canShare({files:[f]})) navigator.share({files:[f]}).catch(() => {});
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = banTinAnh.ten; a.click(); }
  }, 'image/png');
}

/* ---------- Thùng rác (chỉ quản lý) ---------- */
function vRac(){
  const R = D.vuon.filter(v => v.xoa);
  if (!R.length) return '<p class="empty">Thùng rác trống.</p>';
  return `<p class="mut sm">Vườn đã xóa không hiện trong danh sách, báo cáo, bản đồ. Bấm vào để khôi phục hoặc xóa hẳn.</p>` +
    R.map(v => `<button class="card" data-open="${esc(v.id)}"><div class="ct"><b>${esc(v.chu)}</b><span class="tag o">${esc(v.cay.map(c => c.loai).join(', '))}</span></div>
    <div class="mut xs">${esc(v.vung)} · xóa bởi ${esc(v.xoa.ai)} lúc ${esc(v.xoa.t)}</div></button>`).join('');
}
function delAct(t, v){
  const a = t.dataset.act;
  if (a !== 'khoiphuc' && !t.dataset.sure) { t.dataset.sure = 1; t.textContent = a === 'xoahan' ? 'Bấm lần nữa: xóa hẳn, không lấy lại được' : 'Bấm lần nữa để xóa vườn này'; setTimeout(() => { if (t.isConnected) { delete t.dataset.sure; t.textContent = a === 'xoahan' ? 'Xóa hẳn' : 'Xóa vườn'; } }, 5000); return; }
  if (a === 'xoa') { v.xoa = {ai:S.u.ten, t:now()}; v.ls.push({t:now(), ai:S.u.ten, ghi:['Xóa vườn (vào thùng rác)']}); toast('Đã xóa vườn. Quản lý khôi phục được trong Thùng rác.', 4500); S.open = null; if (S.tab === 'them') S.tab = 'loc'; }
  else if (a === 'khoiphuc') { delete v.xoa; v.ls.push({t:now(), ai:S.u.ten, ghi:['Khôi phục vườn từ thùng rác']}); toast('Đã khôi phục vườn'); }
  else if (a === 'xoahan') { D.vuon = D.vuon.filter(x => x !== v); toast('Đã xóa hẳn vườn'); S.open = null; S.tab = 'rac'; }
  if (!push({act:a, id:v.id})) { load(); toast('Chưa lưu được. Thử lại.'); }
  render(); window.scrollTo(0,0);
}

/* ---------- Chi tiết vườn ---------- */
function vDetail(v){
  const map = `https://www.google.com/maps/dir/?api=1&destination=${v.lat},${v.lng}`;
  if (v.xoa) return `<div class="box e"><b>Vườn này đang trong thùng rác</b><br>Xóa bởi ${esc(v.xoa.ai)} lúc ${esc(v.xoa.t)}</div>
    <div class="row" style="margin-bottom:14px"><button class="btn" data-act="khoiphuc" data-id="${esc(v.id)}">Khôi phục</button><button class="btn2 dang" data-act="xoahan" data-id="${esc(v.id)}">Xóa hẳn</button></div>` + vInfo(v, map);
  const sua = v.nccSua && !isNCC() ? `<div class="box w"><b>Nhà cung cấp vừa sửa</b> lúc ${esc(v.nccSua.t)}. Xem phần Lịch sử cập nhật bên dưới.<button class="btn2" data-act="daxem" data-id="${esc(v.id)}" style="margin-top:8px">Đã xem, bỏ dấu</button></div>` : '';
  return vHong(v.id) + sua + vInfo(v, map) + (canDel(v) ? `<div style="height:22px"></div><button class="btn2 dang" data-act="xoa" data-id="${esc(v.id)}">Xóa vườn</button><p class="mut xs">Xóa nhầm: quản lý khôi phục được trong Thùng rác.</p>` : '');
}
function vInfo(v, map){
  return `<dl class="kv"><dt>Chủ vườn</dt><dd><b>${esc(v.chu)}</b></dd>
  <dt>Điện thoại</dt><dd>${v.sdt ? `<a href="tel:${esc(v.sdt.replace(/[\s.\-]/g,''))}" style="color:var(--gt);font-weight:600">${esc(v.sdt)}</a>` : v.nosdt ? 'Bảo mật SĐT' : '—'}</dd>
  <dt>Vùng</dt><dd>${esc(v.vung)}</dd><dt>Địa chỉ</dt><dd>${esc([v.xa, v.tinh].filter(Boolean).join(', ')) || '—'}</dd>
  <dt>Diện tích</dt><dd>${v.dt ? esc(String(v.dt).replace('.', ',')) + ' ha' : '—'}</dd>
  <dt>Tọa độ</dt><dd>${v.lat}, ${v.lng} <span class="mut">(${srcTxt(v)})</span></dd>
  ${v.ncc ? `<dt>Nhà cung cấp</dt><dd>${esc(v.ncc)}</dd>` : ''}
  <dt>Người nhập</dt><dd>${esc(v.nv)} · ${dmy(v.ngay)}</dd></dl>
  <div class="row" style="margin:14px 0"><a class="btn2" href="${map}" target="_blank" rel="noopener">${I.route}Chỉ đường</a>
  ${canEdit(v) ? `<button class="btn" data-act="edit" data-id="${esc(v.id)}">${I.edit}Cập nhật</button>` : ''}</div>
  ${canEdit(v) ? '' : '<p class="mut xs">Vườn này do người khác nhập nên quản lý/người đó mới sửa được.</p>'}
  ${v.anh.length ? `<h2>Ảnh vườn</h2><div class="ph">${v.anh.map(a => `<div><img src="${esc(anhSrc(a))}" alt="Ảnh vườn" loading="lazy" referrerpolicy="no-referrer"></div>`).join('')}</div>` : ''}
  <h2>Cây trồng (${v.cay.length})</h2>
  ${v.cay.map(c => `<div class="crop" style="border-left-color:${TT[ttCay(c)][0]}"><div class="ct"><b>${esc(c.loai)}</b><span class="tag">${dmn(c.bd)} → ${dmn(c.kt)}</span></div>
    <div class="sm ttn"><i style="background:${TT[ttCay(c)][0]}"></i>${TT[ttCay(c)][1]} · ${ttGhi(c)}</div>
    <dl class="kv" style="margin-top:8px">${CFx().filter(f => f.show !== false && c[f.k] !== '' && c[f.k] != null && c[f.k] !== 0)
      .map(f => `<dt>${esc(f.ng || f.t)}</dt><dd>${f.k === 'vf' ? `<b>${showVal(f, c[f.k], c.loai)}</b>` : showVal(f, c[f.k], c.loai)}</dd>`).join('')}</dl>
    ${c.lat != null ? `<p class="sm" style="margin:8px 0 0"><b>Định vị riêng:</b> ${c.lat}, ${c.lng} <span class="mut">(${srcTxt(c)}${cachVuon(v, c)})</span></p><a class="btn2" style="margin-top:8px" href="https://www.google.com/maps/dir/?api=1&destination=${c.lat},${c.lng}" target="_blank" rel="noopener">${I.route}Chỉ đường tới cây này</a>` : ''}
    ${c.nt ? `<p class="sm" style="margin:8px 0 0">${dkText(c)}</p>` : ''}</div>`).join('')}
  <h2>Lịch sử cập nhật</h2>
  ${(() => { const H = v.ls.map(h => ({...h, L:[...(h.ghi || []), ...(isNCC() ? [] : (h.noi || []).map(x => x + ' (nội bộ)'))]})).filter(h => h.L.length);
    return H.length ? H.reverse().map(h => `<div class="hist"><b>${esc(h.ai)}</b> <span class="mut">· ${esc(h.t)}</span><br>${h.L.map(esc).join('<br>')}</div>`).join('') : `<p class="mut sm">Nhập lần đầu ${dmy(v.ngay)} bởi ${esc(v.nv)}, chưa sửa lần nào.</p>`; })()}`;
}

/* ---------- CÁC Ô NHẬP CỦA MỖI LOẠI CÂY ----------
   Muốn thêm/bớt/đổi tên ô: sửa ở đây. Form nhập, trang chi tiết, lịch sử sửa và file Excel tự theo.
   k: mã ô (không đổi sau khi đã có dữ liệu) · t: tên hiện trên form · ng: tên ngắn ở trang chi tiết
   type: cay (chọn loại cây) | date | num | sel (chọn từ opts) | text | area (ô ghi chú dài)
   req: bắt buộc · half: nằm nửa dòng (2 ô cạnh nhau) · unit: đơn vị hiển thị · show:false = không hiện ở chi tiết
   noi: ô nội bộ Việt Farm, NCC không thấy, không sửa (máy chủ cũng giấu đi) */
const CF = [
  {k:'loai', t:'Loại cây', type:'cay', req:1, show:false},
  {k:'nt',  t:'Ngày trồng', type:'date', dk:1},
  {k:'bd',  t:'Bắt đầu thu', type:'date', req:1, half:1},
  {k:'kt',  t:'Kết thúc thu', type:'date', req:1, half:1},
  {k:'sl',  t:'Sản lượng dự kiến (kg)', ng:'Dự kiến', type:'num', req:1, half:1, unit:'kg'},
  {k:'vf',  t:'Bán cho Việt Farm (kg)', ng:'Bán cho VF', type:'num', req:1, half:1, unit:'kg'},
  {k:'gia', t:'Giá muốn bán (đ/kg)', ng:'Giá muốn bán', type:'num', half:1, unit:'đ/kg'},
  {k:'goc', t:'Số gốc', type:'num', half:1},
  {k:'ban', t:'Đang bán cho', type:'text', half:1, ph:'Thương lái, vựa…'},
  {k:'gc',  t:'Ghi chú', type:'area'},
  {k:'cl',  t:'Chất lượng (VF đánh giá)', ng:'Chất lượng (VF)', type:'sel', opts:CL, half:1, blank:'Chưa đánh giá', noi:1},
  {k:'gcvf', t:'Ghi chú nội bộ VF', ng:'Ghi chú nội bộ', type:'area', noi:1}
];
const CFx = () => CF.filter(f => !(f.noi && isNCC()));   // các ô người đang dùng được thấy
/* ---------- Ngày thu dự kiến theo ngày trồng ---------- */
// Danh mục của một loại cây; chưa có mã hàng thì lấy mã trong danh sách sản phẩm (nếu quản lý đã tải file có mã)
const dmOf = loai => { const d = (D.dm && D.dm[loai]) || {}; if (d.ma) return d; const p = (D.sp || []).find(x => x.ten === loai); return p && p.ma ? {...d, ma:p.ma} : d; };
function duKien(c){
  const d = dmOf(c.loai); if (!c.nt || !(+d.td > 0)) return null;
  const s = pd(c.nt); s.setDate(s.getDate() + +d.td);
  const e = new Date(s); e.setDate(e.getDate() + Math.max(0, (+d.tk || 1) - 1));
  return {bd:ymd(s), kt:ymd(e), tam:!!d.tam};
}
// Số ngày NCC báo bắt đầu thu lệch so với dự kiến: dương = báo trễ hơn, âm = báo sớm hơn.
function lech(c){ const k = duKien(c); return k && c.bd ? diffD(k.bd, c.bd) : null; }
function dkText(c){
  if (!c.loai) return '';
  if (!c.nt) return 'Nhập ngày trồng để app tự tính ngày thu dự kiến.';
  const k = duKien(c);
  if (!k) return isNCC() ? '' : `${esc(c.loai)} chưa có số ngày từ trồng đến thu (quản lý thêm trong menu → Danh mục cây).`;
  const l = lech(c);
  return `Thu dự kiến theo ngày trồng: <b>${dm(k.bd)} → ${dm(k.kt)}</b>${k.tam ? ' <span class="mut">(số ngày tạm)</span>' : ''}` +
    (l == null ? '' : Math.abs(l) > LECH ? `<br><b class="red">NCC báo ${l > 0 ? 'trễ' : 'sớm'} hơn dự kiến ${Math.abs(l)} ngày, nên hỏi lại</b>` : ` · <span class="gr">khớp (lệch ${Math.abs(l)} ngày)</span>`);
}
function srcTxt(v){ return v.ss != null ? `GPS, sai số ${v.ss} m` : v.src === 'bd' ? 'chọn trên bản đồ' : v.src === 'gan' ? 'GẦN ĐÚNG theo địa chỉ, cần kiểm trên bản đồ' : 'nhập tọa độ / link'; }

function showVal(f, x, loai){
  if (f.type === 'date') return dmy(x);
  const u = unitOf(loai), un = f.unit === 'kg' ? u : f.unit === 'đ/kg' ? 'đ/' + u : f.unit;
  if (f.type === 'num') return `${fmt(x)}${un ? ' ' + un : ''}${un === 'kg' ? ` (${tan(x)} tấn)` : ''}`;
  return esc(x);
}
const blankCay = () => Object.fromEntries(CF.map(f => [f.k, (f.noi && isNCC()) ? '' : (f.def || '')]));
function newF(){ S.pick = false; S.lt = 'v'; S.locAlt = null; return {id:null, ncc:'', chu:'', sdt:'', dt:'', vung:'', xa:'', tinh:'', lat:null, lng:null, ss:null, anh:[], cay:[blankCay()]}; }
// Khung ghi vị trí, dùng chung cho vườn (k = 'v') và cho từng cây ở chỗ khác (k = số thứ tự cây). S.lt = khung đang dò GPS / chọn bản đồ.
const dich = () => (S.lt !== 'v' && S.F.cay[+S.lt]) || S.F;
const khungLt = () => $(S.lt === 'v' ? '#gps' : '#gps_' + S.lt);
function locBox(T, k){
  const vuon = k === 'v', act = S.lt === k, g = act && S.gps, K = `data-k="${k}"`, cho = vuon ? 'vườn' : 'trồng cây này';
  // Cách khác: dán tọa độ / link Google Maps, hoặc chạm chọn trên bản đồ (khi không đứng ở vườn).
  const alt = `<details class="alt" ${S.locAlt === k ? 'open' : ''}><summary data-act="altloc" ${K}>Không đứng ở ${vuon ? 'vườn' : 'đó'}? Nhập vị trí cách khác</summary>
    <label for="llin_${k}">Dán tọa độ hoặc link định vị (Google Maps)</label>
    <div class="row" style="align-items:end"><div><input id="llin_${k}" placeholder="vd 11.9404, 108.4583 hoặc link" autocomplete="off"></div>
    <div style="flex:0 0 auto"><button class="btn2" data-act="lluse" ${K} style="min-height:46px;margin:0">Dùng</button></div></div>
    <div id="llerr_${k}"></div>
    <p class="mut xs">NCC gửi vị trí qua Zalo / Google Maps: chép tọa độ hoặc link rồi dán vào ô trên.</p>
    <button class="btn2" data-act="pick" ${K}>${I.pin}Chọn trên bản đồ</button></details>`;
  if (act && S.pick) return `<div class="box w">Chạm lên bản đồ vào đúng chỗ ${cho} (bấm "Vệ tinh" để thấy ruộng, vườn).</div><div id="pickmap"></div>
    <div class="row"><button class="btn2" data-act="pickno">Hủy</button><button class="btn" data-act="pickok">Dùng điểm này</button></div>`;
  if (g) return `<div class="box ${g.acc == null ? 'w' : g.acc <= 30 ? 'ok' : 'w'}">${g.acc == null ? 'Đang dò vị trí… đứng yên chỗ thoáng, ra khỏi mái che' : `Sai số hiện tại <b>${Math.round(g.acc)} m</b>${g.acc > 30 ? ' — chưa đủ chính xác, chờ thêm' : ' — tốt'}`}</div>
    <div class="row"><button class="btn2" data-act="gpsstop">Hủy</button>${g.acc != null ? `<button class="btn" data-act="gpsuse">Dùng vị trí này</button>` : ''}</div>`;
  if (T.lat != null) return `<div class="box ${T.src === 'gan' ? 'w' : 'ok'}"><b>Đã ghi vị trí</b> · ${srcTxt(T)}<br><span class="xs">${T.lat}, ${T.lng}${vuon ? (T.xa || T.tinh ? ' · ' + esc([T.xa, T.tinh].filter(Boolean).join(', ')) : '') : cachVuon(S.F, T)}</span></div>
    <button class="btn2" data-act="gps" ${K}>${I.pin}Lấy lại vị trí bằng GPS</button>${alt}`;
  return `<button class="btn gpsbtn" data-act="gps" ${K}>${I.pin}${vuon ? 'Lấy vị trí tại vườn (GPS)' : 'Lấy vị trí cây này (GPS)'}</button><p class="mut xs">Đứng ${vuon ? 'trong vườn' : 'ở chỗ trồng cây này'} rồi bấm. Lần đầu Chrome hỏi quyền vị trí: chọn <b>Cho phép</b>.</p>${alt}`;
}
function cachVuon(v, c){
  if (v.lat == null) return '';
  const m = Math.hypot(v.lat - c.lat, (v.lng - c.lng) * Math.cos(c.lat * Math.PI / 180)) * 111000;
  return ` · cách vị trí vườn ${m < 1000 ? Math.round(m / 10) * 10 + ' m' : (m / 1000).toFixed(1).replace('.', ',') + ' km'}`;
}
// Mỗi loại cây: mặc định dùng vị trí vườn, ở chỗ khác thì ghi định vị riêng
function cropLoc(c, i){
  if (c.rieng || c.lat != null) return `<label>Định vị riêng của cây này</label><div id="gps_${i}">${locBox(c, String(i))}</div><button class="btn2" data-act="caychung" data-i="${i}">Bỏ định vị riêng, dùng vị trí vườn</button>`;
  return `<button class="btn2" data-act="caykhac" data-i="${i}" style="margin-top:12px">${I.pin}Cây này ở chỗ khác</button><p class="mut xs" style="margin:4px 0 0">Trồng cùng chỗ với vườn thì khỏi bấm.</p>`;
}
/* ---------- Ô ngày kiểu Việt Nam ---------- */
// Ô ngày có sẵn của trình duyệt hiện theo ngôn ngữ máy (máy tiếng Anh ra tháng/ngày/năm), nên dùng ô chữ dd/mm/yyyy + nút lịch.
function ngayVN(s){
  s = String(s || '').trim();
  const m = s.match(/^(\d{1,2})\s*[\/.\-\s]\s*(\d{1,2})\s*[\/.\-\s]\s*(\d{4}|\d{2})$/) || s.match(/^(\d{2})(\d{2})(\d{4})$/); if (!m) return '';
  const y = m[3].length === 2 ? 2000 + +m[3] : +m[3], d = new Date(y, m[2] - 1, +m[1]);
  return y >= 2000 && y <= 2099 && d.getMonth() === m[2] - 1 && d.getDate() === +m[1] ? ymd(d) : '';
}
const docNgay = (iso, tho) => iso ? `= ngày ${+iso.slice(8)} tháng ${+iso.slice(5,7)} năm ${iso.slice(0,4)}` : tho ? '<span class="red">Ngày chưa đúng, gõ ngày/tháng/năm</span>' : '';
function oNgay(lab, id, key, iso, tho){
  return lab + `<div class="dw"><input id="${id}" class="dt" data-d="${key}" inputmode="numeric" maxlength="10" placeholder="dd/mm/yyyy" autocomplete="off" value="${esc(iso ? dmy(iso) : tho || '')}"><span class="dic">${I.cal}</span><input type="date" class="dp" data-dp="${key}" value="${esc(iso)}" tabindex="-1" aria-label="Mở lịch"><input type="hidden" data-c="${key}" value="${esc(iso)}"></div><p class="xs mut dg" data-dg="${key}">${docNgay(iso, tho)}</p>`;
}
// Ghi ngày vừa gõ / vừa chọn vào form. hien = viết lại ô chữ (khi chọn từ lịch)
function ghiNgay(key, iso, tho, hien){
  const [i, k] = key.split(':'), c = S.F && S.F.cay[+i]; if (!c) return;
  const e = $(`[data-d="${key}"]`), h = $(`[data-c="${key}"]`), g = $(`[data-dg="${key}"]`), p = $(`[data-dp="${key}"]`);
  if (h) h.value = iso; if (p) p.value = iso; if (hien && e && iso) e.value = dmy(iso);
  if (e && iso) e.classList.remove('bad');
  c.tho = {...c.tho, [k]:iso ? '' : tho}; c[k] = iso;
  if (g) g.innerHTML = docNgay(iso, tho.length >= 10 || hien ? tho : '');
  updDk(i);
}
function vForm(){
  if (!S.F) S.F = newF();
  const F = S.F;
  return `${F.id && S.hoiSua ? `<div class="box w"><b>Bạn đang sửa dở vườn "${esc(F.chu)}", chưa lưu.</b><br>Muốn giữ phần sửa: kéo xuống bấm "Lưu vườn".<button class="btn2 dang" data-act="bosua" style="margin-top:8px">Bỏ phần sửa, nhập vườn mới</button></div>` : ''}<div id="ferr"></div>${F.goiY && F.goiY.length ? `<div class="box w"><b>Đây là số mới nhất trên máy chủ.</b> Lúc trước bạn đã sửa (chưa được lưu):<br>${F.goiY.map(esc).join('<br>')}<br>Sửa lại các ô đó rồi bấm Lưu vườn.</div>` : ''}
  <h2>1. Vị trí</h2><div id="gps">${locBox(F, 'v')}</div>
  <label for="f_vung">Vùng *</label><select id="f_vung" data-f="vung"><option value="">— Chọn vùng —</option>${D.vung.map(x => `<option ${x.ten === F.vung ? 'selected' : ''}>${esc(x.ten)}</option>`).join('')}</select>
  <div class="row"><div><label for="f_xa">Xã / phường</label><input id="f_xa" data-f="xa" value="${esc(F.xa)}"></div><div><label for="f_tinh">Tỉnh</label><input id="f_tinh" data-f="tinh" value="${esc(F.tinh)}"></div></div>
  <h2>2. Chủ vườn</h2>
  ${!isNCC() && nccList().length ? `<label for="f_ncc">Thuộc nhà cung cấp (nếu có)</label><select id="f_ncc" data-f="ncc"><option value="">— Không thuộc NCC nào —</option>${nccList().map(n => `<option ${n.ten === F.ncc ? 'selected' : ''}>${esc(n.ten)}</option>`).join('')}</select>
  <p class="mut xs" style="margin:2px 0 0">Chọn NCC thì NCC đó thấy và cập nhật được vườn này.</p>` : ''}
  <label for="f_chu">Tên chủ vườn *</label><input id="f_chu" data-f="chu" value="${esc(F.chu)}" autocomplete="off">
  <div class="row"><div><label for="f_sdt">Số điện thoại</label><input id="f_sdt" data-f="sdt" type="tel" inputmode="tel" value="${esc(F.nosdt ? '' : F.sdt)}" ${F.nosdt ? 'disabled placeholder="Bảo mật SĐT"' : ''}></div>
  <div><label for="f_dt">Diện tích (ha)</label><input id="f_dt" data-f="dt" inputmode="decimal" value="${esc(F.dt)}" placeholder="1,5"></div></div>
  <label class="chk"><input type="checkbox" id="f_nosdt" ${F.nosdt ? 'checked' : ''}>Bảo mật SĐT</label>
  <label>Ảnh vườn (tối đa 6)</label>
  <div class="ph">${F.anh.map((a,i) => `<div><img src="${esc(anhSrc(a))}" alt="Ảnh ${i+1}" referrerpolicy="no-referrer"><button data-act="delimg" data-i="${i}" aria-label="Xóa ảnh">×</button></div>`).join('')}</div>
  ${F.anh.length < 6 ? `<div class="row"><label class="btn2" style="margin:0">${I.cam}Chụp ảnh<input type="file" accept="image/*" capture="environment" data-img hidden></label>
  <label class="btn2" style="margin:0">${I.img}Chọn ảnh<input type="file" accept="image/*" multiple data-img hidden></label></div>` : ''}
  <h2>3. Cây trồng</h2>
  ${F.cay.map((c,i) => vCropForm(c,i)).join('')}
  <button class="btn2" data-act="addcay">${I.plus}Thêm loại cây</button>
  <div style="height:18px"></div>
  <button class="btn" data-act="savef" style="min-height:54px;font-size:17px">Lưu vườn</button>
  <div style="height:10px"></div>
  ${F.id ? '<button class="btn2" data-act="cancelf">Hủy sửa</button>' : (hasDraft(F) ? '<button class="btn2 dang" data-act="clearf">Bỏ phần đang nhập</button>' : '')}`;
}
function vCropForm(c, i){
  const n = S.F.cay.length;
  return `<div class="crop" id="crop${i}"><div class="ct"><b>Cây ${i+1}${c.loai ? ': ' + esc(c.loai) : ''}</b>${n > 1 ? `<button class="x" data-act="delcay" data-i="${i}">Xóa cây này</button>` : ''}</div>
  ${cropFields(c, i)}</div>`;
}
// Đọc lại số vừa gõ, để thấy ngay nếu gõ nhầm kg với tấn
function docSo(x, u){
  const n = num(x); if (!(n > 0)) return '';
  return `= ${n.toLocaleString('vi-VN')} ${u}${u === 'kg' && n >= 100 ? ` (${tan(n)} tấn)` : ''}`;
}
// Gỡ dấu các ô đang hiện trước khi vẽ lại, để render() không chép số cũ trên màn hình đè vào S.F mới
function boForm(){ $$('[data-f],[data-c]').forEach(e => { e.removeAttribute('data-f'); e.removeAttribute('data-c'); }); }
// Mở một vườn vào form sửa: nhớ bản lúc mở, để biết có người khác sửa trong lúc mình đang sửa
function formTu(v){
  S.pick = false; S.lt = 'v'; S.locAlt = null;
  return JSON.parse(JSON.stringify({id:v.id, sua0:v.sua || 0, v0:{...v, ls:[]}, ncc:v.ncc || '', chu:v.chu, sdt:v.sdt, nosdt:!!v.nosdt, dt:String(v.dt ?? '').replace('.', ','), vung:v.vung, xa:v.xa, tinh:v.tinh, lat:v.lat, lng:v.lng, ss:v.ss, src:v.src, anh:v.anh, cay:v.cay.map(c => ({...blankCay(), ...c}))}));
}
// Số liệu sẽ lưu, lấy từ form
function baseTu(F, old){
  const cay = F.cay.map(c => ({...Object.fromEntries(CF.map(f => [f.k, f.type === 'num' ? num(c[f.k]) : (c[f.k] ?? '')])), lat:c.lat ?? null, lng:c.lng ?? null, ss:c.lat == null ? null : c.ss ?? null, src:c.lat == null ? '' : c.src || ''}));
  return {ncc:isNCC() ? S.u.ten : old && !isQL() && old.nv !== S.u.ten ? old.ncc || '' : (F.ncc || ''), chu:F.chu, sdt:F.nosdt ? '' : F.sdt, nosdt:!!F.nosdt, dt:numDec(F.dt) || '', vung:F.vung, xa:F.xa, tinh:F.tinh, lat:F.lat, lng:F.lng, ss:F.ss, src:F.src || (F.ss != null ? 'gps' : ''), anh:F.anh, cay};
}
const dangSua = F => !!(F && F.id && (!F.v0 || changes(F.v0, baseTu(F, F.v0)).flat().length));
function fieldHtml(f, c, i){
  const id = `c${i}_${f.k}`, a = `id="${id}" data-c="${i}:${f.k}"`, val = c[f.k] ?? '';
  const u = unitOf(c.loai), tt = f.t.replace('(kg)', `(${u})`).replace('đ/kg', 'đ/' + u);
  const lab = `<label for="${id}${f.type === 'cay' ? 'q' : ''}">${esc(tt)}${f.req ? ' *' : ''}</label>`;
  const sel = (list, blank) => `<select ${a}>${blank ? `<option value="">${blank}</option>` : ''}${list.map(x => `<option ${x === val ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>`;
  // Loại cây: gõ vài chữ (có dấu hay không đều được) rồi chạm chọn trong danh sách hiện ra
  if (f.type === 'cay') return lab + `<input type="hidden" ${a} value="${esc(val)}"><input id="${id}q" class="cq" data-cq="${i}" value="${esc(val)}" placeholder="Gõ tên để tìm, vd: ca chua" autocomplete="off" autocorrect="off" spellcheck="false"><div class="cqo" id="cqo${i}" hidden></div>`;
  if (f.type === 'sel') return lab + sel(f.opts, f.blank || '');
  if (f.type === 'date') return oNgay(lab, id, `${i}:${f.k}`, val, c.tho && c.tho[f.k]);
  if (f.type === 'num') return lab + `<input inputmode="numeric" ${a} value="${esc(val === 0 && !f.req ? '' : val)}">` + (f.unit === 'kg' ? `<p class="xs mut" id="v${i}_${f.k}" style="margin:2px 0 0">${docSo(val, u)}</p>` : '');
  if (f.type === 'area') return lab + `<textarea ${a}>${esc(val)}</textarea>`;
  return lab + `<input ${a} value="${esc(val)}"${f.ph ? ` placeholder="${esc(f.ph)}"` : ''}>`;
}
function cropFields(c, i){
  let h = '', pend = null;
  let noi = false;
  CFx().forEach(f => {
    if (f.noi && !noi) { noi = true; if (pend) { h += `<div class="row"><div>${pend}</div><div></div></div>`; pend = null; } h += '<p class="noi">Đánh giá nội bộ Việt Farm (nhà cung cấp không thấy)</p>'; }
    const x = fieldHtml(f, c, i);
    if (f.half) { if (pend) { h += `<div class="row"><div>${pend}</div><div>${x}</div></div>`; pend = null; } else pend = x; }
    else { if (pend) { h += `<div class="row"><div>${pend}</div><div></div></div>`; pend = null; } h += x; if (f.type === 'cay') h += cropLoc(c, i); if (f.dk) h += `<p class="xs dk" id="dk${i}">${dkText(c)}</p>`; }
  });
  if (pend) h += `<div class="row"><div>${pend}</div><div></div></div>`;
  return h;
}
function sync(){
  const F = S.F; if (!F) return;
  $$('[data-f]').forEach(e => F[e.dataset.f] = e.value.trim());
  $$('[data-c]').forEach(e => { const [i,k] = e.dataset.c.split(':'); if (F.cay[i]) F.cay[i][k] = e.value.trim(); });
}
function validate(){
  const F = S.F, er = [];
  $$('.bad').forEach(e => e.classList.remove('bad'));
  const bad = sel => { const e = $(sel); if (e) e.classList.add('bad'); };
  if (F.lat == null) er.push('Chưa có vị trí vườn (lấy GPS, dán tọa độ hoặc chọn trên bản đồ)');
  if (!F.vung) { er.push('Chưa chọn vùng'); bad('#f_vung'); }
  if (!F.chu) { er.push('Chưa nhập tên chủ vườn'); bad('#f_chu'); }
  if (!F.nosdt && F.sdt) {
    const d = F.sdt.replace(/[\s.\-]/g, '');
    if (!/^\+?\d+$/.test(d)) { er.push("Số điện thoại chỉ gồm số. Muốn giấu số thì tích ô \"Bảo mật SĐT\"."); bad('#f_sdt'); }
    else if (d.replace('+84', '0').length < 10 || d.length > 12) { er.push('Số điện thoại thiếu hoặc thừa số (số di động có 10 số).'); bad('#f_sdt'); }
  }
  if (F.dt && !(numDec(F.dt) > 0)) { er.push('Diện tích không đúng (ví dụ: 1,5)'); bad('#f_dt'); }
  else if (numDec(F.dt) > 500) { er.push(`Diện tích ${F.dt} ha lớn bất thường, kiểm tra lại (ví dụ 1,5 ha)`); bad('#f_dt'); }
  F.cay.forEach((c,i) => {
    const t = `Cây ${i+1}`, b = k => bad(`[data-d="${i}:${k}"],[data-c="${i}:${k}"]`);
    const sai = CF.filter(f => f.type === 'date' && !c[f.k] && c.tho && c.tho[f.k]); sai.forEach(f => { er.push(`${t}: ${f.t.toLowerCase()} "${c.tho[f.k]}" không đúng. Gõ ngày/tháng/năm, ví dụ 25/12/2026`); b(f.k); });
    if (c.rieng && c.lat == null) er.push(`${t}: đã chọn "ở chỗ khác" nhưng chưa ghi định vị. Ghi định vị, hoặc bấm "Bỏ định vị riêng"`);
    const goc = F.id && vById(F.id) ? vById(F.id).cay.map(x => x.loai) : [];
    if (!c.loai) { er.push(`${t}: chưa chọn loại cây (gõ tên rồi chạm chọn trong danh sách)`); b('loai'); bad(`#c${i}_loaiq`); }
    else if (!cayChon().includes(c.loai) && !goc.includes(c.loai)) { er.push(`${t}: "${c.loai}" không có trong danh sách, chọn lại`); bad(`#c${i}_loaiq`); }
    if (!c.bd && !sai.some(f => f.k === 'bd')) { er.push(`${t}: chưa nhập ngày bắt đầu thu`); b('bd'); }
    if (!c.kt && !sai.some(f => f.k === 'kt')) { er.push(`${t}: chưa nhập ngày kết thúc thu`); b('kt'); }
    if (c.bd && c.kt && c.kt < c.bd) { er.push(`${t}: ngày kết thúc trước ngày bắt đầu`); b('kt'); }
    if (c.nt && c.bd && c.nt >= c.bd) { er.push(`${t}: ngày trồng phải trước ngày bắt đầu thu`); b('nt'); }
    if (!(num(c.sl) > 0)) { er.push(`${t}: chưa nhập sản lượng dự kiến`); b('sl'); }
    if (c.vf === '' ) { er.push(`${t}: chưa nhập số bán cho Việt Farm (không bán thì ghi 0)`); b('vf'); }
    else if (num(c.vf) > num(c.sl)) { er.push(`${t}: bán cho Việt Farm lớn hơn sản lượng dự kiến`); b('vf'); }
    CF.filter(f => f.req && !['loai','bd','kt','sl','vf'].includes(f.k) && !c[f.k]).forEach(f => { er.push(`${t}: chưa nhập ${f.t.toLowerCase()}`); b(f.k); });
  });
  const dup = F.cay.map(c => c.loai).filter((x,i,a) => x && a.indexOf(x) !== i);
  if (dup.length) er.push(`Loại cây bị nhập 2 lần: ${dup.join(', ')}`);
  return er;
}
function saveF(){
  sync(); const er = validate(), F = S.F;
  if (er.length) { $('#ferr').innerHTML = `<div class="box e"><b>Còn thiếu / sai:</b><br>${er.map(esc).join('<br>')}</div>`; window.scrollTo({top:0, behavior:'smooth'}); return; }
  const old = F.id && vById(F.id);
  // 2. Có người khác sửa vườn này trong lúc mình đang mở form: không đè, mở số mới và nhắc phần mình đã sửa
  if (old && F.v0 && (old.sua || 0) !== F.sua0) {
    const minh = changes(F.v0, baseTu(F, old)).flat(), themAnh = F.anh.filter(a => !F.v0.anh.includes(a));
    boForm(); S.F = {...formTu(old), goiY:minh.length ? minh : null};
    S.F.anh = S.F.anh.concat(themAnh).slice(0, 6);
    render(); window.scrollTo(0,0); toast('Vườn này vừa có người khác sửa. App đã mở số mới nhất, chưa lưu phần của bạn.', 8000); return;
  }
  // 6. Số hoặc ngày trông lạ thì hỏi lại một lần
  const nghi = [];
  F.cay.forEach(c => {
    const o = F.v0 && F.v0.cay.find(x => x.loai === c.loai), doiNgay = !o || o.bd !== c.bd || o.kt !== c.kt, sl = num(c.sl);
    if (doiNgay && c.kt < today()) nghi.push(`${c.loai}: ngày thu ${dmy(c.bd)} → ${dmy(c.kt)} đã qua rồi`);
    if (doiNgay && diffD(c.bd, c.kt) > 183) nghi.push(`${c.loai}: thời gian thu dài ${diffD(c.bd, c.kt)} ngày (${dmy(c.bd)} → ${dmy(c.kt)})`);
    if ((!o || num(o.sl) !== sl) && isKg(c.loai) && sl < 100) nghi.push(`${c.loai}: sản lượng dự kiến chỉ ${sl.toLocaleString('vi-VN')} kg. Ô này ghi theo kg (1 tấn ghi 1000)`);
  });
  if (nghi.length && F.hoi !== nghi.join()) {
    F.hoi = nghi.join();
    $('#ferr').innerHTML = `<div class="box w"><b>Kiểm lại trước khi lưu:</b><br>${nghi.map(esc).join('<br>')}<button class="btn2" data-act="savef" style="margin-top:8px">Đúng rồi, lưu luôn</button></div>`;
    window.scrollTo({top:0, behavior:'smooth'}); return;
  }
  const base = baseTu(F, old);
  const backup = JSON.stringify(D);   // lưu không được thì trả lại như cũ, tránh tạo vườn trùng
  let v;
  if (F.id) {
    v = vById(F.id);
    if (!v) { toast('Vườn này không còn (có thể đã bị xóa hẳn). Bấm "Hủy sửa".', 5000); return; }
    var [ghi, noi] = changes(v, base);
    if (ghi.length || noi.length) v.ls.push({t:now(), ai:S.u.ten, ghi, noi});
    Object.assign(v, base);
  } else {
    v = Object.assign({id:newId('V'), nv:S.u.ten, ngay:today(), gio:now().slice(0,5), ls:[]}, base);
    var ghi = ['Nhập vườn mới'], noi = [];
    D.vuon.push(v);
  }
  if (isNCC()) v.nccSua = {t:now(), ai:S.u.ten};
  v.kiem = today();
  const goc = F.id ? (F.sua0 ?? v.sua ?? 0) : null; v.sua = (goc || 0) + 1;   // máy chủ so số này: lệch là có người khác vừa sửa
  const sv = {...v}; delete sv.ls; delete sv.nccSua; delete sv.xoa;
  if (!push({act:'luu', v:JSON.parse(JSON.stringify(sv)), moi:!F.id, goc, ghi, noi})) { D = JSON.parse(backup); return; }
  toast(DEMO ? (S.off ? 'Đã lưu trên máy. Có sóng lại app tự gửi lên.' : 'Đã lưu vườn') : 'Đã lưu. Xem góc trên: "Đã lưu hết" là Việt Farm đã nhận');
  stopGps(); S.F = null; S.open = v.id; go(); window.scrollTo(0,0);
}
// Trả về [các dòng thay đổi thường, các dòng thay đổi ô nội bộ VF]
function changes(o, n){
  const g = [], gn = [], L = {ncc:'Nhà cung cấp', chu:'Tên chủ vườn', sdt:'SĐT', dt:'Diện tích', vung:'Vùng', xa:'Xã', tinh:'Tỉnh'};
  if (!!o.nosdt !== !!n.nosdt) g.push(n.nosdt ? 'Đánh dấu: bảo mật SĐT' : 'Bỏ bảo mật SĐT');
  Object.keys(L).forEach(k => { if (String(o[k] ?? '') !== String(n[k] ?? '')) g.push(`${L[k]}: ${o[k] || '—'} → ${n[k] || '—'}`); });
  if (o.lat !== n.lat || o.lng !== n.lng) g.push('Cập nhật lại vị trí');
  if (o.anh.length !== n.anh.length) g.push(`Ảnh: ${o.anh.length} → ${n.anh.length}`);
  const vf = (f, x) => f.type === 'date' ? dmy(x) : f.type === 'num' ? fmt(x) : (x || '—');
  n.cay.forEach(c => {
    const oc = o.cay.find(x => x.loai === c.loai);
    if (!oc) { g.push(`Thêm cây ${c.loai}`); return; }
    if ((oc.lat ?? null) !== (c.lat ?? null) || (oc.lng ?? null) !== (c.lng ?? null)) g.push(`${c.loai} – ${c.lat == null ? 'bỏ định vị riêng, dùng vị trí vườn' : oc.lat == null ? 'ghi định vị riêng' : 'cập nhật định vị riêng'}`);
    CF.filter(f => f.k !== 'loai').forEach(f => { if (String(oc[f.k] ?? '') !== String(c[f.k] ?? '')) (f.noi ? gn : g).push(`${c.loai} – ${(f.ng || f.t).toLowerCase()}: ${vf(f, oc[f.k])} → ${vf(f, c[f.k])}`); });
  });
  o.cay.forEach(c => { if (!n.cay.find(x => x.loai === c.loai)) g.push(`Bỏ cây ${c.loai}`); });
  return [g, gn];
}

/* ---------- GPS ---------- */
// Dừng dò GPS (gọi ở mọi chỗ rời màn nhập: lưu, hủy, đổi tab, đăng xuất, ẩn app) để khỏi hao pin.
function stopGps(){ if (watchId != null && navigator.geolocation) navigator.geolocation.clearWatch(watchId); watchId = null; clearTimeout(gpsTimer); S.gps = null; }
function gpsMsg(m){ reGps(); const e = khungLt(); if (e) e.insertAdjacentHTML('afterbegin', `<div class="box e">${m}</div>`); }
function gpsStart(){
  sync(); stopGps(); S.pick = false;
  if (!('geolocation' in navigator)) { toast('Máy này không hỗ trợ định vị'); return; }
  S.gps = {acc:null, lat:null, lng:null, t0:Date.now()}; reGps();
  watchId = navigator.geolocation.watchPosition(p => {
    const g = S.gps; if (!g || !S.F) return;
    if (g.acc == null || p.coords.accuracy < g.acc) { g.acc = p.coords.accuracy; g.lat = p.coords.latitude; g.lng = p.coords.longitude; }
    reGps();
    if (g.acc <= 10) gpsUse();
  }, e => {
    // Chỉ dừng hẳn khi bị chặn quyền. Lỗi tạm thời (hết giờ, mất tín hiệu) thì dò tiếp và giữ số đã có.
    if (e.code === 1) { stopGps(); gpsMsg(IOS ? 'iPhone đang chặn vị trí. Vào <b>Cài đặt → Quyền riêng tư & Bảo mật → Dịch vụ định vị</b>: bật Dịch vụ định vị, rồi vào <b>Trang web Safari</b> → chọn "Khi dùng ứng dụng". Quay lại app, bấm lại "Lấy vị trí".'
      : 'Điện thoại đang chặn vị trí cho app này. Bấm biểu tượng bên trái thanh địa chỉ Chrome → Quyền → Vị trí → Cho phép, rồi bấm lại "Lấy vị trí".'); return; }
    if (S.gps && S.gps.acc == null && Date.now() - S.gps.t0 > 20000) gpsMsg('Chưa bắt được GPS. Kiểm tra đã bật <b>Vị trí</b> trên điện thoại (kéo thanh thông báo xuống), rồi ra chỗ thoáng, không đứng dưới mái che.');
  }, {enableHighAccuracy:true, maximumAge:0});
  gpsTimer = setTimeout(() => { if (S.gps && S.gps.acc != null) toast('Đã dò 45 giây. Sai số khó giảm thêm, bấm "Dùng vị trí này" được rồi.', 5000);
    else if (S.gps) gpsMsg('Dò 45 giây chưa ra vị trí. Ra chỗ thoáng và kiểm tra đã bật Vị trí trên điện thoại.'); }, 45000);
}
function reGps(){ const e = khungLt(); if (e && S.F) e.innerHTML = locBox(dich(), S.lt); }
function gpsUse(){
  const g = S.gps, F = S.F; if (!g || g.lat == null || !F) return;
  sync(); const T = dich();
  T.lat = +g.lat.toFixed(6); T.lng = +g.lng.toFixed(6); T.ss = Math.round(g.acc); T.src = 'gps'; if (T === F) F.gpsT = now();
  stopGps();
  if (T !== F) { reGps(); saveDraft(); toast('Đã ghi định vị riêng của cây này'); return; }
  if (!F.vung) { const n = nearestVung(F.lat, F.lng); if (n) F.vung = n; }
  reGps(); const sv = $('#f_vung'); if (sv && F.vung) sv.value = F.vung;
  saveDraft();
  traXaTinh(F, F.lat, F.lng);
}
async function traXaTinh(F, lat, lng){
  try { const r = await hoiViTri({lat, lng}); if (F.lat === lat && F.lng === lng) { ghiXaTinh(F, r); if (r.xa) return; } } catch(e) {}
  if (S.F === F && F.lat === lat) toast('Chưa tra được xã, tỉnh. Kiểm lại hai ô này.', 6000);
}
function nearestVung(lat, lng){
  let best = null, bd = 1e9;
  D.vung.forEach(x => { if (x.lat == null) return; const d = Math.hypot(x.lat - lat, (x.lng - lng) * Math.cos(lat * Math.PI / 180)) * 111; if (d < bd) { bd = d; best = x.ten; } });
  return bd <= 25 ? best : null;
}
/* ---------- Nhập vị trí bằng tọa độ / link / chạm bản đồ ---------- */
// Đọc tọa độ từ: "11.94, 108.45", link Google Maps dài (@lat,lng · !3d..!4d.. · ?q=lat,lng), "geo:lat,lng", 11°56'24"N 108°27'0"E.
function parseLL(s){
  s = String(s || '').trim(); if (!s) return {err:'Chưa dán tọa độ hoặc link.'};
  try { s = decodeURIComponent(s); } catch(e) {}
  let m = s.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/) || s.match(/@(-?\d+\.\d+),\s*(-?\d+\.\d+)/)
    || s.match(/[?&](?:q|query|ll|destination|center|daddr|sll)=(?:loc:)?\s*(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)/);
  if (!m) { const a = [...s.matchAll(/(\d{1,3})\s*°\s*(\d{1,2})\s*['′]\s*([\d.]+)\s*(?:"|″|'')?\s*([NSEW])/gi)];
    if (a.length >= 2) { const v = a.map(x => (+x[1] + x[2] / 60 + x[3] / 3600) * (/[SW]/i.test(x[4]) ? -1 : 1)); m = [0, v[0], v[1]]; } }
  if (!m) m = s.match(/(-?\d{1,3}\.\d+)\s*[,;\s]\s*(-?\d{1,3}\.\d+)/);
  if (!m) { const q = s.match(/(\d{1,3}),(\d{2,})\s*[;\s]\s*(\d{1,3}),(\d{2,})|(\d{1,3}),(\d{2,}),\s+(\d{1,3}),(\d{2,})/);   // kiểu Việt: 11,9404 108,4583
    if (q) { const g = q[1] ? q.slice(1, 5) : q.slice(5, 9); m = [0, `${g[0]}.${g[1]}`, `${g[2]}.${g[3]}`]; } }
  if (!m) {
    if (/goo\.gl|maps\.app/i.test(s)) return {err:'Đây là link rút gọn, chỗ này không tự đọc được. Cách làm: bấm mở link → trong Google Maps chạm giữ vào đúng chỗ vườn → tọa độ hiện ở ô tìm kiếm phía trên (vd 11.94, 108.45) → chép, dán vào đây. Hoặc bấm "Chọn trên bản đồ".'};
    return {err:'Không đọc ra tọa độ. Dán dạng 11.9404, 108.4583 hoặc link Google Maps có tọa độ.'};
  }
  let lat = +m[1], lng = +m[2];
  if (Math.abs(lat) > 90 && Math.abs(lng) <= 90) [lat, lng] = [lng, lat];
  if (!(lat >= 8 && lat <= 24 && lng >= 102 && lng <= 110)) return {err:`Tọa độ ${lat}, ${lng} nằm ngoài Việt Nam. Kiểm tra lại.`};
  return {lat:+lat.toFixed(6), lng:+lng.toFixed(6)};
}
function setLoc(lat, lng, src){
  sync(); stopGps(); const F = S.F, T = dich();
  T.lat = lat; T.lng = lng; T.ss = null; T.src = src; S.pick = false; S.pickLL = null; S.locAlt = null;
  if (T === F) { F.gpsT = now();
    if (!F.vung) { const n = nearestVung(lat, lng); if (n) F.vung = n; }
    const sv = $('#f_vung'); if (sv && F.vung) sv.value = F.vung; }   // render() đọc lại ô trên màn hình, nên gán vào ô trước
  render(); saveDraft(); toast(T === F ? 'Đã ghi vị trí vườn' : 'Đã ghi định vị riêng của cây này');
}
// Link rút gọn: máy chủ mở hộ. Tọa độ / link dài: app tự đọc, máy chủ chỉ tra thêm xã, tỉnh.
const linkNgan = () => ((($('#llin_' + S.lt) || {}).value || '').match(/https?:\/\/(?:maps\.app\.goo\.gl|goo\.gl\/maps)\/[\w-]+(?:\?[\w=&.-]*)?/i) || [''])[0].replace(/^http:/i, 'https:');
const hoiViTri = body => DEMO ? Promise.resolve({lat:11.9791, lng:108.429, gan:false, xa:'Phường mẫu (bản thử)', tinh:'Lâm Đồng'}) : api('vitri', body);
function ghiXaTinh(F, r){
  if (S.F !== F) return;
  const a = $('#f_xa'), b = $('#f_tinh');
  if (a && r.xa) a.value = r.xa; if (b && r.tinh) b.value = r.tinh;
  sync(); render(); saveDraft();
}
async function dungLink(t){
  if (t.dataset.busy) return; t.dataset.busy = 1; t.textContent = 'Đang đọc…';
  const F = S.F, k = S.lt, T = dich(), link = linkNgan();
  try {
    const r = await hoiViTri({link});
    if (S.F !== F || (T !== F && F.cay[+k] !== T)) return;
    S.lt = k; setLoc(r.lat, r.lng, r.gan ? 'gan' : 'dan'); if (T === F) ghiXaTinh(F, r);
  } catch(e) { const x = $('#llerr_' + k); if (x) x.innerHTML = `<div class="box e sm">${esc(e.message)}</div>`; }
  finally { if (t.isConnected) { delete t.dataset.busy; t.textContent = 'Dùng'; } }
}
async function dungViTri(p){
  const F = S.F, vuon = dich() === F; setLoc(p.lat, p.lng, 'dan');
  if (vuon) await traXaTinh(F, p.lat, p.lng);
}
function initPick(){
  const el = $('#pickmap'); if (!el) return;
  if (!window.L) { el.innerHTML = '<p class="empty">Không tải được bản đồ (chưa có mạng). Dùng cách dán tọa độ.</p>'; return; }
  const F = S.F, T = dich(), c = S.pickLL || (T.lat != null ? [T.lat, T.lng] : null), vg = D.vung.find(x => x.ten === F.vung);
  PM = L.map(el).setView(c || (F.lat != null ? [F.lat, F.lng] : vg ? [vg.lat, vg.lng] : [11.8, 108.3]), c ? 16 : F.lat != null ? 15 : vg ? 13 : 9);
  const duong = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {maxZoom:19, crossOrigin:true, attribution:'Powered by Esri'});
  const veTinh = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {maxZoom:19, crossOrigin:true, attribution:'Powered by Esri, Maxar'});
  veTinh.addTo(PM); L.control.layers({'Bản đồ đường':duong, 'Vệ tinh':veTinh}, null, {collapsed:false, position:'topright'}).addTo(PM);
  let mk = c ? L.marker(c).addTo(PM) : null;
  PM.on('click', e => { S.pickLL = [e.latlng.lat, e.latlng.lng]; if (mk) mk.setLatLng(e.latlng); else mk = L.marker(e.latlng).addTo(PM); });
}
// Bản thật: tự điền xã/tỉnh theo địa giới mới từ file ranh giới xã có sẵn trong app (chạy cả khi mất sóng).
// Demo: người nhập tự gõ xã/tỉnh (máy chủ OpenStreetMap bị chặn ở VN và tên xã còn cũ).

/* ---------- Ảnh: thu nhỏ trước khi lưu ---------- */
async function addImgs(files){
  sync(); const F = S.F;
  for (const f of files) {
    if (F.anh.length >= 6) { toast('Tối đa 6 ảnh mỗi vườn'); break; }
    // Ảnh nằm tạm trong bộ nhớ nhỏ của trình duyệt (khi mất sóng) nên thu nhỏ trước.
    try { F.anh.push(await anhCat(await shrink(f, DEMO ? 640 : 1280, DEMO ? 0.6 : 0.65))); } catch(e) { toast('Không đọc được ảnh này'); }
  }
  render(); saveDraft();
}
async function shrink(file, max, q){
  let bmp, url = null;
  try { bmp = await createImageBitmap(file, {imageOrientation:'from-image'}); }
  catch(e) { url = URL.createObjectURL(file); bmp = await new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = url; }); }
  const w0 = bmp.width, h0 = bmp.height, k = Math.min(1, max / Math.max(w0, h0));
  const c = document.createElement('canvas'); c.width = Math.round(w0 * k); c.height = Math.round(h0 * k);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  if (bmp.close) bmp.close(); if (url) URL.revokeObjectURL(url);
  const out = c.toDataURL('image/jpeg', q); c.width = c.height = 0;
  return out;
}

/* ---------- Danh sách / lọc ---------- */
function months(){ const r = [], d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - 1); for (let i = 0; i < 8; i++) { r.push(`${d.getFullYear()}-${pad(d.getMonth()+1)}`); d.setMonth(d.getMonth()+1); } return r; }
function vLoc(){
  const f = S.f, ms = months();
  const opt = (arr, cur, all) => `<option value="">${all}</option>` + arr.map(x => `<option value="${esc(x[0])}" ${x[0] === cur ? 'selected' : ''}>${esc(x[1])}</option>`).join('');
  return `<div id="locmau"></div><input id="fq" placeholder="Tìm tên chủ vườn, SĐT…" value="${esc(f.q)}" aria-label="Tìm kiếm">
  <div class="row"><div><label for="fc">Loại cây</label><select id="fc">${opt(cayDangCo().map(x => [x,x]), f.c, 'Tất cả')}</select></div>
  <div><label for="fv">Vùng</label><select id="fv">${opt(D.vung.map(x => [x.ten,x.ten]), f.v, 'Tất cả')}</select></div></div>
  <div class="row"><div><label for="fm">Có thu trong tháng</label><select id="fm">${opt(ms.map(m => [m, `Tháng ${+m.slice(5)}/${m.slice(0,4)}`]), f.m, 'Bất kỳ')}</select></div>
  ${isNCC() ? '<div></div>' : `<div><label for="fn">Người nhập</label><select id="fn">${opt(D.nv.map(x => [x.ten,x.ten]), f.n, 'Tất cả')}</select></div>`}</div>
  ${isNCC() ? '' : `<div class="row"><div><label for="fncc">Nhà cung cấp</label><select id="fncc">${opt(nccList().map(x => [x.ten,x.ten]), f.ncc, 'Tất cả')}</select></div><div></div></div>
  <label style="display:flex;gap:10px;align-items:center;color:var(--ink)"><input type="checkbox" id="fsua" ${f.sua ? 'checked' : ''} style="width:22px;min-height:22px">Chỉ vườn nhà cung cấp vừa sửa</label>`}
  <label style="display:flex;gap:10px;align-items:center;color:var(--ink)"><input type="checkbox" id="fl" ${f.lech ? 'checked' : ''} style="width:22px;min-height:22px">Chỉ cây NCC báo ngày thu lệch quá ${LECH} ngày</label>
  <div id="locout"></div>`;
}
// skip: bỏ qua một số điều kiện lọc (để bảng tổng hợp vẫn hiện đủ các dòng khi đang chọn một dòng)
function filtered(skip = []){
  const f = S.f, q = khongDau(f.q), on = k => f[k] && !skip.includes(k);
  let ms, me; if (on('m')) { const [y,m] = f.m.split('-').map(Number); ms = `${f.m}-01`; me = ymd(new Date(y, m, 0)); }
  const we = f.wk ? ymd(new Date(pd(f.wk).getTime() + 6 * 864e5)) : '';
  return pairs().filter(({v,c}) => (!on('c') || c.loai === f.c) && (!on('v') || v.vung === f.v) && (!on('n') || v.nv === f.n)
    && (!f.ncc || v.ncc === f.ncc) && (!f.sua || v.nccSua)
    && (!on('m') || (c.bd <= me && c.kt >= ms)) && (!f.lech || Math.abs(lech(c) ?? 0) > LECH) && (!on('wk') || (c.bd <= we && c.kt >= f.wk)) && (!on('tt') || ttCay(c) === f.tt)
    && (!q || khongDau(v.chu).includes(q) || String(v.sdt).replace(/\s/g,'').includes(q.replace(/\s/g,''))))
    .sort(SORTS[f.sx || 'ngay'][1]);
}
// Số tấn cộng lại không tính cây đã thu xong (hàng không còn), trừ khi đang xem riêng trạng thái đó
const conHang = P => S.f.tt === 'xong' ? P : P.filter(p => ttCay(p.c) !== 'xong');
const SORTS = {
  ngay:['Ngày thu gần nhất', (a,b) => a.c.bd.localeCompare(b.c.bd)],
  vf:['Bán cho VF nhiều nhất', (a,b) => b.c.vf - a.c.vf],
  ten:['Tên chủ vườn (A→Z)', (a,b) => a.v.chu.localeCompare(b.v.chu, 'vi')],
  vung:['Vùng', (a,b) => a.v.vung.localeCompare(b.v.vung, 'vi') || a.c.bd.localeCompare(b.c.bd)]
};
const tanR = kg => `${tan(kg)} tấn`;
const colorOf = loai => { let h = 0; for (const ch of String(loai)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return COLORS[h % COLORS.length]; };
// Loại cây đang có trong các vườn (để lọc, bản đồ)
const cayDangCo = () => [...new Set(live().flatMap(v => v.cay.map(c => c.loai)))].sort((a, b) => a.localeCompare(b, 'vi'));
function mondayOf(d){ const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; }
// Mỗi tuần (thứ 2 → chủ nhật): có dự báo thì lấy dự báo, chưa có thì chia đều số bán cho VF theo số ngày thu.
function weekly(P, n){
  const W = [], m0 = mondayOf(new Date());
  for (let i = 0; i < n; i++) { const s = new Date(m0); s.setDate(s.getDate() + 7 * i); const e = new Date(s); e.setDate(e.getDate() + 6); W.push({s:ymd(s), e:ymd(e), by:{}, tot:0}); }
  const TU = W.map(w => tuanTu(pd(w.s))), co = new Set();
  P.forEach(({v, c}) => {
    if (!isKg(c.loai)) return;   // món tính theo cây không cộng vào tấn
    const lap = co.has(dbKey(v, c)); co.add(dbKey(v, c));   // vườn ghi 1 loại cây 2 lần: dự báo chỉ cộng một lần
    W.forEach((w, i) => { const k = lap && coDB(v, c, TU[i]) ? 0 : slTuan(v, c, TU[i]); if (!k) return;
      w.by[c.loai] = (w.by[c.loai] || 0) + k; w.tot += k; });
  });
  return W;
}
const diffD = (a, b) => Math.round((pd(b) - pd(a)) / 864e5);
function vSum(){
  const f = S.f, mode = f.sum || 'cay';
  const tabs = `<div class="seg">${[['cay','Theo loại cây'],['tuan','Theo tuần thu'],['thieu','Thiếu so KH']].map(([k,t]) => `<button class="${mode === k ? 'on' : ''}" data-act="sum" data-m="${k}">${t}</button>`).join('')}</div>`;
  if (mode === 'cay') {
    const P = conHang(filtered(['c'])), by = {}; P.forEach(p => by[p.c.loai] = (by[p.c.loai] || 0) + p.c.vf);
    const B = Object.entries(by).sort((a,b) => isKg(b[0]) - isKg(a[0]) || b[1] - a[1]);
    const mxU = {kg:Math.max(1, ...B.filter(b => isKg(b[0])).map(b => b[1])), cay:Math.max(1, ...B.filter(b => !isKg(b[0])).map(b => b[1]))}, mxOf = x => isKg(x) ? mxU.kg : mxU.cay;
    if (!B.length) return tabs + '<p class="empty">Không có số liệu.</p>';
    return tabs + `<p class="mut xs">Tổng số bán cho Việt Farm. Bấm một dòng để xem các vườn của loại cây đó${f.c ? ', bấm lại để bỏ chọn' : ''}.</p>` +
      B.map(b => `<button class="bar ${f.c === b[0] ? 'sel' : ''} ${f.c && f.c !== b[0] ? 'dim' : ''}" data-act="pickc" data-v="${esc(b[0])}"><span>${esc(b[0])}</span><i style="width:${Math.max(2, b[1] / mxOf(b[0]) * 100)}%;background:${colorOf(b[0])}"></i><b>${qty(b[0], b[1])}</b></button>`).join('');
  }
  if (mode === 'thieu') return tabs + vThieu();
  const W = weekly(filtered(['wk','m']), 10), mx = Math.max(1, ...W.map(w => w.tot));
  const used = cayDangCo().filter(x => W.some(w => w.by[x]));
  return tabs + `<p class="mut xs">Số bán cho Việt Farm mỗi tuần: lấy số dự báo nếu đã nhập, chưa nhập thì chia đều theo số ngày thu. Dòng chữ dưới mỗi tuần là số tấn từng sản phẩm (món tính theo cây không cộng vào đây). Bấm một tuần để xem các vườn thu trong tuần đó.</p>
    <div class="chips">${used.map(x => `<span><i style="background:${colorOf(x)}"></i>${esc(x)}</span>`).join('')}</div>` +
    W.map(w => `<button class="bar wk ${f.wk === w.s ? 'sel' : ''} ${f.wk && f.wk !== w.s ? 'dim' : ''}" data-act="pickw" data-v="${w.s}"><span>${dm(w.s)}–${dm(w.e)}</span>
      <i style="width:${w.tot ? Math.max(2, w.tot / mx * 100) : 0}%;background:none;display:flex">${Object.entries(w.by).map(([k,x]) => `<em style="flex:${x};background:${colorOf(k)}"></em>`).join('')}</i><b>${w.tot ? tanR(w.tot) : '—'}</b></button>
      ${w.tot ? `<div class="wkl">${Object.entries(w.by).filter(e => e[1] >= 1).sort((a,b) => b[1] - a[1]).map(([k,x]) => `<span><i style="background:${colorOf(k)}"></i>${esc(k)} <b>${tan(x)}</b></span>`).join('')}<span class="mut">tấn</span></div>` : ''}`).join('');
}
/* ---------- Kế hoạch kinh doanh (KHKD) theo tuần và số thiếu ---------- */
// KH tuần = cộng từng ngày trong tuần (KH tháng của ngày đó ÷ số ngày của tháng). Tuần vắt 2 tháng tự lấy đúng phần mỗi tháng.
function khTuan(w, ma, vu){
  const K = D.kh; if (!K || !ma) return null;
  const regs = vu === 'ALL' ? ['MB','MN'] : [vu];
  if (!regs.some(r => K[r] && K[r][ma])) return null;
  let s = 0;
  for (let d = pd(w.s); ymd(d) <= w.e; d.setDate(d.getDate() + 1)) {
    const m = d.getMonth(), n = new Date(d.getFullYear(), m + 1, 0).getDate();
    regs.forEach(r => { const a = K[r] && K[r][ma]; if (a) s += (+a[m] || 0) / n; });
  }
  return s;
}
const VU = {ALL:'Cả 2 miền', MB:'Miền Bắc', MN:'Miền Nam'};
function thieuRows(W, vu){
  const theoMa = {};   // hai tên cây cùng một mã hàng thì gộp làm một dòng, không tính kế hoạch hai lần
  allCay().forEach(x => { const ma = dmOf(x).ma; if (ma) (theoMa[ma] = theoMa[ma] || []).push(x); });
  const sp = new Set(spNames()), items = Object.entries(theoMa).map(([ma, ten]) => ({ma, ten, x:ten.find(t => sp.has(t)) || ten[0]}));
  return W.map(w => ({w, rows:items.map(({ma, ten, x}) => { const k = khTuan(w, ma, vu); if (k == null) return null; const co = ten.reduce((s, t) => s + (w.by[t] || 0), 0); return {x, ma, k, co, t:k - co}; }).filter(Boolean)}));
}
function vThieu(){
  const f = S.f, vu = f.vu || 'ALL';
  if (!D.kh) return `<div class="box w">Chưa có kế hoạch năm. ${isQL() ? 'Vào menu (dấu 3 chấm) → <b>Danh mục cây & kế hoạch năm</b> → tải file kế hoạch.' : 'Nhờ quản lý tải file kế hoạch năm lên app.'}</div>`;
  const T = thieuRows(weekly(filtered(['wk','m','c','tt']), 10), vu);
  const nam = D.kh.nam, sau = nam && T.some(b => +b.w.e.slice(0,4) > nam);
  const seg = `<div class="seg sm2">${Object.entries(VU).map(([k,t]) => `<button class="${vu === k ? 'on' : ''}" data-act="vu" data-m="${k}">${t}</button>`).join('')}</div>`;
  return seg + `<p class="mut xs">KH = kế hoạch kinh doanh${D.kh.gia ? ' (<b>số giả của bản demo</b>)' : ''}, chia từ tháng ra tuần. Vườn = số các vườn đã khảo sát dự kiến bán cho VF (tổng mọi vườn, chưa chia miền). Thiếu = KH − Vườn: số cần tìm mua thêm. Đơn vị: tấn.${sau ? ` Tuần sang năm ${nam + 1}: tạm dùng kế hoạch ${nam}.` : ''}</p>` +
    (T.every(b => !b.rows.length) ? '<p class="empty">Các loại cây trong danh mục chưa gắn mã hàng có trong kế hoạch.</p>' :
    T.map((b, i) => { const tk = b.rows.reduce((s,r) => s + r.k, 0), tc = b.rows.reduce((s,r) => s + r.co, 0), tt = b.rows.reduce((s,r) => s + Math.max(0, r.t), 0);
      return `<details class="wkd" ${i === 0 ? 'open' : ''}><summary><span>${dm(b.w.s)}–${dm(b.w.e)}</span><b class="${tt >= 1 ? 'red' : 'gr'}">${tt >= 1 ? 'Thiếu ' + tanR(tt) : 'Đủ'}</b></summary>
      <table class="tb"><tr><th>Loại cây</th><th>KH</th><th>Vườn</th><th>Thiếu</th></tr>
      ${b.rows.sort((p,q) => q.t - p.t).map(r => `<tr><td>${esc(r.x)}</td><td>${tan(r.k)}</td><td>${tan(r.co)}</td><td class="${r.t >= 1 ? 'red' : 'gr'}">${r.t >= 1 ? tan(r.t) : r.t <= -1 ? 'dư ' + tan(-r.t) : '0'}</td></tr>`).join('')}
      <tr class="sum"><td>Cộng</td><td>${tan(tk)}</td><td>${tan(tc)}</td><td class="${tt >= 1 ? 'red' : 'gr'}">${tan(tt)}</td></tr></table></details>`; }).join(''));
}
function drawLoc(){
  const P = filtered(), out = $('#locout'); if (!out) return;
  const nV = new Set(P.map(p => p.v.id)).size, H = conHang(P), K = H.filter(p => isKg(p.c.loai)), sl = K.reduce((s,p) => s + p.c.sl, 0), vf = K.reduce((s,p) => s + p.c.vf, 0);
  const cayVf = H.filter(p => !isKg(p.c.loai)).reduce((s,p) => s + p.c.vf, 0);
  const f = S.f;
  const chosen = [f.tt && `Trạng thái: ${TT[f.tt][1]}`, f.q && `Tìm "${esc(f.q)}"`, f.c && `Cây: ${esc(f.c)}`, f.v && `Vùng: ${esc(f.v)}`, f.m && `Tháng ${+f.m.slice(5)}/${f.m.slice(0,4)}`,
    f.n && `Người nhập: ${esc(f.n)}`, f.ncc && `NCC: ${esc(f.ncc)}`, f.sua && 'NCC vừa sửa', f.wk && `Tuần ${dm(f.wk)}`, f.lech && 'Lệch ngày thu'].filter(Boolean);
  const nm = $('#locmau'); if (nm) nm.innerHTML = nutMau('ttloc', filtered(['tt']).map(p => ttCay(p.c)), f.tt);
  out.innerHTML = `<div class="m3"><div><span class="mut xs">Số vườn</span><b>${nV}</b></div><div><span class="mut xs">Dự kiến</span><b>${tan(sl)}</b><span class="xs mut">tấn</span></div><div><span class="mut xs">Bán cho VF</span><b>${tan(vf)}</b><span class="xs mut">tấn</span></div></div>
  ${H.length < P.length ? '<p class="mut xs" style="margin:6px 0 0">Số tấn chưa tính vườn đã thu xong.</p>' : ''}
  ${cayVf ? `<p class="mut xs" style="margin:6px 0 0">Ngoài ra món tính theo cây: bán cho VF ${fmt(cayVf)} cây.</p>` : ''}
  ${isNCC() ? '' : `<h2>Tổng hợp</h2>${vSum()}`}
  ${isQL() ? `<div style="margin:14px 0"><button class="btn2" data-act="xlsx">${I.dl}Tải Excel (${P.length} dòng)</button></div>` : ''}
  <h2 id="dsv">Danh sách: ${P.length} dòng</h2>
  <div class="row" style="align-items:end"><div><label for="fsx">Xếp theo</label><select id="fsx">${Object.entries(SORTS).map(([k,s]) => `<option value="${k}" ${(f.sx || 'ngay') === k ? 'selected' : ''}>${s[0]}</option>`).join('')}</select></div>
  <div style="flex:0 0 auto"><button class="btn2" data-act="tofilter" style="min-height:46px">${I.list}Bộ lọc</button></div></div>
  <div class="box ${chosen.length ? 'w' : 'ok'} sm" style="margin-top:10px">${chosen.length ? `Đang lọc: ${chosen.join(' · ')} <button class="x" data-act="clearall" style="color:inherit;text-decoration:underline">Bỏ hết lọc</button>` : 'Đang xem tất cả vườn'}</div>
  ${P.length ? P.map(p => card(p.v, p.c)).join('') : '<p class="empty">Không có vườn nào khớp bộ lọc.</p>'}`;
}
function loadXLSX(){ return window.XLSX ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'xlsx.full.min.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
async function exportX(){
  const P = filtered();
  const rows = P.map(({v,c}) => ({'Mã vườn':v.id, 'Chủ vườn':v.chu, 'SĐT':v.sdt, 'Vùng':v.vung, 'Xã/phường':v.xa, 'Tỉnh':v.tinh, 'Vĩ độ':c.lat ?? v.lat, 'Kinh độ':c.lng ?? v.lng, 'Định vị riêng':c.lat != null ? 'có' : '', 'Trạng thái':TT[ttCay(c)][1],
    'Diện tích (ha)':v.dt, 'Nhà cung cấp':v.ncc || '', 'ĐVT':unitOf(c.loai),
    ...Object.fromEntries(CF.map(f => [f.t.replace(' (kg)', ' (theo ĐVT)').replace('(đ/kg)', '(đ/ĐVT)'), f.type === 'date' ? dmy(c[f.k]) : f.type === 'num' ? (c[f.k] || (['sl','vf'].includes(f.k) ? 0 : '')) : (c[f.k] ?? '')])),
    'Thu dự kiến (theo ngày trồng)':duKien(c) ? dmy(duKien(c).bd) : '', 'Lệch ngày thu (+ trễ, − sớm)':lech(c) ?? '',
    'Người nhập':v.nv, 'Ngày nhập':dmy(v.ngay), 'Bản đồ':`https://maps.google.com/?q=${c.lat ?? v.lat},${c.lng ?? v.lng}`}));
  const name = `Khao_sat_vuon_${today()}`;
  try {
    if (!window.XLSX) toast('Đang chuẩn bị file Excel…'); await loadXLSX();
    const ws = XLSX.utils.json_to_sheet(rows), wb = XLSX.utils.book_new();
    ws['!cols'] = Object.keys(rows[0] || {a:1}).map(k => ({wch: Math.max(10, k.length + 2)}));
    XLSX.utils.book_append_sheet(wb, ws, 'Vườn');
    // Sheet theo tuần: hàng = tuần, cột = loại cây (tấn bán cho VF)
    const W = weekly(filtered(['wk','m']), 10), cs = cayDangCo().filter(x => W.some(w => w.by[x]));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(W.map(w => ({'Tuần':`${dmy(w.s)} - ${dmy(w.e)}`, ...Object.fromEntries(cs.map(x => [x + ' (tấn)', +((w.by[x] || 0) / 1000).toFixed(2)])), 'Tổng (tấn)':+(w.tot / 1000).toFixed(2)}))), 'Theo tuần');
    if (D.kh) { const vu = S.f.vu || 'ALL', T = thieuRows(weekly(filtered(['wk','m','c','tt']), 10), vu);
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(T.flatMap(b => b.rows.map(r => ({'Tuần':`${dmy(b.w.s)} - ${dmy(b.w.e)}`, 'Miền':VU[vu], 'Loại cây':r.x, 'Mã hàng':r.ma, 'KH (tấn)':+(r.k / 1000).toFixed(2), 'Vườn (tấn)':+(r.co / 1000).toFixed(2), 'Thiếu (tấn)':+(Math.max(0, r.t) / 1000).toFixed(2)})))), 'Thiếu so KH'); }
    XLSX.writeFile(wb, name + '.xlsx'); toast('Đã tải file Excel về thư mục Tải xuống');
  } catch(e) {
    const H = Object.keys(rows[0] || {}), q = x => { let s = String(x ?? ''); if (/^[=+\-@]/.test(s)) s = "'" + s; return `"${s.replace(/"/g,'""')}"`; };
    const csv = '﻿' + [H.map(q).join(','), ...rows.map(r => H.map(h => q(r[h])).join(','))].join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], {type:'text/csv'})); a.download = name + '.csv'; a.click();
    toast('Đã tải file .csv (mở bằng Excel được)');
  }
}

/* ---------- Dự báo sản lượng (C Linh yêu cầu 23-12-2026) ----------
   Số lúc tạo cây (Bán cho VF) là số lý thuyết, app chia đều theo ngày thu. Dự báo là số thực tế người thu mua cập nhật.
   2 tuần kế tiếp nhập số lượng từng ngày + 1 giá mua cho cả tuần, tuần 3 và 4 nhập tổng cả tuần. Có dự báo thì bảng tổng hợp dùng dự báo.
   D.db['mã vườn|loại cây'] = {n:{ngày:số lượng}, w:{thứ hai:số lượng}, g:{thứ hai:giá mua}, ai, luc}. NCC không thấy phần này. */
const DB_NGAY = 2, DB_TUAN = 4, THU = ['CN','T2','T3','T4','T5','T6','T7'];
const dbKey = (v, c) => v.id + '|' + c.loai;
const dbOf = (v, c) => (D.db || {})[dbKey(v, c)] || {n:{}, w:{}, g:{}};
function dbTuans(){   // i = 0 là tuần này, 1..4 là các tuần kế tiếp
  return Array.from({length:DB_TUAN + 1}, (_, i) => { const m = mondayOf(new Date()); m.setDate(m.getDate() + 7 * i); return tuanTu(m, i); });
}
function tuanTu(m, i){ const ngay = Array.from({length:7}, (_, k) => { const d = new Date(m); d.setDate(d.getDate() + k); return ymd(d); }); return {i, s:ngay[0], e:ngay[6], ngay}; }
const trongVu = (c, d) => c.bd <= d && d <= c.kt;
const lyThuyet = (c, d) => trongVu(c, d) ? (+c.vf || 0) / Math.max(1, diffD(c.bd, c.kt) + 1) : 0;
// Số lượng một tuần: có nhập từng ngày thì ngày nào nhập lấy số nhập, ngày chưa nhập lấy số lý thuyết; chỉ nhập tổng tuần thì lấy tổng tuần.
function slTuan(v, c, w){
  const d = dbOf(v, c);
  if (w.ngay.some(x => d.n[x] != null)) return w.ngay.reduce((s, x) => s + (d.n[x] != null ? +d.n[x] : lyThuyet(c, x)), 0);
  if (d.w[w.s] != null) return +d.w[w.s];
  return w.ngay.reduce((s, x) => s + lyThuyet(c, x), 0);
}
const coDB = (v, c, w) => { const d = dbOf(v, c); return w.ngay.some(x => d.n[x] != null) || d.w[w.s] != null; };
// Các tuần còn thiếu: tuần 1-2 thiếu số ở ngày đang trong vụ thu hoặc thiếu giá mua của tuần; tuần 3-4 chưa có tổng tuần.
function dbThieu(v, c, T){
  const d = dbOf(v, c);
  return (T || dbTuans()).filter(w => w.i > 0 && (w.i <= DB_NGAY
    ? w.ngay.some(x => trongVu(c, x) && d.n[x] == null) || (w.ngay.some(x => d.n[x] > 0) && !d.g[w.s])
    : w.ngay.some(x => trongVu(c, x)) && d.w[w.s] == null && !w.ngay.some(x => d.n[x] != null))).map(w => w.i);
}
function dbPairs(T){ T = T || dbTuans(); const co = new Set();
  return pairs().filter(({v, c}) => { const k = dbKey(v, c); if (co.has(k)) return false;
    if (!((c.kt >= today() && c.bd <= T[DB_TUAN].e) || T.some(w => coDB(v, c, w)))) return false; co.add(k); return true; }); }
// Giờ nhắc: 15h thứ 5 (lần 1), 9h thứ 6 (lần 2), 15h thứ 6 tới hết chủ nhật (lần 3) nếu còn cây chưa xong.
function dbLan(){ const d = new Date(), t = d.getDay(), h = d.getHours(); return t === 4 && h >= 15 ? 1 : t === 5 ? (h >= 15 ? 3 : h >= 9 ? 2 : 1) : t === 6 || t === 0 ? 3 : 0; }
function vNhacDB(){
  const L = dbLan(); if (isNCC() || !L) return '';
  const T = dbTuans(), P = dbPairs(T).filter(p => canEdit(p.v) && dbThieu(p.v, p.c, T).length); if (!P.length) return '';
  const theo = {}; P.forEach(p => theo[p.v.nv] = (theo[p.v.nv] || 0) + 1);
  return `<button class="box ${L === 3 ? 'e' : 'w'} card" data-tab="db" style="text-align:left"><b>${L === 3 ? 'Đã quá hạn dự báo' : `Nhắc lần ${L}: cập nhật dự báo`}: còn ${P.length} cây chưa xong</b><br>
    <span class="xs">Hạn 15h thứ 6. Cần số lượng từng ngày và giá mua của 2 tuần ${dm(T[1].s)}–${dm(T[2].e)}, tổng tuần của 2 tuần sau đó. Bấm để nhập.${isQL() || isTM() ? '<br>Theo người nhập: ' + Object.entries(theo).map(([k, n]) => `${esc(k)} ${n}`).join(' · ') : ''}</span></button>`;
}
function vDB(){
  if (S.dbF) return vDBF();
  const T = dbTuans(), mode = S.dbm || 'nhap';
  const seg = `<div class="seg">${[['nhap','Nhập dự báo'],['ss','So sánh dư / thiếu']].map(([k, t]) => `<button class="${mode === k ? 'on' : ''}" data-act="dbm" data-m="${k}">${t}</button>`).join('')}</div>`;
  if (mode === 'ss') return seg + vSS(T);
  return seg + `<p class="mut xs">2 tuần kế tiếp nhập số lượng từng ngày, giá mua một số cho cả tuần. Tuần 3 và 4 nhập tổng cả tuần. ${isQL() || isTM() ? 'Bạn cập nhật được mọi vườn.' : 'Bạn cập nhật được các vườn mình nhập.'}</p>
  <input id="dbq" placeholder="Tìm nhà cung cấp, chủ vườn, sản phẩm…" value="${esc(S.dbq || '')}" autocomplete="off" aria-label="Tìm">
  <label class="chk"><input type="checkbox" id="dbt" ${S.dbt ? 'checked' : ''}>Chỉ cây chưa nhập xong</label><div id="dbout">${vDBL()}</div>`;
}
// So sánh 4 số theo sản phẩm và theo NCC: kế hoạch, đã phân bổ, NCC dự kiến bán (lý thuyết), dự báo (thực tế).
// NCC: dư/thiếu = dự báo − phân bổ. Sản phẩm: dư/thiếu = dự báo − kế hoạch (chưa có kế hoạch thì so với phân bổ). Lệch trong 5% coi là đủ.
const maOf = x => (D.sp.find(s => s.ten === x) || {}).ma || dmOf(x).ma || '';
const NCC_TRONG = 'Chưa gắn NCC';
function khKy(a, W){ let s = 0; W.forEach(w => w.ngay.forEach(x => { const d = pd(x), m = d.getMonth(); s += (+(a || [])[m] || 0) / new Date(d.getFullYear(), m + 1, 0).getDate(); })); return s; }
function duThieu(co, can){ if (!can) return null; const t = co - can; return Math.abs(t) <= can * .05 ? {k:'du', t:0, chu:'Đủ'} : t < 0 ? {k:'thieu', t, chu:'Thiếu ' + fmt(-t)} : {k:'thua', t, chu:'Dư ' + fmt(t)}; }
function ssRows(T){
  const W = S.ssw ? [T[+S.ssw]] : T.slice(1), vu = S.ssv || 'ALL', regs = vu === 'ALL' ? ['MB','MN'] : [vu], K = D.kh || {}, PB = K.pb || {}, by = {};
  const mon = (ma, ten) => { const k = ma || ten; return by[k] = by[k] || {k, ma, ten:ten || (K.ten || {})[ma] || ma, dv:ten ? unitOf(ten) : 'kg', kh:0, pb:0, lt:0, db:0, ncc:{}, tam:false}; };
  const nha = (o, n) => { const k = khongDau(n); return o.ncc[k] = o.ncc[k] || {ten:n, pb:0, lt:0, db:0, tam:false}; };
  const tenTheoMa = {}; allCay().forEach(x => { const m = maOf(x); if (m && !tenTheoMa[m]) tenTheoMa[m] = x; });
  const co = new Set();
  pairs().forEach(({v, c}) => { const lt = W.reduce((s, w) => s + w.ngay.reduce((a, x) => a + lyThuyet(c, x), 0), 0), lap = co.has(dbKey(v, c)); co.add(dbKey(v, c));
    const db = W.reduce((s, w) => s + (lap && coDB(v, c, w) ? 0 : slTuan(v, c, w)), 0); if (!lt && !db) return;
    const m = maOf(c.loai), o = mon(m, tenTheoMa[m] || c.loai), n = nha(o, v.ncc || NCC_TRONG), tam = W.some(w => !coDB(v, c, w) && w.ngay.some(x => trongVu(c, x)));
    [o, n].forEach(z => { z.lt += lt; z.db += db; z.tam = z.tam || tam; }); });
  regs.forEach(r => Object.entries(PB[r] || {}).forEach(([ma, L]) => Object.entries(L).forEach(([n, a]) => { const x = khKy(a, W); if (!x) return; const o = mon(ma, tenTheoMa[ma]); o.pb += x; nha(o, n).pb += x; })));
  Object.values(by).forEach(o => { if (o.ma) regs.forEach(r => o.kh += khKy((K[r] || {})[o.ma], W)); o.kq = duThieu(o.db, o.kh || o.pb); });
  const diem = o => o.kq ? o.kq.t : 1e12;
  return Object.values(by).sort((a, b) => diem(a) - diem(b));
}
function vSS(T){
  const R = ssRows(T), vu = S.ssv || 'ALL', K = D.kh, loc = S.ssl || '', dem = k => R.filter(o => (o.kq ? o.kq.k : 'chua') === k).length, coPB = K && K.pb && ['MB','MN'].some(r => Object.keys(K.pb[r] || {}).length);
  const L = R.filter(o => !loc || (o.kq ? o.kq.k : 'chua') === loc), so = (x, tam) => x >= .5 ? fmt(x) + (tam ? '*' : '') : '—';
  const o3 = (k, t, m) => `<button class="${loc === k ? 'on' : ''}" style="--m:${m};--ch:#fff" data-act="ssl" data-v="${k}" aria-pressed="${loc === k}"><b>${dem(k)}</b>${t}</button>`;
  return `<div class="row"><select id="ssw" aria-label="Tuần"><option value="">Cả 4 tuần tới</option>${T.slice(1).map(w => `<option value="${w.i}" ${+S.ssw === w.i ? 'selected' : ''}>${dm(w.s)}–${dm(w.e)}</option>`).join('')}</select>
    <select id="ssv" aria-label="Miền">${Object.entries(VU).map(([k, t]) => `<option value="${k}" ${vu === k ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
  ${coPB ? '' : `<div class="box w sm" style="margin-top:10px">Chưa có số phân bổ cho nhà cung cấp. ${isQL() ? 'Vào menu → <b>Danh mục cây & kế hoạch năm</b> → tải biểu mẫu KHKD, điền thêm dòng có tên nhà cung cấp rồi tải lên.' : 'Nhờ quản lý tải lên.'}</div>`}
  <div class="tts" style="margin-top:10px">${o3('thieu', 'Thiếu', '#b42318')}${o3('thua', 'Dư', '#e8772e')}${o3('du', 'Đủ', '#1e8a45')}${o3('chua', 'Chưa có KH', '#56665b')}</div>
  ${L.map(o => `<details class="wkd ss"><summary><span><b>${esc(o.ten)}</b></span><b class="${!o.kq ? 'mut' : o.kq.k === 'thieu' ? 'red' : o.kq.k === 'du' ? 'gr' : 'cam'}">${o.kq ? o.kq.chu : 'Chưa có KH'}${o.kq && o.kq.t ? ' ' + o.dv : ''}</b>
    <small>KH ${so(o.kh)} · Phân bổ ${so(o.pb)} · NCC bán ${so(o.lt)} · Dự báo ${so(o.db, o.tam)}</small></summary>
    <table class="tb"><tr><th>NCC</th><th>Phân bổ</th><th>NCC bán</th><th>Dự báo</th><th>Dư/thiếu</th></tr>
    ${Object.values(o.ncc).sort((a, b) => (a.db - a.pb) - (b.db - b.pb)).map(n => { const q = duThieu(n.db, n.pb); return `<tr><td>${esc(n.ten)}</td><td>${so(n.pb)}</td><td>${so(n.lt)}</td><td>${so(n.db, n.tam)}</td><td class="${!q ? 'mut' : q.k === 'thieu' ? 'red' : q.k === 'du' ? 'gr' : 'cam'}">${q ? q.t ? (q.t > 0 ? '+' : '−') + fmt(Math.abs(q.t)) : 'đủ' : '—'}</td></tr>`; }).join('')}</table></details>`).join('') || '<p class="empty">Không có sản phẩm nào.</p>'}
  <p class="mut xs">Bấm tên sản phẩm để xem từng nhà cung cấp. Dư/thiếu của sản phẩm = dự báo − kế hoạch (chưa có kế hoạch thì so với phân bổ). Dư/thiếu của nhà cung cấp = dự báo − phân bổ. Lệch trong 5% là đủ. Dấu * là còn chỗ chưa nhập dự báo, đang tạm lấy số NCC dự kiến bán.${vu === 'ALL' ? '' : ' <b>Dự báo và NCC bán chưa chia miền</b>, là tổng cả 2 miền.'}</p>
  <button class="btn2" data-act="dbxlsx">${I.dl}Tải Excel dự báo + so sánh</button>`;
}
function vDBL(){
  const T = dbTuans(), q = khongDau(S.dbq || '');
  const P = dbPairs(T).filter(({v}) => canEdit(v)).map(p => ({...p, th:dbThieu(p.v, p.c, T)}));
  const L = P.filter(p => (!S.dbt || p.th.length) && (!q || [p.v.ncc, p.v.chu, p.c.loai, p.v.vung].some(x => khongDau(x).includes(q))))
    .sort((a, b) => (b.th.length > 0) - (a.th.length > 0) || String(a.v.ncc || a.v.chu).localeCompare(String(b.v.ncc || b.v.chu), 'vi') || a.c.loai.localeCompare(b.c.loai, 'vi'));
  if (!P.length) return '<p class="empty">Chưa có cây nào thu trong 4 tuần tới.</p>';
  return `<p class="sm"><b>${P.filter(p => !p.th.length).length}/${P.length}</b> cây đã nhập đủ</p>` + (L.length ? L.map(({v, c, th}) => { const d = dbOf(v, c);
    return `<button class="card" data-act="dbopen" data-k="${esc(dbKey(v, c))}" style="border-left:7px solid ${th.length ? 'var(--ac)' : 'var(--g)'}"><div class="ct"><b>${esc(c.loai)}</b><span class="tag ${th.length ? 'o' : ''}">${th.length ? 'Còn thiếu tuần ' + th.join(', ') : 'Đủ 4 tuần'}</span></div>
    <div class="sm">${v.ncc ? `<b>${esc(v.ncc)}</b> · ` : ''}vườn ${esc(v.chu)}</div>
    <div class="mut xs">${T.slice(1).map(w => `${dm(w.s)}: ${coDB(v, c, w) ? '<b>' + fmt(slTuan(v, c, w)) + '</b>' : '—'}`).join(' · ')}${d.luc ? `<br>${esc(d.ai)} cập nhật ${esc(d.luc)}` : ''}</div></button>`; }).join('') : '<p class="empty">Không có cây nào khớp.</p>');
}
function dbTim(k){ const i = k.indexOf('|'), v = vById(k.slice(0, i)), c = v && !v.xoa && v.cay.find(x => x.loai === k.slice(i + 1)); return c ? {v, c} : null; }
function dbMo(k){
  const p = dbTim(k); if (!p) { toast('Cây này không còn trong vườn'); return; }
  const d = dbOf(p.v, p.c), val = {}, so = x => x ? fmt(x) : x === 0 ? '0' : '';
  dbTuans().forEach(w => { if (w.i <= DB_NGAY) { w.ngay.forEach(x => { if (d.n[x] != null) val['s:' + x] = so(d.n[x]); }); if (d.g[w.s]) val['g:' + w.s] = fmt(d.g[w.s]); } else if (d.w[w.s] != null) val['w:' + w.s] = so(d.w[w.s]); });
  S.dbF = {k, val, goc:JSON.stringify(val)}; dbNhap(); go(); window.scrollTo(0, 0);
}
const dbSua = () => !!S.dbF && JSON.stringify(S.dbF.val) !== S.dbF.goc;
function dbNhap(){ try { if (dbSua()) localStorage.setItem(KEY + '_nhapdb', JSON.stringify(S.dbF)); else localStorage.removeItem(KEY + '_nhapdb'); } catch(e) {} }
function dbDong(){ S.dbF = null; dbNhap(); }
function vDBF(){
  const p = dbTim(S.dbF.k); if (!p) { dbDong(); return '<p class="empty">Cây này không còn trong vườn.</p>'; }
  const {v, c} = p, T = dbTuans(), V = S.dbF.val, u = unitOf(c.loai), d = dbOf(v, c), t = today(), lat = c.lat ?? v.lat, lng = c.lng ?? v.lng;
  const o = (k, ph, lab) => `<input data-db="${k}" inputmode="decimal" value="${esc(V[k] || '')}" placeholder="${esc(ph)}" aria-label="${lab}" autocomplete="off">`;
  const ngay = w => `<div class="row dbg"><div><label for="dbg${w.i}">Giá mua cả tuần (đ/${u})</label>${o('g:' + w.s, c.gia ? fmt(c.gia) : '', 'Giá mua tuần').replace('<input', `<input id="dbg${w.i}"`)}</div>
    <div><label for="dbd${w.i}">Mỗi ngày như nhau (${u})</label><div class="row"><input id="dbd${w.i}" data-dbd="${w.i}" inputmode="decimal" autocomplete="off"><button class="btn2" data-act="dbdien" data-i="${w.i}" style="flex:0 0 auto;width:auto">Điền</button></div></div></div>
    <div class="dbn">${w.ngay.filter(x => x >= t).map(x => `<label class="${trongVu(c, x) ? '' : 'ngoai'}"><span>${THU[pd(x).getDay()]} ${dm(x)}</span>${o('s:' + x, trongVu(c, x) ? fmt(lyThuyet(c, x)) : 'ngoài vụ', 'Số lượng ' + dm(x))}</label>`).join('')}</div>`;
  return `<div class="crop" style="border-left-color:var(--g)"><div class="ct"><b>${esc(c.loai)}</b><span class="tag">thu ${dmn(c.bd)} → ${dmn(c.kt)}</span></div>
    <p class="sm" style="margin:6px 0">${v.ncc ? `Nhà cung cấp: <b>${esc(v.ncc)}</b><br>` : ''}Vườn: <b>${esc(v.chu)}</b> · ${esc([v.xa, v.vung].filter(Boolean).join(', '))}${v.dt ? ` · ${esc(String(v.dt).replace('.', ','))} ha` : ''}<br>
    Lý thuyết: bán cho VF ${qty(c.loai, c.vf)}, khoảng ${fmt(lyThuyet(c, c.bd))} ${u}/ngày${c.gia ? ` · giá muốn bán ${fmt(c.gia)}đ` : ''}${d.luc ? `<br><span class="mut xs">${esc(d.ai)} cập nhật lúc ${esc(d.luc)}</span>` : ''}</p>
    <div class="row"><a class="btn2" href="https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}" target="_blank" rel="noopener">${I.route}Chỉ đường</a>
    <button class="btn2" data-act="dbsualo" data-id="${esc(v.id)}">${I.edit}Đổi lô thửa</button></div></div>
  ${T.map(w => { const ten = w.i ? `Tuần ${w.i}` : 'Tuần này', lt = w.ngay.reduce((s, x) => s + lyThuyet(c, x), 0);
    return `<details class="wkd" ${w.i && (w.ngay.some(x => trongVu(c, x)) || coDB(v, c, w)) ? 'open' : ''}><summary><span>${ten}: ${dm(w.s)}–${dm(w.e)}</span><b id="dbt${w.i}">${!w.ngay.some(x => trongVu(c, x)) && !coDB(v, c, w) ? '<span class="mut">ngoài vụ thu</span>' : dbTongTxt(w, u)}</b></summary>
    ${w.i <= DB_NGAY ? ngay(w) : `<label for="dbw${w.i}">Tổng cả tuần (${u})</label><div style="margin-bottom:10px">${o('w:' + w.s, lt ? fmt(lt) : 'ngoài vụ thu', 'Tổng tuần ' + w.i).replace('<input', `<input id="dbw${w.i}"`)}</div>`}</details>`; }).join('')}
  <p class="mut xs">Số mờ trong ô là số lý thuyết app chia đều. Ngày không có hàng thì ghi 0. Để trống là chưa dự báo.</p>
  <button class="btn" data-act="dbluu">Lưu dự báo</button><button class="btn2" data-act="dbhuy" style="margin-top:8px">Quay lại danh sách</button>`;
}
function dbTongTxt(w, u){ const V = S.dbF.val, K = w.i <= DB_NGAY ? w.ngay.map(x => V['s:' + x]) : [V['w:' + w.s]], L = K.filter(x => x != null && x !== ''); return L.length ? `${fmt(L.reduce((s, x) => s + num(x), 0))} ${u}` : 'chưa nhập'; }
function dbDien(i){
  const p = dbTim(S.dbF.k), w = dbTuans()[i], x0 = $(`[data-dbd="${i}"]`).value.trim();
  if (!p || !x0) { toast('Gõ số lượng mỗi ngày trước'); return; }
  const N = w.ngay.filter(x => x >= today() && trongVu(p.c, x)); if (!N.length) { toast('Tuần này ngoài vụ thu của cây. Có hàng thì gõ từng ngày.', 5000); return; }
  N.forEach(x => S.dbF.val['s:' + x] = x0);
  dbNhap(); render();
}
function dbLuu(){
  const p = dbTim(S.dbF.k); if (!p || !canEdit(p.v)) { toast('Bạn không cập nhật được vườn này'); return; }
  const V = S.dbF.val, cu = dbOf(p.v, p.c), gui = {n:{}, w:{}, g:{}}; let xau = '';
  const doc = x => { x = String(x ?? '').trim(); if (!x) return null; if (!/^[\d.,\s]+$/.test(x)) { xau = x; return 0; } return num(x); };
  const so = (f, k, o) => { const s = doc(V[o]), c0 = cu[f][k]; if (s === null ? c0 != null : s !== c0) gui[f][k] = s; };
  dbTuans().forEach(t => { if (t.i > DB_NGAY) { so('w', t.s, 'w:' + t.s); return; } so('g', t.s, 'g:' + t.s); t.ngay.filter(x => x >= today()).forEach(x => so('n', x, 's:' + x)); });
  if (xau) { toast(`Xem lại số "${xau}"`, 6000); return; }
  if (!['n','w','g'].some(f => Object.keys(gui[f]).length)) { dbDong(); toast('Không có gì thay đổi'); render(); return; }
  const k = S.dbF.k, truoc = D.db[k]; D.db[k] = dbTron(cu, gui);
  if (!push({act:'dubao', id:p.v.id, loai:p.c.loai, ...gui})) { if (truoc) D.db[k] = truoc; else delete D.db[k]; return; }
  const con = dbThieu(p.v, p.c); dbDong(); render(); window.scrollTo(0, 0);
  toast(con.length ? `Đã lưu. Còn thiếu số hoặc giá ở tuần ${con.join(', ')}.` : 'Đã lưu, đủ 4 tuần', 5000);
}
// Trộn ô vừa đổi vào số đang có (null = xóa ô), giống cách máy chủ làm
function dbTron(cu, gui){ const x = {n:{...cu.n}, w:{...cu.w}, g:{...cu.g}, ai:S.u.ten, luc:now()}; ['n','w','g'].forEach(f => Object.entries(gui[f] || {}).forEach(([k, y]) => { if (y === null) delete x[f][k]; else x[f][k] = y; })); return x; }
// Excel dự báo: từng ngày (2 tuần kế tiếp, kể cả tuần này) và tổng theo sản phẩm. Không có SĐT chủ vườn.
async function dbExcel(){
  try {
    toast('Đang chuẩn bị file Excel…'); await loadXLSX();
    const T = dbTuans(), P = dbPairs(T), ma = maOf;
    const chung = (v, c) => ({'Nhà cung cấp':v.ncc || '', 'Chủ vườn':v.chu, 'Mã hàng':ma(c.loai), 'Sản phẩm':c.loai, 'ĐVT':unitOf(c.loai)});
    const lo = (v, c) => ({'Vùng':v.vung, 'Xã/phường':v.xa, 'Diện tích (ha)':v.dt || '', 'Vĩ độ':c.lat ?? v.lat, 'Kinh độ':c.lng ?? v.lng, 'Bắt đầu thu':dmy(c.bd), 'Kết thúc thu':dmy(c.kt), 'Người nhập vườn':v.nv, 'Người dự báo':dbOf(v, c).ai || '', 'Lúc cập nhật':dbOf(v, c).luc || '', 'Mã vườn':v.id});
    const tron = x => Math.round(x * 10) / 10;
    const ngay = P.flatMap(({v, c}) => T.slice(0, DB_NGAY + 1).flatMap(w => w.ngay.filter(x => x >= today() && (trongVu(c, x) || dbOf(v, c).n[x] != null)).map(x => { const d = dbOf(v, c).n[x];
      return {...chung(v, c), 'Ngày':dmy(x), 'Thứ':THU[pd(x).getDay()], 'SL dự báo':d ?? '', 'Giá mua tuần (đ)':dbOf(v, c).g[w.s] || '', 'SL lý thuyết':tron(lyThuyet(c, x)), ...lo(v, c)}; })));
    const tuan = P.map(({v, c}) => ({...chung(v, c), ...Object.fromEntries(T.slice(1).map(w => [`Tuần ${dm(w.s)}-${dm(w.e)}`, tron(slTuan(v, c, w))])), 'Còn thiếu tuần':dbThieu(v, c, T).join(', '), ...lo(v, c)}));
    const ky = S.ssw ? `${dm(T[+S.ssw].s)}-${dm(T[+S.ssw].e)}` : `${dm(T[1].s)}-${dm(T[4].e)}`, R = ssRows(T), chu = q => q ? q.k === 'du' ? 'Đủ' : q.k === 'thieu' ? 'Thiếu' : 'Dư' : '';
    const ssSP = R.map(o => ({'Kỳ':ky, 'Miền kế hoạch':VU[S.ssv || 'ALL'], 'Mã hàng':o.ma, 'Sản phẩm':o.ten, 'ĐVT':o.dv, 'Kế hoạch':tron(o.kh), 'Phân bổ NCC':tron(o.pb), 'NCC dự kiến bán':tron(o.lt), 'Dự báo':tron(o.db), 'Dự báo − Kế hoạch':o.kh ? tron(o.db - o.kh) : '', 'Dự báo − Phân bổ':o.pb ? tron(o.db - o.pb) : '', 'Kết quả':chu(o.kq), 'Còn chỗ chưa dự báo':o.tam ? 'x' : ''}));
    const ssN = R.flatMap(o => Object.values(o.ncc).map(n => ({'Kỳ':ky, 'Mã hàng':o.ma, 'Sản phẩm':o.ten, 'ĐVT':o.dv, 'Nhà cung cấp':n.ten, 'Phân bổ':tron(n.pb), 'NCC dự kiến bán':tron(n.lt), 'Dự báo':tron(n.db), 'Dư (+) / thiếu (−)':n.pb ? tron(n.db - n.pb) : '', 'Kết quả':chu(duThieu(n.db, n.pb)), 'Còn chỗ chưa dự báo':n.tam ? 'x' : ''})));
    const wb = XLSX.utils.book_new(), them = (ten, R) => { const ws = XLSX.utils.json_to_sheet(R); ws['!cols'] = Object.keys(R[0] || {a:1}).map(k => ({wch:Math.max(11, k.length + 2)})); XLSX.utils.book_append_sheet(wb, ws, ten); };
    them('Theo ngày', ngay); them('Theo tuần', tuan); them('So sánh sản phẩm', ssSP); them('So sánh NCC', ssN);
    XLSX.writeFile(wb, `Du_bao_san_luong_${today()}.xlsx`); toast('Đã tải file Excel về thư mục Tải xuống');
  } catch(e) { toast('Chưa tạo được file Excel. Có sóng thì thử lại.', 6000); }
}
// Biểu mẫu kế hoạch kinh doanh: đúng 2 sheet KHKD_MN, KHKD_MB, điền sẵn số đang dùng.
// Dòng để trống Nhà cung cấp = kế hoạch chung của món; dòng có tên = số phân bổ cho nhà cung cấp đó. Sửa xong tải lên lại bằng nút "Tải file kế hoạch năm".
async function xuatMauKH(){
  try {
    toast('Đang chuẩn bị biểu mẫu…'); await loadXLSX();
    const K = D.kh || {MB:{}, MN:{}, ten:{}}, nam = K.nam || new Date().getFullYear(), ten = {};
    D.sp.filter(x => x.ma && x.dvt === 'kg').forEach(x => { if (!ten[x.ma]) ten[x.ma] = x.ten; });
    Object.entries(K.ten || {}).forEach(([m, t]) => ten[m] = t); ['MB','MN'].forEach(r => Object.keys(K[r] || {}).forEach(m => { if (!ten[m]) ten[m] = ''; }));
    const wb = XLSX.utils.book_new(), M12 = Array.from({length:12}, (_, i) => i);
    [['KHKD_MN','MN'],['KHKD_MB','MB']].forEach(([sn, r]) => {
      const ws = XLSX.utils.aoa_to_sheet([['Mã hàng','Tên hàng','ĐVT','Nhà cung cấp', ...M12.map(i => `KHKD T${i + 1}`)], ...Object.keys(ten).sort().flatMap(m => [['', K[r] && K[r][m]], ...Object.entries((K.pb && K.pb[r] || {})[m] || {})].map(([n, a]) => [m, ten[m], 'kg', n, ...M12.map(i => a && a[i] ? a[i] : '')]))]);
      ws['!cols'] = [{wch:11}, {wch:34}, {wch:6}, {wch:24}, ...M12.map(() => ({wch:10}))]; XLSX.utils.book_append_sheet(wb, ws, sn); });
    XLSX.writeFile(wb, `BIEU_MAU_KHKD_${nam}.xlsx`); toast('Đã tải biểu mẫu về thư mục Tải xuống');
  } catch(e) { toast('Chưa tạo được biểu mẫu. Có sóng thì thử lại.', 6000); }
}
function spThem(){
  const ten = String($('#spten').value || '').replace(/\s+/g, ' ').trim(), dvt = $('#spdvt').value, ma = String($('#spma').value || '').trim().toUpperCase();
  if (ten.length < 2) { toast('Nhập tên sản phẩm trước'); return; }
  if (D.sp.some(x => khongDau(x.ten) === khongDau(ten))) { toast('Sản phẩm này đã có'); return; }
  D.sp.push({ten, dvt, ma}); if (!push({act:'spthem', ten, dvt, maHang:ma})) { D.sp.pop(); return; }
  toast(`Đã thêm ${ten}`); render();
}

/* ---------- Danh mục cây & kế hoạch năm (chỉ quản lý) ---------- */
function vDM(){
  const K = D.kh, m = new Date().getMonth(), nMa = r => K && K[r] ? Object.keys(K[r]).length : 0;
  const khBox = K ? `<div class="box ${K.gia ? 'w' : 'ok'} sm">Đang dùng: <b>${esc(K.file)}</b>${K.luc ? ` · đọc lúc ${esc(K.luc)}` : ''}<br>${nMa('MB')} mã Miền Bắc · ${nMa('MN')} mã Miền Nam${K.nam ? ` · năm ${K.nam}` : ''}${K.gia ? '<br>Đây là số giả để xem thử. Tải file thật để thay.' : ''}</div>`
    : '<div class="box w sm">Chưa có kế hoạch năm.</div>';
  const kt = (r, ma) => K && K[r] && K[r][ma] ? tan(K[r][ma][m]) : '—';
  return `<h2>Kế hoạch kinh doanh năm</h2>${khBox}
  <label class="btn" style="margin:0 0 6px">${I.dl}Tải file kế hoạch năm (Excel)<input type="file" accept=".xlsx,.xls,.xlsm" data-kh hidden></label>
  <button class="btn2" data-act="khmau" style="margin:0 0 6px">${I.dl}Tải biểu mẫu KHKD (2 sheet: KHKD_MN, KHKD_MB)</button>
  <p class="mut xs">Chọn nguyên file <b>BC_THU_MUA_2026.xlsx</b> (hoặc file Kế hoạch kinh doanh), hoặc <b>biểu mẫu KHKD</b> tải ở nút trên rồi điền số. Trong biểu mẫu: dòng để trống cột <b>Nhà cung cấp</b> là kế hoạch chung; muốn phân bổ thì thêm dòng cùng mã hàng, ghi đúng tên nhà cung cấp như trong app. App tự đọc sheet <b>KHKD MB</b> và <b>KHKD MN</b>: cột Mã hàng và KHKD T1…T12 (kg). Có kế hoạch mới thì tải lại file, số cũ được thay.${DEMO ? ' Bản demo: file chỉ đọc và lưu trên máy này, không gửi đi đâu.' : ''}</p>
  <h2>Danh sách sản phẩm (${D.sp.length} món)</h2>
  <p class="mut xs">Nhà cung cấp chỉ chọn được loại cây trong danh sách này. Nhân viên chọn được cả loại cây ở mục dưới. Thay danh sách: tải file Excel có cột <b>Tên</b> (vd "Tên TM"), <b>ĐVT</b> (kg / cây / trái), <b>Mã hàng</b> (nếu có).</p>
  <details class="alt"><summary>Xem danh sách</summary><p class="sm">${D.sp.map(x => `${esc(x.ten)} <span class="mut">(${esc(x.dvt)})</span>`).join(' · ')}</p></details>
  <label class="btn2" style="margin:8px 0 6px">${I.dl}Tải file danh sách sản phẩm<input type="file" accept=".xlsx,.xls,.xlsm" data-spf hidden></label>
  <h2>Thêm 1 sản phẩm mới</h2>
  <label for="spten">Tên sản phẩm</label><input id="spten" autocomplete="off" placeholder="vd CAI BO XOI" autocapitalize="characters">
  <div class="row"><div><label for="spdvt">ĐVT</label><select id="spdvt"><option value="kg">kg</option><option value="cây">cây / trái</option></select></div>
  <div><label for="spma">Mã hàng (nếu có)</label><input id="spma" autocomplete="off" placeholder="vd RL0309" autocapitalize="characters"></div></div>
  <button class="btn2" data-act="spthem" style="margin-top:10px">${I.plus}Thêm sản phẩm</button>
  <h2>Loại cây (thêm riêng cho nhân viên)</h2>
  <p class="mut xs">Mã hàng: để khớp với kế hoạch. Số ngày từ trồng đến thu và số ngày thu kéo dài: để app tính ngày thu dự kiến từ ngày trồng. Số ghi "tạm" là số tham khảo chung, nên sửa theo thực tế vùng mình. Sửa xong tự lưu.</p>
  ${D.cay.map((x, i) => { const d = dmOf(x), ten = K && d.ma && K.ten[d.ma];
    return `<div class="crop"><div class="ct"><b>${esc(x)}</b>${d.tam ? '<span class="tag o">số ngày tạm</span>' : ''}</div>
    <div class="row"><div><label for="dm${i}ma">Mã hàng</label><input id="dm${i}ma" data-dm="${i}:ma" value="${esc(d.ma)}" placeholder="vd RQ0206" autocapitalize="characters"></div>
    <div><label>KH tháng ${m + 1} (tấn)</label><p class="sm" style="margin:10px 0 0">Bắc ${kt('MB', d.ma)} · Nam ${kt('MN', d.ma)}</p></div></div>
    ${d.ma && K && !ten && !K.MB[d.ma] && !K.MN[d.ma] ? '<p class="xs red" style="margin:4px 0 0">Mã này không có trong kế hoạch đang dùng.</p>' : ten ? `<p class="xs mut" style="margin:4px 0 0">Trong kế hoạch: ${esc(ten)}</p>` : ''}
    <div class="row"><div><label for="dm${i}td">Trồng → thu (ngày)</label><input id="dm${i}td" data-dm="${i}:td" inputmode="numeric" value="${esc(d.td)}"></div>
    <div><label for="dm${i}tk">Thu kéo dài (ngày)</label><input id="dm${i}tk" data-dm="${i}:tk" inputmode="numeric" value="${esc(d.tk)}"></div></div></div>`; }).join('')}
  <h2>Thêm loại cây</h2>
  <input id="dmnew" list="khlist" placeholder="Gõ tên hoặc chọn từ kế hoạch" autocomplete="off">
  <datalist id="khlist">${K ? Object.entries(K.ten).map(([ma, t]) => `<option value="${esc(ma)} · ${esc(t)}">`).join('') : ''}</datalist>
  <button class="btn2" data-act="dmadd">${I.plus}Thêm loại cây</button>`;
}
function dmSet(t){
  const [i, k] = t.dataset.dm.split(':'), x = D.cay[+i]; if (!x) return;
  const d = D.dm[x] || (D.dm[x] = {ma:'', td:'', tk:''});
  if (k === 'ma') d.ma = t.value.trim().toUpperCase();
  else { const n = num(t.value); d[k] = n > 0 ? n : ''; d.tam = false; }
  if (push({act:'dm', ten:x, d:{...d}})) { toast('Đã lưu danh mục'); render(); }
}
function dmAdd(){
  const v = ($('#dmnew') && $('#dmnew').value || '').trim(); if (!v) { toast('Gõ tên loại cây trước'); return; }
  const m = v.match(/^([A-Z]{2}\d{3,})\s*·\s*(.+)$/i), ten = m ? m[2].trim() : v, ma = m ? m[1].toUpperCase() : '';
  if (D.cay.some(x => x.toLowerCase() === ten.toLowerCase())) { toast('Loại cây này đã có'); return; }
  D.cay.push(ten); D.dm[ten] = {ma, td:'', tk:''};
  if (push({act:'dm', ten, d:D.dm[ten], them:true})) { toast(`Đã thêm ${ten}. Nhập số ngày trồng → thu cho cây này.`, 5000); render(); }
}
// Đọc file kế hoạch: mọi sheet có cột "Mã hàng" và đủ 12 cột tháng (KHKD T1…T12 / T1…T12). Miền lấy theo cột Vùng hoặc tên sheet (MB/Bắc, MN/Nam).
// Cùng mã xuất hiện nhiều dòng (vd nhóm CORE và B2B) thì cộng lại. Chỉ lấy hàng tính bằng kg.
async function importKH(file){
  try {
    toast('Đang đọc file kế hoạch…', 8000); await loadXLSX();
    const wb = XLSX.read(await file.arrayBuffer(), {type:'array'});
    const kh = {MB:{}, MN:{}, pb:{MB:{}, MN:{}}, ten:{}, file:file.name, luc:now(), nam:+((file.name.match(/20\d\d/) || [])[0]) || new Date().getFullYear()};
    let nr = 0, bo = 0, npb = 0; const la = new Set(), tk = Object.fromEntries(nccList().map(n => [khongDau(n.ten), n.ten]));
    wb.SheetNames.forEach(sn => {
      const rows = XLSX.utils.sheet_to_json(wb.Sheets[sn], {header:1, raw:true, defval:null});
      const isMa = x => /^m[ãa]\s*h[àa]ng$/i.test(String(x ?? '').trim());
      const hi = rows.slice(0, 15).findIndex(r => r && r.some(isMa)); if (hi < 0) return;
      const H = rows[hi].map(x => String(x ?? '').trim()), mc = {};
      H.forEach((x, j) => { const q = x.match(/^(?:KHKD|FC|SL)?\s*T\s*0?(\d{1,2})$/i); if (q && +q[1] >= 1 && +q[1] <= 12 && mc[+q[1]] == null) mc[+q[1]] = j; });
      if (Object.keys(mc).length < 12) return;
      const cMa = H.findIndex(isMa), cTen = H.findIndex(x => /^t[êe]n\s*h[àa]ng$/i.test(x)), cDvt = H.findIndex(x => /^[đd]vt$/i.test(x)), cVung = H.findIndex(x => /^v[ùu]ng$/i.test(x)), cNcc = H.findIndex(x => /^(nha cung cap|ncc|ten ncc)$/.test(khongDau(x)));
      const vs = /(^|[^A-Z])MB([^A-Z]|$)|B[ẮA]C/i.test(sn) ? 'MB' : /(^|[^A-Z])MN([^A-Z]|$)|NAM/i.test(sn) ? 'MN' : null;
      rows.slice(hi + 1).forEach(r => {
        if (!r) return; const ma = String(r[cMa] ?? '').trim().toUpperCase(); if (!/^[A-Z]{2}\d{3,}$/.test(ma)) return;
        if (cDvt >= 0 && r[cDvt] && !/^kg$/i.test(String(r[cDvt]).trim())) { bo++; return; }
        const cv = cVung >= 0 ? String(r[cVung] ?? '').trim().toUpperCase() : '', vu = /^(MB|MN)$/.test(cv) ? cv : vs; if (!vu) return;
        let ncc = cNcc >= 0 ? String(r[cNcc] ?? '').replace(/\s+/g, ' ').trim() : '';
        if (ncc) { if (!Object.keys(mc).some(m => Number(r[mc[m]]))) return; const t = tk[khongDau(ncc)]; if (t) ncc = t; else la.add(ncc); npb++; }
        const O = ncc ? (kh.pb[vu][ma] = kh.pb[vu][ma] || {}) : kh[vu], ko = ncc || ma, a = O[ko] || (O[ko] = Array(12).fill(0));
        for (let m = 1; m <= 12; m++) a[m - 1] += Number(r[mc[m]]) || 0;
        if (cTen >= 0 && r[cTen]) kh.ten[ma] = String(r[cTen]).trim(); nr++;
      });
    });
    if (!nr) { toast('Không thấy sheet kế hoạch trong file này (cần cột "Mã hàng" và KHKD T1…T12). Chọn đúng file BC_THU_MUA hoặc Kế hoạch kinh doanh.', 9000); return; }
    const old = D.kh; D.kh = kh;
    if (!push({act:'kh', kh})) { D.kh = old; return; }
    const thieu = D.cay.filter(x => dmOf(x).ma && !kh.MB[dmOf(x).ma] && !kh.MN[dmOf(x).ma]);
    toast(`Đã đọc kế hoạch: ${Object.keys(kh.MB).length} mã Bắc, ${Object.keys(kh.MN).length} mã Nam${npb ? `, ${npb} dòng phân bổ NCC` : ''}${bo ? ` (bỏ ${bo} dòng không tính bằng kg)` : ''}.${la.size ? ` TÊN NCC CHƯA CÓ TÀI KHOẢN: ${[...la].slice(0, 8).join(', ')}${la.size > 8 ? '…' : ''}. Sửa tên cho khớp rồi tải lại.` : ''}${thieu.length ? ` Chưa khớp mã: ${thieu.join(', ')}.` : ''}`, la.size ? 15000 : 8000);
    render();
  } catch(e) { toast('Không đọc được file này. Mở thử bằng Excel xem file có lỗi không.', 7000); }
}

// Đọc file danh sách sản phẩm: dòng tiêu đề có cột Tên…, ĐVT/DVT…, Mã… Trùng tên thì lấy dòng đầu. Trái/cây → 'cây', còn lại 'kg'.
async function importSP(file){
  try {
    toast('Đang đọc danh sách sản phẩm…', 8000); await loadXLSX();
    const wb = XLSX.read(await file.arrayBuffer(), {type:'array'}), rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], {header:1, defval:null});
    const hi = rows.slice(0, 10).findIndex(r => r && r.some(x => /^t[êe]n/i.test(khongDau(x))));
    if (hi < 0) { toast('Không thấy cột "Tên" trong file.', 7000); return; }
    const H = rows[hi].map(x => khongDau(x)), cT = H.findIndex(x => /^ten/.test(x)), cU = H.findIndex(x => /^(dvt|don vi)/.test(x)), cM = H.findIndex(x => /^ma/.test(x));
    const seen = new Set(), sp = [];
    rows.slice(hi + 1).forEach(r => { if (!r || !r[cT]) return; const ten = String(r[cT]).replace(/\s+/g, ' ').trim(), k = khongDau(ten); if (seen.has(k)) return; seen.add(k);
      const u = cU >= 0 ? khongDau(r[cU]) : ''; sp.push({ten, dvt:/^(cay|trai)$/.test(u) ? 'cây' : 'kg', ma:cM >= 0 && r[cM] ? String(r[cM]).trim().toUpperCase() : ''}); });
    if (!sp.length) { toast('File không có sản phẩm nào.', 6000); return; }
    const old = D.sp; D.sp = sp;
    if (!push({act:'sp', sp})) { D.sp = old; return; }
    toast(`Đã thay danh sách: ${sp.length} sản phẩm`, 6000); render();
  } catch(e) { toast('Không đọc được file này.', 6000); }
}

/* ---------- Tài khoản (chỉ quản lý) ---------- */
const LOAI = {ql:'Quản lý', tm:'Thu mua', nv:'Cộng tác viên', ncc:'Nhà cung cấp'};
const loaiOf = n => n.ql ? 'ql' : n.tm ? 'tm' : n.ncc ? 'ncc' : 'nv';
function vTK(){
  const q = khongDau(S.tkq || ''), N = D.nv.filter(n => !q || khongDau(n.ten).includes(q) || String(n.pin || '').includes(q));
  const dem = n => D.vuon.filter(v => !v.xoa && (n.ncc ? v.ncc === n.ten : v.nv === n.ten)).length;
  const row = n => `<div class="crop"><div class="ct"><b>${esc(n.ten)}</b><span>${n.khoa ? '<span class="tag e">đang khóa</span>' : ''}</span></div>
    <p class="sm" style="margin:4px 0">Mã đăng nhập: <b style="letter-spacing:2px">${esc(n.pin || '—')}</b> · ${dem(n)} vườn${n.goc && n.goc !== n.ten ? ` · tên gốc: ${esc(n.goc)}` : ''}</p>
    ${n.ten === S.u.ten ? '' : `<div class="row"><button class="btn2" data-act="tkkhoa" data-t="${esc(n.ten)}">${n.khoa ? 'Mở khóa' : 'Khóa'}</button><button class="btn2" data-act="tkma" data-t="${esc(n.ten)}">Đổi mã mới</button></div>${n.ql || n.ncc ? '' : `<button class="btn2" data-act="tkloaidoi" data-t="${esc(n.ten)}" style="margin-top:8px">${n.tm ? 'Chuyển thành Cộng tác viên' : 'Chuyển thành Thu mua (sửa được mọi vườn)'}</button>`}`}</div>`;
  return `<p class="mut xs">Gửi mã cho từng người qua Zalo riêng. Khóa: người đó vào app không được nữa, dữ liệu vẫn giữ. Đổi mã: mã cũ hết dùng (khi lộ mã).</p>
  <h2>Thêm tài khoản</h2>
  <div class="row"><div><label for="tkten">Tên</label><input id="tkten" autocomplete="off" placeholder="vd: NCC Minh Tâm"></div>
  <div><label for="tkloai">Loại</label><select id="tkloai"><option value="ncc">Nhà cung cấp</option><option value="nv">Cộng tác viên</option><option value="tm">Thu mua</option><option value="ql">Quản lý</option></select></div></div>
  <button class="btn" data-act="tkthem">${I.plus}Tạo tài khoản, cấp mã</button>
  <h2>Danh sách (${D.nv.length})</h2>
  <input id="tkq" placeholder="Tìm tên hoặc mã…" value="${esc(S.tkq || '')}" autocomplete="off">
  ${['ql','tm','nv','ncc'].map(k => { const L = N.filter(n => loaiOf(n) === k); return L.length ? `<h2>${LOAI[k]} (${L.length})</h2>` + L.map(row).join('') : ''; }).join('')}`;
}
async function tkDo(sub, ten, loai){
  ten = String(ten || '').replace(/\s+/g, ' ').trim();
  if (sub === 'them') {
    if (ten.length < 2) { toast('Nhập tên trước'); return; }
    if (D.nv.some(n => khongDau(n.ten) === khongDau(ten))) { toast('Tên này đã có'); return; }
  }
  if (DEMO) {
    const ma = () => { let m; do { m = String(100000 + Math.floor(Math.random() * 900000)); } while (D.nv.some(n => n.pin === m)); return m; };
    const n = D.nv.find(x => x.ten === ten);
    if (sub === 'them') D.nv.push({ten, pin:ma(), ql:loai === 'ql', tm:loai === 'tm', ncc:loai === 'ncc'});
    else if (sub === 'loai' && n) n.tm = loai === 'tm';
    else if (sub === 'khoa' && n) n.khoa = !n.khoa;
    else if (sub === 'doima' && n) n.pin = ma();
    save();
  } else {
    try { toast('Đang lưu…'); const j = await api('tk', {sub, ten, loai, khoa: sub === 'khoa' ? !(D.nv.find(x => x.ten === ten) || {}).khoa : undefined}); D.nv = j.nv; save(); }
    catch(e) { toast(e.message, 7000); return; }
  }
  const n = D.nv.find(x => x.ten === ten);
  toast(sub === 'loai' ? `${ten} giờ là ${LOAI[loaiOf(n)]}` : sub === 'them' ? `Đã tạo. Mã của ${ten}: ${n && n.pin}` : sub === 'doima' ? `Mã mới của ${ten}: ${n && n.pin}` : (n && n.khoa ? `Đã khóa ${ten}` : `Đã mở khóa ${ten}`), 8000);
  render();
}
// Mỗi người tự đổi tên hiển thị của mình. Máy chủ đổi luôn tên ở các vườn liên quan.
async function doiTen(){
  const t = String(($('#tenmoi') || {}).value || '').replace(/\s+/g, ' ').trim();
  if (t.length < 2 || t.length > 60) { toast('Tên từ 2 đến 60 chữ'); return; }
  if (t === S.u.ten) { S.doiTen = false; render(); return; }
  if (D.nv.some(n => n.ten !== S.u.ten && khongDau(n.ten) === khongDau(t))) { toast('Đã có người dùng tên này, chọn tên khác'); return; }
  const cu = S.u.ten;
  if (!DEMO) { if (D.q.length) { toast('Đang còn phần chờ gửi. Có sóng gửi xong rồi đổi tên.'); return; }
    try { const j = await api('doiten', {ten:t}); S.u = j.u; D.me = j.u; } catch(e) { toast(e.message, 7000); return; } }
  D.nv.forEach(n => { if (n.ten === cu) n.ten = t; });
  D.vuon.forEach(v => { if (v.nv === cu) v.nv = t; if (v.ncc === cu) v.ncc = t; });
  if (DEMO) { S.u = D.nv.find(n => n.ten === t) || S.u; try { localStorage.setItem(UKEY, t); } catch(e) {} }
  save(); S.doiTen = false; toast('Đã đổi tên thành ' + t); render(); if (!DEMO) taiVe();
}

/* ---------- Bản đồ ---------- */
// Mỗi chấm = một chỗ: cây có định vị riêng ra chấm riêng, các cây còn lại gộp ở vị trí vườn.
function mapDiem(){
  return live().flatMap(v => { const C = v.cay.filter(c => !S.mapCay || c.loai === S.mapCay), chung = C.filter(c => c.lat == null);
    return [...(chung.length ? [{v, cay:chung, lat:v.lat, lng:v.lng}] : []), ...C.filter(c => c.lat != null).map(c => ({v, cay:[c], lat:c.lat, lng:c.lng}))]; })
    .map(d => ({...d, tt:ttNhom(d.cay)})).sort((a,b) => (a.tt === 'dang') - (b.tt === 'dang'));   // chấm đang thu vẽ sau cùng cho nằm trên
}
// Màu riêng cho từng loại cây (góc vàng trên vòng màu, hai loại cạnh nhau khác hẳn màu)
const mauCay = () => Object.fromEntries(cayDangCo().map((x, i) => [x, `hsl(${Math.round(i * 137.5) % 360} ${i % 2 ? 85 : 65}% ${[42, 56, 34][i % 3]}%)`]));
function vMap(){
  const theo = S.mapMau || 'cay', MC = mauCay(), dem = {}; mapDiem().filter(d => !S.mapTT || d.tt === S.mapTT).forEach(d => d.cay.forEach(c => dem[c.loai] = (dem[c.loai] || 0) + 1));
  return `<div class="seg">${[['cay','Màu theo sản phẩm'],['tt','Màu theo mùa vụ']].map(([k, t]) => `<button class="${theo === k ? 'on' : ''}" data-act="mapmau" data-m="${k}">${t}</button>`).join('')}</div>${nutMau('ttmap', mapDiem().map(d => d.tt), S.mapTT)}
  <select id="mc" aria-label="Lọc loại cây trên bản đồ"><option value="">Tất cả loại cây</option>${cayDangCo().map(x => `<option ${x === S.mapCay ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>
  <div id="map" style="margin-top:10px"></div>
  ${theo === 'cay' ? `<div class="chips mapcg">${cayDangCo().filter(x => dem[x]).map(x => `<button data-act="mapcay" data-v="${esc(x)}" class="${S.mapCay === x ? 'on' : ''}"><i style="background:${MC[x]}"></i>${esc(x)} <b>${dem[x]}</b></button>`).join('')}</div><p class="mut xs">Bấm tên sản phẩm để chỉ xem món đó, bấm lại để xem hết. Chỗ trồng nhiều loại thì chấm chia nhiều màu.</p>` : ''}
  <div class="row" style="margin-top:10px"><button class="btn2" data-act="me">${I.pin}Vị trí của tôi</button></div>
  <p class="mut xs">Bấm vào chấm để xem và chỉ đường. Cây có định vị riêng hiện thành chấm riêng. Một chỗ nhiều loại cây: còn cây đang thu thì chấm màu đang thu.</p>`;
}
function drawMap(){
  if (!window.L) { $('#map').innerHTML = '<p class="empty">Không tải được bản đồ (chưa có mạng).</p>'; return; }
  M = L.map('map', {zoomControl:true}).setView([11.8, 108.3], 9);
  // Bản đồ đường + vệ tinh: Esri. (Máy chủ OpenStreetMap bị chặn ở mạng VN; CARTO đòi mã đăng ký.)
  const duong = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {maxZoom:19, crossOrigin:true, attribution:'Powered by Esri | Esri, HERE, Garmin, USGS'});
  const veTinh = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {maxZoom:19, crossOrigin:true, attribution:'Powered by Esri | Esri, Maxar, Earthstar Geographics'});
  (S.layer === 'vt' ? veTinh : duong).addTo(M);
  L.control.layers({'Bản đồ đường':duong, 'Vệ tinh':veTinh}, null, {collapsed:false, position:'topright'}).addTo(M);
  M.on('baselayerchange', e => S.layer = e.layer === veTinh ? 'vt' : 'duong');
  const pts = [], theoCay = (S.mapMau || 'cay') === 'cay', MC = mauCay();
  mapDiem().filter(d => !S.mapTT || d.tt === S.mapTT).forEach(({v, cay, lat, lng, tt}) => {
    const html = `<b>${esc(v.chu)}</b><br>${cay.map(c => `${esc(c.loai)}: ${TT[ttCay(c)][1].toLowerCase()}, ${ttGhi(c)} · ${qty(c.loai, c.vf)} cho VF`).join('<br>')}<br>
      <a href="https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}" target="_blank" rel="noopener">Chỉ đường</a> · <a href="#" data-open="${esc(v.id)}">Xem chi tiết</a>`;
    const mau = [...new Set(cay.map(c => MC[c.loai]))], g = 360 / mau.length;
    (theoCay ? L.marker([lat, lng], {title:v.chu, icon:L.divIcon({className:'', iconSize:[24, 24], iconAnchor:[12, 12], popupAnchor:[0, -10], html:`<i class="cham" style="background:${mau.length > 1 ? `conic-gradient(${mau.map((m, i) => `${m} ${i * g}deg ${(i + 1) * g}deg`).join(',')})` : mau[0]}"></i>`})})
      : L.circleMarker([lat, lng], {radius:11, color:'#fff', weight:2, fillColor:TT[tt][0], fillOpacity:.95})).addTo(M).bindPopup(html, {maxWidth:230, autoPanPaddingTopLeft:[60, 120], autoPanPaddingBottomRight:[20, 20]});   // chừa chỗ nút phóng to + chọn lớp bản đồ, khỏi che khung
    pts.push([lat, lng]);
  });
  // Giữ nguyên chỗ đang xem khi màn hình vẽ lại; lần đầu thì thu vừa tất cả vườn.
  if (S.mapView) M.setView(S.mapView.c, S.mapView.z); else if (pts.length) M.fitBounds(pts, {padding:[30,30], maxZoom:14});
  M.on('moveend', () => { if (M) S.mapView = {c:M.getCenter(), z:M.getZoom()}; });
}
function showMe(){
  if (!M || !navigator.geolocation) return;
  navigator.geolocation.getCurrentPosition(p => { const ll = [p.coords.latitude, p.coords.longitude];
    L.circleMarker(ll, {radius:8, color:'#fff', weight:3, fillColor:'#2f6fd0', fillOpacity:1}).addTo(M).bindTooltip('Tôi ở đây').openTooltip(); M.setView(ll, 13); },
    () => toast('Không lấy được vị trí của máy'), {enableHighAccuracy:true, timeout:20000});
}

/* ---------- Điều hướng + nút Quay lại của Android ---------- */
// Mỗi lần đổi màn hình thì ghi vào lịch sử trình duyệt, để nút Quay lại về màn trước thay vì thoát app.
function go(){ try { history.pushState({ksv:1}, ''); } catch(e) {} render(); }
window.addEventListener('popstate', () => {
  if (!S.u) return;
  if (S.menu) { menu(false); return; }
  const bt = $('#bantin'); if (bt) { bt.remove(); history.pushState({ksv:1}, ''); return; }
  if (S.open) { S.open = null; render(); return; }
  if (S.tab === 'db' && S.dbF) { if (dbSua() && !S.dbF.bo) { S.dbF.bo = true; history.pushState({ksv:1}, ''); toast('Chưa lưu dự báo. Bấm Quay lại lần nữa để bỏ phần vừa gõ.', 5000); return; } dbDong(); render(); return; }
  if (S.tab !== 'sap') { sync(); stopGps(); S.tab = 'sap'; render(); }
});
function menu(on){
  S.menu = on; const h = $('header'); if (!h) return;
  const m = h.querySelector('.menu'); if (m) m.remove();
  if (on) h.insertAdjacentHTML('beforeend', vMenu());
}
function pillTxt(){ const q = D.q.length; return S.off ? `Mất sóng${q ? ` · ${q} chờ gửi` : ''}` : (q ? `Đang gửi ${q}…` : DEMO ? 'Có sóng' : 'Đã lưu hết'); }
function updPill(){
  const p = $('header .pill'); if (!p) return;
  p.className = 'pill' + (S.off ? ' off' : ''); p.textContent = pillTxt();
}
function flushQueue(){ if (DEMO && D.q.length) { const n = D.q.length; D.q = []; save(); toast(`Có sóng lại: đã gửi ${n} thay đổi lên`); } updPill(); if (!DEMO) flush(); }
const hasDraft = F => F && !F.id && (F.chu || F.lat != null || F.anh.length || F.cay.some(c => c.loai || c.sl));

/* ---------- Sự kiện ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act],[data-tab],[data-open]');
  if (!t) { if (S.menu && !e.target.closest('.menu')) menu(false); return; }
  if (t.dataset.open) { e.preventDefault(); S.menu = false; S.open = t.dataset.open; go(); window.scrollTo(0,0); return; }
  if (t.dataset.tab) {
    if (S.tab === 'them') { sync(); saveDraft(); }
    S.hoiSua = false; if (S.dbF && !dbSua()) dbDong();
    if (t.dataset.tab === 'them' && S.F && S.F.id) { if (dangSua(S.F)) S.hoiSua = true; else { boForm(); S.F = null; } }
    stopGps(); S.pick = false; S.menu = false; S.open = null; S.tab = t.dataset.tab; go(); window.scrollTo(0,0); return;
  }
  const a = t.dataset.act;
  if (a === 'login') doLogin();
  else if (a === 'menu') menu(!S.menu);
  else if (a === 'back') history.back();
  else if (a === 'net') { menu(false); S.off = !S.off; if (S.off) { toast('Đang giả lập mất sóng. Thử lưu một vườn xem.'); updPill(); } else flushQueue(); }
  else if (a === 'logout') {
    if (!DEMO && D.q.length && !t.dataset.sure) { t.dataset.sure = 1; t.textContent = `Còn ${D.q.length} thay đổi CHƯA gửi về Việt Farm. Bấm lần nữa sẽ MẤT phần đó`; toast('Nên chờ có sóng cho app gửi xong rồi mới đăng xuất', 6000); return; }
    sync(); saveDraft(); if (DEMO) { stopGps(); S.u = null; S.menu = false; S.open = null; try { localStorage.removeItem(UKEY); } catch(x) {} render(); } else dangXuat(); }
  else if (a === 'reset') { if (t.dataset.sure) { D = seed(); save(); S.menu = false; S.F = null; S.open = null; toast('Đã làm lại số demo'); render(); } else { t.dataset.sure = 1; t.textContent = 'Bấm lần nữa để xóa hết'; } }
  else if (a === 'howinstall') { menu(false); toast(IOS ? IOS_HOW : 'Trong Chrome: bấm dấu 3 chấm góc trên → "Thêm vào màn hình chính" hoặc "Cài đặt ứng dụng".', 9000); }
  else if (a === 'copylink') { const l = window._link || location.href; (navigator.clipboard ? navigator.clipboard.writeText(l) : Promise.reject()).then(() => toast('Đã chép link. Mở Safari, chạm vào ô địa chỉ, chọn Dán.'), () => prompt('Giữ ngón tay để chép link này:', l)); }
  else if (a === 'install') { menu(false); installEvt.prompt(); installEvt = null; }
  else if (a === 'honglai') {
    const i = +t.dataset.i, h = (D.hong || [])[i]; if (!h) return;
    if (hasDraft(S.F) || (S.F && S.F.id)) { toast('Đang nhập dở một vườn khác. Lưu hoặc bỏ vườn đó trước.', 6000); S.open = null; S.tab = 'them'; go(); return; }
    // Vườn còn trên máy chủ: mở bản MỚI NHẤT (không đè phần người khác vừa sửa) + nhắc các ô mình đã sửa.
    // Vườn mới bị từ chối / vườn đã mất: mở lại nguyên bản mình nhập.
    const cur = vById(h.v.id), v = cur && !cur.xoa ? cur : h.v;
    S.F = cur && !cur.xoa ? {...formTu(v), goiY:h.ghi} : {...formTu(v), id:undefined, sua0:undefined, v0:undefined};
    D.hong.splice(i, 1); save(); S.open = null; S.tab = 'them'; go(); window.scrollTo(0,0); toast(cur && !cur.xoa ? 'Đã mở số mới nhất. Xem khung vàng: sửa lại phần của bạn.' : 'Đã mở lại bản của bạn. Xem lại rồi bấm Lưu vườn.', 6000);
  }
  else if (a === 'hongbo') { if (!t.dataset.sure) { t.dataset.sure = 1; t.textContent = 'Bấm lần nữa để bỏ'; return; } (D.hong || []).splice(+t.dataset.i, 1); save(); render(); }
  else if (a === 'edit') {
    const v = vById(t.dataset.id); if (!v) return;
    if (hasDraft(S.F)) { toast('Đang có vườn mới nhập dở. Lưu vườn đó, hoặc bấm "Bỏ phần đang nhập", rồi mới sửa vườn khác.', 6000); S.open = null; S.tab = 'them'; go(); return; }
    if (S.F && S.F.id && S.F.id !== v.id && dangSua(S.F)) { toast('Đang sửa dở một vườn khác. Lưu hoặc hủy vườn đó trước.', 6000); S.open = null; S.tab = 'them'; go(); return; }
    if (!(S.F && S.F.id === v.id && dangSua(S.F))) S.F = formTu(v);
    S.hoiSua = false; S.open = null; S.tab = 'them'; go(); window.scrollTo(0,0);
  }
  else if (a === 'bosua') { stopGps(); boForm(); S.F = null; S.hoiSua = false; render(); window.scrollTo(0,0); }
  else if (a === 'cancelf') { stopGps(); const id = S.F.id; S.F = null; S.open = id; go(); }
  else if (a === 'clearf') { if (t.dataset.sure) { stopGps(); S.F = null; render(); window.scrollTo(0,0); toast('Đã bỏ phần đang nhập'); } else { t.dataset.sure = 1; t.textContent = 'Bấm lần nữa để bỏ hết phần đang nhập'; } }
  else if (a === 'gps') { if (S.lt !== t.dataset.k) { stopGps(); S.pick = false; S.lt = t.dataset.k; render(); } gpsStart(); }
  else if (a === 'caykhac') { sync(); S.F.cay[+t.dataset.i].rieng = true; render(); }
  else if (a === 'caychung') { sync(); stopGps(); S.pick = false; S.lt = 'v'; const c = S.F.cay[+t.dataset.i]; c.rieng = false; c.lat = c.lng = c.ss = null; c.src = ''; render(); saveDraft(); }
  else if (a === 'gpsuse') gpsUse();
  else if (a === 'gpsstop') { stopGps(); reGps(); }
  else if (a === 'addcay') { sync(); S.F.cay.push(blankCay()); render(); const n = $(`#crop${S.F.cay.length - 1}`); if (n) n.scrollIntoView({behavior:'smooth', block:'start'}); }
  else if (a === 'delcay') { sync(); stopGps(); S.pick = false; S.lt = 'v'; S.locAlt = null; S.F.cay.splice(+t.dataset.i, 1); boForm(); render(); }
  else if (a === 'delimg') { sync(); S.F.anh.splice(+t.dataset.i, 1); render(); }
  else if (a === 'savef') { if (t.dataset.busy) return; t.dataset.busy = 1; try { saveF(); } finally { if (t.isConnected) delete t.dataset.busy; } }
  else if (a === 'sum') { S.f.sum = t.dataset.m; drawLoc(); }
  else if (a === 'vu') { S.f.vu = t.dataset.m; drawLoc(); }
  else if (a === 'altloc') S.locAlt = t.parentElement.open ? null : t.dataset.k;
  else if (a === 'vandung') vanDung(t.dataset.id);
  else if (a === 'bantin') banTin();
  else if (a === 'bantingui') guiBanTin();
  else if (a === 'bantindong') $('#bantin').remove();
  else if (a === 'lluse') { S.lt = t.dataset.k; if (linkNgan()) { dungLink(t); return; } const o = $('#llin_' + S.lt), r = parseLL(o && o.value); if (r.err) $('#llerr_' + S.lt).innerHTML = `<div class="box e sm">${r.err}</div>`; else dungViTri(r); }
  else if (a === 'pick') { sync(); stopGps(); S.lt = t.dataset.k; S.pick = true; S.pickLL = null; render(); const e = khungLt(); if (e) e.scrollIntoView({block:'start'}); }
  else if (a === 'pickno') { S.pick = false; S.pickLL = null; render(); }
  else if (a === 'pickok') { if (!S.pickLL) { toast('Chạm lên bản đồ vào chỗ vườn trước'); return; } setLoc(+S.pickLL[0].toFixed(6), +S.pickLL[1].toFixed(6), 'bd'); }
  else if (a === 'dmadd') dmAdd();
  else if (a === 'spthem') spThem();
  else if (a === 'khmau') xuatMauKH();
  else if (a === 'dbm') { S.dbm = t.dataset.m; render(); }
  else if (a === 'ssl') { S.ssl = S.ssl === t.dataset.v ? '' : t.dataset.v; render(); }
  else if (a === 'dbopen') dbMo(t.dataset.k);
  else if (a === 'dbdien') dbDien(+t.dataset.i);
  else if (a === 'dbluu') dbLuu();
  else if (a === 'dbhuy') { if (dbSua() && !t.dataset.sure) { t.dataset.sure = 1; t.textContent = 'Chưa lưu. Bấm lần nữa để bỏ phần vừa gõ'; return; } dbDong(); render(); window.scrollTo(0, 0); }
  else if (a === 'dbxlsx') dbExcel();
  else if (a === 'dbsualo') { const id = t.dataset.id; if (dbSua()) { toast('Lưu dự báo trước rồi hãy đổi lô thửa.', 5000); return; } dbDong(); S.open = id; go(); window.scrollTo(0, 0); toast('Bấm "Cập nhật" để đổi lô thửa, định vị.', 5000); }
  else if (a === 'mapmau') { S.mapMau = t.dataset.m; render(); }
  else if (a === 'mapcay') { S.mapCay = S.mapCay === t.dataset.v ? '' : t.dataset.v; render(); }
  else if (a === 'tkloaidoi') { if (!t.dataset.sure) { t.dataset.sure = 1; t.textContent = 'Bấm lần nữa để chắc chắn'; return; } const n = D.nv.find(x => x.ten === t.dataset.t); if (n) tkDo('loai', n.ten, n.tm ? 'nv' : 'tm'); }
  else if (a === 'cqpick') { const i = +t.dataset.i, h = $(`[data-c="${i}:loai"]`); if (h) h.value = t.dataset.v; sync(); render(); const n = $(`#crop${i}`); if (n) n.scrollIntoView({block:'start'}); }
  else if (a === 'tai') { menu(false); taiVe(true); }
  else if (a === 'daxem') { const v = vById(t.dataset.id); if (v) { delete v.nccSua; push({act:'daxem', id:v.id}); render(); } }
  else if (a === 'ttsap') { S.mv = t.dataset.v; render(); }
  else if (a === 'ttloc') { S.f.tt = t.dataset.v; drawLoc(); }
  else if (a === 'ttmap') { S.mapTT = t.dataset.v; render(); }
  else if (a === 'xemsua') { Object.assign(S.f, {tt:'', sua:true}); S.tab = 'loc'; go(); }
  else if (a === 'tkthem') tkDo('them', $('#tkten').value, $('#tkloai').value);
  else if (a === 'tkkhoa' || a === 'tkma') { if (!t.dataset.sure) { t.dataset.sure = 1; t.textContent = 'Bấm lần nữa để chắc chắn'; return; } tkDo(a === 'tkkhoa' ? 'khoa' : 'doima', t.dataset.t); }
  else if (a === 'doitenmo') { S.doiTen = true; menu(true); setTimeout(() => { const e = $('#tenmoi'); if (e) e.focus(); }, 50); }
  else if (a === 'doiten') doiTen();
  else if (a === 'pickc') { S.f.c = S.f.c === t.dataset.v ? '' : t.dataset.v; const s = $('#fc'); if (s) s.value = S.f.c; drawLoc(); }
  else if (a === 'pickw') { S.f.wk = S.f.wk === t.dataset.v ? '' : t.dataset.v; drawLoc(); }
  else if (a === 'clearall') { Object.assign(S.f, {c:'', v:'', m:'', n:'', q:'', wk:'', ncc:'', lech:false, sua:false, tt:''}); render(); }
  else if (a === 'tofilter') window.scrollTo({top:0, behavior:'smooth'});
  else if (['xoa','khoiphuc','xoahan'].includes(a)) { const v = vById(t.dataset.id); if (v && (a === 'xoa' ? canEdit(v) : isQL())) delAct(t, v); }
  else if (a === 'xlsx') exportX();
  else if (a === 'me') showMe();
  else if (a === 'reload') location.reload();
  else if (a === 'zaloskip') { $('#zalo').remove(); }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.matches('[data-img]') && t.files.length) addImgs([...t.files]);
  else if (t.id === 'mc') { S.mapCay = t.value; render(); }
  else if (t.id === 'f_nosdt') { sync(); S.F.nosdt = t.checked; if (t.checked) S.F.sdt = ''; render(); }
  else if (['fc','fv','fm','fn','fncc'].includes(t.id)) { S.f[{fc:'c',fv:'v',fm:'m',fn:'n',fncc:'ncc'}[t.id]] = t.value; drawLoc(); }
  else if (t.id === 'ssw' || t.id === 'ssv') { S[t.id] = t.value; render(); }
  else if (t.id === 'dbt') { S.dbt = t.checked; $('#dbout').innerHTML = vDBL(); }
  else if (t.id === 'fsua') { S.f.sua = t.checked; drawLoc(); }
  else if (t.matches('[data-spf]') && t.files.length) importSP(t.files[0]);
  else if (t.id === 'fl') { S.f.lech = t.checked; drawLoc(); }
  else if (t.id === 'fsx') { S.f.sx = t.value; drawLoc(); const h = $('#dsv'); if (h) h.scrollIntoView({block:'start'}); }
  else if (t.matches('[data-c$=":loai"]')) { sync(); const i = t.dataset.c.split(':')[0], b = $(`#crop${i} .ct b`); if (b) b.textContent = `Cây ${+i + 1}${t.value ? ': ' + t.value : ''}`; updDk(i); }
  else if (t.matches('[data-dp]')) { if (t.value) ghiNgay(t.dataset.dp, t.value, '', true); sync(); saveDraft(); }
  else if (t.matches('[data-d]')) { ghiNgay(t.dataset.d, ngayVN(t.value), t.value.trim(), true); sync(); saveDraft(); }
  else if (t.matches('[data-dm]')) dmSet(t);
  else if (t.matches('[data-kh]') && t.files.length) importKH(t.files[0]);
});
// Ô tìm loại cây: hiện tối đa 40 món khớp; gõ đúng tên thì tự nhận
function cqShow(i, q){
  const box = $(`#cqo${i}`), hid = $(`[data-c="${i}:loai"]`); if (!box || !hid || !S.F) return;
  const k = khongDau(q), L = cayChon(), M = (k ? L.filter(x => khongDau(x).includes(k)) : L).slice(0, 40);
  const exact = L.find(x => khongDau(x) === k) || (S.F.cay[i] && khongDau(S.F.cay[i].loai) === k ? S.F.cay[i].loai : '');
  hid.value = exact || ''; if (S.F.cay[i]) S.F.cay[i].loai = hid.value;
  box.innerHTML = M.length ? M.map(x => `<button type="button" data-act="cqpick" data-i="${i}" data-v="${esc(x)}">${esc(x)}<span class="mut xs"> · ${unitOf(x)}</span></button>`).join('') : '<p class="mut sm" style="margin:8px">Không có món này trong danh sách. Gõ ít chữ hơn, vd "ca chua".</p>';
  box.hidden = false;
}
document.addEventListener('focusin', e => { if (e.target.matches('[data-cq]')) cqShow(+e.target.dataset.cq, e.target.value === (S.F && S.F.cay[+e.target.dataset.cq] || {}).loai ? '' : e.target.value); });
document.addEventListener('focusout', e => { if (e.target.matches('[data-cq]')) { const i = e.target.dataset.cq; setTimeout(() => { const b = $(`#cqo${i}`); if (b && !b.contains(document.activeElement)) b.hidden = true; }, 250); } });
function updDk(i){ const e = $(`#dk${i}`); if (e && S.F && S.F.cay[i]) e.innerHTML = dkText(S.F.cay[i]); }
// Bấm nút chụp/chọn ảnh: lưu nháp ngay (máy yếu có thể tắt trang khi mở máy ảnh).
document.addEventListener('pointerdown', e => { if (e.target.closest('label.btn2') && S.F) { sync(); saveDraft(); } });
let draftT = null;
function saveDraft(){
  try { if (S.F) localStorage.setItem(KEY + '_nhap', JSON.stringify(S.F)); else localStorage.removeItem(KEY + '_nhap'); }
  catch(e) { try { localStorage.setItem(KEY + '_nhap', JSON.stringify({...S.F, anh:[]})); } catch(x) {} }
}
document.addEventListener('input', e => {
  if (e.target.matches('[data-c$=":sl"],[data-c$=":vf"]')) { const [i, k] = e.target.dataset.c.split(':'), p = $(`#v${i}_${k}`); if (p) p.textContent = docSo(e.target.value, unitOf(S.F.cay[+i].loai)); }
  if (e.target.matches('[data-d]')) { const o = e.target;
    // Tự thêm dấu / khi gõ tới (bàn phím số không có dấu /); lúc xóa thì để yên
    if (/^insert/.test(e.inputType || '') && o.selectionStart === o.value.length) o.value = o.value.replace(/\/{2,}/g, '/').replace(/^([4-9])$/, '0$1/').replace(/^(\d{2})$/, '$1/').replace(/^(\d{1,2}\/)([2-9])$/, '$10$2/').replace(/^(\d{1,2}\/\d{2})$/, '$1/');
    ghiNgay(o.dataset.d, ngayVN(o.value), o.value.trim(), false); }
  if (e.target.closest('[data-f],[data-c],[data-d]')) { clearTimeout(draftT); draftT = setTimeout(() => { sync(); saveDraft(); }, 400); }
  if (e.target.matches('[data-db]') && S.dbF) { const k = e.target.dataset.db; if (e.target.value.trim()) S.dbF.val[k] = e.target.value; else delete S.dbF.val[k]; delete S.dbF.bo; dbNhap();
    const x = k.slice(2), w = dbTuans().find(w => w.ngay.includes(x)), b = w && $('#dbt' + w.i), p = dbTim(S.dbF.k); if (b && p) b.textContent = dbTongTxt(w, unitOf(p.c.loai)); }
  if (e.target.id === 'dbq') { S.dbq = e.target.value; $('#dbout').innerHTML = vDBL(); }
  if (e.target.id === 'fq') { S.f.q = e.target.value; drawLoc(); }
  if (e.target.id === 'tkq' && !e.isComposing) { S.tkq = e.target.value; const p = e.target.selectionStart; render(); const n = $('#tkq'); if (n) { n.focus(); n.setSelectionRange(p, p); } }
  if (e.target.matches('[data-cq]')) cqShow(+e.target.dataset.cq, e.target.value);
  // Đủ số thì tự vào, TRỪ khi số hiện ra ngay lúc vừa mở màn đăng nhập (trình duyệt tự điền mã cũ): khi đó phải bấm "Vào app".
  if (e.target.id === 'pin' && e.isTrusted && e.inputType && e.inputType !== 'insertReplacementText' && Date.now() - (S.loginT || 0) > 1500) { const p = e.target.value;
    if (p.length === 6 || (DEMO && p.length === 4 && D.nv.some(n => !n.ncc && n.pin === p) && !nccList().some(n => n.pin.startsWith(p)))) doLogin(); }
});
// Máy tính: bấm vào biểu tượng lịch là mở lịch (điện thoại tự mở)
document.addEventListener('click', e => { if (e.target.matches('.dp') && e.target.showPicker) try { e.target.showPicker(); } catch(x) {} });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'pin') doLogin(); });
document.addEventListener('compositionend', e => { if (e.target.id === 'tkq') e.target.dispatchEvent(new Event('input', {bubbles:true})); });
// App bị ẩn (tắt màn hình, chuyển app): lưu nháp ngay, dừng GPS cho đỡ hao pin.
document.addEventListener('visibilitychange', () => { if (document.hidden && S.F) { sync(); saveDraft(); } if (document.hidden && S.gps) { stopGps(); reGps(); } });
window.addEventListener('pagehide', () => { if (S.F) { sync(); saveDraft(); } });
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; });
// Chỉ đổi nút báo sóng, không vẽ lại cả màn hình (tránh đóng bàn phím đang gõ).
window.addEventListener('offline', () => { S.off = true; updPill(); });
window.addEventListener('online', () => { if (S.off) { S.off = false; flushQueue(); } if (!DEMO && S.u) taiVe(); });

/* ---------- Khởi động ---------- */
load();
if (DEMO) { try { const n = localStorage.getItem(UKEY); if (n) S.u = D.nv.find(x => x.ten === n) || null; } catch(e) {} }
else { try { S.ma = localStorage.getItem(UKEY) || ''; } catch(e) {} if (S.ma && D.me) S.u = D.me; }
S.off = !navigator.onLine;
try { const dr = JSON.parse(localStorage.getItem(KEY + '_nhap')); if (dr && Array.isArray(dr.cay)) { S.F = dr; if (S.u && (dr.chu || dr.lat != null || dr.id)) { S.tab = 'them'; setTimeout(() => toast(dr.id ? 'Đang mở lại vườn đang sửa dở' : 'Đang mở lại vườn nhập dở lần trước'), 300); } } } catch(e) {}
try { const x = JSON.parse(localStorage.getItem(KEY + '_nhapdb')); if (x && x.val && S.u && !isNCC() && dbTim(x.k)) { S.dbF = x; if (!S.F) { S.tab = 'db'; setTimeout(() => toast('Đang mở lại dự báo nhập dở'), 300); } } } catch(e) {}
try { history.replaceState({ksv:1}, ''); } catch(e) {}
render();
if (!DEMO && S.u) taiVe();
anhNap();
// Sóng chập chờn (máy vẫn tưởng có mạng): còn phần chờ thì cứ 40 giây thử gửi lại một lần.
setInterval(() => { if (!DEMO && S.u && D.q.length && !flushing && !document.hidden) flush(); }, 40000);
// Mở lại app sau khi để nền > 1 phút: gửi phần chờ, lấy số mới
document.addEventListener('visibilitychange', () => { if (!document.hidden && !DEMO && S.u && Date.now() - taiLuc > 60000) taiVe(); });
// Xin trình duyệt giữ dữ liệu, không tự xóa khi máy đầy bộ nhớ.
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
// Mở link trong Zalo/Facebook (trình duyệt nhúng): dữ liệu nằm riêng, không cài app được → nhắc mở bằng Chrome.
const UA = navigator.userAgent, standalone = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
const inApp = /Zalo|FBAN|FBAV|Instagram|Line\//i.test(UA) || (!IOS && /; wv\)/.test(UA)) || (IOS && !/Safari\//.test(UA) && !standalone);
if (inApp && !standalone) {
  const link = location.origin + location.pathname;
  const chrome = `intent://${location.host}${location.pathname}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(location.href)};end`;
  const app = /Zalo/i.test(UA) ? 'Zalo' : /FBAN|FBAV/.test(UA) ? 'Facebook' : 'ứng dụng khác';
  document.body.insertAdjacentHTML('afterbegin', `<div id="zalo" class="zalo"><div><h2>Mở bằng ${IOS ? 'Safari' : 'Chrome'} để dùng</h2>
  <p>Bạn đang mở app trong ${app}. Ở đây app không cài được, có thể không lấy được vị trí, và dữ liệu không chung với ${IOS ? 'Safari' : 'Chrome'}.</p>
  ${IOS ? `<p><b>Bấm dấu ••• (hoặc biểu tượng la bàn / mũi tên) ở góc màn hình → chọn "Mở bằng Safari" / "Mở trong trình duyệt".</b></p>
  <button class="btn" data-act="copylink">Chép link (rồi dán vào Safari)</button>`
  : `<a class="btn" href="${chrome}">Mở bằng Chrome</a><p class="xs">Nếu nút không chạy: bấm dấu 3 chấm góc trên → "Mở bằng trình duyệt".</p>`}
  <button class="x" data-act="zaloskip" style="color:var(--mut)">Vẫn dùng ở đây</button></div></div>`);
  window._link = link;
}
// iPhone mở bằng Safari mà chưa thêm ra màn hình chính: nhắc một lần mỗi ngày (iPhone tự xóa dữ liệu của web lâu không mở).
if (IOS && !standalone && !inApp) { try { const k = 'ksv_ios_nhac', d = today(); if (localStorage.getItem(k) !== d) { localStorage.setItem(k, d); setTimeout(() => toast(IOS_HOW, 9000), 1200); } } catch(e) {} }
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js', {updateViaCache:'none'}).then(r => r.update()).catch(() => {});
  // Có bản mới: đang ở màn khác thì tự tải lại; đang nhập vườn thì chỉ báo, để người dùng tự bấm (tránh mất ảnh/GPS đang dò).
  let reloaded = false; const had = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!had || reloaded) return;
    if (dangNhap() || S.gps) { if (S.F) { sync(); saveDraft(); } const d = document.createElement('div'); d.className = 'upd'; d.innerHTML = 'Có bản mới của app. <button class="x" data-act="reload" style="color:#fff;text-decoration:underline">Cập nhật</button>'; document.body.appendChild(d); return; }
    reloaded = true; if (S.F) { sync(); saveDraft(); } location.reload();
  });
}
}
