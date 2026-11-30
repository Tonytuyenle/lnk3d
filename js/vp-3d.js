/* =====================================================================
   vp-3d.js – Phòng làm việc / tiếp khách thương hiệu LOCK&KING (CSS 3D)
   Hệ tọa độ (cm): x ngang phòng (trái → phải), y hướng lên, z sâu (vách logo ở z âm,
   phía người xem z dương, không có tường trước). Tường quay mặt vào trong phòng nên
   khi xoay ra ngoài, tường phía camera tự ẩn (kiểu nhà búp bê).
   ===================================================================== */
const VP_TUY_CHON = {
  tuong: { ten: 'Màu tường', ds: { trang: ['Trắng ấm', '#F3F1EC'], xam: ['Xám nhạt', '#E3E4E2'], sage: ['Xanh sage nhạt', '#DFE6D8'] } },
  go:    { ten: 'Tông gỗ',   ds: { occho: ['Óc chó', '#6E4128'], soi: ['Sồi sáng', '#B98A5A'], den: ['Gỗ đen', '#3B2B22'] } },
  sofa:  { ten: 'Sofa',      ds: { danau: ['Da nâu', '#5B2E22'], nixam: ['Nỉ xám', '#7D8085'], reu: ['Da xanh rêu', '#3E5442'] } },
  vach:  { ten: 'Vách logo', ds: { da: ['Đá marble', 'da'], go: ['Gỗ lam', 'go'], xanh: ['Xanh thương hiệu', 'xanh'] } },
};
const VP_MAC_DINH = { tuong: 'trang', go: 'occho', sofa: 'danau', vach: 'da' };

const VanPhong3D = (() => {
  const VIEWS = [['Toàn cảnh', 0, -13, 1], ['Góc trái', 30, -12, 1], ['Góc phải', -30, -12, 1], ['Nhìn từ trên', 0, -52, 0.9], ['Bàn làm việc', 0, -6, 1.7], ['Bộ tiếp khách', 24, -18, 1.3]];
  const CSS = `
.vp-room{position:relative;width:100%;height:100%;overflow:hidden;cursor:grab;touch-action:none;user-select:none;font-family:"Segoe UI",Arial,sans-serif;
  background:radial-gradient(ellipse at 50% 40%,#3b3f44,#16181b 75%)}
.vp-room:active{cursor:grabbing}
.vp-bar{position:absolute;top:8px;left:8px;right:8px;z-index:5;display:flex;gap:6px;align-items:center;overflow-x:auto;scrollbar-width:none;
  padding:6px 8px;border-radius:10px;background:rgba(20,22,24,.72)}
.vp-bar::-webkit-scrollbar{display:none}
.vp-bar button{flex:none;white-space:nowrap;font:600 12px "Segoe UI",Arial,sans-serif;color:#eee;background:transparent;border:1px solid rgba(255,255,255,.3);border-radius:6px;padding:6px 9px;cursor:pointer}
.vp-bar button.on,.vp-bar button:hover{background:#8a5a3a;border-color:#8a5a3a}
.vp-note{position:absolute;bottom:8px;left:50%;transform:translateX(-50%);font-size:12px;color:#ddd;white-space:nowrap;pointer-events:none}
.vp-stage{position:absolute;left:50%;top:52%;width:0;height:0;perspective:2600px;perspective-origin:50% -120px}
.vp-zoomer{position:absolute;transform:scale(var(--zoom,.5));transform-style:preserve-3d}
.vp-unit{position:absolute;transform-style:preserve-3d}
.vp-unit .f{position:absolute;backface-visibility:hidden;-webkit-backface-visibility:hidden;overflow:hidden}
.vp-unit .s{position:absolute;backface-visibility:hidden;-webkit-backface-visibility:hidden}
.vp-unit.an-phai [data-w=phai],.vp-unit.an-trai [data-w=trai]{display:none}
.vp-unit .s > svg,.vp-unit .f > svg{position:absolute;inset:0;width:100%;height:100%;display:block}
`;

  /* ---------- hình vẽ phẳng (SVG) cho cây, đồ trang trí ---------- */
  function cay(kieu) {          // kieu: 'lon' (cây lá to trong chậu), 'hoa' (lan ý), 'treo' (trầu bà rủ), 'nho'
    const la = (cx, cy, rx, ry, r, c) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${r} ${cx} ${cy})" fill="${c}"/>`;
    const xanh = ['#2f7d3a', '#3d9a46', '#56b45b', '#245f2d', '#6cc46a'];
    let s = '';
    if (kieu === 'treo') {
      for (let i = 0; i < 26; i++) { const x = 30 + Math.sin(i * 1.7) * 26 + (i % 3) * 6, y = 10 + i * 5.2; s += la(x, y, 7, 5, i * 37, xanh[i % 5]); }
      return `<svg viewBox="0 0 100 160">${s}<rect x="24" y="0" width="52" height="16" rx="3" fill="#efece6"/></svg>`;
    }
    const n = kieu === 'nho' ? 14 : 30;
    for (let i = 0; i < n; i++) {
      const g = -80 + (i / n) * 160 + Math.sin(i * 3.1) * 12, d = kieu === 'nho' ? 22 : 40 + (i % 4) * 8;
      const x = 50 + Math.sin(g * Math.PI / 180) * d, y = (kieu === 'nho' ? 62 : 108) - Math.cos(g * Math.PI / 180) * d * 1.1;
      s += la(x, y, kieu === 'nho' ? 7 : 11, kieu === 'nho' ? 4 : 5.5, g + 90, xanh[i % 5]);
    }
    if (kieu === 'hoa') for (let i = 0; i < 4; i++) s += `<path d="M${42 + i * 6} ${40 + (i % 2) * 8} q4 -14 8 0 q-4 6 -8 0z" fill="#fbfbf7" stroke="#dcd9cf"/>`;
    const chau = kieu === 'nho' ? `<path d="M34 64 h32 l-4 26 h-24z" fill="#f2f0ea"/>` : `<path d="M28 110 h44 l-5 48 h-34z" fill="#efece6"/><path d="M28 110 h44 v5 h-44z" fill="#ddd9d0"/>`;
    return `<svg viewBox="0 0 100 ${kieu === 'nho' ? 92 : 160}">${s}${chau}</svg>`;
  }
  const khung = (rong, cao, ruot) => `<svg viewBox="0 0 ${rong} ${cao}"><rect width="${rong}" height="${cao}" fill="#2b2420"/><rect x="2" y="2" width="${rong - 4}" height="${cao - 4}" fill="#f6f1e4"/>${ruot}</svg>`;
  const bangKhen = () => khung(30, 40, `<rect x="6" y="8" width="18" height="2" fill="#b08d57"/><rect x="5" y="14" width="20" height="1" fill="#9a958a"/><rect x="5" y="17" width="20" height="1" fill="#9a958a"/><rect x="5" y="20" width="16" height="1" fill="#9a958a"/><circle cx="15" cy="30" r="4" fill="#c9a24a"/>`);
  const cup = () => `<svg viewBox="0 0 30 50"><path d="M7 4 h16 v10 q0 12 -8 14 q-8 -2 -8 -14z" fill="#d9a92e"/><path d="M7 7 q-6 0 -5 6 q1 5 6 5" fill="none" stroke="#d9a92e" stroke-width="2"/><path d="M23 7 q6 0 5 6 q-1 5 -6 5" fill="none" stroke="#d9a92e" stroke-width="2"/><rect x="13" y="28" width="4" height="8" fill="#c08f1f"/><rect x="8" y="36" width="14" height="5" fill="#2a2420"/><rect x="6" y="41" width="18" height="7" fill="#1c1814"/><path d="M10 6 q2 10 4 14" stroke="#fff3c4" stroke-width="1.5" fill="none" opacity=".7"/></svg>`;
  const mayAnh = () => `<svg viewBox="0 0 40 28"><rect x="1" y="6" width="38" height="21" rx="3" fill="#1d1f22"/><rect x="1" y="6" width="38" height="6" fill="#bfc3c7"/><circle cx="20" cy="17" r="8" fill="#2c3035" stroke="#888" stroke-width="1.5"/><circle cx="20" cy="17" r="4" fill="#0d0f11"/><rect x="5" y="2" width="9" height="5" fill="#2a2d31"/></svg>`;
  const binhHoa = () => `<svg viewBox="0 0 60 70">${[[14, 22], [24, 14], [36, 16], [46, 24], [20, 32], [32, 28], [42, 34], [30, 6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#f6f2e2"/><circle cx="${x - 2}" cy="${y - 2}" r="4" fill="#ffffff"/>`).join('')}
    <path d="M20 40 q-4 10 0 28 h20 q4 -18 0 -28z" fill="rgba(200,225,235,.55)" stroke="#c9dbe4"/><path d="M24 44 v22 M30 42 v24 M36 44 v22" stroke="#5e8a46" stroke-width="1.2"/></svg>`;
  const amTra = () => `<svg viewBox="0 0 90 40"><rect x="2" y="30" width="86" height="8" rx="2" fill="#7a4a2c"/><ellipse cx="30" cy="20" rx="14" ry="11" fill="#fbfbf9" stroke="#d6d4cf"/><path d="M44 18 q8 -2 10 -8" stroke="#e9e7e2" stroke-width="3" fill="none"/><rect x="26" y="6" width="8" height="4" rx="2" fill="#efede8"/>
    <path d="M58 22 h14 l-2 8 h-10z" fill="#fbfbf9" stroke="#d6d4cf"/><ellipse cx="65" cy="30" rx="11" ry="2.5" fill="#f1efea"/><path d="M74 22 h12 l-2 8 h-8z" fill="#fbfbf9" stroke="#d6d4cf"/></svg>`;
  const diaQua = () => `<svg viewBox="0 0 60 26"><ellipse cx="30" cy="20" rx="27" ry="6" fill="#6b4228"/>${[[16, 14, '#9ccf4a'], [22, 11, '#b5dc5c'], [28, 13, '#d93a2f'], [35, 10, '#a3d34f'], [41, 14, '#e2482f'], [30, 7, '#b8de62'], [24, 16, '#8cc541']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="5" fill="${c}"/>`).join('')}</svg>`;
  const tranh = () => `<svg viewBox="0 0 120 100" preserveAspectRatio="none"><rect width="120" height="100" fill="#1c1a18"/><rect x="4" y="4" width="112" height="92" fill="#fbfaf7"/>
    <defs><linearGradient id="vpTroi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfd9e3"/><stop offset=".55" stop-color="#f3d6c0"/><stop offset="1" stop-color="#e9c3a5"/></linearGradient></defs>
    <rect x="14" y="12" width="92" height="76" fill="url(#vpTroi)"/><path d="M14 54 L34 36 L46 46 L62 28 L84 50 L106 40 V60 H14z" fill="#5c6f86"/><path d="M14 60 L40 48 L66 58 L106 50 V66 H14z" fill="#7d8ea2" opacity=".8"/>
    <rect x="14" y="58" width="92" height="10" fill="#f4f1ec" opacity=".7"/><rect x="14" y="66" width="92" height="22" fill="#6e7f93"/><path d="M14 66 L40 72 L70 66 L106 74 V88 H14z" fill="#4f5f73" opacity=".6"/></svg>`;

  function mount(room, opts = {}) {
    if (!document.getElementById('vp-css')) { const st = document.createElement('style'); st.id = 'vp-css'; st.textContent = CSS; document.head.appendChild(st); }
    const dienThoai = Math.min(screen.width, screen.height) < 820 || !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);
    const S = opts.S || (dienThoai ? 1.5 : 2.6);
    room.classList.add('vp-room');
    room.innerHTML = `<div class="vp-bar"></div><div class="vp-stage"><div class="vp-zoomer"><div class="vp-unit"></div></div></div>
      <div class="vp-note">${('ontouchstart' in window) ? 'Vuốt để xoay phòng · chụm 2 ngón để phóng to' : 'Kéo để xoay phòng · cuộn chuột để phóng to'}</div>`;
    const unit = room.querySelector('.vp-unit'), zoomer = room.querySelector('.vp-zoomer'), bar = room.querySelector('.vp-bar');
    let ry = 0, rx = -13, zoom = 0.5, goc = 1;
    function apply() {
      unit.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) translate3d(0px,${140 * S}px,${-20 * S}px)`;
      unit.style.setProperty('--bb', (-ry) + 'deg'); zoomer.style.setProperty('--zoom', zoom);
      unit.classList.toggle('an-phai', ry < -1); unit.classList.toggle('an-trai', ry > 1);   // tường đang ẩn thì vật gắn trên đó ẩn theo
    }
    let zoomGoc = 0.5;
    function fit() { const w = room.clientWidth || innerWidth, h = room.clientHeight || innerHeight; zoomGoc = Math.max(0.05, Math.min(0.94 * w / (400 * S), 0.86 * h / (320 * S))); zoom = zoomGoc * goc; apply(); }
    function mark(i) { bar.querySelectorAll('button').forEach((b, j) => b.classList.toggle('on', j === i)); }
    function setView(i, instant) {
      const [, ty, tx, k] = VIEWS[i]; mark(i);
      const sy = ry, sx = rx, sk = goc, d = ((ty - sy) % 360 + 540) % 360 - 180, t0 = performance.now();
      if (instant || document.hidden) { ry = ty; rx = tx; goc = k; zoom = zoomGoc * goc; apply(); return; }
      (function step() { const t = Math.min(1, (performance.now() - t0) / 700), e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        ry = sy + d * e; rx = sx + (tx - sx) * e; goc = sk + (k - sk) * e; zoom = zoomGoc * goc; apply(); if (t < 1) setTimeout(step, 16); })();
    }
    bar.innerHTML = VIEWS.map((v, i) => `<button type="button">${v[0]}</button>`).join('');
    bar.addEventListener('click', e => { const b = e.target.closest('button'); if (b) setView([...bar.children].indexOf(b)); });
    const ngon = new Map(); let drag = null, chum = null;
    const kc = () => { const [a, b] = [...ngon.values()]; return Math.hypot(a.x - b.x, a.y - b.y) || 1; };
    room.addEventListener('pointerdown', e => { if (e.target.closest('.vp-bar')) return; ngon.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (ngon.size === 2) { chum = { d: kc(), g: goc }; drag = null; } else if (ngon.size === 1) { drag = { x: e.clientX, y: e.clientY, ry, rx }; mark(-1); } });
    addEventListener('pointermove', e => {
      if (ngon.has(e.pointerId)) ngon.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (chum && ngon.size === 2) { goc = Math.max(0.4, Math.min(3, chum.g * kc() / chum.d)); zoom = zoomGoc * goc; apply(); return; }
      if (!drag) return; ry = Math.max(-80, Math.min(80, drag.ry + (e.clientX - drag.x) * .3)); rx = Math.max(-70, Math.min(4, drag.rx - (e.clientY - drag.y) * .15)); apply();
    });
    const tha = e => { ngon.delete(e.pointerId); if (ngon.size < 2) chum = null; if (!ngon.size) drag = null; };
    addEventListener('pointerup', tha); addEventListener('pointercancel', tha);
    room.addEventListener('wheel', e => { e.preventDefault(); goc = Math.max(0.4, Math.min(3, goc * (e.deltaY > 0 ? 0.92 : 1.08))); zoom = zoomGoc * goc; apply(); }, { passive: false });
    if (window.ResizeObserver) { let w0 = 0; new ResizeObserver(() => { const w = room.clientWidth; if (Math.abs(w - w0) > 40) { w0 = w; fit(); } }).observe(room); }

    /* ======================= dựng phòng ======================= */
    function render(O, L) {
      unit.innerHTML = '';
      const px = v => (v * S) + 'px', U = n => `calc(var(--u) * ${n})`;
      const T = (x, y, z) => `translate3d(${px(x)},${px(-y)},${px(z)})`;
      function face(w, h, tf, bg, html, extra, cls) {
        const d = document.createElement('div'); d.className = cls || 'f';
        d.style.cssText = `width:${px(w)};height:${px(h)};left:${px(-w / 2)};top:${px(-h / 2)};transform:${tf};background:${bg || 'transparent'};--u:${S}px;${extra || ''}`;
        if (nhomTuong) d.dataset.w = nhomTuong;
        if (html) d.innerHTML = html; unit.appendChild(d); return d;
      }
      let nhomTuong = '';
      function box(x0, x1, y0, y1, z0, z1, c, f = {}, only) {
        const w = x1 - x0, h = y1 - y0, d = z1 - z0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cz = (z0 + z1) / 2;
        const sides = { pz: [w, h, T(cx, cy, z1)], nz: [w, h, T(cx, cy, z0) + ' rotateY(180deg)'], px: [d, h, T(x1, cy, cz) + ' rotateY(90deg)'],
          nx: [d, h, T(x0, cy, cz) + ' rotateY(-90deg)'], py: [w, d, T(cx, y1, cz) + ' rotateX(90deg)'] };
        for (const k in sides) { if (only && only.indexOf(k) < 0) continue; const v = f[k] || []; face(sides[k][0], sides[k][1], sides[k][2], v[0] || c, v[1], v[2]); }
      }
      // vật dựng đứng luôn quay về phía người xem (cây, bình hoa…): y = chân
      const dung = (x, y, z, w, h, html) => face(w, h, T(x, y + h / 2, z) + ' rotateY(var(--bb))', '', html, '', 's');
      // vật dán lên tường: n = 'pz' (vách sau, nhìn về +z), 'px' (tường trái, nhìn sang phải), 'nx' (tường phải, nhìn sang trái)
      const dan = (n, a, y, b, w, h, html, bg, extra) => face(w, h,
        n === 'pz' ? T(a, y, b) : n === 'px' ? T(b, y, a) + ' rotateY(90deg)' : T(b, y, a) + ' rotateY(-90deg)', bg || '', html, extra);

      const TUONG = VP_TUY_CHON.tuong.ds[O.tuong][1], GO = VP_TUY_CHON.go.ds[O.go][1], DA = VP_TUY_CHON.sofa.ds[O.sofa][1];
      const sang = (c, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const x = p(c); return '#' + x.map(v => Math.round(v + ((t > 0 ? 255 : 0) - v) * Math.abs(t)).toString(16).padStart(2, '0')).join(''); };
      const VAN_GO = `repeating-linear-gradient(90deg,rgba(0,0,0,.07) 0 ${px(0.6)},transparent ${px(0.6)} ${px(3.2)}),linear-gradient(90deg,${GO},${sang(GO, .14)} 50%,${GO})`;
      const VAN_GO_DOC = VAN_GO.replace(/90deg/g, '180deg');
      const LAM_GO = `repeating-linear-gradient(90deg,${sang(GO, .08)} 0 ${px(4)},${sang(GO, -.35)} ${px(4)} ${px(5)})`;
      const DA_BONG = `linear-gradient(${sang(DA, .18)},${DA} 55%,${sang(DA, -.25)})`;
      const W = 180, DZ = 250, H = 290;              // nửa bề ngang, nửa chiều sâu, chiều cao (cm)

      /* ---------- vỏ phòng ---------- */
      const SAN = `repeating-linear-gradient(90deg,rgba(0,0,0,.05) 0 ${px(0.3)},transparent ${px(0.3)} ${px(60)}),repeating-linear-gradient(0deg,rgba(0,0,0,.05) 0 ${px(0.3)},transparent ${px(0.3)} ${px(60)}),linear-gradient(#efe6d8,#e4d8c6)`;
      face(2 * W, 2 * DZ, T(0, 0, 0) + ' rotateX(90deg)', SAN);
      face(2 * W, 2 * DZ, T(0, H, 0) + ' rotateX(-90deg)', 'linear-gradient(#fbfbfa,#f1f0ee)',
        [[-90, -150], [90, -150], [-90, -20], [90, -20], [-90, 110], [90, 110]].map(([x, z]) =>
          `<div style="position:absolute;left:${U(W + x - 6)};top:${U(DZ + z - 6)};width:${U(12)};height:${U(12)};border-radius:50%;background:radial-gradient(circle,#fff 0 40%,#fff6dc 55%,rgba(255,240,200,0) 72%);box-shadow:0 0 ${U(18)} ${U(6)} rgba(255,236,190,.55)"></div>`).join(''));
      const tuongBong = (huong) => `linear-gradient(${huong},${sang(TUONG, -.05)},${TUONG} 30%,${sang(TUONG, .4)} 75%)`;
      face(2 * W, H, T(0, H / 2, -DZ), TUONG);                                             // vách sau
      face(2 * DZ, H, T(-W, H / 2, 0) + ' rotateY(90deg)', tuongBong('90deg'));           // tường trái
      face(2 * DZ, H, T(W, H / 2, 0) + ' rotateY(-90deg)', tuongBong('270deg'));           // tường phải
      [['px', -W + 0.3, 'trai'], ['nx', W - 0.3, 'phai']].forEach(([n, b, g]) => { nhomTuong = g; dan(n, 0, 6, b, 2 * DZ, 12, '', '#d9cdb9'); nhomTuong = ''; });   // phào chân tường

      /* ---------- vách logo: lam gỗ 2 bên + mảng giữa (đá / gỗ / xanh) có logo phát sáng ---------- */
      const nenVach = O.vach === 'go' ? LAM_GO : O.vach === 'xanh' ? 'linear-gradient(135deg,#1f3b2c,#2f5a44)'
        : `radial-gradient(ellipse 60% 20% at 30% 25%,rgba(150,145,140,.10),transparent 70%),radial-gradient(ellipse 45% 12% at 70% 62%,rgba(150,145,140,.09),transparent 70%),
           radial-gradient(ellipse 35% 8% at 55% 80%,rgba(150,145,140,.08),transparent 70%),radial-gradient(ellipse 30% 6% at 20% 70%,rgba(150,145,140,.07),transparent 70%),
           radial-gradient(ellipse at 40% 35%,#ffffff,#efedea 75%)`;
      box(-95, 95, 0, H, -DZ, -DZ + 4, '#e9e6e0', { pz: [nenVach, `<div style="position:absolute;left:50%;top:${U(108)};transform:translateX(-50%);text-align:center">
        <img src="${O.vach === 'xanh' ? L.wc : L.c}" alt="" style="width:${U(96)};height:auto;filter:drop-shadow(0 0 ${U(2)} rgba(255,255,255,.95)) drop-shadow(0 0 ${U(9)} rgba(255,240,205,.75))"></div>`] }, ['pz', 'px', 'nx']);
      [[-131, -95], [95, 131]].forEach(([a, b]) => box(a, b, 0, H, -DZ, -DZ + 8, GO, { pz: [LAM_GO] }, ['pz', 'px', 'nx']));

      /* ---------- tủ kính khung đen cao kịch trần (tường trái, phía sau) ---------- */
      box(-W, -W + 48, 0, H - 6, -DZ, -95, '#1e1f21', {
        px: ['#141517', `<div style="position:absolute;inset:0;display:grid;grid-template-columns:repeat(4,1fr);gap:${U(1.2)};padding:${U(1.2)}">${[0, 1, 2, 3].map(i => `
          <div style="position:relative;background:linear-gradient(180deg,#d9c7a4 0 26%,#2b2d30 26.5%),linear-gradient(90deg,#26282b,#3a3d41)">
            <div style="position:absolute;inset:27% 4% 2% 4%;background:linear-gradient(110deg,rgba(255,255,255,.12),rgba(255,255,255,0) 40%),linear-gradient(#34373b,#1d1f22)"></div>
            <div style="position:absolute;${i % 2 ? 'left' : 'right'}:${U(2)};top:46%;width:${U(1.4)};height:22%;background:#0c0d0e;border-radius:${U(1)}"></div></div>`).join('')}</div>`],
        py: ['#2a2b2d'] }, ['px', 'py', 'pz']);
      dung(-W + 60, 0, -112, 46, 120, cay('lon'));                                          // cây lớn góc trái

      /* ---------- bàn làm việc + ghế + màn hình ---------- */
      const BZ0 = -195, BZ1 = -160;
      box(-75, 75, 0, 72, BZ0, BZ1, GO, {
        pz: ['#121314', `<div style="position:absolute;inset:0;background:repeating-linear-gradient(#141516 0 ${U(13)},#b9bec2 ${U(13)} ${U(13.6)},#141516 ${U(13.6)} ${U(18)})"></div>
          <div style="position:absolute;left:0;top:0;width:${U(12)};height:100%;background:${VAN_GO_DOC}"></div>`],
        py: [VAN_GO], px: [VAN_GO_DOC], nx: [VAN_GO_DOC] });
      box(-78, 78, 72, 76, BZ0 - 4, BZ1 + 3, GO, { py: [VAN_GO], pz: [sang(GO, -.2)] }, ['py', 'pz', 'px', 'nx']);
      box(-8, 8, 76, 79, -186, -178, '#1a1b1d', {}, ['py', 'pz']);                         // chân màn hình
      box(-2, 2, 79, 92, -184, -180, '#1a1b1d', {}, ['pz', 'px', 'nx']);
      box(-34, 34, 90, 128, -184, -181, '#111214', { pz: ['#0e0f10', `<div style="position:absolute;inset:${U(1.5)};background:linear-gradient(135deg,#2a3440,#0f141a 60%)"></div>`] }, ['pz', 'py', 'px', 'nx']);
      box(-22, 22, 76, 77.5, -172, -164, '#202224', {}, ['py', 'pz']);                     // bàn phím
      box(-58, -36, 76, 77, -176, -164, '#e9e9e7', {}, ['py', 'pz']);                       // sổ tay
      box(44, 52, 76, 88, -182, -176, '#1d1e20', {}, ['py', 'pz', 'px', 'nx']);              // ống bút
      // ghế da đen sau bàn
      box(-26, 26, 48, 58, -232, -200, '#1b1c1e', { py: ['linear-gradient(#2a2b2e,#141516)'] }, ['py', 'pz', 'px', 'nx']);
      box(-24, 24, 58, 128, -238, -230, '#151618', { pz: ['repeating-linear-gradient(#25272a 0 ' + px(9) + ',#151618 ' + px(9) + ' ' + px(10) + ')'] }, ['pz', 'py', 'px', 'nx']);
      box(-3, 3, 20, 48, -219, -213, '#5e6267', {}, ['pz', 'px', 'nx']);

      /* ---------- hốc gỗ lam bên phải vách logo: kệ nhỏ có đèn LED ---------- */
      box(131, W, 0, H, -DZ, -DZ + 30, GO, { pz: [LAM_GO], nx: [LAM_GO] }, ['pz', 'nx']);
      [110, 160, 210].forEach(y => {
        box(135, W - 2, y, y + 3, -DZ + 30, -DZ + 58, GO, { py: [VAN_GO], pz: [sang(GO, .1)] }, ['py', 'pz', 'nx']);
        dan('pz', 157, y - 4, -DZ + 30.4, 44, 8, '', 'linear-gradient(rgba(255,214,140,.85),rgba(255,214,140,0))');
      });
      dung(150, 163, -DZ + 44, 16, 20, bangKhen()); dung(165, 113, -DZ + 44, 12, 22, cup());
      dung(155, 213, -DZ + 44, 30, 56, cay('treo'));
      dung(118, 0, -150, 52, 120, cay('hoa'));                                              // cây lan ý cạnh bàn

      /* ---------- tường phải: 2 kệ gỗ treo + đồ trang trí + điều hòa ---------- */
      nhomTuong = 'phai';
      [[150, -40, 130], [205, -20, 150]].forEach(([y, zc, dai]) => {
        box(W - 26, W, y, y + 4, zc - dai / 2, zc + dai / 2, GO, { py: [VAN_GO], nx: [sang(GO, -.1)], pz: [GO], nz: [GO] }, ['py', 'nx', 'pz', 'nz']);
        dan('nx', zc, y - 3, W - 0.4, dai, 6, '', 'linear-gradient(rgba(255,220,160,.6),rgba(255,220,160,0))');
      });
      const chanKe = (n, z, w, h, html) => face(w, h, T(W - 13, n + h / 2, z) + ' rotateY(-90deg)', '', html, '', 's');
      chanKe(154, -95, 22, 28, bangKhen()); chanKe(154, -64, 12, 22, cup()); chanKe(154, -38, 26, 32, bangKhen());
      chanKe(154, 0, 24, 26, cay('nho'));
      [[14, '#2b2f36'], [22, '#7d8490'], [28, '#c9ccd0'], [34, '#3d4450'], [40, '#9aa0a8']].forEach(([dz, c], i) => box(W - 22, W - 4, 154, 182 - (i % 2) * 4, dz - 3, dz + 3, c, { nx: [c] }, ['nx', 'py', 'pz']));
      chanKe(209, -70, 24, 32, bangKhen()); chanKe(209, -44, 18, 13, mayAnh()); dung(W - 22, 209, 6, 46, 60, cay('treo'));
      box(W - 24, W, 236, 266, 70, 170, '#f7f8f8', { nx: ['linear-gradient(#ffffff,#e9ebec)', `<div style="position:absolute;left:5%;right:5%;bottom:${U(5)};height:${U(2)};background:#d6dadc"></div>`], py: ['#f4f5f5'] }, ['nx', 'py', 'pz', 'nz']);

      nhomTuong = 'trai';
      /* ---------- tranh phong cảnh tường trái ---------- */
      dan('px', 90, 175, -W + 0.6, 110, 92, tranh(), '', 'box-shadow:0 0 0 1px rgba(0,0,0,.1)');

      nhomTuong = '';
      /* ---------- thảm ---------- */
      face(190, 250, T(-5, 0.4, 70) + ' rotateX(90deg)', `repeating-linear-gradient(45deg,rgba(255,255,255,.07) 0 ${px(1)},transparent ${px(1)} ${px(3)}),linear-gradient(#d9c9b2,#cdbb9f)`, '',
        `box-shadow:inset 0 0 0 ${px(3)} #c6b293`);

      /* ---------- bàn trà oval chân trụ gỗ lam ---------- */
      const TX = -5, TZ = 40;
      for (let i = 0; i < 16; i++) face(10.2, 38, T(TX, 19, TZ) + ` rotateY(${i * 22.5}deg) translateZ(${px(25)})`, LAM_GO.replace(/90deg/, '90deg'));
      face(130, 64, T(TX, 41, TZ) + ' rotateX(90deg) rotateZ(90deg)', VAN_GO, '', 'border-radius:50%;box-shadow:inset 0 0 0 ' + px(1.2) + ' ' + sang(GO, -.25));
      face(130, 64, T(TX, 38, TZ) + ' rotateX(90deg) rotateZ(90deg)', sang(GO, -.3), '', 'border-radius:50%');
      dung(TX, 41, TZ - 12, 34, 40, binhHoa()); dung(TX - 2, 41, TZ + 14, 40, 18, amTra()); dung(TX + 2, 41, TZ + 38, 30, 13, diaQua());

      /* ---------- ghế bành khung gỗ nan dọc (bên trái, quay sang phải) ---------- */
      const AX0 = -150, AX1 = -78, AZ0 = 30, AZ1 = 120;
      [[AX0 + 4, AZ0 + 4], [AX0 + 4, AZ1 - 4], [AX1 - 4, AZ0 + 4], [AX1 - 4, AZ1 - 4]].forEach(([x, z]) => box(x - 2.5, x + 2.5, 0, 40, z - 2.5, z + 2.5, GO, {}, ['pz', 'px', 'nx', 'nz']));
      box(AX0, AX1, 34, 40, AZ0, AZ1, GO, { py: [VAN_GO] }, ['py', 'pz', 'px', 'nx', 'nz']);
      box(AX0 + 6, AX1, 40, 52, AZ0 + 4, AZ1 - 4, DA, { py: [DA_BONG], px: [DA_BONG, '', `border-radius:${px(4)}`], pz: [DA_BONG], nz: [DA_BONG] }, ['py', 'px', 'pz', 'nz']);
      for (let z = AZ0 + 2; z <= AZ1 - 2; z += 7.5) box(AX0, AX0 + 3, 40, 92, z - 1.2, z + 1.2, GO, { px: [VAN_GO_DOC] }, ['px', 'pz', 'nz', 'py']);    // nan lưng
      box(AX0, AX0 + 5, 90, 95, AZ0, AZ1, GO, { py: [VAN_GO] }, ['py', 'px', 'pz', 'nz']);
      [AZ0, AZ1].forEach(z => {
        box(AX0, AX1, 64, 68, z - 3, z + 3, GO, { py: [VAN_GO] }, ['py', 'px', 'pz', 'nz']);                  // tay vịn
        for (let x = AX0 + 10; x < AX1; x += 9) box(x - 1, x + 1, 40, 64, z - 1, z + 1, GO, {}, ['pz', 'nz', 'px']);
      });
      box(AX0 + 4, AX0 + 18, 52, 92, AZ0 + 8, AZ1 - 8, DA, { px: [DA_BONG, '', `border-radius:${px(8)}`], py: [DA_BONG] }, ['px', 'py', 'pz', 'nz']);   // nệm tựa

      /* ---------- sofa dài khung gỗ (bên phải, quay sang trái) ---------- */
      const SX0 = 78, SX1 = 168, SZ0 = -95, SZ1 = 175;
      [[SX0 + 5, SZ0 + 5], [SX0 + 5, SZ1 - 5], [SX1 - 5, SZ0 + 5], [SX1 - 5, SZ1 - 5], [SX0 + 5, (SZ0 + SZ1) / 2]].forEach(([x, z]) => box(x - 3, x + 3, 0, 36, z - 3, z + 3, GO, {}, ['pz', 'px', 'nx', 'nz']));
      box(SX0, SX1, 30, 36, SZ0, SZ1, GO, { nx: [VAN_GO] }, ['py', 'nx', 'pz', 'nz']);
      box(SX0 + 2, SX1 - 18, 36, 52, SZ0 + 2, SZ1 - 2, DA, { py: [DA_BONG], nx: [DA_BONG, '', `border-radius:${px(5)}`], pz: [DA_BONG], nz: [DA_BONG] }, ['py', 'nx', 'pz', 'nz']);
      box(SX1 - 18, SX1, 36, 96, SZ0, SZ1, GO, { nx: [VAN_GO] }, ['nx', 'py', 'pz', 'nz']);                         // lưng gỗ
      [[SZ0 + 4, SZ0 + 88], [SZ0 + 91, SZ0 + 179], [SZ0 + 182, SZ1 - 4]].forEach(([a, b]) =>
        box(SX1 - 36, SX1 - 18, 50, 100, a, b, DA, { nx: [DA_BONG, '', `border-radius:${px(9)} ${px(9)} ${px(4)} ${px(4)}`], py: [DA_BONG], pz: [DA_BONG], nz: [DA_BONG] }, ['nx', 'py', 'pz', 'nz']));
      [SZ0, SZ1].forEach(z => box(SX0, SX1, 60, 66, z - 3, z + 3, GO, { py: [VAN_GO] }, ['py', 'nx', 'pz', 'nz']));
      box(SX0 + 10, SX0 + 22, 52, 60, SZ0 + 40, SZ0 + 75, '#2f4a7c', { py: ['linear-gradient(#3e5f99,#253e6b)'] }, ['py', 'nx', 'pz', 'nz']);     // gối ống xanh

      apply();
    }

    fit(); setView(0, true);
    return { render, setView, fit };
  }
  return { mount, VIEWS };
})();
