/* =====================================================================
   vp-canh.js – Dữ liệu các phòng dựng 3D từ ảnh thật
   Mỗi cảnh: ảnh gốc, máy ảnh ước lượng (tâm phối cảnh CX,CY; tiêu cự F – đơn vị px ảnh),
   hộp phòng (mét: D = xa tới tường hậu, HD/HT = máy ảnh cách sàn/trần, XL/XR = tường trái/phải),
   đồ vật (đường viền trên ảnh), các mặt kệ để đặt sản phẩm.
   Muốn thêm phòng mới: chụp ảnh nhìn thẳng vào tường, đo các mốc rồi thêm một mục như dưới.
   ===================================================================== */
const VP_CANH = (() => {
  /* ---------- PHÒNG TIẾP KHÁCH ---------- */
  function tiepKhach() {
    const HD = 1.230, XR = 1.435;
    const SX = 0.65, SL = 1.15, YN = HD - 0.42, YT = HD - 0.85, SZ0 = 0.4, SZ1 = 4.3;
    return {
      id: 'tiepkhach', ten: 'Phòng tiếp khách',
      anh: 'van-phong/van-phong-goc.webp',
      cam: { IW: 1448, IH: 1086, CX: 780, CY: 420, F: 950 },
      phong: { D: 6.493, HD, HT: 1.620, XL: -1.811, XR, ZG: 1.4 },
      ZP: 3.0,
      gioiHan: { yTrai: 16, yPhai: -10, pUp: 7, pDn: -6, gan: 0.5 },
      gocXem: [['Góc ảnh gốc', 0, 0, 0], ['Nhìn từ bên trái', 15, 1, 0.1], ['Nhìn từ bên phải', -10, 1, 0.1], ['Lại gần', 0, 2, 0.45], ['Nhìn từ trên cao', 4, 6, 0.05]],
      doVat: [
        { ten: 'Ghế bành', z: 'san', vien: [[212,660],[250,612],[300,590],[345,578],[430,576],[492,578],[498,600],[492,612],[560,680],[582,700],[580,736],[562,790],[558,822],[542,832],[522,870],[502,886],[500,962],[476,962],[470,892],[302,892],[299,962],[270,962],[264,890],[240,872],[236,820],[230,760],[214,702]] },
        { ten: 'Bàn trà', z: 'san', vien: [[704,578],[718,548],[760,543],[800,546],[820,568],[817,600],[792,626],[852,640],[884,700],[890,760],[866,792],[860,800],[860,896],[842,922],[792,934],[740,932],[700,917],[686,890],[686,802],[666,786],[656,750],[666,690],[690,650],[738,630],[712,606]] },
        { ten: 'Bàn làm việc', z: 'san', va: 'hang', vien: [[595,522],[597,503],[640,499],[683,496],[685,436],[699,425],[763,425],[775,438],[777,429],[889,429],[889,488],[903,494],[906,520],[882,528],[882,678],[595,678]] },
        { ten: 'Cây trái', z: 6.0, vien: [[500,420],[528,382],[570,374],[602,392],[618,420],[608,460],[588,490],[586,515],[584,592],[538,592],[534,515],[528,490],[503,456]] },
        { ten: 'Cây phải', z: 4.5, vien: [[893,472],[912,440],[958,412],[984,382],[1022,382],[1014,418],[1062,430],[1044,460],[1012,490],[994,528],[992,566],[994,646],[952,652],[916,642],[916,568],[904,532],[893,502]] },
        /* sofa: khối chữ L (mặt trước, mặt ngồi, tựa lưng, đỉnh tựa, đầu xa) */
        { ten: 'Sofa', zx: 2.9, vien: [[924,704],[926,650],[958,614],[984,598],[984,540],[1000,527],[1108,529],[1114,544],[1200,578],[1226,598],[1282,600],[1420,666],[1448,688],[1448,1086],[1138,1086],[1118,1032],[1020,932],[1000,872],[996,844],[984,844],[984,802],[960,762],[940,722]],
          khoi: [
            { O: [SX, YN, SZ0], A: [0, 0, SZ1 - SZ0], B: [0, HD + 0.06 - YN, 0] },
            { O: [SX, YN, SZ0], A: [0, 0, SZ1 - SZ0], B: [SL - SX, 0, 0] },
            { O: [SL, YT, SZ0], A: [0, 0, SZ1 - SZ0], B: [0, YN - YT, 0] },
            { O: [SL, YT, SZ0], A: [0, 0, SZ1 - SZ0], B: [XR - SL, 0, 0] },
            { O: [SX, YT - 0.25, SZ1], A: [XR - SX, 0, 0], B: [0, HD - YT + 0.25, 0] },
          ] },
      ],
    };
  }

  /* ---------- SHOWROOM TRƯNG BÀY ----------
     Hai ảnh chụp cùng một góc: ảnh trống làm nền, bàn đảo lấy từ ảnh có bàn đảo. */
  const SR_KE = [
    ['trai1', 'Tủ trái – ô trên', 467, 230, 403, 352, 'hoc'], ['trai2', 'Tủ trái – ô giữa', 578, 230, 403, 480, 'hoc'], ['trai3', 'Tủ trái – ô dưới', 688, 230, 403, 592, 'hoc'],
    ['giua1t', 'Kệ giữa trên – bên trái logo', 481, 430, 695, 418, 'noi'], ['giua1p', 'Kệ giữa trên – bên phải', 481, 848, 990, 420, 'noi'],
    ['giua2', 'Kệ giữa – tầng dưới', 590, 430, 990, 503, 'noi'], ['mattu', 'Mặt tủ thấp ở giữa', 693, 430, 990, 610, 'mat'],
    ['phai1', 'Tủ phải – ô trên', 467, 1013, 1172, 352, 'hoc'], ['phai2', 'Tủ phải – ô giữa', 578, 1013, 1172, 480, 'hoc'], ['phai3', 'Tủ phải – ô dưới', 688, 1013, 1172, 592, 'hoc'],
  ];
  const SR_MAC_DINH = {
    trai1: ['noi_ap_suat_dien', 'noi_com_dien_trang'], trai2: ['bo_noi_inox_3c'], trai3: ['noi_hap_inox', 'noi_luoc_ga_32cm'],
    giua1t: ['chao_inox_titanium', 'chao_xao_sau_long_nap'], giua1p: ['chao_inox_titanium'],
    giua2: ['bo_noi_5_mon', 'bo_noi_3c_quai_nau', 'bo_noi_inox_3c'], mattu: ['noi_lau_dien', 'bep_tu_kem', 'noi_com_dien_trang', 'bep_tu_vuong'],
    phai1: ['am_sieu_toc_inox', 'binh_thuy_dien_truoc', 'may_lam_sua_hat'], phai2: ['noi_lau_dien'], phai3: ['noi_com_dien_xam', 'binh_thuy_dien_nghieng'],
    dao: ['bep_tu_den', 'chao_xao_sau_long_nap', 'bo_noi_5_mon', 'chao_inox_titanium'],
  };
  function showroom(o) {
    const banDao = !o || o.banDao !== false, cay = !o || o.cay !== false;
    const CX = 724, CY = 560, F = 1100, D = 5.946, HD = 1.3946;
    const ke = SR_KE.map(([id, ten, y, x0, x1, tran, loai]) => ({
      id, ten, y, x0, x1, tran,
      zMep: loai === 'noi' ? D - 0.25 : D, z: loai === 'noi' ? D - 0.13 : D - 0.03, toi: loai === 'hoc' ? 0.14 : 0,
    }));
    const doVat = [];
    if (banDao) {
      /* bàn đảo: mặt đá + thân tủ, đo từ ảnh */
      const Zf = F * HD / (990 - CY), Zs = Zf - 0.03, Yt = (765 - CY) * Zs / F, Zb = F * Yt / (745 - CY), Day = (795 - 765) * Zs / F;
      const X = u => (u - CX) * Zf / F, Xs = u => (u - CX) * Zs / F;
      const X0 = X(415), X1 = X(1003), S0 = Xs(405), S1 = Xs(1023), Yth = Yt + Day;
      doVat.push({ ten: 'Bàn đảo', anh: 'van-phong/showroom-ban-dao.webp', zx: Zf,
        vien: [[403,741],[1025,741],[1026,793],[1007,798],[1007,994],[415,994],[415,798],[403,793]],
        khoi: [
          { O: [S0, Yt, Zs], A: [S1 - S0, 0, 0], B: [0, 0, Zb - Zs], dac: true },
          { O: [S0, Yt, Zs], A: [S1 - S0, 0, 0], B: [0, Day, 0], dac: true },
          { O: [X0, Yth, Zf], A: [X1 - X0, 0, 0], B: [0, HD - Yth, 0], dac: true },
          { O: [X0, Yth, Zf], A: [0, 0, Zb - Zf - 0.03], B: [0, HD - Yth, 0], mau: '#6c5e4f' },
          { O: [X1, Yth, Zf], A: [0, 0, Zb - Zf - 0.03], B: [0, HD - Yth, 0], mau: '#5f5244' },
          { O: [S0, Yt, Zs], A: [0, 0, Zb - Zs], B: [0, Day, 0], mau: '#e8dccb' },
          { O: [S1, Yt, Zs], A: [0, 0, Zb - Zs], B: [0, Day, 0], mau: '#ddd0bd' },
        ] });
      ke.push({ id: 'dao', ten: 'Mặt bàn đảo', y: 765, x0: 448, x1: 982, tran: 560, zMep: Zs, z: (Zs + Zb) / 2, toi: 0 });
    }
    return {
      id: 'showroom', ten: 'Showroom trưng bày',
      anh: banDao ? 'van-phong/showroom-ban-dao.webp' : 'van-phong/showroom-trong.webp',
      anhNen: 'van-phong/showroom-trong.webp',
      cam: { IW: 1448, IH: 1086, CX, CY, F },
      phong: { D, HD, HT: 1.4054, XL: -2.768, XR: 2.492, ZG: 1.6 },
      ZP: 4.2,
      gioiHan: { yTrai: 18, yPhai: -18, pUp: 8, pDn: -6, gan: 1.2 },
      gocXem: [['Góc ảnh gốc', 0, 0, 0], ['Nhìn từ bên trái', 14, 1, 0.2], ['Nhìn từ bên phải', -14, 1, 0.2], ['Lại gần kệ', 0, 1, 1.15], ['Nhìn từ trên cao', 0, 7, 0.3]],
      doVat, ke,
      /* cây bàng Singapore chậu gốm trắng đứng trước cột trắng bên trái */
      trangTri: cay ? [{ ten: 'Cây xanh', X: -2.40, Z: 4.35, cao: 1.85, rong: 0.95, hat: 7 }] : [],
    };
  }
  return { tiepKhach, showroom, SR_KE, SR_MAC_DINH };
})();
