/* =====================================================================
   app.js – Trang làm việc: sửa nội dung, xem xe 3D, xem trước & xuất bản in
   ===================================================================== */
(function () {
  const D = window.XE_DATA;
  const $ = s => document.querySelector(s);
  const KHOA = 'thiet-ke-xe-lockking';
  let C = Object.assign({}, CAU_HINH_XE_MAC_DINH);
  try { Object.assign(C, JSON.parse(localStorage.getItem(KHOA) || '{}')); } catch (e) { }
  const luu = () => { try { localStorage.setItem(KHOA, JSON.stringify(C)); } catch (e) { } };

  $('#logo').src = D.logo.c;

  /* ---------- xe 3D ---------- */
  const q = new URLSearchParams(location.search);
  const xe = Xe3D.mount($('#xe'));

  /* ---------- xem trước phẳng (mỗi tấm co theo bề rộng khung) ---------- */
  function veXemTruoc() {
    $('#previews').innerHTML = DS_TAM.map(t => `<div class="pv"><div class="frame" data-id="${t.id}"><div>${t.html(C, D)}</div></div>
      <b>${t.ten}</b><span>${t.kt.w} × ${t.kt.h} cm · số lượng ${t.sl}</span></div>`).join('');
    canKhung();
  }
  function canKhung() {
    document.querySelectorAll('.pv .frame').forEach(f => {
      const t = DS_TAM.find(x => x.id === f.dataset.id), u = f.clientWidth / t.kt.w;
      f.style.height = (t.kt.h * u) + 'px'; f.firstElementChild.style.setProperty('--u', u + 'px');
    });
  }
  let hen = 0;
  function veLai() { clearTimeout(hen); hen = setTimeout(() => { xe.render(C, D); veXemTruoc(); luu(); }, 150); }
  addEventListener('resize', canKhung);

  /* ---------- ô nhập ---------- */
  function napForm() {
    document.querySelectorAll('[data-k]').forEach(i => i.value = C[i.dataset.k] || '');
    $('#themes').innerHTML = Object.keys(CHU_DE_XE).map(k => { const t = CHU_DE_XE[k];
      return `<button type="button" data-theme="${k}" class="${C.theme === k ? 'on' : ''}"><i style="background:linear-gradient(135deg,${t.bg2},${t.acc})"></i>${t.ten}</button>`; }).join('');
  }
  document.querySelectorAll('[data-k]').forEach(i => i.addEventListener('input', () => { C[i.dataset.k] = i.value; veLai(); }));
  $('#themes').addEventListener('click', e => { const b = e.target.closest('[data-theme]'); if (!b) return; C.theme = b.dataset.theme; napForm(); veLai(); });
  $('#btnReset').addEventListener('click', () => { C = Object.assign({}, CAU_HINH_XE_MAC_DINH); napForm(); veLai(); });

  /* ---------- xuất bản in: mở tab mới, hộp In tự hiện → Lưu dưới dạng PDF ---------- */
  $('#btnIn').addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob([taoBanInXe(C, D, true)], { type: 'text/html;charset=utf-8' }));
    const w = window.open(url, '_blank');
    if (!w) { const a = document.createElement('a'); a.href = url; a.download = 'ban-in-dan-xe.html'; document.body.appendChild(a); a.click(); a.remove(); }
  });

  napForm(); xe.render(C, D); veXemTruoc();
  // ?view=n&shot=1: chế độ chụp ảnh phối cảnh (ẩn giao diện)
  if (q.has('view')) xe.setView(+q.get('view'), true);
  if (q.has('shot')) { document.body.classList.add('shot'); xe.fit(); }
})();
