/* =====================================================================
   scene.js – Bộ dựng kệ đảo 3D
   Hàm KeScene() tự chứa toàn bộ CSS và mã dựng, để phần mềm và
   file "xem 3D" xuất ra dùng chung đúng một bộ dựng.
   ===================================================================== */
function KeScene() {
  const S = 4; // 1 cm = 4 px

  const VIEWS = [
    ['Banner + hông nồi', -38, -12],
    ['Banner + hông chảo', 38, -12],
    ['Mặt trước', 0, -6],
    ['Hông kệ nồi', -90, -8],
    ['Hông treo chảo', 90, -8],
    ['Mặt sau', 180, -8],
  ];

  const CSS = `
.ke-room{position:relative;width:100%;height:100%;cursor:grab;overflow:hidden;touch-action:none;user-select:none;font-family:"Segoe UI",Arial,sans-serif;
  background:radial-gradient(circle at 20% 8%,rgba(255,250,230,.28) 0 2px,transparent 3px) 0 0/90px 70px,
             linear-gradient(#ebe8e2 0%,#dcd7ce 30%,#4b4844 58%,#3a3835 100%)}
.ke-room:active{cursor:grabbing}
.ke-bar{position:absolute;top:8px;left:8px;right:8px;z-index:5;display:flex;gap:6px;align-items:center;flex-wrap:nowrap;overflow-x:auto;
  padding:7px 9px;border-radius:10px;background:rgba(20,24,22,.72);backdrop-filter:blur(6px)}
.ke-bar button{flex:none;white-space:nowrap;font:600 12px "Segoe UI",Arial,sans-serif;color:#eee;background:transparent;border:1px solid rgba(255,255,255,.3);
  border-radius:6px;padding:5px 9px;cursor:pointer}
.ke-bar button.on,.ke-bar button:hover{background:var(--k1);border-color:var(--k1);color:#fff}
.ke-bar label{flex:none;color:#ddd;font-size:12px;white-space:nowrap}
.ke-bar input{accent-color:var(--k1);width:90px;vertical-align:middle}
.ke-bar{scrollbar-width:none}.ke-bar::-webkit-scrollbar{display:none}
@media (max-width:600px){.ke-bar{top:6px;left:6px;right:6px;padding:5px 6px;gap:4px}.ke-bar button{font-size:11.5px;padding:7px 9px}.ke-bar label{display:none}.ke-stage{top:57%}}
.ke-note{position:absolute;bottom:8px;left:50%;transform:translateX(-50%);font-size:12px;color:#ddd;text-shadow:0 1px 2px #000;white-space:nowrap;pointer-events:none;max-width:calc(100% - 24px);overflow:hidden;text-overflow:ellipsis}
.ke-stage{position:absolute;left:50%;top:54%;width:0;height:0;perspective:3400px;perspective-origin:50% -150px}
.ke-zoomer{position:absolute;transform:scale(var(--zoom,.55));transform-style:preserve-3d}
.ke-unit{position:absolute;transform-style:preserve-3d}
.ke-unit .fc{position:absolute;backface-visibility:hidden;-webkit-backface-visibility:hidden;overflow:hidden}
.ke-unit .sp{position:absolute;backface-visibility:hidden;-webkit-backface-visibility:hidden}
.ke-unit .sp svg,.ke-unit .sp img{display:block;width:100%;height:100%;object-fit:contain}

/* ---- banner ---- */
.ke-unit .bn{position:absolute;inset:0;background:linear-gradient(90deg,#e9e6df,#fff 6%,#fff 94%,#e6e2da);padding:20px 20px 16px;border-radius:30px 30px 0 0}
.ke-unit .ps{position:relative;width:100%;height:100%;overflow:hidden;border-radius:6px;color:#fff;
  background:radial-gradient(ellipse at 50% 66%,var(--b3) 0%,var(--b1) 34%,var(--b2) 64%,#05080a 100%);box-shadow:0 0 0 2px var(--a1),inset 0 0 60px rgba(0,0,0,.5)}
.ke-unit .ps::before{content:"";position:absolute;left:50%;top:66%;width:1100px;height:1100px;transform:translate(-50%,-50%);
  background:repeating-conic-gradient(from 0deg,rgba(255,240,200,.07) 0 3deg,transparent 3deg 12deg);
  -webkit-mask:radial-gradient(circle,#000 0,transparent 55%);mask:radial-gradient(circle,#000 0,transparent 55%)}
.ke-unit .ps .top{position:relative;height:66px;background:#FBF8F2;display:flex;align-items:center;justify-content:center;border-bottom:3px solid var(--a1)}
.ke-unit .ps .top img{height:46px;width:auto}
.ke-unit .eyebrow{position:relative;margin-top:18px;text-align:center;color:var(--a2);font-size:12px;letter-spacing:5px;font-weight:600}
.ke-unit .eyebrow::before,.ke-unit .eyebrow::after{content:"";display:inline-block;width:36px;height:1px;background:var(--a1);vertical-align:middle;margin:0 10px}
.ke-unit .pname{position:relative;text-align:center;margin-top:8px}
.ke-unit .pname small{display:block;font-size:22px;font-weight:300;letter-spacing:6px}
.ke-unit .pname b{display:block;line-height:1;font-weight:900;letter-spacing:6px;margin-top:2px;white-space:nowrap;
  background:linear-gradient(180deg,#fff7e0 0%,var(--a2) 40%,var(--a1) 62%,#f6e7c1 80%,var(--a3) 100%);-webkit-background-clip:text;background-clip:text;color:transparent;
  filter:drop-shadow(0 2px 0 rgba(0,0,0,.5))}
.ke-unit .tech{position:relative;margin:14px auto 0;width:78%;height:44px;display:flex;align-items:center;justify-content:center;gap:10px;
  clip-path:polygon(5% 0,95% 0,100% 50%,95% 100%,5% 100%,0 50%);background:linear-gradient(90deg,var(--a3),var(--a2) 30%,#fff7e0 50%,var(--a2) 70%,var(--a3))}
.ke-unit .tech::before{content:"";position:absolute;inset:2px;clip-path:inherit;background:linear-gradient(var(--b3),var(--b2))}
.ke-unit .tech span{position:relative;color:var(--a2);font-size:11px;letter-spacing:2px;white-space:nowrap}
.ke-unit .tech b{position:relative;font-size:20px;font-weight:800;letter-spacing:3px;white-space:nowrap}
.ke-unit .claim{position:relative;height:150px;margin-top:10px}
.ke-unit .claim .l{position:absolute;left:30px;top:16px;line-height:1.05;max-width:230px}
.ke-unit .claim .l b{display:block;font-size:32px;font-weight:800;letter-spacing:1px;line-height:1.08}
.ke-unit .claim .l i{display:block;font-style:normal;font-size:30px;font-weight:300;color:var(--a2);letter-spacing:4px;margin-top:4px}
.ke-unit .claim .l em{display:block;font-style:normal;font-size:10px;color:rgba(255,255,255,.62);margin-top:8px}
.ke-unit .claim .n{position:absolute;right:84px;top:-20px;line-height:1;font-weight:900;font-family:"Segoe UI Black","Arial Black",sans-serif;
  background:linear-gradient(170deg,#ffffff 8%,#fff1c8 30%,var(--a2) 48%,var(--a1) 68%,#fff3d1 82%,var(--a3) 100%);-webkit-background-clip:text;background-clip:text;color:transparent;
  filter:drop-shadow(0 5px 0 rgba(0,0,0,.4))}
.ke-unit .claim .x{position:absolute;right:30px;top:36px;width:66px;height:66px;border-radius:50%;
  background:radial-gradient(circle at 35% 30%,#fff7e0,var(--a2) 45%,var(--a1) 75%,var(--a3));color:var(--b2);
  display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:900;font-size:20px;line-height:1}
.ke-unit .claim .x small{font-size:9px;font-weight:700}
.ke-unit .hero{position:absolute;left:0;right:0;top:426px;height:232px}
.ke-unit .hero .podium{position:absolute;left:50%;bottom:6px;width:380px;height:64px;transform:translateX(-50%);border-radius:50%;
  background:radial-gradient(ellipse at center,rgba(255,235,190,.5),rgba(255,220,160,.12) 55%,transparent 70%)}
.ke-unit .hero .ring{position:absolute;left:50%;bottom:18px;width:340px;height:44px;transform:translateX(-50%);border-radius:50%;border:2px solid var(--a2)}
.ke-unit .hero img{position:absolute;left:50%;bottom:26px;width:430px;max-height:220px;object-fit:contain;transform:translateX(-50%);filter:drop-shadow(0 16px 14px rgba(0,0,0,.6))}
.ke-unit .spark{position:absolute;width:22px;height:22px;background:radial-gradient(circle,#fff 0 2px,transparent 3px),
  linear-gradient(#fff,#fff) center/1.5px 100% no-repeat,linear-gradient(#fff,#fff) center/100% 1.5px no-repeat}
.ke-unit .feats{position:absolute;left:14px;right:14px;bottom:50px;display:flex;justify-content:space-between;gap:8px}
.ke-unit .feats div{flex:1;text-align:center;border-top:1px solid var(--a1);padding-top:8px;min-width:0}
.ke-unit .feats svg{width:26px;height:26px;display:block;margin:0 auto 4px}
.ke-unit .feats b{display:block;font-size:11px;font-weight:700}
.ke-unit .feats span{display:block;color:var(--a2);font-size:9.5px}
.ke-unit .ps .bot{position:absolute;left:0;right:0;bottom:0;height:40px;background:linear-gradient(90deg,var(--a3),var(--a1) 25%,var(--a2) 50%,var(--a1) 75%,var(--a3));
  display:flex;align-items:center;justify-content:center;color:var(--b2);font-weight:800;font-size:13px;letter-spacing:2px;white-space:nowrap;overflow:hidden}

/* ---- chi tiết kệ ---- */
.ke-unit .band{width:100%;height:100%;background:linear-gradient(var(--k3),var(--k1) 40%,var(--k2));display:flex;align-items:center;justify-content:center;gap:22px;
  box-shadow:inset 0 3px 0 rgba(255,255,255,.35),inset 0 -3px 0 rgba(0,0,0,.08)}
.ke-unit .band img{height:56%;width:auto}
.ke-unit .band span{color:#fff;font-weight:700;font-size:30px;letter-spacing:4px;white-space:nowrap}
.ke-unit .band i{width:2px;height:46%;background:#fff}
.ke-unit .plq{width:100%;height:100%;background:linear-gradient(var(--k3),var(--k1) 50%,var(--k2));border:1px solid rgba(255,255,255,.7);border-radius:4px;
  box-shadow:0 2px 4px rgba(0,0,0,.18);display:flex;align-items:center;justify-content:center}
.ke-unit .plq img{height:62%;width:auto;object-fit:contain}
.ke-unit .disc{width:100%;height:100%;border-radius:50%;overflow:hidden;border:3px solid #fff;box-shadow:0 2px 4px rgba(0,0,0,.35);
  background:linear-gradient(#fff 0 54%,var(--k1) 54%);display:flex;flex-direction:column;align-items:center;justify-content:center}
.ke-unit .disc img{width:74%;height:auto;margin-top:8%}
.ke-unit .disc b{color:#fff;font-size:11px;line-height:1.05;text-align:center;margin-top:10%;font-weight:800}
.ke-unit .peg{width:100%;height:100%;background:radial-gradient(circle,#d4d7db 2.2px,transparent 2.8px) 0 0/20px 20px,linear-gradient(#fdfdfd,#eceef0)}
.ke-unit .plinth{width:100%;height:100%;background:linear-gradient(#ffffff 0 42%,#ececec 66%,var(--k1) 66% 82%,#ffffff 82% 86%,#fff4d0 86%)}
.ke-unit .post{width:100%;height:100%;border-radius:14px 14px 0 0;background:linear-gradient(90deg,var(--k2),var(--k3) 45%,var(--k1))}
`;

  const DEFS = `<svg width="0" height="0" style="position:absolute"><defs>
    <linearGradient id="ke-steel" x1="0" x2="1"><stop offset="0" stop-color="#7f858c"/><stop offset=".15" stop-color="#eef1f4"/><stop offset=".35" stop-color="#aeb4ba"/>
      <stop offset=".6" stop-color="#fbfcfd"/><stop offset=".82" stop-color="#959ba2"/><stop offset="1" stop-color="#666c73"/></linearGradient>
    <linearGradient id="ke-steelv" x1="0" x2="1"><stop offset="0" stop-color="#8d939a"/><stop offset=".4" stop-color="#f4f6f8"/><stop offset="1" stop-color="#7a8087"/></linearGradient>
    <linearGradient id="ke-shine" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".22"/><stop offset=".25" stop-color="#fff" stop-opacity=".35"/>
      <stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>
    <pattern id="ke-hexp" width="7" height="12" patternUnits="userSpaceOnUse"><path d="M3.5 0 L7 2 L7 6 L3.5 8 L0 6 L0 2Z M3.5 8 L3.5 12" fill="none" stroke="#c9bda6" stroke-width=".6" opacity=".55"/></pattern>
    <radialGradient id="ke-panti" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#a39886"/><stop offset=".6" stop-color="#776d5e"/><stop offset="1" stop-color="#4d463c"/></radialGradient>
  </defs></svg>`;

  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ml = s => esc(s).replace(/\n/g, '<br>');
  function mix(a, b, t) {
    const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
    const x = p(a), y = p(b);
    return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
  }

  /* opts.static = true: khung đứng yên để in / xuất PDF (không thanh nút, không kéo xoay).
     Khi in, trình duyệt bỏ chế độ sắp xếp chiều sâu 3D, nên ở chế độ này phần mềm tự
     ẩn các mặt quay lưng lại và xếp lớp từ xa tới gần. */
  function mount(room, opts = {}) {
    let FACES = [];
    // Điện thoại / máy tính bảng: vẽ mỗi lớp ở nửa độ phân giải (2 px/cm) để không vượt
    // bộ nhớ đồ họa của máy (iPhone vẽ mỗi lớp ở độ nét x3 → dễ trắng trơn khung 3D).
    // HS bù lại thu phóng để kệ trông y hệt bản máy tính.
    const dienThoai = !opts.static && (Math.min(screen.width, screen.height) < 820 ||
      !!(window.matchMedia && matchMedia('(pointer: coarse)').matches));
    const S = opts.S || (dienThoai ? 2 : 4), HS = 4 / S;
    if (!document.getElementById('ke-scene-css')) {
      const st = document.createElement('style'); st.id = 'ke-scene-css'; st.textContent = CSS; document.head.appendChild(st);
    }
    room.classList.add('ke-room');
    room.innerHTML = DEFS + `<div class="ke-bar"></div><div class="ke-stage"><div class="ke-zoomer"><div class="ke-unit"></div></div></div>
      <div class="ke-note">${('ontouchstart' in window) ? 'Vuốt để xoay kệ · chụm 2 ngón để phóng to' : 'Kéo để xoay quanh kệ · cuộn chuột hoặc dùng thanh Thu phóng'}</div>`;
    const bar = room.querySelector('.ke-bar'), unit = room.querySelector('.ke-unit'), zoomer = room.querySelector('.ke-zoomer');
    bar.innerHTML = VIEWS.map((v, i) => `<button type="button" data-v="${i}">${v[0]}</button>`).join('') +
      `<label>Thu phóng <input type="range" min="10" max="${Math.round(160 * HS)}" value="55"></label>`;
    const zoom = bar.querySelector('input');
    let ry = -38, rx = -12;
    if (opts.static) { bar.style.display = 'none'; room.querySelector('.ke-note').style.display = 'none'; room.style.cursor = 'default'; }

    function apply() {
      unit.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) translate3d(0,${110 * S}px,0)`;
      zoomer.style.setProperty('--zoom', zoom.value / 100);
      if (opts.static) xepLop();
    }
    /* Tự xếp lớp cho chế độ in: tính từng mặt trong hệ tọa độ camera */
    function xepLop() {
      const a = ry * Math.PI / 180, b = rx * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
      const z = zoom.value / 100;
      const cam = [0, -150 / (S * z), 3400 / (S * z)];
      const toView = (p, laDiem) => {  // p: tọa độ thế giới (y hướng lên) -> tọa độ camera (cm)
        const X = p[0], Y = -p[1] + (laDiem ? 110 : 0), Z = p[2];
        const X1 = X * ca + Z * sa, Z1 = -X * sa + Z * ca;
        return [X1, Y * cb - Z1 * sb, Y * sb + Z1 * cb];
      };
      const kc = q => Math.hypot(cam[0] - q[0], cam[1] - q[1], cam[2] - q[2]);
      const ds = [];
      FACES.forEach(el => {
        const m = el._m, c = toView(m.c, true), n = toView(m.n, false);
        const thay = n[0] * (cam[0] - c[0]) + n[1] * (cam[1] - c[1]) + n[2] * (cam[2] - c[2]) > 0;
        el.style.visibility = thay ? '' : 'hidden';
        // mặt nằm ngang (sàn, tấm kính, nóc) lấy góc xa nhất để luôn nằm dưới đồ vật đặt lên
        const sau = m.pts ? Math.max(...m.pts.map(p => kc(toView(p, true)))) : kc(c);
        ds.push([sau, el]);
      });
      ds.sort((p, q) => q[0] - p[0]).forEach(([, el], i) => el.style.zIndex = i + 1);
    }
    function fit() {
      const w = room.clientWidth || innerWidth, h = room.clientHeight || innerHeight;
      const nho = w < 600, kw = opts.static ? 1450 : (nho ? 1180 : 1650), kh = opts.static ? 1150 : (nho ? 1050 : 1250), du = opts.static ? 0 : (nho ? 50 : 90);
      zoom.value = Math.round(Math.max(10, Math.min(w / kw, (h - du) / kh) * 100 * HS)); apply();
    }
    function mark(i) { bar.querySelectorAll('[data-v]').forEach(b => b.classList.toggle('on', +b.dataset.v === i)); }
    function setView(i, instant) {
      const [, ty, tx] = VIEWS[i]; mark(i);
      if (instant || document.hidden) { ry = ty; rx = tx; apply(); return; }
      const sy = ry, sx = rx, d = ((ty - sy) % 360 + 540) % 360 - 180, t0 = performance.now();
      (function step() {
        const k = Math.min(1, (performance.now() - t0) / 600), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        ry = sy + d * e; rx = sx + (tx - sx) * e; apply(); if (k < 1) setTimeout(step, 16);
      })();
    }
    function setZoom(he_so) { zoom.value = Math.round(zoom.value * he_so); apply(); }
    if (!opts.static) {
      bar.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) setView(+b.dataset.v); });
      zoom.addEventListener('input', apply);
      // 1 ngón / chuột: kéo để xoay · 2 ngón: chụm để phóng to/thu nhỏ · con lăn chuột: phóng to/thu nhỏ
      const ngon = new Map(); let drag = null, chum = null;
      const kc2 = () => { const [a, b] = [...ngon.values()]; return Math.hypot(a.x - b.x, a.y - b.y) || 1; };
      const gioiHan = v => Math.max(10, Math.min(160 * HS, v));
      room.addEventListener('pointerdown', e => {
        if (e.target.closest('.ke-bar')) return;
        ngon.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (ngon.size === 2) { chum = { d: kc2(), z: +zoom.value }; drag = null; }
        else if (ngon.size === 1) { drag = { x: e.clientX, y: e.clientY, ry, rx }; mark(-1); }
      });
      addEventListener('pointermove', e => {
        if (ngon.has(e.pointerId)) ngon.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (chum && ngon.size === 2) { zoom.value = gioiHan(Math.round(chum.z * kc2() / chum.d)); apply(); return; }
        if (!drag) return;
        ry = drag.ry + (e.clientX - drag.x) * .35; rx = Math.max(-40, Math.min(4, drag.rx - (e.clientY - drag.y) * .15)); apply();
      });
      const nhaTay = e => { ngon.delete(e.pointerId); if (ngon.size < 2) chum = null; if (!ngon.size) drag = null; };
      addEventListener('pointerup', nhaTay); addEventListener('pointercancel', nhaTay);
      room.addEventListener('wheel', e => { e.preventDefault(); zoom.value = gioiHan(+zoom.value - Math.sign(e.deltaY) * 4); apply(); }, { passive: false });
      // xoay ngang/dọc điện thoại hoặc đổi cỡ khung: tự vừa lại
      if (window.ResizeObserver) { let w0 = 0, h0 = 0; new ResizeObserver(() => { const w = room.clientWidth, h = room.clientHeight; if (w && h && (Math.abs(w - w0) > 40 || Math.abs(h - h0) > 40)) { w0 = w; h0 = h; fit(); } }).observe(room); }
    }

    /* ---------------- dựng kệ từ dữ liệu thiết kế ---------------- */
    function render(D, P, L) {
      unit.innerHTML = '';
      const t = D.theme || {};
      const K1 = t.main || '#9DB48F', K2 = mix(K1, '#000000', .15), K3 = mix(K1, '#ffffff', .35);
      const B1 = t.banner || '#1F3B2C', B2 = mix(B1, '#000000', .45), B3 = mix(B1, '#ffffff', .22);
      const A1 = t.accent || '#C9A86A', A2 = mix(A1, '#ffffff', .45), A3 = mix(A1, '#000000', .3);
      [['--k1', K1], ['--k2', K2], ['--k3', K3], ['--b1', B1], ['--b2', B2], ['--b3', B3], ['--a1', A1], ['--a2', A2], ['--a3', A3]]
        .forEach(([k, v]) => room.style.setProperty(k, v));

      const px = v => (v * S) + 'px';
      const T = (x, y, z) => `translate3d(${px(x)},${px(-y)},${px(z)})`;
      FACES = [];
      // meta: tâm (c), pháp tuyến (n) và các góc (pts, cho mặt nằm ngang) – dùng khi in/xuất PDF
      function face(w, h, tf, bg, html, cls, meta) {
        const d = document.createElement('div'); d.className = cls || 'fc';
        d.style.cssText = `width:${px(w)};height:${px(h)};left:${px(-w / 2)};top:${px(-h / 2)};transform:${tf};background:${bg || 'transparent'}`;
        // nội dung luôn dàn trang theo 4 px/cm rồi thu theo S, nên chữ/ảnh giữ đúng bố cục
        if (html) d.innerHTML = S === 4 ? html
          : `<div style="position:relative;width:${w * 4}px;height:${h * 4}px;transform:scale(${S / 4});transform-origin:0 0">${html}</div>`;
        unit.appendChild(d);
        if (meta) { d._m = meta; FACES.push(d); }
        return d;
      }
      function box(x0, x1, y0, y1, z0, z1, o = {}) {
        const w = x1 - x0, h = y1 - y0, d = z1 - z0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cz = (z0 + z1) / 2, f = o.f || {};
        const ngang = y => ({ pts: [[x0, y, z0], [x1, y, z0], [x0, y, z1], [x1, y, z1]] });
        const sides = {
          pz: [w, h, T(cx, cy, z1), { c: [cx, cy, z1], n: [0, 0, 1] }], nz: [w, h, T(cx, cy, z0) + ' rotateY(180deg)', { c: [cx, cy, z0], n: [0, 0, -1] }],
          px: [d, h, T(x1, cy, cz) + ' rotateY(90deg)', { c: [x1, cy, cz], n: [1, 0, 0] }], nx: [d, h, T(x0, cy, cz) + ' rotateY(-90deg)', { c: [x0, cy, cz], n: [-1, 0, 0] }],
          py: [w, d, T(cx, y1, cz) + ' rotateX(90deg)', { c: [cx, y1, cz], n: [0, 1, 0], ...ngang(y1) }],
          ny: [w, d, T(cx, y0, cz) + ' rotateX(-90deg)', { c: [cx, y0, cz], n: [0, -1, 0], ...ngang(y0) }]
        };
        for (const k in sides) {
          if (k === 'ny' && !o.ny) continue;          // mặt đáy: camera luôn nhìn từ trên xuống nên không bao giờ thấy
          if (o.only && o.only.indexOf(k) < 0) continue;
          const [a, b, tf, m] = sides[k]; const v = f[k] || []; face(a, b, tf, v[0] || o.c, v[1], null, m);
        }
      }
      function sprite(x, y, z, w, h, html, o = {}) {
        const r = (o.ry || 0) * Math.PI / 180;
        return face(w, h, T(x, y + h / 2, z) + ` rotateY(${o.ry || 0}deg)` + (o.tilt ? ` rotateX(${o.tilt}deg)` : ''), '', html, 'sp',
          { c: [x, y + h / 2, z], n: [Math.sin(r), 0, Math.cos(r)], sp: true });
      }
      const img = id => P[id] ? `<img src="${P[id].img}" alt="">` : '';
      const plaque = `<div class="plq"><img src="${L.wc}"></div>`;
      const band = txt => `<div class="band"><img src="${L.wc}">${txt ? `<i></i><span>${esc(txt)}</span>` : ''}</div>`;

      const HT = 212, ED = 28, ZF = 120, ZB = -120, ZFI = ZF - ED, ZBI = ZB + ED;
      const GLASS = 'rgba(205,232,238,.26)', GLASS_E = 'rgba(120,165,185,.85)';
      const endSide = `linear-gradient(90deg,#f4f2ee 0 18%,#fff 18% 21%,${K1} 21% 79%,#fff 79% 82%,#f4f2ee 82%)`;
      const shelfFront = `linear-gradient(#fff 0 62%,${K1} 62% 88%,#ffffff 88%)`;
      const F = D.faces || {};

      /* chân đế + đèn hắt sàn */
      face(200, 330, T(0, 0.3, 0) + ' rotateX(90deg)', 'radial-gradient(ellipse at center,rgba(255,214,140,.7) 0%,rgba(255,196,110,.3) 40%,transparent 68%)');
      const pl = '<div class="plinth"></div>';
      box(-60, 60, 0, 12, ZB, ZF, { c: '#fff', f: { pz: ['', pl], nz: ['', pl], px: ['', pl], nx: ['', pl], py: ['#f4f4f4'] } });

      /* banner */
      const Bn = D.banner || {};
      const ic = p => `<svg viewBox="0 0 26 26"><circle cx="13" cy="13" r="12" fill="none" stroke="${A1}" stroke-width="1.3"/>${p}</svg>`;
      const icons = [
        ic(`<path d="M7 12 q6 8 12 0" fill="none" stroke="${A2}" stroke-width="1.6"/><path d="M13 6 l1.3 2.7 2.7 1.3-2.7 1.3L13 14l-1.3-2.7L9 10l2.7-1.3z" fill="#fff"/>`),
        ic(`<path d="M8 13.5l3.2 3.2L18.5 9" fill="none" stroke="${A2}" stroke-width="2"/>`),
        ic(`<ellipse cx="13" cy="15" rx="6.5" ry="3" fill="none" stroke="${A2}" stroke-width="1.5"/><path d="M6.5 14.5h-2.5M19.5 14.5h2.5" stroke="#fff" stroke-width="2"/>`)];
      const nameLen = Math.max(1, String(Bn.nameBig || '').length);
      const nameSize = Math.max(26, Math.min(70, Math.floor(620 / nameLen)));
      const numSize = String(Bn.number || '').length <= 1 ? 176 : (String(Bn.number).length === 2 ? 124 : 84);
      const feats = (Bn.feats || []).slice(0, 3);
      const poster = `<div class="bn"><div class="ps">
        <div class="top"><img src="${L.c}"></div>
        <div class="eyebrow">${esc(Bn.eyebrow)}</div>
        <div class="pname"><small>${esc(Bn.nameSmall)}</small><b style="font-size:${nameSize}px">${esc(Bn.nameBig)}</b></div>
        ${Bn.tech ? `<div class="tech"><span>${esc(Bn.techSmall)}</span><b>${esc(Bn.tech)}</b></div>` : ''}
        <div class="claim"><div class="l"><b>${ml(Bn.claim1)}</b><i>${esc(Bn.claim2)}</i><em>${esc(Bn.footnote)}</em></div>
          ${Bn.number ? `<div class="n" style="font-size:${numSize}px">${esc(Bn.number)}</div><div class="x">${esc(Bn.unit)}<small>(*)</small></div>` : ''}</div>
        <div class="hero"><div class="podium"></div><div class="ring"></div>${img(Bn.hero)}</div>
        <i class="spark" style="left:40px;top:430px"></i><i class="spark" style="right:36px;top:500px;transform:scale(.7)"></i><i class="spark" style="left:120px;top:600px;transform:scale(.5)"></i>
        <div class="feats">${feats.map((f, i) => `<div>${icons[i]}<b>${esc(f[0])}</b><span>${esc(f[1])}</span></div>`).join('')}</div>
        <div class="bot">${esc(Bn.bottom || 'LOCK&KING · 완벽한선택 · LỰA CHỌN HOÀN HẢO')}</div>
      </div></div>`;
      box(-62, 62, 12, HT, ZFI, ZF, { c: '#f4f2ee', f: { pz: ['', poster], px: [endSide], nx: [endSide], py: ['#f7f5f0'] } });

      /* mặt sau – kệ 3 tầng */
      box(-62, -56, 12, HT, ZB, ZBI, { c: K1, f: { nz: ['transparent', '<div class="post"></div>'], nx: [endSide], py: ['#f7f5f0'] } });
      box(56, 62, 12, HT, ZB, ZBI, { c: K1, f: { nz: ['transparent', '<div class="post"></div>'], px: [endSide], py: ['#f7f5f0'] } });
      box(-56, 56, 12, HT, ZBI - 3, ZBI, { c: '#f6f6f6', f: { nz: ['linear-gradient(#ffffff,#eceef0)'] } });
      box(-56, 56, 176, HT, ZB, ZBI - 3, { c: K1, f: { nz: ['', band((F.back || {}).band)], py: ['#f7f5f0'] } });
      box(-56, 56, 12, 24, ZB, ZBI - 3, { c: '#fff', f: { nz: [shelfFront] } });
      [[64, 65.5], [118, 119.5]].forEach(([a, b]) => box(-56, 56, a, b, ZB + 1, ZBI - 3, { c: GLASS, f: { nz: [GLASS_E] } }));

      /* vách giữa + biển 2 bên */
      box(-14, -6, 12, HT, ZBI, ZFI, { c: '#f1f1f1', f: { nx: ['', '<div class="peg"></div>'], px: ['linear-gradient(#ffffff,#f0f1f3)'], py: ['#f7f5f0'] } });
      box(-6, -3, 176, HT, ZBI, ZFI, { c: K1, f: { px: ['', band((F.pots || {}).band)], py: ['#f7f5f0'] } });
      box(-21, -14, 184, HT, ZBI, ZFI, { c: K1, f: { nx: ['', band((F.pans || {}).band)], ny: ['#fff2c6'], py: ['#f7f5f0'] } });
      face(ZFI - ZBI, 6, T(-15, 181, 0) + ' rotateY(-90deg)', 'linear-gradient(rgba(255,240,190,.9),transparent)', '', null, { c: [-15, 181, 0], n: [-1, 0, 0] });

      /* hông kệ nồi */
      box(-6, 60, 12, 24, ZBI, ZFI, { c: '#fff', f: { px: [shelfFront], py: ['#f7f7f7'] } });
      [[70, 71.5], [118, 119.5]].forEach(([a, b]) => box(-6, 60, a, b, ZBI, ZFI, { c: GLASS, f: { px: [GLASS_E], pz: [GLASS_E], nz: [GLASS_E] } }));

      /* xếp sản phẩm: chia ô đều, cùng chiều cao chuẩn, bảng tên căn giữa */
      function row(o) {
        const items = (o.items || []).filter(it => P[Array.isArray(it) ? it[0] : it]);
        const n = items.length; if (!n) return;
        const slot = (o.to - o.from) / n;
        items.forEach((it, i) => {
          let key = it, top = null; if (Array.isArray(it)) { key = it[0]; top = it[1]; }
          const c = o.from + (i + .5) * slot, pw = P[key].w, ph = P[key].h;
          let h = o.h, w = h * pw / ph; if (w > Math.abs(slot) * o.fill) { w = Math.abs(slot) * o.fill; h = w * ph / pw; }
          const at = d => o.axis === 'z' ? [d, c] : [c, d];
          const [x1, z1] = at(o.depth), [x2, z2] = at(o.plq);
          sprite(x1, o.y, z1, w, h, img(key), { ry: o.ry });
          if (top && P[top]) {
            const tw = w * .62, th = tw * P[top].h / P[top].w, [x3, z3] = at(o.depth + (o.away || 0));
            sprite(x3, o.y + h * .55, z3, tw, th, img(top), { ry: o.ry });
          }
          sprite(x2, o.y, z2, Math.min(22, Math.abs(slot) * .72), 5.2, plaque, { ry: o.ry, tilt: 22 });
        });
      }
      const potRows = (F.pots || {}).rows || [[], [], []];
      [[119.5, 44], [71.5, 37], [24, 34]].forEach(([y, h], i) =>
        row({ items: potRows[i], y, h, axis: 'z', from: ZFI - 4, to: ZBI + 4, depth: 40, plq: 56.5, ry: 90, fill: .95 }));
      const backRows = (F.back || {}).rows || [[], [], []];
      [[119.5, 44], [65.5, 38], [24, 24]].forEach(([y, h], i) =>
        row({ items: backRows[i], y, h, axis: 'x', from: 54, to: -54, depth: ZB + 12, away: 3, plq: ZB + 0.8, ry: 180, fill: .95 }));

      /* hông treo chảo */
      const pans = F.pans || {};
      const hangPan = `<svg viewBox="0 0 110 190" preserveAspectRatio="none">
        <rect x="45" y="0" width="20" height="98" rx="9" fill="url(#ke-steelv)"/><rect x="45" y="0" width="20" height="98" rx="9" fill="url(#ke-shine)"/>
        <ellipse cx="55" cy="13" rx="4.5" ry="7" fill="#3a3d42"/>
        <rect x="47" y="88" width="16" height="16" rx="2" fill="url(#ke-steel)"/><circle cx="55" cy="96" r="3" fill="#c9ccd0" stroke="#777"/>
        <circle cx="55" cy="136" r="53" fill="url(#ke-steel)"/><circle cx="55" cy="136" r="53" fill="url(#ke-shine)"/>
        <circle cx="55" cy="136" r="47" fill="#e9ecef"/><circle cx="55" cy="136" r="45" fill="url(#ke-panti)"/>
        <circle cx="55" cy="136" r="45" fill="url(#ke-hexp)"/>
        <ellipse cx="40" cy="118" rx="20" ry="7" fill="#ffffff30" transform="rotate(-35 40 118)"/></svg>`;
      const cols = Math.max(1, Math.min(8, pans.hooks || 6));
      const span = (ZFI - 16) - (ZBI + 18);
      const HOOK_Z = Array.from({ length: cols }, (_, i) => cols === 1 ? 0 : (ZFI - 16) - i * span / (cols - 1));
      [174, 124].forEach((hy, ri) => HOOK_Z.forEach((hz, ci) => {
        box(-46, -14, hy - 0.6, hy + 0.6, hz - 0.6, hz + 0.6, { c: 'linear-gradient(#fff,#999)', only: ['nx', 'py', 'pz', 'nz'] });
        [[-42, 24], [-34, 26], [-26, 28]].forEach(([x, dia], k) => {
          const H = dia * 190 / 110; sprite(x, hy - H + H * 12 / 190, hz + (k - 1) * 1.2, dia, H, hangPan, { ry: -90 });
        });
        if (pans.tags !== false && (ci + ri) % 2 === 0)
          sprite(-47, hy - 15, hz, 11, 11, `<div class="disc"><img src="${L.c}"><b>CHÍNH<br>HÃNG</b></div>`, { ry: -90 });
      }));
      box(-58, -14, 12, 40, ZBI, ZFI, { c: '#fff', f: { nx: [shelfFront], py: ['#f6f6f6'] } });
      row({ items: pans.bottom || [], y: 40, h: 32, axis: 'z', from: ZBI + 4, to: ZFI - 4, depth: -40, plq: -58.6, ry: -90, fill: .92 });

      apply();
    }

    fit(); setView(0, true);
    return { render, setView, fit, setZoom };
  }

  return { mount, VIEWS };
}
