/* =====================================================================
   artwork.js – Thiết kế các tấm dán xe tải LOCK&KING
   Mọi kích thước tính bằng cm thật, viết dạng calc(var(--u) * n):
   - trong xe 3D: --u = số px cho 1 cm
   - trong file in: --u = 1cm  → in ra đúng kích thước thật
   ===================================================================== */
const TAM = {   // kích thước từng tấm (cm): rộng × cao
  hongTren: { w: 290, h: 86, ten: 'Hông xe – tấm trên' },
  hongDuoi: { w: 290, h: 80, ten: 'Hông xe – tấm dưới' },
  cuaSau:   { w: 160, h: 170, ten: 'Cửa sau (2 cánh)' },
  cabin:    { w: 62,  h: 26,  ten: 'Cửa cabin' },
};

const CHU_DE_XE = {
  mint: { ten: 'Xanh bạc hà', bg1: '#F4FBF7', bg2: '#D8EFE2', bg3: '#9ED1B5', ink: '#1C5A42', acc: '#2E8B66', leaf: ['#7CC79A', '#3E9A68', '#1F7A4E'] },
  sage: { ten: 'Xanh sage',   bg1: '#F6F8F3', bg2: '#E1EADB', bg3: '#A9BF9C', ink: '#2D4A28', acc: '#6F8F5E', leaf: ['#A6C48F', '#6F8F5E', '#4C6E3F'] },
  navy: { ten: 'Xanh thương hiệu', bg1: '#F4F7FC', bg2: '#DCE6F4', bg3: '#9DB5DB', ink: '#14294B', acc: '#2F55B4', leaf: ['#8FB0DE', '#4D72C0', '#2F55B4'] },
};

const CAU_HINH_XE_MAC_DINH = {
  npp: 'NPP PHÚ GIA',
  hotline: '',
  slogan1: 'LỰA CHỌN',
  slogan2: 'HOÀN HẢO',
  sub: 'Lựa chọn cho bữa ăn mỗi ngày',
  nhom: 'Nồi · Chảo · Nồi cơm điện · Bếp từ · Đồ gia dụng nhà bếp',
  theme: 'mint',
};

const ArtXe = (() => {
  const U = n => `calc(var(--u) * ${n})`;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // dùng ngoặc đơn: các chuỗi này nằm trong thuộc tính style="…"
  const FONT = `'Segoe UI','Helvetica Neue',Arial,sans-serif`;
  const SCRIPT = `'Segoe Script','Brush Script MT','Snell Roundhand',cursive`;

  // Ảnh sản phẩm đặt theo chân đế: x = mép trái, y = cao từ đáy tấm, w = rộng (cm)
  function sp(D, id, x, y, w, z) {
    const p = D.products[id]; if (!p) return '';
    return `<img src="${p.img}" alt="" style="position:absolute;left:${U(x)};bottom:${U(y)};width:${U(w)};height:auto;z-index:${z || 3};
      filter:drop-shadow(0 ${U(1.2)} ${U(1.4)} rgba(0,40,20,.28))">`;
  }
  const caoAnh = (D, id, w) => D.products[id] ? w * D.products[id].h / D.products[id].w : 0;

  // Cụm lá cây mờ (trang trí) – vẽ bằng SVG
  function la(T, x, y, w, xoay, mo, lat) {
    const leaf = (cx, cy, s, r, c, o) => `<path transform="translate(${cx} ${cy}) rotate(${r}) scale(${s})" d="M0 0 C 18 -14, 52 -14, 74 0 C 52 14, 18 14, 0 0 Z" fill="${c}" opacity="${o}"/>
      <path transform="translate(${cx} ${cy}) rotate(${r}) scale(${s})" d="M2 0 L 70 0" stroke="#ffffff" stroke-opacity=".35" stroke-width="1.2"/>`;
    const [c1, c2, c3] = T.leaf;
    const svg = `<svg viewBox="0 0 200 200" width="100%" height="100%" style="overflow:visible">
      <path d="M10 190 C 60 140, 110 90, 190 20" stroke="${c3}" stroke-width="2" fill="none" opacity=".5"/>
      ${leaf(30, 165, 0.9, -40, c2, .85)}${leaf(52, 140, 1.0, 10, c1, .8)}${leaf(78, 118, 1.1, -55, c3, .75)}
      ${leaf(98, 98, 0.95, 20, c1, .85)}${leaf(122, 76, 1.0, -35, c2, .8)}${leaf(146, 54, 0.85, 25, c3, .7)}${leaf(165, 36, 0.7, -50, c1, .8)}</svg>`;
    return `<div style="position:absolute;left:${U(x)};top:${U(y)};width:${U(w)};height:${U(w)};transform:rotate(${xoay}deg)${lat ? ' scaleX(-1)' : ''};
      filter:blur(${U(mo)});opacity:.9;z-index:1;pointer-events:none">${svg}</div>`;
  }

  function nen(T, goc) {
    return `background:radial-gradient(ellipse at ${goc}, rgba(255,255,255,.95) 0%, rgba(255,255,255,0) 55%),
      linear-gradient(${goc === '78% 40%' ? '100deg' : '260deg'}, ${T.bg1} 0%, ${T.bg2} 52%, ${T.bg3} 100%)`;
  }
  const khung = (W, H, style, inner) => `<div class="art-xe" style="position:relative;overflow:hidden;width:${U(W)};height:${U(H)};font-family:${FONT};color:#123;${style}">${inner}</div>`;

  // Cỡ chữ tên NPP tự co theo độ dài
  const coNPP = (s, rong, max) => Math.max(4, Math.min(max, rong / Math.max(4, String(s).length) * 1.75));

  /* ---------- HÔNG – TẤM TRÊN: logo + khẩu hiệu phía đầu xe, cụm sản phẩm phía đuôi xe ---------- */
  function hongTren(C, D, lat) {
    const T = CHU_DE_XE[C.theme] || CHU_DE_XE.mint, W = 290, H = 86;
    const X = (x, w) => lat ? W - x - w : x;            // lat = true: đầu xe ở bên phải tấm
    const s = [];
    s.push(la(T, X(lat ? 4 : 214, 70), -24, 70, lat ? -20 : 20, 0.9, !lat));
    s.push(la(T, X(-14, 46), 52, 46, lat ? 160 : -160, 1.6, lat));
    // khối chữ
    const tx = X(14, 110);
    s.push(`<div style="position:absolute;left:${U(tx)};top:${U(10)};width:${U(110)};z-index:4;text-align:${lat ? 'right' : 'left'}">
      <img src="${D.logo.c}" alt="LOCK&amp;KING" style="width:${U(74)};height:auto;display:inline-block">
      <div style="margin-top:${U(5)};font-weight:900;font-size:${U(12.5)};line-height:1.02;letter-spacing:${U(0.3)};color:${T.ink}">${esc(C.slogan1)}<br>${esc(C.slogan2)}</div>
      <div style="display:inline-block;width:${U(22)};height:${U(1.3)};background:${T.acc};border-radius:${U(1)};margin:${U(2.6)} 0 ${U(1.6)}"></div>
      <div style="font-family:${SCRIPT};font-size:${U(4.6)};color:${T.ink}">${esc(C.sub)}</div></div>`);
    // bục + sản phẩm
    s.push(`<div style="position:absolute;left:${U(X(126, 160))};bottom:${U(2)};width:${U(160)};height:${U(18)};border-radius:50%;z-index:2;
      background:radial-gradient(ellipse at 50% 35%, #ffffff 0%, ${T.bg1} 45%, ${T.bg2} 70%);box-shadow:0 ${U(1.5)} ${U(3)} rgba(0,50,30,.18)"></div>`);
    s.push(`<div style="position:absolute;left:${U(X(170, 98))};bottom:${U(12)};width:${U(98)};height:${U(24)};border-radius:${U(2)};z-index:2;
      background:linear-gradient(#ffffff,${T.bg1});box-shadow:0 ${U(1)} ${U(2.5)} rgba(0,50,30,.15)"></div>`);
    s.push(sp(D, 'noi_lau_dien', X(176, 46), 34, 46, 3));
    s.push(sp(D, 'noi_ap_suat_dien', X(226, 34), 34, 34, 3));
    s.push(sp(D, 'chao_xao_sau_long_nap', X(128, 70), 7, 70, 5));
    s.push(sp(D, 'noi_hap_inox', X(196, 38), 7, 38, 5));
    s.push(sp(D, 'may_lam_sua_hat', X(240, 26), 7, 26, 5));
    return khung(W, H, nen(T, lat ? '22% 40%' : '78% 40%'), s.join(''));
  }

  /* ---------- HÔNG – TẤM DƯỚI: tên NPP + hotline phía đầu xe, dàn sản phẩm phía đuôi xe ---------- */
  function hongDuoi(C, D, lat) {
    const T = CHU_DE_XE[C.theme] || CHU_DE_XE.mint, W = 290, H = 80;
    const X = (x, w) => lat ? W - x - w : x;
    const s = [];
    // vách gân dọc sáng màu phía đuôi xe
    s.push(`<div style="position:absolute;left:${U(X(100, 190))};top:0;width:${U(190)};height:100%;z-index:0;opacity:.75;
      background:repeating-linear-gradient(90deg, rgba(255,255,255,.85) 0 ${U(2.4)}, rgba(205,228,215,.55) ${U(2.4)} ${U(4.8)})"></div>`);
    s.push(la(T, X(lat ? 150 : 96, 52), -18, 52, lat ? -30 : 30, 1.4, lat));
    // khối chữ
    const tx = X(12, 86), nppSize = coNPP(C.npp, 86, 9.5);
    s.push(`<div style="position:absolute;left:${U(tx)};top:${U(13)};width:${U(86)};z-index:4;text-align:${lat ? 'right' : 'left'}">
      <img src="${D.logo.c}" alt="" style="width:${U(52)};height:auto;display:inline-block">
      <div style="margin-top:${U(4)};font-size:${U(3.4)};letter-spacing:${U(0.9)};font-weight:700;color:${T.acc}">NHÀ PHÂN PHỐI</div>
      <div style="font-size:${U(nppSize)};font-weight:900;line-height:1.05;color:${T.ink};white-space:nowrap">${esc(C.npp)}</div>
      <div style="display:inline-block;margin-top:${U(3)};padding:${U(1.4)} ${U(3.4)};border-radius:${U(6)};background:${T.ink};color:#fff;font-size:${U(4.4)};font-weight:800;white-space:nowrap">
        Hotline: ${C.hotline ? esc(C.hotline) : '…………………'}</div>
      <div style="margin-top:${U(3)};font-size:${U(2.8)};color:${T.ink};opacity:.8">${esc(C.nhom)}</div></div>`);
    // bệ trắng + dàn sản phẩm
    s.push(`<div style="position:absolute;left:${U(X(104, 180))};bottom:${U(4)};width:${U(180)};height:${U(10)};z-index:2;border-radius:${U(5)};
      background:linear-gradient(#ffffff,${T.bg1} 70%,${T.bg2});box-shadow:0 ${U(1.2)} ${U(2.4)} rgba(0,50,30,.18);border-top:${U(0.6)} solid ${T.acc}"></div>`);
    const hang = [['noi_com_dien_xam', 32], ['noi_ap_suat_dien', 25], ['binh_thuy_dien_truoc', 22], ['may_lam_sua_hat', 20], ['bo_noi_inox_3c', 40], ['chao_xao_sau_long_nap', 40]];
    const tong = hang.reduce((a, [, w]) => a + w, 0), gap = (172 - tong) / (hang.length - 1);
    let x = 108;   // xếp từ đầu xe ra đuôi xe; khi lật thì đối xứng qua giữa tấm
    hang.forEach(([id, w]) => { s.push(sp(D, id, X(x, w), 11, w, 4)); x += w + gap; });
    return khung(W, H, `background:linear-gradient(${lat ? '260deg' : '100deg'}, ${T.bg1} 0%, ${T.bg2} 60%, ${T.bg3} 100%)`, s.join(''));
  }

  /* ---------- CỬA SAU: 2 cánh, thiết kế liền một tấm 160 × 170 cm ---------- */
  function cuaSau(C, D) {
    const T = CHU_DE_XE[C.theme] || CHU_DE_XE.mint, W = 160, H = 170;
    const s = [];
    s.push(la(T, -16, -18, 62, 25, 1.2, false));
    s.push(la(T, 112, -10, 56, -25, 1.8, true));
    s.push(`<div style="position:absolute;left:0;right:0;top:${U(14)};text-align:center;z-index:4">
      <img src="${D.logo.c}" alt="LOCK&amp;KING" style="width:${U(104)};height:auto;display:inline-block">
      <div style="margin-top:${U(6)};font-weight:900;font-size:${U(15)};line-height:1.02;color:${T.ink}">${esc(C.slogan1)}<br>${esc(C.slogan2)}</div>
      <div style="width:${U(24)};height:${U(1.4)};background:${T.acc};border-radius:${U(1)};margin:${U(3)} auto ${U(2)}"></div>
      <div style="font-family:${SCRIPT};font-size:${U(5.2)};color:${T.ink}">${esc(C.sub)}</div></div>`);
    s.push(`<div style="position:absolute;left:${U(12)};bottom:${U(34)};width:${U(136)};height:${U(16)};border-radius:50%;z-index:2;
      background:radial-gradient(ellipse at 50% 35%, #ffffff 0%, ${T.bg1} 45%, ${T.bg2} 70%);box-shadow:0 ${U(1.5)} ${U(3)} rgba(0,50,30,.18)"></div>`);
    s.push(sp(D, 'noi_ap_suat_dien', 22, 41, 28, 3));
    s.push(sp(D, 'may_lam_sua_hat', 114, 41, 22, 3));
    s.push(sp(D, 'chao_xao_sau_long_nap', 40, 37, 62, 5));
    s.push(sp(D, 'noi_hap_inox', 92, 38, 30, 4));
    const nppSize = coNPP(C.npp, 120, 9);
    s.push(`<div style="position:absolute;left:0;right:0;bottom:0;height:${U(30)};z-index:4;background:${T.ink};color:#fff;
      display:flex;flex-direction:column;align-items:center;justify-content:center;gap:${U(1.5)}">
      <div style="font-size:${U(3.2)};letter-spacing:${U(1)};font-weight:700;opacity:.85">NHÀ PHÂN PHỐI</div>
      <div style="font-size:${U(nppSize)};font-weight:900;line-height:1;white-space:nowrap">${esc(C.npp)}</div>
      <div style="font-size:${U(4.6)};font-weight:700;white-space:nowrap">Hotline: ${C.hotline ? esc(C.hotline) : '…………………'}</div></div>`);
    return khung(W, H, nen(T, '50% 45%'), s.join(''));
  }

  /* ---------- CỬA CABIN: tem nhỏ trên nền sơn trắng của cabin ---------- */
  function cabin(C, D) {
    const T = CHU_DE_XE[C.theme] || CHU_DE_XE.mint, W = 62, H = 26;
    const nppSize = coNPP(C.npp, 56, 5.2);
    return khung(W, H, 'background:transparent', `<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:${U(1.2)}">
      <img src="${D.logo.c}" alt="LOCK&amp;KING" style="width:${U(44)};height:auto">
      <div style="width:${U(40)};height:${U(0.5)};background:${T.acc}"></div>
      <div style="font-size:${U(nppSize)};font-weight:900;color:${T.ink};white-space:nowrap">${esc(C.npp)}</div></div>`);
  }

  return { hongTren, hongDuoi, cuaSau, cabin, esc };
})();

/* Danh sách tấm dán – thứ tự trong bản xem trước và bản in */
const DS_TAM = [
  { id: 'traiTren', ten: 'Hông trái – tấm trên', kt: TAM.hongTren, sl: 1, html: (C, D) => ArtXe.hongTren(C, D, false) },
  { id: 'traiDuoi', ten: 'Hông trái – tấm dưới', kt: TAM.hongDuoi, sl: 1, html: (C, D) => ArtXe.hongDuoi(C, D, false) },
  { id: 'phaiTren', ten: 'Hông phải – tấm trên', kt: TAM.hongTren, sl: 1, html: (C, D) => ArtXe.hongTren(C, D, true) },
  { id: 'phaiDuoi', ten: 'Hông phải – tấm dưới', kt: TAM.hongDuoi, sl: 1, html: (C, D) => ArtXe.hongDuoi(C, D, true) },
  { id: 'cuaSau', ten: 'Cửa sau (2 cánh, dán liền rồi rọc khe)', kt: TAM.cuaSau, sl: 1, html: (C, D) => ArtXe.cuaSau(C, D) },
  { id: 'cabin', ten: 'Tem cửa cabin (trái + phải)', kt: TAM.cabin, sl: 2, html: (C, D) => ArtXe.cabin(C, D) },
];

/* Bản in: trang bìa A4 ngang + mỗi tấm dán một trang đúng kích thước thật (cm) */
function taoBanInXe(C, D, tuIn) {
  const esc = ArtXe.esc;
  const pageCss = DS_TAM.map(t => `@page p_${t.id} { size: ${t.kt.w}cm ${t.kt.h}cm; margin: 0; } .pg-${t.id} { page: p_${t.id}; width: ${t.kt.w}cm; height: ${t.kt.h}cm; }`).join('\n');
  const bang = DS_TAM.map((t, i) => `<tr><td>${i + 2}</td><td>${t.ten}</td><td>${t.kt.w} × ${t.kt.h} cm</td><td>${t.sl}</td></tr>`).join('');
  return `<!DOCTYPE html><html lang="vi"><head><meta charset="UTF-8"><title>Ban in dan xe – ${esc(C.npp)}</title><style>
    @page bia { size: 297mm 210mm; margin: 0; }
    ${pageCss}
    * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    html, body { margin: 0; font-family: 'Segoe UI', Arial, sans-serif; color: #1B2A22; }
    .pg { position: relative; overflow: hidden; break-after: page; --u: 1cm; }
    .pg:last-child { break-after: auto; }
    .bia { page: bia; width: 297mm; height: 210mm; padding: 16mm 18mm; display: flex; flex-direction: column; gap: 6mm; }
    .bia img { height: 14mm; align-self: flex-start; }
    .bia h1 { margin: 0; font-size: 22pt; } .bia p { margin: 0; font-size: 10pt; color: #62716A; line-height: 1.5; }
    table { border-collapse: collapse; font-size: 10.5pt; width: 100%; } td, th { border-bottom: .3mm solid #DCE4DE; padding: 2.2mm 3mm; text-align: left; }
    th { font-size: 8.5pt; letter-spacing: .6pt; text-transform: uppercase; color: #62716A; }
    .note { background: #E3F1E9; border-radius: 2mm; padding: 3mm 4mm; font-size: 9.5pt; line-height: 1.55; }
    .guide { position: fixed; top: 0; left: 0; right: 0; background: #1B2A22; color: #fff; padding: 10px 14px; font-size: 14px; z-index: 9; }
    @media print { .guide { display: none; } }
  </style></head><body>
  ${tuIn ? '<div class="guide">Hộp In sẽ tự mở: chọn “Lưu dưới dạng PDF”, Lề = Không (None), rồi Lưu. Mỗi tấm dán là một trang đúng kích thước thật.</div>' : ''}
  <section class="pg bia"><img src="${D.logo.c}" alt="">
    <h1>Bản in dán xe tải – ${esc(C.npp)}</h1>
    <p>File gồm ${DS_TAM.length} tấm dán, mỗi tấm một trang PDF đúng kích thước thật (đơn vị cm). Gửi kèm file này cho xưởng in decal.</p>
    <table><tr><th>Trang</th><th>Tấm dán</th><th>Kích thước (R × C)</th><th>Số lượng</th></tr>${bang}</table>
    <div class="note"><b>Lưu ý cho xưởng in:</b> chữ và mảng màu là dạng vector, in to không vỡ. Ảnh sản phẩm trong bản này lấy từ ảnh web (≈ 520 px) nên chỉ đủ nét để duyệt mẫu –
      khi in thật cần thay bằng ảnh sản phẩm gốc độ phân giải cao của LOCK&amp;KING. Đo lại kích thước tấm trên xe thật và cộng thêm 3–5 cm tràn lề mỗi cạnh trước khi in.
      Cửa sau dán liền một tấm rồi rọc theo khe giữa 2 cánh.</div></section>
  ${DS_TAM.map(t => `<section class="pg pg-${t.id}">${t.html(C, D)}</section>`).join('')}
  ${tuIn ? `<script>addEventListener('load', () => setTimeout(() => print(), 900));<\/script>` : ''}</body></html>`;
}
