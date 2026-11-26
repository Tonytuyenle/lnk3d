/* =====================================================================
   main.js – Khởi động phần mềm, gắn các nút trên thanh trên cùng
   ===================================================================== */
async function chonThietKe(id) {
  APP.cur = APP.designs.find(d => d.id === id) || APP.designs[0];
  veDanhSachThietKe(); veBang(); veLai();
}

async function khoiDong() {
  // Bản trên máy nạp sẵn du-lieu-san-pham.js; bản web tải file du-lieu-san-pham.json đặt cạnh trang
  if (!window.SP_CO_SAN) {
    $('#status').textContent = 'Đang tải thư viện sản phẩm…';
    const d = await (await fetch('du-lieu-san-pham.json')).json();
    window.LOGO = d.logo; window.SP_CO_SAN = d.products;
  }
  $('#brandLogo').src = LOGO.c;
  const cheDo = await Kho.mo();
  $('#status').textContent = cheDo === 'cloud' ? 'Dữ liệu dùng chung cho cả nhóm'
    : cheDo === 'local' ? 'Sẵn sàng' : 'Trình duyệt không cho lưu – nhớ bấm Sao lưu trước khi đóng';

  SP_CO_SAN.forEach(p => APP.P[p.id] = p);
  try { (await Kho.tatCa('products')).forEach(p => APP.P[p.id] = p); } catch (e) { }

  try { APP.designs = await Kho.tatCa('designs'); } catch (e) { APP.designs = []; }
  // Chưa có mẫu nào: mở mẫu chuẩn (chỉ lưu khi bắt đầu sửa)
  if (!APP.designs.length) APP.designs = [thietKeMacDinh()];

  APP.view = KeScene().mount($('#view'));
  addEventListener('resize', () => APP.view.fit());
  ganSuKienBang(); ganSuKienHopSP();

  $('#designSel').addEventListener('change', e => chonThietKe(e.target.value));
  $('#btnNew').addEventListener('click', async () => {
    const d = thietKeMacDinh(); d.name = 'Mẫu kệ mới ' + new Date().toLocaleDateString('vi-VN');
    await Kho.luu('designs', d); APP.designs.push(d); APP.tab = 'chung'; chonThietKe(d.id);
  });
  $('#btnDup').addEventListener('click', async () => {
    const d = JSON.parse(JSON.stringify(APP.cur)); d.id = taoId('tk'); d.name = APP.cur.name + ' (bản sao)'; d.updated = Date.now();
    await Kho.luu('designs', d); APP.designs.push(d); chonThietKe(d.id);
  });
  $('#btnDel').addEventListener('click', async () => {
    if (APP.designs.length < 2) { thongBao('Cần giữ lại ít nhất một mẫu kệ.'); return; }
    if (!await hoiXacNhan(`Xóa mẫu kệ "${APP.cur.name}"? Không khôi phục được (trừ khi đã sao lưu).`, 'Xóa')) return;
    await Kho.xoa('designs', APP.cur.id); APP.designs = APP.designs.filter(d => d.id !== APP.cur.id); chonThietKe(APP.designs[0].id);
  });
  $('#btnExport').addEventListener('click', xuatFileXem);
  $('#btnPDF').addEventListener('click', xuatPDF);
  $('#btnBackup').addEventListener('click', saoLuu);
  $('#fileImport').addEventListener('change', e => { const f = e.target.files[0]; if (f) nhapDuLieu(f); e.target.value = ''; });

  const gan = [...APP.designs].sort((a, b) => b.updated - a.updated)[0];
  chonThietKe(gan.id);
}
khoiDong();
