'use strict';
{
const DEMO = true;
const VER = 'demo 1.5 (11/12/2026)';
const KEY = 'ksv_demo_v1', UKEY = 'ksv_user';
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
const num = v => { const n = Number(String(v ?? '').replace(/\s/g,'').replace(/\./g,'').replace(',', '.')); return isFinite(n) ? n : 0; };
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
    cay:cay.map(c => ({loai:c[0], goc:c[1], bd:addD(c[2]), kt:addD(c[3]), sl:c[4], vf:c[5], gia:c[6], cl:c[7], ban:c[8]||'', gc:c[9]||''}))});
  return {
    nv:[{ten:'Đại ka', pin:'1111', ql:true},{ten:'Tuấn', pin:'2222'},{ten:'Hằng', pin:'3333'}],
    cay:['Cà chua','Bắp cải','Cà rốt','Khoai tây','Cải thảo','Bơ 034','Sầu riêng','Dâu tây'],
    vung, q:[],
    vuon:[
      mk('V001','Nguyễn Văn Hai','0912 345 101',1.5,0,.004,.006,'Xã Ka Đô','Tuấn',addD(-12),[['Cà chua',3000,-2,20,12000,8000,9000,'Loại 1','Thương lái Đà Lạt'],['Cải thảo',0,15,35,6000,4000,4500,'Loại 2']]),
      mk('V002','Trần Thị Lan','0987 222 202',2,0,-.01,.012,'Xã Quảng Lập','Hằng',addD(-8),[['Bắp cải',0,4,25,20000,15000,5500,'Loại 1']]),
      mk('V003',"K'Brăn",'0909 333 303',3,3,.006,-.01,"Phường B'Lao",'Tuấn',addD(-20),[['Bơ 034',450,9,70,30000,20000,28000,'Loại 1','Vựa Bảo Lộc','Trái to, đều']]),
      mk('V004','Lê Văn Phúc','0933 444 404',1.2,1,.008,-.004,'Xã Hiệp Thạnh','Hằng',addD(-5),[['Cà chua',2500,22,48,8000,6000,9500,'Loại 2'],['Cà rốt',0,30,50,10000,7000,6000,'Loại 1']]),
      mk('V005','Phạm Thị Hoa','0977 555 505',4,3,-.012,.014,'Xã Lộc An','Đại ka',addD(-30),[['Sầu riêng',220,26,75,15000,10000,75000,'Loại 1','Chưa bán ai']]),
      mk('V006','Đinh Công Sơn','0918 666 606',0.8,2,.003,.005,'Xã Lạc Dương','Tuấn',addD(-3),[['Dâu tây',0,1,60,3000,2000,90000,'Loại 1','Bán lẻ du khách']]),
      mk('V007','Võ Thị Mai','0965 777 707',2.5,1,-.006,.01,'Xã N\'Thol Hạ','Đại ka',addD(-15),[['Khoai tây',0,6,28,25000,18000,12000,'Loại 2']]),
      mk('V008','Bùi Văn Tâm','0938 888 808',1.8,0,.012,-.008,'Xã Ka Đơn','Hằng',addD(-2),[['Bắp cải',0,40,65,18000,12000,5000,'Hỗn hợp'],['Cà chua',2000,12,40,7000,5000,9000,'Loại 1']])
    ]};
}
function load(){
  let raw = null; try { raw = localStorage.getItem(KEY); D = JSON.parse(raw); } catch(e) { D = null; }
  // Dữ liệu trên máy bị hỏng: cất bản hỏng sang chỗ khác trước khi nạp lại, để còn cứu được.
  if (raw && (!D || !Array.isArray(D.vuon))) { try { localStorage.setItem(KEY + '_hong_' + Date.now(), raw); } catch(e) {} }
  if (!D || !Array.isArray(D.vuon)) D = seed();
}
function save(){ try { localStorage.setItem(KEY, JSON.stringify(D)); return true; } catch(e) { toast('Bộ nhớ máy đầy: bớt ảnh rồi lưu lại'); return false; } }
const vById = id => D.vuon.find(v => v.id === id);

/* ---------- Trạng thái màn hình ---------- */
const S = {u:null, tab:'sap', open:null, F:null, menu:false, off:false, gps:null, mapCay:'', f:{c:'',v:'',m:'',n:'',q:'',con:true}};
let M = null, watchId = null, gpsTimer = null, installEvt = null;

function toast(t, ms){ const e = $('#toast'); e.textContent = t; e.style.display = 'block'; clearTimeout(e._t); e._t = setTimeout(() => e.style.display = 'none', ms || 3200); }
const isQL = () => !!(S.u && S.u.ql);
const canEdit = v => isQL() || (S.u && v.nv === S.u.ten);

/* ---------- Đăng nhập ---------- */
function vLogin(){
  return `<div class="login"><div class="logo">${I.leaf}</div><h1>Khảo sát vườn</h1><p class="mut" style="margin:0">Việt Farm</p>
  <label for="pin" style="margin-top:28px">Nhập mã PIN 4 số</label>
  <input id="pin" type="password" inputmode="numeric" maxlength="4" autocomplete="off">
  <p id="perr" class="err"></p>
  <button class="btn" data-act="login">Vào app</button>
  ${DEMO ? '<p class="hint">Bản demo, số liệu giả.<br>PIN thử: 1111 (Đại ka, quản lý) · 2222 (Tuấn) · 3333 (Hằng)</p>' : ''}</div>`;
}
function doLogin(){
  const p = $('#pin').value.trim(), u = D.nv.find(n => n.pin === p);
  if (!/^\d{4}$/.test(p)) { $('#perr').textContent = 'Mã PIN gồm đúng 4 chữ số'; return; }
  if (!u) { $('#perr').textContent = 'Sai mã PIN. Hỏi Đại ka để lấy mã.'; $('#pin').value=''; return; }
  S.u = u; try { localStorage.setItem(UKEY, u.ten); } catch(e) {}
  S.tab = 'sap'; render();
}

/* ---------- Khung chung ---------- */
const TABS = [['sap','Sắp thu',I.cal],['them','Thêm vườn',I.plus],['loc','Danh sách',I.list],['map','Bản đồ',I.pin]];
function render(){
  if (S.F && $('[data-f]')) sync();
  if (M) { M.remove(); M = null; }
  if (!S.u) { $('#app').innerHTML = vLogin(); setTimeout(() => $('#pin') && $('#pin').focus(), 50); return; }
  let title, body;
  if (S.open) { const v = vById(S.open), ok = v && (!v.xoa || isQL()); title = ok ? v.chu : 'Vườn'; body = ok ? vDetail(v) : '<p class="empty">Vườn này đã bị xóa.</p>'; }
  else if (S.tab === 'rac' && isQL()) { title = 'Thùng rác'; body = vRac(); }
  else if (S.tab === 'them') { title = S.F && S.F.id ? 'Sửa vườn' : 'Thêm vườn'; body = vForm(); }
  else if (S.tab === 'loc') { title = 'Danh sách vườn'; body = vLoc(); }
  else if (S.tab === 'map') { title = 'Bản đồ vườn'; body = vMap(); }
  else { title = 'Sắp thu'; body = vSap(); }
  const q = D.q.length;
  $('#app').innerHTML = `${DEMO ? '<div class="demo">Bản demo · số liệu giả · lưu trên máy này</div>' : ''}
  <header>${S.open ? `<button class="ib" data-act="back" aria-label="Quay lại">${I.back}</button>` : ''}
    <h1>${esc(title)}<small>${esc(S.u.ten)}${isQL() ? ' · quản lý' : ''}</small></h1>
    <button class="pill ${S.off ? 'off' : ''}" data-act="net">${S.off ? `Mất sóng${q ? ` · ${q} chờ gửi` : ''}` : (q ? `${q} chờ gửi` : 'Có sóng')}</button>
    <button class="ib" data-act="menu" aria-label="Thêm">${I.menu}</button>
    ${S.menu ? vMenu() : ''}</header>
  <main>${body}</main>
  <nav class="nav">${TABS.map(t => `<button class="${!S.open && S.tab === t[0] ? 'on' : ''}" data-tab="${t[0]}">${t[2]}${t[1]}</button>`).join('')}</nav>`;
  if (!S.open && S.tab === 'map') drawMap();
  if (!S.open && S.tab === 'loc') drawLoc();
  saveDraft();
}
function vMenu(){
  return `<div class="menu">
  ${isQL() ? `<button data-tab="rac">Thùng rác (${D.vuon.filter(v => v.xoa).length})</button>` : ''}
  ${installEvt ? '<button data-act="install">Cài app ra màn hình chính</button>' : '<button data-act="howinstall">Cách cài app ra màn hình chính</button>'}
  ${DEMO ? '<button data-act="net">Giả lập mất sóng / có sóng</button><button data-act="reset">Xóa hết, làm lại số demo</button>' : ''}
  <button data-act="logout">Đăng xuất</button>
  <p class="mut xs" style="margin:6px 12px">Phiên bản ${VER}</p></div>`;
}

/* ---------- Sắp thu ---------- */
const live = () => D.vuon.filter(v => !v.xoa);
function pairs(){ const r = []; live().forEach(v => v.cay.forEach(c => r.push({v, c}))); return r; }
function card(v, c, note){
  return `<button class="card" data-open="${esc(v.id)}"><div class="ct"><b>${esc(v.chu)}</b><span class="tag">${esc(c.loai)}</span></div>
  <div class="mut xs">${esc(v.vung)} · thu ${dm(c.bd)} → ${dm(c.kt)}${note ? ` · <b style="color:var(--act)">${note}</b>` : ''}</div>
  <div class="sm">Bán cho Việt Farm <b>${tan(c.vf)} tấn</b> <span class="mut">/ dự kiến ${tan(c.sl)} tấn${c.gia ? ` · ${fmt(c.gia)}đ/kg` : ''}</span></div></button>`;
}
function vSap(){
  const t = today(), t7 = addD(7), t30 = addD(30);
  const P = pairs().filter(p => p.c.kt >= t && p.c.bd <= t30).sort((a,b) => a.c.bd.localeCompare(b.c.bd));
  const g1 = P.filter(p => p.c.bd <= t), g2 = P.filter(p => p.c.bd > t && p.c.bd <= t7), g3 = P.filter(p => p.c.bd > t7);
  const sec = (h, arr, f) => arr.length ? `<h2>${h} <span class="mut sm">(${arr.length})</span></h2>` + arr.map(p => card(p.v, p.c, f(p.c))).join('') : '';
  const out = sec('Đang thu', g1, c => `còn ${diff(c.kt)} ngày`) + sec('Thu trong 7 ngày tới', g2, c => `${diff(c.bd)} ngày nữa`) + sec('Thu trong 8–30 ngày', g3, c => `${diff(c.bd)} ngày nữa`);
  return out || `<div class="empty">Chưa có vườn nào sắp thu trong 30 ngày tới.<br><br><button class="btn" data-tab="them">${I.plus}Thêm vườn</button></div>`;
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
  if (!t.dataset.sure) { t.dataset.sure = 1; t.textContent = a === 'xoahan' ? 'Bấm lần nữa: xóa hẳn, không lấy lại được' : 'Bấm lần nữa để xóa vườn này'; setTimeout(() => { if (t.isConnected) { delete t.dataset.sure; t.textContent = a === 'xoahan' ? 'Xóa hẳn' : 'Xóa vườn'; } }, 5000); return; }
  if (a === 'xoa') { v.xoa = {ai:S.u.ten, t:now()}; v.ls.push({t:now(), ai:S.u.ten, ghi:['Xóa vườn (vào thùng rác)']}); toast('Đã xóa vườn. Đại ka khôi phục được trong Thùng rác.', 4500); S.open = null; if (S.tab === 'them') S.tab = 'loc'; }
  else if (a === 'khoiphuc') { delete v.xoa; v.ls.push({t:now(), ai:S.u.ten, ghi:['Khôi phục vườn từ thùng rác']}); toast('Đã khôi phục vườn'); }
  else if (a === 'xoahan') { D.vuon = D.vuon.filter(x => x !== v); D.q = D.q.filter(x => x !== v.id); toast('Đã xóa hẳn vườn'); S.open = null; S.tab = 'rac'; }
  if (S.off && a !== 'xoahan' && !D.q.includes(v.id)) D.q.push(v.id);
  if (!save()) { load(); toast('Chưa lưu được. Thử lại.'); }
  render(); window.scrollTo(0,0);
}

/* ---------- Chi tiết vườn ---------- */
function vDetail(v){
  const map = `https://www.google.com/maps/dir/?api=1&destination=${v.lat},${v.lng}`;
  if (v.xoa) return `<div class="box e"><b>Vườn này đang trong thùng rác</b><br>Xóa bởi ${esc(v.xoa.ai)} lúc ${esc(v.xoa.t)}</div>
    <div class="row" style="margin-bottom:14px"><button class="btn" data-act="khoiphuc" data-id="${esc(v.id)}">Khôi phục</button><button class="btn2 dang" data-act="xoahan" data-id="${esc(v.id)}">Xóa hẳn</button></div>` + vInfo(v, map);
  return vInfo(v, map) + (canEdit(v) ? `<div style="height:22px"></div><button class="btn2 dang" data-act="xoa" data-id="${esc(v.id)}">Xóa vườn</button><p class="mut xs">Xóa nhầm: Đại ka khôi phục được trong Thùng rác.</p>` : '');
}
function vInfo(v, map){
  return `<dl class="kv"><dt>Chủ vườn</dt><dd><b>${esc(v.chu)}</b></dd>
  <dt>Điện thoại</dt><dd>${v.sdt ? `<a href="tel:${esc(v.sdt.replace(/[\s.\-]/g,''))}" style="color:var(--gt);font-weight:600">${esc(v.sdt)}</a>` : v.nosdt ? 'Không cho SĐT' : '—'}</dd>
  <dt>Vùng</dt><dd>${esc(v.vung)}</dd><dt>Địa chỉ</dt><dd>${esc([v.xa, v.tinh].filter(Boolean).join(', ')) || '—'}</dd>
  <dt>Diện tích</dt><dd>${v.dt ? esc(String(v.dt).replace('.', ',')) + ' ha' : '—'}</dd>
  <dt>Tọa độ</dt><dd>${v.lat}, ${v.lng} <span class="mut">(sai số ${v.ss} m)</span></dd>
  <dt>Người nhập</dt><dd>${esc(v.nv)} · ${dmy(v.ngay)}</dd></dl>
  <div class="row" style="margin:14px 0"><a class="btn2" href="${map}" target="_blank" rel="noopener">${I.route}Chỉ đường</a>
  ${canEdit(v) ? `<button class="btn" data-act="edit" data-id="${esc(v.id)}">${I.edit}Cập nhật</button>` : ''}</div>
  ${canEdit(v) ? '' : '<p class="mut xs">Vườn này do người khác nhập nên Đại ka/người đó mới sửa được.</p>'}
  ${v.anh.length ? `<h2>Ảnh vườn</h2><div class="ph">${v.anh.map(a => `<div><img src="${a}" alt="Ảnh vườn"></div>`).join('')}</div>` : ''}
  <h2>Cây trồng (${v.cay.length})</h2>
  ${v.cay.map(c => `<div class="crop"><div class="ct"><b>${esc(c.loai)}</b><span class="tag o">${dm(c.bd)} → ${dm(c.kt)}</span></div>
    <dl class="kv" style="margin-top:8px">${CF.filter(f => f.show !== false && c[f.k] !== '' && c[f.k] != null && c[f.k] !== 0)
      .map(f => `<dt>${esc(f.ng || f.t)}</dt><dd>${f.k === 'vf' ? `<b>${showVal(f, c[f.k])}</b>` : showVal(f, c[f.k])}</dd>`).join('')}</dl></div>`).join('')}
  <h2>Lịch sử cập nhật</h2>
  ${v.ls.length ? v.ls.slice().reverse().map(h => `<div class="hist"><b>${esc(h.ai)}</b> <span class="mut">· ${esc(h.t)}</span><br>${h.ghi.map(esc).join('<br>')}</div>`).join('') : `<p class="mut sm">Nhập lần đầu ${dmy(v.ngay)} bởi ${esc(v.nv)}, chưa sửa lần nào.</p>`}`;
}

/* ---------- CÁC Ô NHẬP CỦA MỖI LOẠI CÂY ----------
   Muốn thêm/bớt/đổi tên ô: sửa ở đây. Form nhập, trang chi tiết, lịch sử sửa và file Excel tự theo.
   k: mã ô (không đổi sau khi đã có dữ liệu) · t: tên hiện trên form · ng: tên ngắn ở trang chi tiết
   type: cay (chọn loại cây) | date | num | sel (chọn từ opts) | text | area (ô ghi chú dài)
   req: bắt buộc · half: nằm nửa dòng (2 ô cạnh nhau) · unit: đơn vị hiển thị · show:false = không hiện ở chi tiết */
const CF = [
  {k:'loai', t:'Loại cây', type:'cay', req:1, show:false},
  {k:'bd',  t:'Bắt đầu thu', type:'date', req:1, half:1},
  {k:'kt',  t:'Kết thúc thu', type:'date', req:1, half:1},
  {k:'sl',  t:'Sản lượng dự kiến (kg)', ng:'Dự kiến', type:'num', req:1, half:1, unit:'kg'},
  {k:'vf',  t:'Bán cho Việt Farm (kg)', ng:'Bán cho VF', type:'num', req:1, half:1, unit:'kg'},
  {k:'gia', t:'Giá muốn bán (đ/kg)', ng:'Giá muốn bán', type:'num', half:1, unit:'đ/kg'},
  {k:'goc', t:'Số gốc', type:'num', half:1},
  {k:'cl',  t:'Chất lượng', type:'sel', opts:CL, half:1, def:'Loại 1'},
  {k:'ban', t:'Đang bán cho', type:'text', half:1, ph:'Thương lái, vựa…'},
  {k:'gc',  t:'Ghi chú', type:'area'}
];
function showVal(f, x){
  if (f.type === 'date') return dmy(x);
  if (f.type === 'num') return `${fmt(x)}${f.unit ? ' ' + f.unit : ''}${f.unit === 'kg' ? ` (${tan(x)} tấn)` : ''}`;
  return esc(x);
}
const blankCay = () => Object.fromEntries(CF.map(f => [f.k, f.def || '']));
function newF(){ return {id:null, chu:'', sdt:'', dt:'', vung:'', xa:'', tinh:'', lat:null, lng:null, ss:null, anh:[], cay:[blankCay()]}; }
function vForm(){
  if (!S.F) S.F = newF();
  const F = S.F, g = S.gps;
  let gbox;
  if (F.lat != null && !g) gbox = `<div class="box ok"><b>Đã ghi vị trí</b> · sai số ${F.ss} m<br><span class="xs">${F.lat}, ${F.lng}${F.xa || F.tinh ? ' · ' + esc([F.xa, F.tinh].filter(Boolean).join(', ')) : ''}</span></div>
    <button class="btn2" data-act="gps">${I.pin}Lấy lại vị trí</button>`;
  else if (g) gbox = `<div class="box ${g.acc == null ? 'w' : g.acc <= 30 ? 'ok' : 'w'}">${g.acc == null ? 'Đang dò vị trí… đứng yên chỗ thoáng, ra khỏi mái che' : `Sai số hiện tại <b>${Math.round(g.acc)} m</b>${g.acc > 30 ? ' — chưa đủ chính xác, chờ thêm' : ' — tốt'}`}</div>
    <div class="row"><button class="btn2" data-act="gpsstop">Hủy</button>${g.acc != null ? `<button class="btn" data-act="gpsuse">Dùng vị trí này</button>` : ''}</div>`;
  else gbox = `<button class="btn gpsbtn" data-act="gps">${I.pin}Lấy vị trí vườn</button><p class="mut xs">Đứng trong vườn rồi bấm. Lần đầu Chrome hỏi quyền vị trí: chọn <b>Cho phép</b>.</p>`;
  return `<div id="ferr"></div>
  <h2>1. Vị trí</h2><div id="gps">${gbox}</div>
  <label for="f_vung">Vùng *</label><select id="f_vung" data-f="vung"><option value="">— Chọn vùng —</option>${D.vung.map(x => `<option ${x.ten === F.vung ? 'selected' : ''}>${esc(x.ten)}</option>`).join('')}</select>
  <div class="row"><div><label for="f_xa">Xã / phường</label><input id="f_xa" data-f="xa" value="${esc(F.xa)}"></div><div><label for="f_tinh">Tỉnh</label><input id="f_tinh" data-f="tinh" value="${esc(F.tinh)}"></div></div>
  <h2>2. Chủ vườn</h2>
  <label for="f_chu">Tên chủ vườn *</label><input id="f_chu" data-f="chu" value="${esc(F.chu)}" autocomplete="off">
  <div class="row"><div><label for="f_sdt">Số điện thoại</label><input id="f_sdt" data-f="sdt" type="tel" inputmode="tel" value="${esc(F.nosdt ? '' : F.sdt)}" ${F.nosdt ? 'disabled placeholder="Không cho SĐT"' : ''}></div>
  <div><label for="f_dt">Diện tích (ha)</label><input id="f_dt" data-f="dt" inputmode="decimal" value="${esc(F.dt)}" placeholder="1,5"></div></div>
  <label class="chk"><input type="checkbox" id="f_nosdt" ${F.nosdt ? 'checked' : ''}>Chủ vườn không cho SĐT</label>
  <label>Ảnh vườn (tối đa 6)</label>
  <div class="ph">${F.anh.map((a,i) => `<div><img src="${a}" alt="Ảnh ${i+1}"><button data-act="delimg" data-i="${i}" aria-label="Xóa ảnh">×</button></div>`).join('')}</div>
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
function fieldHtml(f, c, i){
  const id = `c${i}_${f.k}`, a = `id="${id}" data-c="${i}:${f.k}"`, val = c[f.k] ?? '';
  const lab = `<label for="${id}">${esc(f.t)}${f.req ? ' *' : ''}</label>`;
  const sel = (list, blank) => `<select ${a}>${blank ? `<option value="">${blank}</option>` : ''}${list.map(x => `<option ${x === val ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>`;
  if (f.type === 'cay') return lab + sel(D.cay, '— Chọn loại cây —');
  if (f.type === 'sel') return lab + sel(f.opts, '');
  if (f.type === 'date') return lab + `<input type="date" ${a} value="${esc(val)}">`;
  if (f.type === 'num') return lab + `<input inputmode="numeric" ${a} value="${esc(val === 0 && !f.req ? '' : val)}">`;
  if (f.type === 'area') return lab + `<textarea ${a}>${esc(val)}</textarea>`;
  return lab + `<input ${a} value="${esc(val)}"${f.ph ? ` placeholder="${esc(f.ph)}"` : ''}>`;
}
function cropFields(c, i){
  let h = '', pend = null;
  CF.forEach(f => {
    const x = fieldHtml(f, c, i);
    if (f.half) { if (pend) { h += `<div class="row"><div>${pend}</div><div>${x}</div></div>`; pend = null; } else pend = x; }
    else { if (pend) { h += `<div class="row"><div>${pend}</div><div></div></div>`; pend = null; } h += x; }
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
  if (F.lat == null) er.push('Chưa lấy vị trí vườn');
  if (!F.vung) { er.push('Chưa chọn vùng'); bad('#f_vung'); }
  if (!F.chu) { er.push('Chưa nhập tên chủ vườn'); bad('#f_chu'); }
  if (!F.nosdt && F.sdt) {
    const d = F.sdt.replace(/[\s.\-]/g, '');
    if (!/^\+?\d+$/.test(d)) { er.push("Số điện thoại chỉ gồm số. Chủ vườn không cho số thì tích ô \"Không cho SĐT\"."); bad('#f_sdt'); }
    else if (d.replace('+84', '0').length < 10 || d.length > 12) { er.push('Số điện thoại thiếu hoặc thừa số (số di động có 10 số).'); bad('#f_sdt'); }
  }
  if (F.dt && !(numDec(F.dt) > 0)) { er.push('Diện tích không đúng (ví dụ: 1,5)'); bad('#f_dt'); }
  else if (numDec(F.dt) > 500) { er.push(`Diện tích ${F.dt} ha lớn bất thường, kiểm tra lại (ví dụ 1,5 ha)`); bad('#f_dt'); }
  F.cay.forEach((c,i) => {
    const t = `Cây ${i+1}`, b = k => bad(`[data-c="${i}:${k}"]`);
    if (!c.loai) { er.push(`${t}: chưa chọn loại cây`); b('loai'); }
    if (!c.bd) { er.push(`${t}: chưa nhập ngày bắt đầu thu`); b('bd'); }
    if (!c.kt) { er.push(`${t}: chưa nhập ngày kết thúc thu`); b('kt'); }
    if (c.bd && c.kt && c.kt < c.bd) { er.push(`${t}: ngày kết thúc trước ngày bắt đầu`); b('kt'); }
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
  const cay = F.cay.map(c => Object.fromEntries(CF.map(f => [f.k, f.type === 'num' ? num(c[f.k]) : (c[f.k] ?? '')])));
  const base = {chu:F.chu, sdt:F.nosdt ? '' : F.sdt, nosdt:!!F.nosdt, dt:numDec(F.dt) || '', vung:F.vung, xa:F.xa, tinh:F.tinh, lat:F.lat, lng:F.lng, ss:F.ss, anh:F.anh, cay};
  const backup = JSON.stringify(D);   // lưu không được thì trả lại như cũ, tránh tạo vườn trùng
  let v;
  if (F.id) {
    v = vById(F.id);
    if (!v) { toast('Vườn này không còn (có thể đã bị xóa hẳn). Bấm "Hủy sửa".', 5000); return; }
    const ghi = changes(v, base);
    if (ghi.length) v.ls.push({t:now(), ai:S.u.ten, ghi});
    Object.assign(v, base);
  } else {
    v = Object.assign({id:'V' + Date.now().toString(36).toUpperCase(), nv:S.u.ten, ngay:today(), gio:now().slice(0,5), ls:[]}, base);
    D.vuon.push(v);
  }
  if (S.off && !D.q.includes(v.id)) D.q.push(v.id);
  if (!save()) { D = JSON.parse(backup); return; }
  toast(S.off ? 'Đã lưu trên máy. Có sóng lại app tự gửi lên.' : 'Đã lưu vườn');
  stopGps(); S.F = null; S.open = v.id; go(); window.scrollTo(0,0);
}
function changes(o, n){
  const g = [], L = {chu:'Tên chủ vườn', sdt:'SĐT', dt:'Diện tích', vung:'Vùng', xa:'Xã', tinh:'Tỉnh'};
  if (!!o.nosdt !== !!n.nosdt) g.push(n.nosdt ? 'Đánh dấu: chủ vườn không cho SĐT' : 'Bỏ đánh dấu không cho SĐT');
  Object.keys(L).forEach(k => { if (String(o[k] ?? '') !== String(n[k] ?? '')) g.push(`${L[k]}: ${o[k] || '—'} → ${n[k] || '—'}`); });
  if (o.lat !== n.lat || o.lng !== n.lng) g.push('Cập nhật lại vị trí');
  if (o.anh.length !== n.anh.length) g.push(`Ảnh: ${o.anh.length} → ${n.anh.length}`);
  const vf = (f, x) => f.type === 'date' ? dmy(x) : f.type === 'num' ? fmt(x) : (x || '—');
  n.cay.forEach(c => {
    const oc = o.cay.find(x => x.loai === c.loai);
    if (!oc) { g.push(`Thêm cây ${c.loai}`); return; }
    CF.filter(f => f.k !== 'loai').forEach(f => { if (String(oc[f.k] ?? '') !== String(c[f.k] ?? '')) g.push(`${c.loai} – ${(f.ng || f.t).toLowerCase()}: ${vf(f, oc[f.k])} → ${vf(f, c[f.k])}`); });
  });
  o.cay.forEach(c => { if (!n.cay.find(x => x.loai === c.loai)) g.push(`Bỏ cây ${c.loai}`); });
  return g;
}

/* ---------- GPS ---------- */
// Dừng dò GPS (gọi ở mọi chỗ rời màn nhập: lưu, hủy, đổi tab, đăng xuất, ẩn app) để khỏi hao pin.
function stopGps(){ if (watchId != null && navigator.geolocation) navigator.geolocation.clearWatch(watchId); watchId = null; clearTimeout(gpsTimer); S.gps = null; }
function gpsMsg(m){ reGps(); const e = $('#gps'); if (e) e.insertAdjacentHTML('afterbegin', `<div class="box e">${m}</div>`); }
function gpsStart(){
  sync(); stopGps();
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
function reGps(){ const e = $('#gps'); if (!e || !S.F) return; const t = document.createElement('div'); t.innerHTML = vForm(); const n = t.querySelector('#gps'); if (n) e.innerHTML = n.innerHTML; }
function gpsUse(){
  const g = S.gps, F = S.F; if (!g || g.lat == null || !F) return;
  sync();
  F.lat = +g.lat.toFixed(6); F.lng = +g.lng.toFixed(6); F.ss = Math.round(g.acc); F.gpsT = now();
  stopGps();
  if (!F.vung) { const n = nearestVung(F.lat, F.lng); if (n) F.vung = n; }
  reGps(); const sv = $('#f_vung'); if (sv && F.vung) sv.value = F.vung;
  saveDraft();
}
function nearestVung(lat, lng){
  let best = null, bd = 1e9;
  D.vung.forEach(x => { if (x.lat == null) return; const d = Math.hypot(x.lat - lat, (x.lng - lng) * Math.cos(lat * Math.PI / 180)) * 111; if (d < bd) { bd = d; best = x.ten; } });
  return bd <= 25 ? best : null;
}
// Bản thật: tự điền xã/tỉnh theo địa giới mới từ file ranh giới xã có sẵn trong app (chạy cả khi mất sóng).
// Demo: người nhập tự gõ xã/tỉnh (máy chủ OpenStreetMap bị chặn ở VN và tên xã còn cũ).

/* ---------- Ảnh: thu nhỏ trước khi lưu ---------- */
async function addImgs(files){
  sync(); const F = S.F;
  for (const f of files) {
    if (F.anh.length >= 6) { toast('Tối đa 6 ảnh mỗi vườn'); break; }
    // Demo lưu ảnh trong bộ nhớ nhỏ của trình duyệt nên thu nhỏ mạnh; bản thật lưu riêng (IndexedDB), ảnh rõ hơn.
    try { F.anh.push(await shrink(f, DEMO ? 640 : 1600, DEMO ? 0.6 : 0.7)); } catch(e) { toast('Không đọc được ảnh này'); }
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
  return `<input id="fq" placeholder="Tìm tên chủ vườn, SĐT…" value="${esc(f.q)}" aria-label="Tìm kiếm">
  <div class="row"><div><label for="fc">Loại cây</label><select id="fc">${opt(D.cay.map(x => [x,x]), f.c, 'Tất cả')}</select></div>
  <div><label for="fv">Vùng</label><select id="fv">${opt(D.vung.map(x => [x.ten,x.ten]), f.v, 'Tất cả')}</select></div></div>
  <div class="row"><div><label for="fm">Có thu trong tháng</label><select id="fm">${opt(ms.map(m => [m, `Tháng ${+m.slice(5)}/${m.slice(0,4)}`]), f.m, 'Bất kỳ')}</select></div>
  <div><label for="fn">Người nhập</label><select id="fn">${opt(D.nv.map(x => [x.ten,x.ten]), f.n, 'Tất cả')}</select></div></div>
  <label style="display:flex;gap:10px;align-items:center;color:var(--ink)"><input type="checkbox" id="fk" ${f.con ? 'checked' : ''} style="width:22px;min-height:22px">Ẩn vườn đã thu xong</label>
  <div id="locout"></div>`;
}
// skip: bỏ qua một số điều kiện lọc (để bảng tổng hợp vẫn hiện đủ các dòng khi đang chọn một dòng)
function filtered(skip = []){
  const f = S.f, t = today(), q = f.q.toLowerCase(), on = k => f[k] && !skip.includes(k);
  let ms, me; if (on('m')) { const [y,m] = f.m.split('-').map(Number); ms = `${f.m}-01`; me = ymd(new Date(y, m, 0)); }
  const we = f.wk ? ymd(new Date(pd(f.wk).getTime() + 6 * 864e5)) : '';
  return pairs().filter(({v,c}) => (!on('c') || c.loai === f.c) && (!on('v') || v.vung === f.v) && (!on('n') || v.nv === f.n)
    && (!on('m') || (c.bd <= me && c.kt >= ms)) && (!on('wk') || (c.bd <= we && c.kt >= f.wk)) && (!f.con || c.kt >= t)
    && (!q || v.chu.toLowerCase().includes(q) || String(v.sdt).replace(/\s/g,'').includes(q.replace(/\s/g,''))))
    .sort(SORTS[f.sx || 'ngay'][1]);
}
const SORTS = {
  ngay:['Ngày thu gần nhất', (a,b) => a.c.bd.localeCompare(b.c.bd)],
  vf:['Bán cho VF nhiều nhất', (a,b) => b.c.vf - a.c.vf],
  ten:['Tên chủ vườn (A→Z)', (a,b) => a.v.chu.localeCompare(b.v.chu, 'vi')],
  vung:['Vùng', (a,b) => a.v.vung.localeCompare(b.v.vung, 'vi') || a.c.bd.localeCompare(b.c.bd)]
};
const tanR = kg => `${tan(kg)} tấn`;
const colorOf = loai => COLORS[Math.max(0, D.cay.indexOf(loai)) % COLORS.length];
function mondayOf(d){ const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; }
// Chia đều số bán cho VF của mỗi cây theo số ngày thu, rồi cộng theo tuần (thứ 2 → chủ nhật).
function weekly(P, n){
  const W = [], m0 = mondayOf(new Date());
  for (let i = 0; i < n; i++) { const s = new Date(m0); s.setDate(s.getDate() + 7 * i); const e = new Date(s); e.setDate(e.getDate() + 6); W.push({s:ymd(s), e:ymd(e), by:{}, tot:0}); }
  P.forEach(({c}) => {
    const days = Math.max(1, diffD(c.bd, c.kt) + 1), per = c.vf / days;
    W.forEach(w => { const a = c.bd > w.s ? c.bd : w.s, b = c.kt < w.e ? c.kt : w.e; if (a > b) return;
      const k = (diffD(a, b) + 1) * per; w.by[c.loai] = (w.by[c.loai] || 0) + k; w.tot += k; });
  });
  return W;
}
const diffD = (a, b) => Math.round((pd(b) - pd(a)) / 864e5);
function vSum(){
  const f = S.f, mode = f.sum || 'cay';
  const tabs = `<div class="seg"><button class="${mode === 'cay' ? 'on' : ''}" data-act="sum" data-m="cay">Theo loại cây</button><button class="${mode === 'tuan' ? 'on' : ''}" data-act="sum" data-m="tuan">Theo tuần thu</button></div>`;
  if (mode === 'cay') {
    const P = filtered(['c']), by = {}; P.forEach(p => by[p.c.loai] = (by[p.c.loai] || 0) + p.c.vf);
    const B = Object.entries(by).sort((a,b) => b[1] - a[1]), mx = Math.max(1, ...B.map(b => b[1]));
    if (!B.length) return tabs + '<p class="empty">Không có số liệu.</p>';
    return tabs + `<p class="mut xs">Tổng số bán cho Việt Farm. Bấm một dòng để xem các vườn của loại cây đó${f.c ? ', bấm lại để bỏ chọn' : ''}.</p>` +
      B.map(b => `<button class="bar ${f.c === b[0] ? 'sel' : ''} ${f.c && f.c !== b[0] ? 'dim' : ''}" data-act="pickc" data-v="${esc(b[0])}"><span>${esc(b[0])}</span><i style="width:${Math.max(2, b[1] / mx * 100)}%;background:${colorOf(b[0])}"></i><b>${tanR(b[1])}</b></button>`).join('');
  }
  const W = weekly(filtered(['wk','m']), 10), mx = Math.max(1, ...W.map(w => w.tot));
  const used = D.cay.filter(x => W.some(w => w.by[x]));
  return tabs + `<p class="mut xs">Số bán cho Việt Farm ước tính mỗi tuần (chia đều theo số ngày thu của từng vườn). Bấm một tuần để xem các vườn thu trong tuần đó.</p>
    <div class="chips">${used.map(x => `<span><i style="background:${colorOf(x)}"></i>${esc(x)}</span>`).join('')}</div>` +
    W.map(w => `<button class="bar wk ${f.wk === w.s ? 'sel' : ''} ${f.wk && f.wk !== w.s ? 'dim' : ''}" data-act="pickw" data-v="${w.s}"><span>${dm(w.s)}–${dm(w.e)}</span>
      <i style="width:${w.tot ? Math.max(2, w.tot / mx * 100) : 0}%;background:none;display:flex">${Object.entries(w.by).map(([k,x]) => `<em style="flex:${x};background:${colorOf(k)}"></em>`).join('')}</i><b>${w.tot ? tanR(w.tot) : '—'}</b></button>`).join('');
}
function drawLoc(){
  const P = filtered(), out = $('#locout'); if (!out) return;
  const nV = new Set(P.map(p => p.v.id)).size, sl = P.reduce((s,p) => s + p.c.sl, 0), vf = P.reduce((s,p) => s + p.c.vf, 0);
  const f = S.f;
  const chosen = [f.q && `Tìm "${esc(f.q)}"`, f.c && `Cây: ${esc(f.c)}`, f.v && `Vùng: ${esc(f.v)}`, f.m && `Tháng ${+f.m.slice(5)}/${f.m.slice(0,4)}`,
    f.n && `Người nhập: ${esc(f.n)}`, f.wk && `Tuần ${dm(f.wk)}`].filter(Boolean);
  out.innerHTML = `<div class="m3"><div><span class="mut xs">Số vườn</span><b>${nV}</b></div><div><span class="mut xs">Dự kiến</span><b>${tan(sl)}</b><span class="xs mut">tấn</span></div><div><span class="mut xs">Bán cho VF</span><b>${tan(vf)}</b><span class="xs mut">tấn</span></div></div>
  <h2>Tổng hợp</h2>${vSum()}
  ${isQL() ? `<div style="margin:14px 0"><button class="btn2" data-act="xlsx">${I.dl}Tải Excel (${P.length} dòng)</button></div>` : ''}
  <h2 id="dsv">Danh sách: ${P.length} dòng</h2>
  <div class="row" style="align-items:end"><div><label for="fsx">Xếp theo</label><select id="fsx">${Object.entries(SORTS).map(([k,s]) => `<option value="${k}" ${(f.sx || 'ngay') === k ? 'selected' : ''}>${s[0]}</option>`).join('')}</select></div>
  <div style="flex:0 0 auto"><button class="btn2" data-act="tofilter" style="min-height:46px">${I.list}Bộ lọc</button></div></div>
  <div class="box ${chosen.length ? 'w' : 'ok'} sm" style="margin-top:10px">${chosen.length ? `Đang lọc: ${chosen.join(' · ')} <button class="x" data-act="clearall" style="color:inherit;text-decoration:underline">Bỏ hết lọc</button>` : 'Đang xem tất cả vườn'}${f.con ? ' · ẩn vườn đã thu xong' : ''}</div>
  ${P.length ? P.map(p => card(p.v, p.c, p.c.kt < today() ? 'đã thu xong' : '')).join('') : '<p class="empty">Không có vườn nào khớp bộ lọc.</p>'}`;
}
async function exportX(){
  const P = filtered();
  const rows = P.map(({v,c}) => ({'Mã vườn':v.id, 'Chủ vườn':v.chu, 'SĐT':v.sdt, 'Vùng':v.vung, 'Xã/phường':v.xa, 'Tỉnh':v.tinh, 'Vĩ độ':v.lat, 'Kinh độ':v.lng,
    'Diện tích (ha)':v.dt,
    ...Object.fromEntries(CF.map(f => [f.t, f.type === 'date' ? dmy(c[f.k]) : f.type === 'num' ? (c[f.k] || (['sl','vf'].includes(f.k) ? 0 : '')) : (c[f.k] ?? '')])),
    'Người nhập':v.nv, 'Ngày nhập':dmy(v.ngay), 'Bản đồ':`https://maps.google.com/?q=${v.lat},${v.lng}`}));
  const name = `Khao_sat_vuon_${today()}`;
  try {
    if (!window.XLSX) { toast('Đang chuẩn bị file Excel…'); await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'xlsx.full.min.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
    const ws = XLSX.utils.json_to_sheet(rows), wb = XLSX.utils.book_new();
    ws['!cols'] = Object.keys(rows[0] || {a:1}).map(k => ({wch: Math.max(10, k.length + 2)}));
    XLSX.utils.book_append_sheet(wb, ws, 'Vườn'); XLSX.writeFile(wb, name + '.xlsx'); toast('Đã tải file Excel về thư mục Tải xuống');
  } catch(e) {
    const H = Object.keys(rows[0] || {}), q = x => { let s = String(x ?? ''); if (/^[=+\-@]/.test(s)) s = "'" + s; return `"${s.replace(/"/g,'""')}"`; };
    const csv = '﻿' + [H.map(q).join(','), ...rows.map(r => H.map(h => q(r[h])).join(','))].join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], {type:'text/csv'})); a.download = name + '.csv'; a.click();
    toast('Đã tải file .csv (mở bằng Excel được)');
  }
}

/* ---------- Bản đồ ---------- */
function vMap(){
  return `<select id="mc" aria-label="Lọc loại cây trên bản đồ"><option value="">Tất cả loại cây</option>${D.cay.map(x => `<option ${x === S.mapCay ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>
  <div class="chips">${D.cay.filter(x => live().some(v => v.cay.some(c => c.loai === x))).map(x => `<span><i style="background:${COLORS[D.cay.indexOf(x) % COLORS.length]}"></i>${esc(x)}</span>`).join('')}</div>
  <div id="map"></div>
  <div class="row" style="margin-top:10px"><button class="btn2" data-act="me">${I.pin}Vị trí của tôi</button></div>
  <p class="mut xs">Màu chấm theo loại cây chính của vườn. Bấm vào chấm để xem và chỉ đường.</p>`;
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
  const V = live().filter(v => !S.mapCay || v.cay.some(c => c.loai === S.mapCay));
  const pts = [];
  V.forEach(v => {
    const main = (S.mapCay && v.cay.find(c => c.loai === S.mapCay)) || v.cay[0];
    const col = COLORS[Math.max(0, D.cay.indexOf(main.loai)) % COLORS.length];
    const html = `<b>${esc(v.chu)}</b><br>${v.cay.map(c => `${esc(c.loai)}: ${tan(c.vf)} t cho VF · thu ${dm(c.bd)}`).join('<br>')}<br>
      <a href="https://www.google.com/maps/dir/?api=1&destination=${v.lat},${v.lng}" target="_blank" rel="noopener">Chỉ đường</a> · <a href="#" data-open="${esc(v.id)}">Xem chi tiết</a>`;
    L.circleMarker([v.lat, v.lng], {radius:11, color:'#fff', weight:2, fillColor:col, fillOpacity:.95}).addTo(M).bindPopup(html);
    pts.push([v.lat, v.lng]);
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
  if (S.open) { S.open = null; render(); return; }
  if (S.tab !== 'sap') { sync(); stopGps(); S.tab = 'sap'; render(); }
});
function menu(on){
  S.menu = on; const h = $('header'); if (!h) return;
  const m = h.querySelector('.menu'); if (m) m.remove();
  if (on) h.insertAdjacentHTML('beforeend', vMenu());
}
function updPill(){
  const p = $('header .pill'); if (!p) return; const q = D.q.length;
  p.className = 'pill' + (S.off ? ' off' : '');
  p.textContent = S.off ? `Mất sóng${q ? ` · ${q} chờ gửi` : ''}` : (q ? `${q} chờ gửi` : 'Có sóng');
}
function flushQueue(){ if (D.q.length) { const n = D.q.length; D.q = []; save(); toast(`Có sóng lại: đã gửi ${n} vườn lên`); } updPill(); }
const hasDraft = F => F && !F.id && (F.chu || F.lat != null || F.anh.length || F.cay.some(c => c.loai || c.sl));

/* ---------- Sự kiện ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act],[data-tab],[data-open]');
  if (!t) { if (S.menu && !e.target.closest('.menu')) menu(false); return; }
  if (t.dataset.open) { e.preventDefault(); S.menu = false; S.open = t.dataset.open; go(); window.scrollTo(0,0); return; }
  if (t.dataset.tab) {
    if (S.tab === 'them') { sync(); saveDraft(); }
    stopGps(); S.menu = false; S.open = null; S.tab = t.dataset.tab; go(); window.scrollTo(0,0); return;
  }
  const a = t.dataset.act;
  if (a === 'login') doLogin();
  else if (a === 'menu') menu(!S.menu);
  else if (a === 'back') history.back();
  else if (a === 'net') { menu(false); S.off = !S.off; if (S.off) { toast('Đang giả lập mất sóng. Thử lưu một vườn xem.'); updPill(); } else flushQueue(); }
  else if (a === 'logout') { sync(); saveDraft(); stopGps(); S.u = null; S.menu = false; S.open = null; try { localStorage.removeItem(UKEY); } catch(x) {} render(); }
  else if (a === 'reset') { if (t.dataset.sure) { D = seed(); save(); S.menu = false; S.F = null; S.open = null; toast('Đã làm lại số demo'); render(); } else { t.dataset.sure = 1; t.textContent = 'Bấm lần nữa để xóa hết'; } }
  else if (a === 'howinstall') { menu(false); toast(IOS ? IOS_HOW : 'Trong Chrome: bấm dấu 3 chấm góc trên → "Thêm vào màn hình chính" hoặc "Cài đặt ứng dụng".', 9000); }
  else if (a === 'copylink') { const l = window._link || location.href; (navigator.clipboard ? navigator.clipboard.writeText(l) : Promise.reject()).then(() => toast('Đã chép link. Mở Safari, chạm vào ô địa chỉ, chọn Dán.'), () => prompt('Giữ ngón tay để chép link này:', l)); }
  else if (a === 'install') { menu(false); installEvt.prompt(); installEvt = null; }
  else if (a === 'edit') {
    const v = vById(t.dataset.id); if (!v) return;
    if (hasDraft(S.F)) { toast('Đang có vườn mới nhập dở. Lưu vườn đó, hoặc bấm "Bỏ phần đang nhập", rồi mới sửa vườn khác.', 6000); S.open = null; S.tab = 'them'; go(); return; }
    S.F = JSON.parse(JSON.stringify({id:v.id, chu:v.chu, sdt:v.sdt, nosdt:!!v.nosdt, dt:String(v.dt ?? '').replace('.', ','), vung:v.vung, xa:v.xa, tinh:v.tinh, lat:v.lat, lng:v.lng, ss:v.ss, anh:v.anh, cay:v.cay.map(c => ({...blankCay(), ...c}))}));
    S.open = null; S.tab = 'them'; go(); window.scrollTo(0,0);
  }
  else if (a === 'cancelf') { stopGps(); const id = S.F.id; S.F = null; S.open = id; go(); }
  else if (a === 'clearf') { if (t.dataset.sure) { stopGps(); S.F = null; render(); window.scrollTo(0,0); toast('Đã bỏ phần đang nhập'); } else { t.dataset.sure = 1; t.textContent = 'Bấm lần nữa để bỏ hết phần đang nhập'; } }
  else if (a === 'gps') gpsStart();
  else if (a === 'gpsuse') gpsUse();
  else if (a === 'gpsstop') { stopGps(); reGps(); }
  else if (a === 'addcay') { sync(); S.F.cay.push(blankCay()); render(); const n = $(`#crop${S.F.cay.length - 1}`); if (n) n.scrollIntoView({behavior:'smooth', block:'start'}); }
  else if (a === 'delcay') { sync(); S.F.cay.splice(+t.dataset.i, 1); render(); }
  else if (a === 'delimg') { sync(); S.F.anh.splice(+t.dataset.i, 1); render(); }
  else if (a === 'savef') { if (t.dataset.busy) return; t.dataset.busy = 1; try { saveF(); } finally { if (t.isConnected) delete t.dataset.busy; } }
  else if (a === 'sum') { S.f.sum = t.dataset.m; drawLoc(); }
  else if (a === 'pickc') { S.f.c = S.f.c === t.dataset.v ? '' : t.dataset.v; const s = $('#fc'); if (s) s.value = S.f.c; drawLoc(); }
  else if (a === 'pickw') { S.f.wk = S.f.wk === t.dataset.v ? '' : t.dataset.v; drawLoc(); }
  else if (a === 'clearall') { Object.assign(S.f, {c:'', v:'', m:'', n:'', q:'', wk:''}); render(); }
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
  else if (['fc','fv','fm','fn'].includes(t.id)) { S.f[{fc:'c',fv:'v',fm:'m',fn:'n'}[t.id]] = t.value; drawLoc(); }
  else if (t.id === 'fk') { S.f.con = t.checked; drawLoc(); }
  else if (t.id === 'fsx') { S.f.sx = t.value; drawLoc(); const h = $('#dsv'); if (h) h.scrollIntoView({block:'start'}); }
  else if (t.matches('[data-c$=":loai"]')) { sync(); const i = t.dataset.c.split(':')[0], b = $(`#crop${i} .ct b`); if (b) b.textContent = `Cây ${+i + 1}${t.value ? ': ' + t.value : ''}`; }
});
// Bấm nút chụp/chọn ảnh: lưu nháp ngay (máy yếu có thể tắt trang khi mở máy ảnh).
document.addEventListener('pointerdown', e => { if (e.target.closest('label.btn2') && S.F) { sync(); saveDraft(); } });
let draftT = null;
function saveDraft(){
  try { if (S.F) localStorage.setItem(KEY + '_nhap', JSON.stringify(S.F)); else localStorage.removeItem(KEY + '_nhap'); }
  catch(e) { try { localStorage.setItem(KEY + '_nhap', JSON.stringify({...S.F, anh:[]})); } catch(x) {} }
}
document.addEventListener('input', e => {
  if (e.target.closest('[data-f],[data-c]')) { clearTimeout(draftT); draftT = setTimeout(() => { sync(); saveDraft(); }, 400); }
  if (e.target.id === 'fq') { S.f.q = e.target.value; drawLoc(); }
  if (e.target.id === 'pin' && e.target.value.length === 4) doLogin();
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'pin') doLogin(); });
// App bị ẩn (tắt màn hình, chuyển app): lưu nháp ngay, dừng GPS cho đỡ hao pin.
document.addEventListener('visibilitychange', () => { if (document.hidden && S.F) { sync(); saveDraft(); } if (document.hidden && S.gps) { stopGps(); reGps(); } });
window.addEventListener('pagehide', () => { if (S.F) { sync(); saveDraft(); } });
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; });
// Chỉ đổi nút báo sóng, không vẽ lại cả màn hình (tránh đóng bàn phím đang gõ).
window.addEventListener('offline', () => { S.off = true; updPill(); });
window.addEventListener('online', () => { if (S.off) { S.off = false; flushQueue(); } });

/* ---------- Khởi động ---------- */
load();
try { const n = localStorage.getItem(UKEY); if (n) S.u = D.nv.find(x => x.ten === n) || null; } catch(e) {}
S.off = !navigator.onLine;
try { const dr = JSON.parse(localStorage.getItem(KEY + '_nhap')); if (dr && Array.isArray(dr.cay)) { S.F = dr; if (S.u && (dr.chu || dr.lat != null || dr.id)) { S.tab = 'them'; setTimeout(() => toast(dr.id ? 'Đang mở lại vườn đang sửa dở' : 'Đang mở lại vườn nhập dở lần trước'), 300); } } } catch(e) {}
try { history.replaceState({ksv:1}, ''); } catch(e) {}
render();
// Xin trình duyệt giữ dữ liệu, không tự xóa khi máy đầy bộ nhớ.
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
// Mở link trong Zalo/Facebook (trình duyệt nhúng): dữ liệu nằm riêng, không cài app được → nhắc mở bằng Chrome.
const UA = navigator.userAgent, standalone = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
const inApp = /Zalo|FBAN|FBAV|Instagram|Line\//i.test(UA) || (!IOS && /; wv\)/.test(UA)) || (IOS && !/Safari\//.test(UA) && !standalone);
if (inApp && !standalone) {
  const link = location.origin + location.pathname;
  const chrome = `intent://${location.host}${location.pathname}#Intent;scheme=https;package=com.android.chrome;end`;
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
    if (S.F && S.tab === 'them' && !S.open || S.gps) { sync(); saveDraft(); const d = document.createElement('div'); d.className = 'upd'; d.innerHTML = 'Có bản mới của app. <button class="x" data-act="reload" style="color:#fff;text-decoration:underline">Cập nhật</button>'; document.body.appendChild(d); return; }
    reloaded = true; if (S.F) { sync(); saveDraft(); } location.reload();
  });
}
}
