/* =====================================================================
   vp-app.js – Chế độ "Văn phòng": phòng làm việc / tiếp khách LOCK&KING
   Dựng phòng 3D khi mở chế độ lần đầu; bảng tùy chọn màu tường, tông gỗ, sofa, vách logo.
   ===================================================================== */
window.VP_APP = (function () {
  const KHOA = 'thiet-ke-van-phong-lockking';
  let O = Object.assign({}, VP_MAC_DINH);
  try { Object.assign(O, JSON.parse(localStorage.getItem(KHOA) || '{}')); } catch (e) { }
  let vp = null;

  function veTuyChon() {
    document.getElementById('vpOpts').innerHTML = Object.keys(VP_TUY_CHON).map(k => {
      const nhom = VP_TUY_CHON[k];
      return `<div class="f"><span>${nhom.ten}</span><div class="xthemes">${Object.keys(nhom.ds).map(v => {
        const [ten, mau] = nhom.ds[v], cham = mau.startsWith('#') ? mau : (v === 'da' ? 'linear-gradient(135deg,#ffffff,#d9d6d0)' : v === 'go' ? 'repeating-linear-gradient(90deg,#8a5a3a 0 3px,#5d3a24 3px 4px)' : 'linear-gradient(135deg,#1f3b2c,#2f5a44)');
        return `<button type="button" data-k="${k}" data-v="${v}" class="${O[k] === v ? 'on' : ''}"><i style="background:${cham}"></i>${ten}</button>`;
      }).join('')}</div></div>`;
    }).join('');
  }
  document.getElementById('vpOpts').addEventListener('click', e => {
    const b = e.target.closest('[data-k]'); if (!b) return;
    O[b.dataset.k] = b.dataset.v; try { localStorage.setItem(KHOA, JSON.stringify(O)); } catch (er) { }
    veTuyChon(); if (vp) vp.render(O, { c: LOGO.c, wc: LOGO.wc });
  });
  document.getElementById('btnVpReset').addEventListener('click', () => {
    O = Object.assign({}, VP_MAC_DINH); try { localStorage.removeItem(KHOA); } catch (er) { }
    veTuyChon(); if (vp) vp.render(O, { c: LOGO.c, wc: LOGO.wc });
  });

  /* Phòng: 'tiepkhach' | 'showroom'. Cách xem: 'anh3d' = 3D dựng từ ảnh gốc (mặc định), 'anh' = ảnh gốc phẳng,
     '3d' = mô hình tùy chỉnh (chỉ phòng tiếp khách). Nhớ lựa chọn lần trước. */
  const KHOA_KIEU = 'van-phong-cach-xem-2', KIEU = ['anh3d', 'anh', '3d'], KHOA_PHONG = 'van-phong-phong', KHOA_SR = 'showroom-lockking';
  const doc = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const ghi = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { } };
  const q0 = new URLSearchParams(location.search);
  let kieu = doc(KHOA_KIEU) || 'anh3d', phong = q0.get('phong') || doc(KHOA_PHONG) || 'tiepkhach';
  if (q0.has('shot') || q0.has('view')) { kieu = '3d'; phong = 'tiepkhach'; }
  if (q0.has('a3')) kieu = 'anh3d';
  if (KIEU.indexOf(kieu) < 0) kieu = 'anh3d';
  if (phong !== 'showroom') phong = 'tiepkhach';
  if (phong === 'showroom' && kieu === '3d') kieu = 'anh3d';

  /* bày sản phẩm showroom */
  let SR = { banDao: true, cay: true, chon: JSON.parse(JSON.stringify(VP_CANH.SR_MAC_DINH)) };
  try { const l = JSON.parse(doc(KHOA_SR) || 'null'); if (l && l.chon) SR = Object.assign(SR, l); } catch (e) { }
  if (q0.get('bandao') === '0') SR.banDao = false;
  const luuSR = () => ghi(KHOA_SR, JSON.stringify(SR));
  const dsSP = () => { const P = {}; (window.SP_CO_SAN || []).forEach(p => P[p.id] = p); if (typeof APP !== 'undefined' && APP && APP.P) Object.assign(P, APP.P); return P; };
  const canh = () => phong === 'showroom' ? VP_CANH.showroom({ banDao: SR.banDao, cay: SR.cay !== false }) : VP_CANH.tiepKhach();
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  function veKe() {
    const P = dsSP(), ke = canh().ke || [], ds = Object.values(P);
    document.getElementById('srKe').innerHTML = ke.map(k => `<div class="sr-o" data-o="${k.id}"><b>${esc(k.ten)}</b>
      <div class="sr-chips">${(SR.chon[k.id] || []).map((id, i) => P[id] ? `<span class="sr-chip" title="${esc(P[id].name)}"><img src="${P[id].img}" alt="">${esc(P[id].name.length > 18 ? P[id].name.slice(0, 17) + '…' : P[id].name)}<button type="button" data-xoa="${i}" aria-label="Bỏ">×</button></span>` : '').join('')}</div>
      <select data-them><option value="">+ Thêm sản phẩm…</option>${ds.map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select></div>`).join('');
  }
  let henSP = 0;
  function doiSP() {
    luuSR(); veKe();
    clearTimeout(henSP); henSP = setTimeout(() => { if (a3 && phong === 'showroom') a3.datSanPham(SR.chon, dsSP()); }, 120);
  }
  document.getElementById('srKe').addEventListener('click', e => {
    const b = e.target.closest('[data-xoa]'); if (!b) return;
    const o = b.closest('[data-o]').dataset.o; (SR.chon[o] = SR.chon[o] || []).splice(+b.dataset.xoa, 1); doiSP();
  });
  document.getElementById('srKe').addEventListener('change', e => {
    const s = e.target.closest('[data-them]'); if (!s || !s.value) return;
    const o = s.closest('[data-o]').dataset.o; (SR.chon[o] = SR.chon[o] || []).push(s.value); doiSP();
  });
  document.getElementById('btnSrReset').addEventListener('click', () => { SR.chon = JSON.parse(JSON.stringify(VP_CANH.SR_MAC_DINH)); doiSP(); });
  document.getElementById('srCay').addEventListener('change', e => { SR.cay = e.target.checked; luuSR(); if (a3) napA3(); });
  document.getElementById('srBanDao').addEventListener('change', e => { SR.banDao = e.target.checked; luuSR(); veKe(); capNhatAnh(); if (a3) napA3(); });

  function capNhatAnh() {
    const src = canh().anh, a = document.querySelector('#vpAnh a'), im = document.querySelector('#vpAnh img');
    a.href = src; if (im.getAttribute('src') !== src) im.src = src;
  }
  function datPhong(p) {
    phong = p; phongDangHien = p; ghi(KHOA_PHONG, p);
    const m = document.querySelector('main.app-vp'); m.classList.toggle('phong-showroom', p === 'showroom');
    document.querySelectorAll('.vp-phong [data-phong]').forEach(b => b.classList.toggle('on', b.dataset.phong === p));
    document.getElementById('srBanDao').checked = SR.banDao; document.getElementById('srCay').checked = SR.cay !== false;
    if (p === 'showroom') veKe();
    capNhatAnh();
    if (p === 'showroom' && kieu === '3d') datKieu('anh3d'); else if (kieu === 'anh3d') napA3();
  }
  document.querySelector('.vp-phong').addEventListener('click', e => { const b = e.target.closest('[data-phong]'); if (b && b.dataset.phong !== phong) window.PM_CHE_DO(b.dataset.phong === 'showroom' ? 'sr' : 'vp', true); });

  function datKieu(k) {
    kieu = k; ghi(KHOA_KIEU, k);
    const m = document.querySelector('main.app-vp');
    KIEU.forEach(x => m.classList.toggle('kieu-' + x, x === k));
    document.querySelectorAll('.vp-kieu [data-kieu]').forEach(b => b.classList.toggle('on', b.dataset.kieu === k));
    if (k === '3d') dung3D();
    if (k === 'anh3d') napA3();
  }
  document.querySelector('.vp-kieu').addEventListener('click', e => { const b = e.target.closest('[data-kieu]'); if (b) datKieu(b.dataset.kieu); });

  let daKhoi = false;
  function khoi(p) {
    if (p && !q0.get('phong')) phong = p;
    if (daKhoi) { if (p && p !== phongDangHien) datPhong(phong); else if (kieu === 'anh3d') napA3(); return; }
    daKhoi = true; datKieu(kieu); datPhong(phong);
  }
  let phongDangHien = '';

  /* 3D từ ảnh gốc: dựng lại khi đổi phòng / bật tắt bàn đảo */
  let a3 = null, daNap = '', lanDau = true;
  async function napA3() {
    const el = document.getElementById('vpA3');
    if (!a3) a3 = VPAnh3D.mount(el);
    const khoa = phong + (phong === 'showroom' ? (SR.banDao ? '+dao' : '') + (SR.cay !== false ? '+cay' : '') : '');
    if (khoa === daNap) { a3.fit(); return; }
    daNap = khoa;
    if (phong === 'showroom') { const t0 = Date.now(); while (!window.SP_CO_SAN && Date.now() - t0 < 20000) await new Promise(r => setTimeout(r, 60)); }
    const ok = await a3.nap(canh(), phong === 'showroom' ? { chon: SR.chon, P: dsSP() } : null).catch(e => { daNap = ''; throw e; });
    if (!ok) return;
    const q = new URLSearchParams(location.search);
    if (q.has('a3')) { const [y, p, g] = q.get('a3').split(',').map(Number); a3.setGoc(y || 0, p || 0, g || 0); if (q.has('a3shot')) document.body.classList.add('shot'); document.body.dataset.a3 = 'xong'; }
    else if (lanDau) a3.lacMo();
    lanDau = false;
  }

  let dangDung = false;
  async function dung3D() {
    if (vp) { vp.fit(); return; }
    if (dangDung) return; dangDung = true;
    const t0 = Date.now();
    while (!(window.LOGO && window.SP_CO_SAN) && Date.now() - t0 < 20000) await new Promise(r => setTimeout(r, 60));
    vp = VanPhong3D.mount(document.getElementById('vp'));
    veTuyChon(); vp.render(O, { c: LOGO.c, wc: LOGO.wc });
    const q = new URLSearchParams(location.search);
    if (q.has('view')) vp.setView(+q.get('view'), true);
    if (q.has('shot')) { document.body.classList.add('shot'); vp.fit(); }
  }
  return { khoi };
})();
