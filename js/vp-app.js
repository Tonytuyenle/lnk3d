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

  /* Cách xem: 'anh' = ảnh gốc (mặc định), '3d' = mô hình 3D. Nhớ lựa chọn lần trước. */
  const KHOA_KIEU = 'van-phong-cach-xem';
  let kieu = 'anh';
  try { kieu = localStorage.getItem(KHOA_KIEU) || 'anh'; } catch (e) { }
  const q0 = new URLSearchParams(location.search);
  if (q0.has('shot') || q0.has('view')) kieu = '3d';
  function datKieu(k) {
    kieu = k; try { localStorage.setItem(KHOA_KIEU, k); } catch (e) { }
    document.querySelector('main.app-vp').classList.toggle('kieu-3d', k === '3d');
    document.querySelectorAll('.vp-kieu [data-kieu]').forEach(b => b.classList.toggle('on', b.dataset.kieu === k));
    if (k === '3d') dung3D();
  }
  document.querySelector('.vp-kieu').addEventListener('click', e => { const b = e.target.closest('[data-kieu]'); if (b) datKieu(b.dataset.kieu); });

  function khoi() { datKieu(kieu); }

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
