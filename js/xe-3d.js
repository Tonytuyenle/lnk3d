/* =====================================================================
   truck3d.js – Xe tải nhẹ 3D (CSS 3D) dán sẵn thiết kế quảng cáo
   Dáng xe: cabin lật (cab-over) đời mới, kính lái nghiêng, đèn LED, thùng kín nhôm.
   Hệ tọa độ (cm): x theo chiều dài xe (đầu xe = +x), y hướng lên, z theo bề ngang
   (hông phải xe = +z, hông trái = -z). Mỗi mặt là một thẻ div xoay trong không gian.
   ===================================================================== */
const Xe3D = (() => {
  const VIEWS = [
    ['Góc trước – hông trái', -142, -9], ['Hông trái', 180, -4], ['Hông phải', 0, -4],
    ['Góc sau – hông phải', 38, -9], ['Phía sau', 90, -5], ['Góc trước – hông phải', -38, -9], ['Đầu xe', -90, -4],
  ];
  const CSS = `
.xe-room{position:relative;width:100%;height:100%;overflow:hidden;cursor:grab;touch-action:none;user-select:none;font-family:"Segoe UI",Arial,sans-serif;
  background:radial-gradient(ellipse 70% 45% at 50% 62%, rgba(255,255,255,.9), rgba(255,255,255,0) 70%),
             linear-gradient(#dfe5ea 0%,#eef1f4 52%,#d4d9dd 53%,#c2c8cc 100%)}
.xe-room:active{cursor:grabbing}
.xe-bar{position:absolute;top:8px;left:8px;right:8px;z-index:5;display:flex;gap:6px;align-items:center;overflow-x:auto;scrollbar-width:none;
  padding:6px 8px;border-radius:10px;background:rgba(20,30,26,.72)}
.xe-bar::-webkit-scrollbar{display:none}
.xe-bar button{flex:none;white-space:nowrap;font:600 12px "Segoe UI",Arial,sans-serif;color:#eee;background:transparent;border:1px solid rgba(255,255,255,.3);border-radius:6px;padding:6px 9px;cursor:pointer}
.xe-bar button.on,.xe-bar button:hover{background:#2E8B66;border-color:#2E8B66}
.xe-note{position:absolute;bottom:8px;left:50%;transform:translateX(-50%);font-size:12px;color:#33413a;white-space:nowrap;pointer-events:none}
.xe-stage{position:absolute;left:50%;top:60%;width:0;height:0;perspective:3000px;perspective-origin:50% -200px}
.xe-zoomer{position:absolute;transform:scale(var(--zoom,.5));transform-style:preserve-3d}
.xe-unit{position:absolute;transform-style:preserve-3d}
.xe-unit .f{position:absolute;backface-visibility:hidden;-webkit-backface-visibility:hidden;overflow:hidden}
.xe-unit .f > svg{position:absolute;inset:0;width:100%;height:100%;display:block}
@media (max-width:600px){.xe-bar button{font-size:11.5px;padding:7px 8px}}
`;

  function mount(room, opts = {}) {
    if (!document.getElementById('xe-css')) { const st = document.createElement('style'); st.id = 'xe-css'; st.textContent = CSS; document.head.appendChild(st); }
    const dienThoai = Math.min(screen.width, screen.height) < 820 || !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);
    const S = opts.S || (dienThoai ? 1.5 : 3);          // px cho 1 cm
    room.classList.add('xe-room');
    room.innerHTML = `${opts.static ? '' : '<div class="xe-bar"></div>'}<div class="xe-stage"><div class="xe-zoomer"><div class="xe-unit"></div></div></div>
      ${opts.static ? '' : `<div class="xe-note">${('ontouchstart' in window) ? 'Vuốt để xoay xe · chụm 2 ngón để phóng to' : 'Kéo để xoay xe · cuộn chuột để phóng to'}</div>`}`;
    const unit = room.querySelector('.xe-unit'), zoomer = room.querySelector('.xe-zoomer'), bar = room.querySelector('.xe-bar');
    let ry = VIEWS[0][1], rx = VIEWS[0][2], zoom = 0.5;

    function apply() { unit.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) translate3d(0px,${128 * S}px,0)`; zoomer.style.setProperty('--zoom', zoom); }
    function fit() { const w = room.clientWidth || innerWidth, h = room.clientHeight || innerHeight; zoom = Math.max(0.05, Math.min(0.9 * w / (540 * S), 0.76 * h / (290 * S))) * (opts.zoomK || 1); apply(); }
    function mark(i) { if (bar) bar.querySelectorAll('button').forEach((b, j) => b.classList.toggle('on', j === i)); }
    function setView(i, instant) {
      const [, ty, tx] = VIEWS[i]; mark(i);
      if (instant || document.hidden) { ry = ty; rx = tx; apply(); return; }
      const sy = ry, sx = rx, d = ((ty - sy) % 360 + 540) % 360 - 180, t0 = performance.now();
      (function step() { const k = Math.min(1, (performance.now() - t0) / 650), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; ry = sy + d * e; rx = sx + (tx - sx) * e; apply(); if (k < 1) setTimeout(step, 16); })();
    }

    if (!opts.static) {
      bar.innerHTML = VIEWS.map((v, i) => `<button type="button" data-v="${i}">${v[0]}</button>`).join('');
      bar.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) setView(+b.dataset.v); });
      const ngon = new Map(); let drag = null, chum = null;
      const kc = () => { const [a, b] = [...ngon.values()]; return Math.hypot(a.x - b.x, a.y - b.y) || 1; };
      room.addEventListener('pointerdown', e => {
        if (e.target.closest('.xe-bar')) return;
        ngon.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (ngon.size === 2) { chum = { d: kc(), z: zoom }; drag = null; } else if (ngon.size === 1) { drag = { x: e.clientX, y: e.clientY, ry, rx }; mark(-1); }
      });
      addEventListener('pointermove', e => {
        if (ngon.has(e.pointerId)) ngon.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (chum && ngon.size === 2) { zoom = Math.max(0.05, Math.min(3, chum.z * kc() / chum.d)); apply(); return; }
        if (!drag) return;
        ry = drag.ry + (e.clientX - drag.x) * .35; rx = Math.max(-35, Math.min(6, drag.rx - (e.clientY - drag.y) * .15)); apply();
      });
      const tha = e => { ngon.delete(e.pointerId); if (ngon.size < 2) chum = null; if (!ngon.size) drag = null; };
      addEventListener('pointerup', tha); addEventListener('pointercancel', tha);
      room.addEventListener('wheel', e => { e.preventDefault(); zoom = Math.max(0.05, Math.min(3, zoom * (e.deltaY > 0 ? 0.92 : 1.08))); apply(); }, { passive: false });
      if (window.ResizeObserver) { let w0 = 0; new ResizeObserver(() => { const w = room.clientWidth; if (Math.abs(w - w0) > 40) { w0 = w; fit(); } }).observe(room); }
    }

    /* ======================= dựng xe ======================= */
    function render(C, D) {
      unit.innerHTML = '';
      const px = v => (v * S) + 'px';
      const U = n => `calc(var(--u) * ${n})`;                     // cm trong nội dung html của một mặt
      const T = (x, y, z) => `translate3d(${px(x)},${px(-y)},${px(z)})`;
      function face(w, h, tf, bg, html, extra) {
        const d = document.createElement('div'); d.className = 'f';
        d.style.cssText = `width:${px(w)};height:${px(h)};left:${px(-w / 2)};top:${px(-h / 2)};transform:${tf};background:${bg || 'transparent'};--u:${S}px;${extra || ''}`;
        if (html) d.innerHTML = html; unit.appendChild(d); return d;
      }
      // hộp: f = {pz,nz,px,nx,py}: [nền, html, css thêm]; only = các mặt cần vẽ (mặt đáy không bao giờ thấy nên bỏ)
      function box(x0, x1, y0, y1, z0, z1, c, f = {}, only) {
        const w = x1 - x0, h = y1 - y0, d = z1 - z0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cz = (z0 + z1) / 2;
        const sides = {
          pz: [w, h, T(cx, cy, z1)], nz: [w, h, T(cx, cy, z0) + ' rotateY(180deg)'],
          px: [d, h, T(x1, cy, cz) + ' rotateY(90deg)'], nx: [d, h, T(x0, cy, cz) + ' rotateY(-90deg)'],
          py: [w, d, T(cx, y1, cz) + ' rotateX(90deg)'],
        };
        for (const k in sides) { if (only && only.indexOf(k) < 0) continue; const v = f[k] || []; face(sides[k][0], sides[k][1], sides[k][2], v[0] || c, v[1], v[2]); }
      }
      // tấm phẳng dựng đứng trên một hướng: 'pz' 'nz' (hông), 'nx' (đuôi), 'px' (đầu)
      function tam(n, a, cy, b, w, h, html, bg, extra) {
        const tf = n === 'pz' ? T(a, cy, b) : n === 'nz' ? T(a, cy, b) + ' rotateY(180deg)' : n === 'nx' ? T(b, cy, a) + ' rotateY(-90deg)' : T(b, cy, a) + ' rotateY(90deg)';
        return face(w, h, tf, bg || 'transparent', html, extra);
      }
      // mặt nằm ngang (nhìn từ trên)
      const ngang = (cx, y, cz, w, d, bg, html) => face(w, d, T(cx, y, cz) + ' rotateX(90deg)', bg, html);

      const NHOM = 'linear-gradient(#f4f6f7,#d3d8dc 50%,#eceef0 56%,#c5cbd0)';
      const NHOM_COT = 'linear-gradient(90deg,#8f969c,#f3f5f6 40%,#c3c9ce 62%,#8a9197)';
      const CROM = 'linear-gradient(#ffffff,#b9c0c6 45%,#f2f4f5 55%,#8c939a)';
      const DEN = '#1b1e21';

      /* ---------- nền: bóng đổ mềm + bóng tiếp đất dưới bánh ---------- */
      face(560, 250, T(-5, 0.3, 0) + ' rotateX(90deg)', 'radial-gradient(ellipse at center, rgba(20,28,32,.42) 0%, rgba(20,28,32,.2) 42%, rgba(20,28,32,0) 70%)');
      [[176, 73], [176, -73], [-140, 69], [-140, -69]].forEach(([x, z]) =>
        face(80, 34, T(x, 0.5, z) + ' rotateX(90deg)', 'radial-gradient(ellipse at center, rgba(0,0,0,.55) 0%, rgba(0,0,0,0) 70%)'));

      /* ================= THÙNG KÍN: x -232..70, y 82..262, z ±84 ================= */
      const BX0 = -232, BX1 = 70, BY0 = 82, BY1 = 262, BZ = 84;
      box(BX0, BX1, BY0, BY1, -BZ, BZ, NHOM, {
        py: ['repeating-linear-gradient(90deg,#e9ecee 0 ' + px(9) + ',#d9dde0 ' + px(9) + ' ' + px(10) + ')'],
        px: ['linear-gradient(#f5f7f8,#dfe3e6)'],
      });
      // cột góc bo + đà khung trên/giữa/dưới
      [[BX0, -BZ], [BX0, BZ], [BX1, -BZ], [BX1, BZ]].forEach(([x, z]) => box(x - 3.5, x + 3.5, BY0, BY1 + 1, z - 3.5, z + 3.5, NHOM_COT, {}, ['pz', 'nz', 'px', 'nx', 'py']));
      [-BZ, BZ].forEach(z => {
        const n = z > 0 ? 'pz' : 'nz', s = z > 0 ? 1 : -1, zz = z + s * 0.6;
        tam(n, (BX0 + BX1) / 2, BY1 - 3, zz + s * 0.3, BX1 - BX0, 6, '', NHOM_COT.replace('90deg', '180deg'));
        tam(n, (BX0 + BX1) / 2, 168, zz + s * 0.3, BX1 - BX0, 4, '', NHOM_COT.replace('90deg', '180deg'));
        tam(n, (BX0 + BX1) / 2, BY0 + 3, zz + s * 0.3, BX1 - BX0, 6, '', NHOM_COT.replace('90deg', '180deg'));
        // 2 tấm dán
        const lat = z > 0;
        tam(n, -81, 213, zz, TAM.hongTren.w, TAM.hongTren.h, ArtXe.hongTren(C, D, lat));
        tam(n, -81, 126, zz, TAM.hongDuoi.w, TAM.hongDuoi.h, ArtXe.hongDuoi(C, D, lat));
        // đèn hông màu hổ phách dọc đà dưới
        [-200, -100, 0].forEach(x => tam(n, x, BY0 + 3, zz + s * 0.8, 7, 3, '', 'linear-gradient(#ffd27a,#f59e0b 60%,#b45309)', 'border-radius:' + px(1)));
        // đèn tín hiệu trên đầu thùng
        tam(n, BX1 - 8, BY1 - 3, zz + s * 0.8, 5, 3, '', '#f59e0b', 'border-radius:' + px(1));
      });
      // dải đèn nóc phía trước thùng
      [-60, -20, 20, 60].forEach(z => tam('px', z, BY1 - 4, BX1 + 0.6, 6, 3, '', 'linear-gradient(#ffe2a0,#f59e0b)', 'border-radius:' + px(1)));

      /* ---- cửa sau: tấm dán + khe giữa + 4 thanh khóa + bản lề + đèn hậu + cản sau ---- */
      tam('nx', 0, 171, BX0 - 0.6, TAM.cuaSau.w, TAM.cuaSau.h, ArtXe.cuaSau(C, D));
      tam('nx', 0, 171, BX0 - 0.9, 1.2, 172, '', '#3f454b');
      [-60, -22, 22, 60].forEach(z => {
        tam('nx', z, 171, BX0 - 1.6, 2.6, 176, '', 'linear-gradient(90deg,#7d848a,#f4f6f7,#8a9197)', 'border-radius:' + px(1.3));
        tam('nx', z, 150, BX0 - 2.4, 7, 10, '', CROM, 'border-radius:' + px(1.5));
        [BY0 + 4, BY1 - 4].forEach(y => tam('nx', z, y, BX0 - 2.0, 6, 4, '', '#5b6167'));
      });
      [-82, 82].forEach(z => [110, 170, 232].forEach(y => tam('nx', z, y, BX0 - 1.4, 4, 12, '', 'linear-gradient(90deg,#6b7177,#c9ced2,#6b7177)')));
      box(BX0 - 4, BX0 + 2, 64, 80, -82, 82, '#2b3035', { nx: ['linear-gradient(#3a4046,#1f2327)'] }, ['nx', 'py', 'pz', 'nz']);
      [-1, 1].forEach(s => tam('nx', s * 62, 72, BX0 - 4.3, 30, 11, `<div style="position:absolute;inset:0;display:flex;gap:${U(1)};padding:${U(1)}">
          <i style="flex:2;border-radius:${U(1.5)};background:linear-gradient(#ff6b70,#c1121f)"></i><i style="flex:1;border-radius:${U(1.5)};background:linear-gradient(#ffd27a,#f08c00)"></i>
          <i style="flex:1;border-radius:${U(1.5)};background:linear-gradient(#ffffff,#d6dade)"></i></div>`, '#16191c', 'border-radius:' + px(2)));
      box(BX0 - 8, BX0 - 4, 44, 54, -76, 76, CROM, {}, ['nx', 'py', 'pz', 'nz']);                      // thanh chống chui gầm
      [-50, 50].forEach(z => box(BX0 - 6, BX0 - 3, 54, 66, z - 2, z + 2, '#3a3f44', {}, ['nx', 'pz', 'nz']));

      /* ================= SÁT XI, BÁNH, VÈ ================= */
      box(-215, 226, 56, 82, -46, 46, DEN, {}, ['pz', 'nz']);                                            // 2 xà dọc
      [-1, 1].forEach(s => {
        const n = s > 0 ? 'pz' : 'nz';
        [50, 64].forEach(y => tam(n, 22, y, s * 81, 220, 4, '', CROM.replace('#ffffff', '#f6f7f8'), 'border-radius:' + px(2)));   // thanh chắn hông inox
        [-60, 30, 110].forEach(x => tam(n, x, 58, s * 80, 3, 18, '', '#2a2e32'));
        tam(n, -140, 74, s * 84.8, 92, 15, '', 'radial-gradient(ellipse 50% 100% at 50% 100%, transparent 0 74%, #121416 75% 98%, transparent 99%)');  // chắn bùn sau
        tam(n, -196, 46, s * 84.6, 12, 34, '', '#141618', 'border-radius:' + px(1));
      });
      box(-75, -5, 44, 72, -82, -62, 'linear-gradient(#f2f4f5,#aeb5bb 50%,#e7eaec)', { nz: ['linear-gradient(#f7f8f9,#b6bdc2 48%,#eef0f1 56%,#9ea5ab)'] }, ['nz', 'py', 'px', 'nx']);  // bình dầu
      banh(176, 36, 73, 36, 22, false); banh(176, 36, -73, 36, 22, false);
      banh(-140, 36, 69, 36, 30, true); banh(-140, 36, -69, 36, 30, true);

      /* ================= CABIN LẬT: x 72..228, y 62..240, z ±81 ================= */
      const CX0 = 72, CX1 = 228, CY0 = 62, CY1 = 240, CZ = 81;
      // biên dạng hông cabin (x, y) – đầu xe bên phải
      const sx = x => (x - CX0), sy = y => (CY1 - y);                        // đổi sang tọa độ SVG (cm) trên mặt hông
      const P = [[CX0, CY0], [CX1, CY0], [CX1, 128], [212, 228], [200, CY1], [CX0, CY1]];
      const clip = lat => 'clip-path:polygon(' + P.map(([x, y]) => `${((lat ? (CX1 - x) : (x - CX0)) / (CX1 - CX0) * 100).toFixed(2)}% ${((CY1 - y) / (CY1 - CY0) * 100).toFixed(2)}%`).join(',') + ')';
      const hongCabin = (dauBenTrai) => {
        // SVG vẽ theo hướng "đầu xe bên phải"; hông trái (đầu xe bên trái) thì lật ngang
        const W = CX1 - CX0, H = CY1 - CY0, ws = y => CX1 - (y - 128) * 0.16;     // mép kính lái theo chiều cao
        const win = [[150, 214], [ws(214) - 5, 214], [ws(150) - 4, 150], [150, 150]].map(([x, y]) => `${sx(x)},${sy(y)}`).join(' ');
        const svg = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><g ${dauBenTrai ? `transform="translate(${W} 0) scale(-1 1)"` : ''}>
          <defs><linearGradient id="kinh" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7d8f9b"/><stop offset=".35" stop-color="#26323b"/><stop offset="1" stop-color="#0c1216"/></linearGradient></defs>
          <rect x="0" y="${sy(150)}" width="${W}" height="1.2" fill="#d5dadd"/>
          <rect x="0" y="${sy(104)}" width="${W}" height="0.8" fill="#dfe3e6"/>
          <polygon points="${win}" fill="url(#kinh)" stroke="#111" stroke-width="1.6" stroke-linejoin="round"/>
          <polygon points="${win}" fill="none" stroke="#ffffff" stroke-opacity=".25" stroke-width=".6" transform="translate(1.5 1.5)"/>
          <path d="M${sx(146)} ${sy(222)} L${sx(146)} ${sy(70)} L${sx(222)} ${sy(70)}" fill="none" stroke="#b9bfc4" stroke-width=".7"/>
          <rect x="${sx(154)}" y="${sy(146)}" width="12" height="3.2" rx="1.4" fill="#2a2e32"/>
          <rect x="${sx(215)}" y="${sy(118)}" width="6" height="3" rx="1" fill="#f59e0b"/>
          <path d="M${sx(176 - 33)} ${H} A44 44 0 0 1 ${sx(176 + 33)} ${H} Z" fill="#141618"/>
          <path d="M${sx(176 - 33)} ${H} A44 44 0 0 1 ${sx(176 + 33)} ${H}" fill="none" stroke="#2f3439" stroke-width="2.5"/>
          <rect x="${sx(120)}" y="${sy(74)}" width="22" height="5" rx="1" fill="#2a2e32"/></g></svg>`;
        const dx = dauBenTrai ? (CX1 - 202) : (140 - CX0);                    // tem cửa cabin (lùi về sau, tránh bị gương che)
        return svg + `<div style="position:absolute;left:${U(dx)};top:${U(sy(132))};width:${U(62)};height:${U(26)}">${ArtXe.cabin(C, D)}</div>`;
      };
      const thanTrang = 'linear-gradient(#ffffff 0%,#f6f7f8 55%,#e6e9ec 100%)';
      tam('pz', (CX0 + CX1) / 2, (CY0 + CY1) / 2, CZ, CX1 - CX0, CY1 - CY0, hongCabin(false), thanTrang, clip(false));
      tam('nz', (CX0 + CX1) / 2, (CY0 + CY1) / 2, -CZ, CX1 - CX0, CY1 - CY0, hongCabin(true), thanTrang, clip(true));

      // mặt trước dưới: đèn LED + ca-lăng crôm + logo
      const dauXe = `<div style="position:absolute;inset:0;background:linear-gradient(90deg,#c9ced3 0%,#f3f5f6 9%,#ffffff 20%,#ffffff 80%,#f3f5f6 91%,#c9ced3 100%)"></div>
        ${[0, 1].map(i => `<div style="position:absolute;top:${U(8)};${i ? 'right' : 'left'}:${U(5)};width:${U(44)};height:${U(18)};background:#14181c;
            clip-path:polygon(${i ? '0 0,100% 0,100% 100%,22% 100%' : '0 0,100% 0,78% 100%,0 100%'});border-radius:${U(2)}">
          <div style="position:absolute;left:${U(i ? 12 : 3)};right:${U(i ? 3 : 12)};top:${U(1.6)};height:${U(2.4)};border-radius:${U(2)};background:linear-gradient(90deg,#e9fbff,#ffffff,#d7f3ff);box-shadow:0 0 ${U(3)} #bfeaff"></div>
          <div style="position:absolute;${i ? 'right' : 'left'}:${U(6)};top:${U(6)};width:${U(10)};height:${U(10)};border-radius:50%;background:radial-gradient(circle,#ffffff 0 25%,#b8c4cc 35%,#5b6770 70%,#1f262b)"></div>
          <div style="position:absolute;${i ? 'right' : 'left'}:${U(18)};top:${U(6)};width:${U(10)};height:${U(10)};border-radius:50%;background:radial-gradient(circle,#ffffff 0 25%,#b8c4cc 35%,#5b6770 70%,#1f262b)"></div>
          <div style="position:absolute;${i ? 'left' : 'right'}:${U(4)};bottom:${U(2)};width:${U(9)};height:${U(3)};border-radius:${U(1)};background:#f59e0b"></div></div>`).join('')}
        <div style="position:absolute;left:${U(52)};right:${U(52)};top:${U(6)};height:${U(34)};border-radius:${U(4)};background:${CROM};padding:${U(1.6)}">
          <div style="width:100%;height:100%;border-radius:${U(3)};background:repeating-linear-gradient(#0f1215 0 ${U(3.2)},#3d444b ${U(3.2)} ${U(4.4)},#0f1215 ${U(4.4)} ${U(5)})"></div></div>
        <div style="position:absolute;left:50%;top:${U(16)};transform:translateX(-50%);background:#fff;border-radius:${U(1.5)};padding:${U(1)} ${U(2)};box-shadow:0 0 0 ${U(0.5)} #c9ced3">
          <img src="${D.logo.c}" alt="" style="display:block;width:${U(26)};height:auto"></div>
        <div style="position:absolute;left:${U(8)};right:${U(8)};bottom:${U(4)};height:${U(10)};border-radius:${U(2)};background:linear-gradient(#2d3338,#14171a)"></div>
        <div style="position:absolute;left:50%;bottom:${U(5.5)};transform:translateX(-50%);width:${U(52)};height:${U(7)};background:#ffffff;border-radius:${U(1)}"></div>`;
      tam('px', 0, 95, CX1, 2 * CZ, 66, dauXe, '#fff');
      // kính lái nghiêng ~9°, viền cột A đen, gạt mưa
      const kinhLai = `<div style="position:absolute;inset:0;background:#15191d;border-radius:${U(9)} ${U(9)} ${U(3)} ${U(3)}"></div>
        <div style="position:absolute;left:${U(7)};right:${U(7)};top:${U(5)};bottom:${U(6)};border-radius:${U(7)} ${U(7)} ${U(2)} ${U(2)};
          background:linear-gradient(115deg,rgba(255,255,255,0) 30%,rgba(255,255,255,.28) 34%,rgba(255,255,255,0) 42%),linear-gradient(170deg,#a9bac6 0%,#3a4b57 22%,#18222a 55%,#0b1014 100%)"></div>
        <div style="position:absolute;left:${U(24)};bottom:${U(8)};width:${U(52)};height:${U(1.2)};background:#0a0c0e;transform:rotate(-8deg);transform-origin:left"></div>
        <div style="position:absolute;right:${U(28)};bottom:${U(8)};width:${U(52)};height:${U(1.2)};background:#0a0c0e;transform:rotate(-8deg);transform-origin:left"></div>`;
      const Lk = Math.hypot(16, 100);
      face(2 * CZ, Lk, T(220, 178, 0) + ' rotateZ(-9.09deg) rotateY(90deg)', 'transparent', kinhLai);
      // mép mui vát + nóc cabin + cánh gió mui nối lên thùng
      face(2 * CZ, Math.hypot(12, 12), T(206, 234, 0) + ' rotateZ(-45deg) rotateY(90deg)', 'linear-gradient(#ffffff,#e7eaed)');
      ngang((CX0 + 200) / 2, CY1, 0, 200 - CX0, 2 * CZ, 'linear-gradient(90deg,#e4e8eb,#ffffff 30%,#f3f5f6)');
      const dX = 150 - CX0, dY = BY1 - CY1, Ld = Math.hypot(dX, dY), goc = Math.atan2(dY, dX) * 180 / Math.PI;
      face(Ld, 2 * CZ - 10, T((CX0 + 150) / 2, (CY1 + BY1) / 2, 0) + ` rotateZ(${goc}deg) rotateX(90deg)`,
        'linear-gradient(90deg,#dfe3e6,#ffffff 40%,#f1f3f5)', `<img src="${D.logo.c}" alt="" style="position:absolute;left:50%;top:50%;width:${U(46)};height:auto;transform:translate(-50%,-50%) rotate(-90deg)">`);
      [-1, 1].forEach(s => face(dX, dY, T((CX0 + 150) / 2, (CY1 + BY1) / 2, s * (CZ - 5)) + (s > 0 ? '' : ' rotateY(180deg)'), 'linear-gradient(#f4f6f7,#dde1e4)', '',
        `clip-path:polygon(${s > 0 ? '0 0,0 100%,100% 100%' : '100% 0,100% 100%,0 100%'})`));

      // cản trước + đèn sương mù + bậc lên xuống
      box(CX1 - 2, CX1 + 7, 36, 62, -83, 83, '#2a2f34', {
        px: ['linear-gradient(#3b4248,#1c2024)', `<div style="position:absolute;left:${U(10)};top:${U(8)};width:${U(12)};height:${U(7)};border-radius:${U(3)};background:radial-gradient(circle,#ffffff,#c8d2d8 50%,#56616a)"></div>
          <div style="position:absolute;right:${U(10)};top:${U(8)};width:${U(12)};height:${U(7)};border-radius:${U(3)};background:radial-gradient(circle,#ffffff,#c8d2d8 50%,#56616a)"></div>
          <div style="position:absolute;left:${U(30)};right:${U(30)};top:${U(2)};height:${U(1.6)};background:${CROM}"></div>`],
        py: ['#3a4046'],
      }, ['px', 'py', 'pz', 'nz']);
      [-1, 1].forEach(s => tam(s > 0 ? 'pz' : 'nz', 162, 58, s * 82, 34, 6, '', 'linear-gradient(#3a4046,#1d2125)', 'border-radius:' + px(1)));

      // gương chiếu hậu kiểu xe tải: tay đỡ + gương lớn + gương cầu
      [-1, 1].forEach(s => {
        box(214, 218, 176, 179, s > 0 ? 80 : -94, s > 0 ? 94 : -80, '#1d2125', {}, ['py', 'pz', 'nz', 'px']);
        box(206, 216, 140, 186, s > 0 ? 92 : -98, s > 0 ? 98 : -92, '#16191c', { px: ['linear-gradient(#6f7d87,#222a30)'] }, ['px', 'pz', 'nz', 'nx', 'py']);
        box(208, 216, 128, 138, s > 0 ? 92 : -97, s > 0 ? 97 : -92, '#16191c', { px: ['radial-gradient(circle,#9aa7b0,#2a3238)'] }, ['px', 'pz', 'nz', 'py']);
      });

      /* bánh xe: lốp 24 tấm quanh trục + mặt mâm nhiều chấu */
      function banh(wx, wy, wz, R, Wd, doi) {
        const n = 24, seg = 2 * Math.PI * R / n + 0.5, sz = wz > 0 ? 1 : -1;
        for (let i = 0; i < n; i++) face(seg, Wd, T(wx, wy, wz) + ` rotateZ(${i * 360 / n}deg) translateY(${px(-R)}) rotateX(90deg)`,
          `repeating-linear-gradient(90deg,#1c1f22 0 ${px(2)},#26292d ${px(2)} ${px(3)})`);
        const mam = `<div style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle,#2a2d30 0 58%,#111315 70%,#1d2023 92%,#3a3e42 100%)"></div>
          <div style="position:absolute;inset:${doi ? '24%' : '21%'};border-radius:50%;background:repeating-conic-gradient(#e7eaec 0 9deg,#7c838a 9deg 18deg,#c9ced2 18deg 36deg);
            box-shadow:inset 0 0 0 ${U(1.4)} #f2f4f5, inset 0 0 0 ${U(2.4)} #8c939a"></div>
          <div style="position:absolute;inset:40%;border-radius:50%;background:radial-gradient(circle,#ffffff,#aab1b7 60%,#6b7279)"></div>
          ${doi ? `<div style="position:absolute;inset:30%;border-radius:50%;box-shadow:0 0 0 ${U(1.2)} #5c636a"></div>` : ''}`;
        face(2 * R, 2 * R, T(wx, wy, wz + sz * Wd / 2) + (sz > 0 ? '' : ' rotateY(180deg)'), 'transparent', mam, 'border-radius:50%');
      }

      apply();
    }

    fit(); setView(opts.view || 0, true);
    return { render, setView, fit };
  }
  return { mount, VIEWS };
})();
