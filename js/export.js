/* =====================================================================
   export.js – Xuất file xem 3D để gửi đi, sao lưu & nhập dữ liệu
   ===================================================================== */
async function taiVe(ten, noiDung, kieu) {
  // Bản web: trang nhúng không tự tải file được, phải nhờ trang web hỏi người xem
  if (window.claude && typeof window.claude.use === 'function') {
    const dl = await window.claude.use('downloads');
    if (dl) {
      try { await dl.save({ filename: ten, data: new Blob([noiDung], { type: kieu }) }); }
      catch (e) { if (e && e.code !== 'declined') thongBao('Không tải được file: ' + (e.message || e.code)); }
      return;
    }
  }
  const url = URL.createObjectURL(new Blob([noiDung], { type: kieu }));
  const a = document.createElement('a'); a.href = url; a.download = ten; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1000);
}
const tenFile = s => (s || 'ke-lockking').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D')
  .replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '') || 'ke-lockking';

/* Các sản phẩm thực sự dùng trong một mẫu kệ */
function sanPhamDung(D) {
  const ids = new Set([D.banner && D.banner.hero]);
  const them = it => { if (Array.isArray(it)) it.forEach(them); else if (it) ids.add(it); };
  const F = D.faces || {};
  [F.pots && F.pots.rows, F.back && F.back.rows, F.pans && F.pans.bottom].forEach(them);
  const P = {}; ids.forEach(id => { if (id && APP.P[id]) { const p = APP.P[id]; P[id] = { img: p.img, w: p.w, h: p.h }; } });
  return P;
}

/* File HTML độc lập: mở bằng trình duyệt là xem/xoay được kệ, không cần phần mềm */
function xuatFileXem() {
  const D = APP.cur, P = sanPhamDung(D);
  const json = v => JSON.stringify(v).replace(/</g, '\\u003c');
  const html = `<!DOCTYPE html>
<html lang="vi"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${escH(D.name)}</title>
<style>html,body{height:100%;margin:0;background:#111;overflow:hidden}</style></head>
<body><div id="room"></div>
<script>
const KS=(${KeScene.toString()})();
const v=KS.mount(document.getElementById('room'));
v.render(${json(D)},${json(P)},${json({ c: LOGO.c, wc: LOGO.wc })});
addEventListener('resize',()=>v.fit());
<\/script></body></html>`;
  taiVe(tenFile(D.name) + '_xem-3D.html', html, 'text/html;charset=utf-8');
}

/* Sao lưu: toàn bộ mẫu kệ + sản phẩm tự thêm */
async function saoLuu() {
  const data = { app: 'phan-mem-thiet-ke-lockking', version: 1, exported: new Date().toISOString(),
    designs: await Kho.tatCa('designs'), products: await Kho.tatCa('products') };
  const d = new Date(), ngay = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  taiVe(`sao-luu-thiet-ke-ke_${ngay}.json`, JSON.stringify(data), 'application/json');
}

/* Nhập: gộp vào dữ liệu đang có (trùng mã thì bản nhập sẽ ghi đè) */
async function nhapDuLieu(file) {
  let data;
  try { data = JSON.parse(await file.text()); } catch (e) { thongBao('File không đọc được. Hãy chọn đúng file sao lưu (.json) của phần mềm.'); return; }
  if (!data || data.app !== 'phan-mem-thiet-ke-lockking') { thongBao('Đây không phải file sao lưu của Phần mềm thiết kế.'); return; }
  for (const p of data.products || []) { await Kho.luu('products', p); APP.P[p.id] = p; }
  for (const d of data.designs || []) await Kho.luu('designs', d);
  APP.designs = await Kho.tatCa('designs');
  thongBao(`Đã nhập ${(data.designs || []).length} mẫu kệ và ${(data.products || []).length} sản phẩm.`);
  veDanhSachThietKe(); veBang();
}
