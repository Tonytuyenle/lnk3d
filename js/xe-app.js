/* =====================================================================
   xe-app.js – Chế độ "Xe tải quảng cáo" trong Phần mềm thiết kế
   - Nút chuyển chế độ Kệ trưng bày / Xe tải (nhớ lựa chọn; link #xe mở thẳng chế độ xe)
   - Dựng xe 3D khi mở chế độ xe lần đầu, dùng chung thư viện sản phẩm + logo của phần mềm
   - Ô nhập nội dung, xem trước từng tấm dán, xuất bản in đúng kích thước
   ===================================================================== */
(function () {
  const q = id => document.getElementById(id);
  const KHOA_CHE_DO = 'pmtk-che-do', KHOA_XE = 'thiet-ke-xe-lockking';
  const thamSo = new URLSearchParams(location.search);
  let C = Object.assign({}, CAU_HINH_XE_MAC_DINH);
  try { Object.assign(C, JSON.parse(localStorage.getItem(KHOA_XE) || '{}')); } catch (e) { }
  const luu = () => { try { localStorage.setItem(KHOA_XE, JSON.stringify(C)); } catch (e) { } };
  let xe = null, D = null, daKhoi = false;

  /* ---------- chuyển chế độ ---------- */
  const CHE_DO = ['ke', 'xe', 'vp', 'sr'];
  /* 'sr' (Showroom) dùng chung khu Văn phòng, chỉ khác phòng đang xem */
  function datCheDo(m, ghiNho) {
    if (CHE_DO.indexOf(m) < 0) m = 'ke';
    const app = m === 'sr' ? 'vp' : m;
    ['ke', 'xe', 'vp'].forEach(k => document.body.classList.toggle('mode-' + k, k === app));
    document.querySelectorAll('main[data-app]').forEach(el => el.hidden = el.dataset.app !== app);
    document.querySelectorAll('.modes [data-mode]').forEach(b => b.classList.toggle('on', b.dataset.mode === m));
    if (ghiNho) { try { localStorage.setItem(KHOA_CHE_DO, m); } catch (e) { } }
    try { history.replaceState(null, '', location.pathname + location.search + (m === 'ke' ? '' : '#' + m)); } catch (e) { }
    if (m === 'xe') khoiXe();
    else if (app === 'vp') VP_APP.khoi(m === 'sr' ? 'showroom' : 'tiepkhach');
    else if (typeof APP !== 'undefined' && APP.view) APP.view.fit();
  }
  window.PM_CHE_DO = datCheDo;
  document.querySelector('.modes').addEventListener('click', e => { const b = e.target.closest('[data-mode]'); if (b) datCheDo(b.dataset.mode, true); });

  /* ---------- dữ liệu dùng chung: chờ thư viện sản phẩm nạp xong (bản web tải không đồng bộ) ---------- */
  function choDuLieu() {
    return new Promise((ok, loi) => {
      const t0 = Date.now();
      (function thu() {
        if (window.SP_CO_SAN && window.LOGO) return ok();
        if (Date.now() - t0 > 20000) return loi(new Error('Không tải được thư viện sản phẩm'));
        setTimeout(thu, 60);
      })();
    });
  }

  async function khoiXe() {
    if (daKhoi) { xe && xe.fit(); return; }
    daKhoi = true;
    await choDuLieu();
    const products = {};
    SP_CO_SAN.forEach(p => products[p.id] = { name: p.name, img: p.img, w: p.w, h: p.h });
    D = { logo: { c: LOGO.c, wc: LOGO.wc }, products };
    xe = Xe3D.mount(q('xe'));
    napForm(); xe.render(C, D); veXemTruoc();
    if (thamSo.has('view')) xe.setView(+thamSo.get('view'), true);
    if (thamSo.has('shot')) { document.body.classList.add('shot'); xe.fit(); }
  }

  /* ---------- xem trước phẳng ---------- */
  function veXemTruoc() {
    q('xePreviews').innerHTML = DS_TAM.map(t => `<div class="xpv"><div class="frame" data-id="${t.id}"><div>${t.html(C, D)}</div></div>
      <b>${t.ten}</b><span>${t.kt.w} × ${t.kt.h} cm · số lượng ${t.sl}</span></div>`).join('');
    canKhung();
  }
  function canKhung() {
    document.querySelectorAll('.xpv .frame').forEach(f => {
      const t = DS_TAM.find(x => x.id === f.dataset.id), u = f.clientWidth / t.kt.w;
      if (!u) return;
      f.style.height = (t.kt.h * u) + 'px'; f.firstElementChild.style.setProperty('--u', u + 'px');
    });
  }
  addEventListener('resize', () => { if (daKhoi) canKhung(); });
  let hen = 0;
  function veLai() { clearTimeout(hen); hen = setTimeout(() => { xe.render(C, D); veXemTruoc(); luu(); }, 150); }

  /* ---------- ô nhập ---------- */
  function napForm() {
    document.querySelectorAll('[data-xk]').forEach(i => i.value = C[i.dataset.xk] || '');
    q('xeThemes').innerHTML = Object.keys(CHU_DE_XE).map(k => { const t = CHU_DE_XE[k];
      return `<button type="button" data-theme="${k}" class="${C.theme === k ? 'on' : ''}"><i style="background:linear-gradient(135deg,${t.bg2},${t.acc})"></i>${t.ten}</button>`; }).join('');
  }
  document.querySelectorAll('[data-xk]').forEach(i => i.addEventListener('input', () => { C[i.dataset.xk] = i.value; if (xe) veLai(); }));
  q('xeThemes').addEventListener('click', e => { const b = e.target.closest('[data-theme]'); if (!b) return; C.theme = b.dataset.theme; napForm(); veLai(); });
  q('btnXeReset').addEventListener('click', () => { C = Object.assign({}, CAU_HINH_XE_MAC_DINH); napForm(); veLai(); });

  /* ---------- xuất bản in: trên máy mở tab mới tự hiện hộp In; trên web tải file về ---------- */
  q('btnInXe').addEventListener('click', async () => {
    if (!D) return;
    const laWeb = window.claude && typeof window.claude.use === 'function';
    if (!laWeb) {
      const w = window.open(URL.createObjectURL(new Blob([taoBanInXe(C, D, true)], { type: 'text/html;charset=utf-8' })), '_blank');
      if (w) return;
    }
    await taiVe(tenFile('ban-in-dan-xe ' + C.npp) + '.html', taoBanInXe(C, D, true), 'text/html;charset=utf-8');
    thongBao('Đã tải file bản in. Mở file vừa tải bằng Chrome hoặc Edge: hộp In tự hiện ra, chọn "Lưu dưới dạng PDF", Lề = Không, rồi bấm Lưu.');
  });

  /* ---------- chế độ lúc mở phần mềm ---------- */
  let m = 'ke';
  try { m = localStorage.getItem(KHOA_CHE_DO) || 'ke'; } catch (e) { }
  if (CHE_DO.indexOf(location.hash.slice(1)) >= 0) m = location.hash.slice(1);
  datCheDo(m, false);
})();
