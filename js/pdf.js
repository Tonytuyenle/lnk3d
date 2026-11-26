/* =====================================================================
   pdf.js – Xuất PDF phối cảnh của mẫu kệ đang mở (6 trang A4 ngang)
   Cách làm: tạo một tài liệu HTML độc lập (kèm bộ dựng 3D, dữ liệu mẫu kệ,
   ảnh sản phẩm), mở ra và tự gọi hộp In → người dùng chọn "Lưu dưới dạng PDF".
   Bộ dựng chạy ở chế độ tĩnh (static) để hình 3D in ra đúng thứ tự lớp.
   ===================================================================== */

const PDF_CSS = `
@page { size: A4 landscape; margin: 0; }
:root { --sage:#9DB48F; --sage-d:#6F8F5E; --ink:#1F2A22; --muted:#6A7462; --line:#DDE3D6; --paper:#FBFAF7; }
* { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
html, body { margin: 0; font-family: "Segoe UI", Arial, sans-serif; color: var(--ink); background: #8a8f86; }
.guide { position: sticky; top: 0; z-index: 10; background: #1F2A22; color: #fff; padding: 10px 16px; font-size: 14px; display: flex; gap: 12px; align-items: center; justify-content: center; }
.guide button { font: inherit; font-weight: 700; background: #9DB48F; color: #fff; border: 0; border-radius: 6px; padding: 6px 14px; cursor: pointer; }
.page { width: 297mm; height: 210mm; margin: 8mm auto; position: relative; overflow: hidden; background: var(--paper); display: flex; flex-direction: column; box-shadow: 0 4px 18px rgba(0,0,0,.3); }
@media print { html, body { background: none; } .guide { display: none; } .page { margin: 0; box-shadow: none; page-break-after: always; } .page:last-child { page-break-after: auto; } }
.hd { height: 16mm; flex: none; display: flex; align-items: center; justify-content: space-between; padding: 0 14mm; border-bottom: 0.6mm solid var(--k1, var(--sage)); background: #fff; }
.hd img { height: 8mm; }
.hd span, .ft { font-size: 8.5pt; color: var(--muted); }
.ft { height: 9mm; flex: none; display: flex; align-items: center; justify-content: space-between; padding: 0 14mm; }
.bd { flex: 1; min-height: 0; padding: 7mm 14mm 4mm; display: flex; gap: 9mm; }
h1, h2 { margin: 0; }
.eyebrow { font-size: 8.5pt; letter-spacing: 2.4pt; color: var(--sage-d); font-weight: 700; text-transform: uppercase; }
h2 { font-size: 20pt; font-weight: 800; margin-top: 1.5mm; }
.lead { font-size: 10pt; color: var(--muted); margin: 2mm 0 0; line-height: 1.5; }
.shot { flex: none; position: relative; overflow: hidden; border-radius: 3mm; border: 0.3mm solid var(--line); }
.shot.ke-room { background: radial-gradient(ellipse at 50% 40%, #ffffff 0%, #f1f0ec 55%, #dedbd4 100%) !important; }
.col { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3.5mm; }
.cover { background: linear-gradient(115deg, #fff 0 55%, #F1F5EE 55%); }
.cover .bd { padding: 0; gap: 0; }
.cover .shot { width: 160mm; height: 194mm; margin: 8mm 0 8mm 8mm; border: 0; }
.cover .right { flex: 1; padding: 20mm 16mm 14mm 8mm; display: flex; flex-direction: column; }
.cover .logo { height: 13mm; align-self: flex-start; }
.cover h1 { font-size: 26pt; line-height: 1.12; margin-top: 10mm; font-weight: 800; }
.cover h1 b { color: var(--sage-d); }
.cover .sub { font-size: 10.5pt; color: var(--muted); margin-top: 4mm; line-height: 1.5; }
.specs { margin-top: auto; display: grid; grid-template-columns: 1fr 1fr; gap: 3mm 6mm; }
.specs div { border-top: 0.4mm solid var(--line); padding-top: 2mm; }
.specs small { display: block; font-size: 7.5pt; letter-spacing: 1pt; color: var(--muted); text-transform: uppercase; }
.specs b { font-size: 11pt; }
.sw { display: flex; gap: 2mm; margin-top: 1mm; }
.sw i { width: 6mm; height: 6mm; border-radius: 50%; border: .3mm solid #fff; box-shadow: 0 0 0 .2mm var(--line); }
.duo { flex: 1; display: grid; grid-template-columns: 1fr 1fr; gap: 7mm; }
.duo figure { margin: 0; display: flex; flex-direction: column; gap: 2mm; }
.duo .shot { width: 100%; height: 152mm; }
figcaption { font-size: 9pt; color: var(--muted); text-align: center; }
.tier { border: 0.3mm solid var(--line); border-radius: 2.5mm; background: #fff; padding: 2.5mm 3mm; }
.tier h3 { margin: 0 0 2mm; font-size: 9pt; letter-spacing: 1pt; text-transform: uppercase; color: var(--sage-d); display: flex; justify-content: space-between; }
.tier h3 span { color: var(--muted); letter-spacing: 0; text-transform: none; font-weight: 400; }
.items { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2mm; }
.it { display: flex; flex-direction: column; align-items: center; gap: 1mm; text-align: center; }
.it .th { width: 100%; height: 15mm; display: flex; align-items: center; justify-content: center; background: #F4F6F1; border-radius: 1.5mm; position: relative; }
.it .th img { max-width: 88%; max-height: 13mm; }
.it .th img.top { position: absolute; max-height: 8mm; max-width: 55%; top: 1mm; }
.it .th.stack img.base { margin-top: 5mm; max-height: 7mm; }
.it span { font-size: 7.5pt; line-height: 1.25; }
.it i { color: var(--muted); }
.kv { display: grid; grid-template-columns: 34mm 1fr; gap: 1.6mm 4mm; font-size: 9pt; background: #fff; border: .3mm solid var(--line); border-radius: 2.5mm; padding: 3.5mm; margin: 0; }
.kv dt { color: var(--muted); }
.kv dd { margin: 0; font-weight: 600; }
.note { font-size: 8.5pt; color: var(--muted); line-height: 1.5; background: #EEF2EA; border-radius: 2mm; padding: 2.5mm 3mm; }
`;

/* Tài liệu in (HTML độc lập). D = mẫu kệ, P = {id: {img,w,h,name}}, L = logo */
function taoTaiLieuPDF(D, P, L) {
  const json = v => JSON.stringify(v).replace(/</g, '\\u003c');
  return `<!DOCTYPE html>
<html lang="vi"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escH(D.name)} – PDF phối cảnh</title><style>${PDF_CSS}</style></head>
<body>
<div class="guide">Hộp In sẽ tự mở. Chọn máy in <b>&nbsp;“Lưu dưới dạng PDF”&nbsp;</b> (Save as PDF), khổ A4 ngang, rồi bấm Lưu. <button onclick="print()">Mở lại hộp In</button></div>
<div id="doc"></div>
<script>
const KS = (${KeScene.toString()})();
const D = ${json(D)}, P = ${json(P)}, L = ${json(L)};
${dungTrangPDF.toString()}
dungTrangPDF(KS, D, P, L);
addEventListener('load', () => setTimeout(() => print(), 1200));
<\/script></body></html>`;
}

/* Dựng 6 trang vào #doc – chạy bên trong tài liệu in */
function dungTrangPDF(KS, D, P, L) {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const today = new Date().toLocaleDateString('vi-VN'), TOTAL = 6;
  const B = D.banner || {}, F = D.faces || {}, t = D.theme || {};
  const ten = id => P[id] ? P[id].name : '—';
  const hd = () => `<div class="hd"><img src="${L.c}"><span>${esc(D.name)}</span></div>`;
  const ft = n => `<div class="ft"><span>LOCK&amp;KING · Phối cảnh thiết kế kệ đảo trưng bày (bản mockup)</span><span>${today} · Trang ${n}/${TOTAL}</span></div>`;
  const shot = (v, w, h, k) => `<div class="shot" data-v="${v}" data-k="${k || 1}" style="${w ? `width:${w};` : ''}${h ? `height:${h};` : ''}"></div>`;
  const item = it => {
    const id = Array.isArray(it) ? it[0] : it, top = Array.isArray(it) ? it[1] : null, p = P[id], q = top && P[top];
    if (!p) return '';
    return `<div class="it"><div class="th ${q ? 'stack' : ''}">${q ? `<img class="top" src="${q.img}">` : ''}<img class="base" src="${p.img}"></div>
      <span>${esc(p.name)}${q ? `<br><i>+ ${esc(q.name)} đặt trên</i>` : ''}</span></div>`;
  };
  const tier = (tieuDe, arr) => `<div class="tier"><h3>${tieuDe}<span>${(arr || []).length} sản phẩm</span></h3><div class="items">${(arr || []).map(item).join('')}</div></div>`;
  const facePage = (n, eyebrow, title, lead, v, k, body) => `<section class="page">${hd()}
    <div class="bd">${shot(v, '128mm', '170mm', k)}<div class="col"><div><div class="eyebrow">${eyebrow}</div><h2>${title}</h2><p class="lead">${lead}</p></div>${body}</div></div>${ft(n)}</section>`;
  const potR = (F.pots && F.pots.rows) || [[], [], []], backR = (F.back && F.back.rows) || [[], [], []], pans = F.pans || {};
  const hooks = pans.hooks || 6;

  let html = `<section class="page cover"><div class="bd">${shot(0, '', '', 1.05)}
    <div class="right"><img class="logo" src="${L.c}"><div class="eyebrow" style="margin-top:12mm">Thiết kế trưng bày</div>
      <h1>Phối cảnh <b>kệ đảo</b><br>trưng bày LOCK&amp;KING</h1>
      <p class="sub">${esc(D.name)}. Kệ đảo 4 mặt: banner hộp đèn ${esc(ten(B.hero))}, hông kệ nồi 3 tầng, hông treo chảo và kệ 3 tầng phía sau.</p>
      <div class="specs">
        <div><small>Kích thước (D × R × C)</small><b>240 × 120 × 212 cm</b></div>
        <div><small>Số mặt trưng bày</small><b>4 mặt · 9 tầng + vách treo</b></div>
        <div><small>Sản phẩm chủ lực</small><b>${esc(ten(B.hero))}</b></div>
        <div><small>Màu kệ · banner · nhấn</small><div class="sw"><i style="background:${t.main}"></i><i style="background:${t.banner}"></i><i style="background:${t.accent}"></i></div></div>
      </div>
      <p class="sub" style="font-size:8.5pt;margin-top:6mm">Bản phác thảo thiết kế (mockup) · ${today}</p></div></div></section>`;

  html += `<section class="page">${hd()}<div class="bd" style="flex-direction:column;gap:3mm"><div><div class="eyebrow">Toàn cảnh</div><h2>Hai góc nhìn chéo</h2></div>
    <div class="duo"><figure>${shot(0, '', '', 1)}<figcaption>Mặt trước (banner) + hông kệ nồi</figcaption></figure>
    <figure>${shot(1, '', '', 1)}<figcaption>Mặt trước (banner) + hông treo chảo</figcaption></figure></div></div>${ft(2)}</section>`;

  html += `<section class="page">${hd()}<div class="bd">${shot(2, '112mm', '170mm', 1.55)}
    <div class="col"><div><div class="eyebrow">Mặt trước</div><h2>Banner hộp đèn</h2>
      <p class="lead">Tấm hộp đèn cao 2,12 m ở đầu kệ, hướng ra lối đi chính, ảnh thật sản phẩm đặt trên bục sáng.</p></div>
      <dl class="kv">
        <dt>Sản phẩm chính</dt><dd>${esc(ten(B.hero))}</dd>
        <dt>Dòng giới thiệu</dt><dd>${esc(B.eyebrow)}</dd>
        <dt>Tên sản phẩm</dt><dd>${esc(B.nameSmall)} ${esc(B.nameBig)}</dd>
        <dt>Công nghệ</dt><dd>${esc(B.techSmall)} ${esc(B.tech)}</dd>
        <dt>Thông điệp chính</dt><dd>${esc(String(B.claim1 || '').replace(/\n/g, ' '))} ${esc(B.claim2)} ${esc(B.number)} ${esc(B.unit)}</dd>
        <dt>Chú thích</dt><dd>${esc(B.footnote)}</dd>
        ${(B.feats || []).map((f, i) => `<dt>Điểm nổi bật ${i + 1}</dt><dd>${esc(f[0])} – ${esc(f[1])}</dd>`).join('')}
        <dt>Dải chân banner</dt><dd>${esc(B.bottom)}</dd>
      </dl>
      <div class="note">Cần đối chiếu các con số và chú thích (*) trên banner với tài liệu kỹ thuật của sản phẩm trước khi in thật.</div>
    </div></div>${ft(3)}</section>`;

  html += facePage(4, 'Hông phải', 'Kệ nồi 3 tầng', 'Kệ kính 3 tầng, mỗi tầng một nhóm sản phẩm, bảng tên đặt nghiêng ở mép kệ trước từng món.', 3, 1.1,
    tier('Tầng trên', potR[0]) + tier('Tầng giữa', potR[1]) + tier('Tầng dưới', potR[2]));
  html += facePage(5, 'Hông trái', 'Vách treo chảo', `Biển ${pans.band ? `"${esc(pans.band)}"` : 'logo'} phía trên, vách lưới ${hooks} cột × 2 hàng móc inox, mỗi móc treo 3 chảo${pans.tags !== false ? ', tem tròn "Chính hãng" xen kẽ' : ''}.`, 4, 1.1,
    `<div class="tier"><h3>Chảo treo<span>${hooks * 2} móc · ${hooks * 6} chảo</span></h3><p class="lead" style="margin:0">Chảo chống dính lòng tổ ong, treo theo cột, cỡ nhỏ ở ngoài cùng để khách thấy đủ 3 cỡ trên mỗi móc.</p></div>` +
    tier('Bậc trưng bày dưới chảo', pans.bottom));
  html += facePage(6, 'Mặt sau', 'Kệ 3 tầng', 'Hai trụ bo tròn, biển logo ở giữa phía trên. Mỗi tầng một nhóm sản phẩm.', 5, 1.55,
    tier('Tầng trên', backR[0]) + tier('Tầng giữa', backR[1]) + tier('Tầng dưới', backR[2]));

  document.getElementById('doc').innerHTML = html;
  document.querySelectorAll('.shot').forEach(el => {
    const v = KS.mount(el, { static: true });
    v.render(D, P, L); v.setView(+el.dataset.v, true); v.setZoom(+el.dataset.k);
  });
}

/* Nút "Xuất PDF" */
async function xuatPDF() {
  const D = APP.cur, used = sanPhamDung(D), P = {};
  Object.keys(used).forEach(id => P[id] = { ...used[id], name: APP.P[id].name });
  const html = taoTaiLieuPDF(D, P, { c: LOGO.c, wc: LOGO.wc });
  const laWeb = window.claude && typeof window.claude.use === 'function';
  if (!laWeb) {
    const w = window.open(URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' })), '_blank');
    if (w) return;  // tab mới mở ra và tự hiện hộp In
  }
  await taiVe(tenFile(D.name) + '_in-PDF.html', html, 'text/html;charset=utf-8');
  thongBao('Đã tải file in. Mở file vừa tải bằng Chrome hoặc Edge: hộp In tự hiện ra, chọn "Lưu dưới dạng PDF" rồi bấm Lưu.');
}
