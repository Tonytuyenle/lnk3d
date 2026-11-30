/* =====================================================================
   vp-anh3d.js – 3D dựng từ chính ảnh gốc văn phòng
   Cách làm: ước lượng máy ảnh (tâm phối cảnh, tiêu cự) từ ảnh, dựng hộp phòng
   đúng kích thước, rồi chiếu ngược từng điểm của tường / sàn / trần về ảnh gốc
   để lấy màu. Đồ nội thất được tách theo đường viền thành tấm riêng đứng đúng
   độ sâu, chỗ trống phía sau được vá bằng màu xung quanh (pull-push).
   Ở góc mặc định, khung 3D trùng khít từng điểm ảnh với ảnh gốc.
   ===================================================================== */
const VPAnh3D = (() => {
  /* ---- máy ảnh ước lượng từ ảnh (đơn vị ảnh: px, thế giới: mét) ---- */
  const IW = 1448, IH = 1086, CX = 780, CY = 420, F = 950;
  const D = 6.493;                                      // khoảng cách tới tường hậu
  const HD = 1.230, HT = 1.620, CAO = HD + HT;          // máy ảnh cách sàn / cách trần
  const XL = -1.811, XR = 1.435, RONG = XR - XL;        // tường trái / phải
  const ZG = 1.4;                                       // mép phòng gần máy ảnh
  const M = F / D;                                      // px CSS cho 1 m tại tường hậu
  const ZP = 3.0;                                       // tâm xoay

  /* ---- đồ nội thất: đường viền trên ảnh + cách đặt ---- */
  const DO_VAT = [
    { ten: 'Ghế bành', z: 'san', vien: [[212,660],[250,612],[300,590],[345,578],[430,576],[492,578],[498,600],[492,612],[560,680],[582,700],[580,736],[562,790],[558,822],[542,832],[522,870],[502,886],[500,962],[476,962],[470,892],[302,892],[299,962],[270,962],[264,890],[240,872],[236,820],[230,760],[214,702]] },
    { ten: 'Bàn trà', z: 'san', vien: [[704,578],[718,548],[760,543],[800,546],[820,568],[817,600],[792,626],[852,640],[884,700],[890,760],[866,792],[860,800],[860,896],[842,922],[792,934],[740,932],[700,917],[686,890],[686,802],[666,786],[656,750],[666,690],[690,650],[738,630],[712,606]] },
    { ten: 'Bàn làm việc', z: 'san', va: 'hang', vien: [[595,522],[597,503],[640,499],[683,496],[685,436],[699,425],[763,425],[775,438],[777,429],[889,429],[889,488],[903,494],[906,520],[882,528],[882,678],[595,678]] },
    { ten: 'Cây trái', z: 6.0, vien: [[500,420],[528,382],[570,374],[602,392],[618,420],[608,460],[588,490],[586,515],[584,592],[538,592],[534,515],[528,490],[503,456]] },
    { ten: 'Cây phải', z: 4.5, vien: [[893,472],[912,440],[958,412],[984,382],[1022,382],[1014,418],[1062,430],[1044,460],[1012,490],[994,528],[992,566],[994,646],[952,652],[916,642],[916,568],[904,532],[893,502]] },
    { ten: 'Sofa', zx: 2.9, khoi: 'sofa', vien: [[924,704],[926,650],[958,614],[984,598],[984,540],[1000,527],[1108,529],[1114,544],[1200,578],[1226,598],[1282,600],[1420,666],[1448,688],[1448,1086],[1138,1086],[1118,1032],[1020,932],[1000,872],[996,844],[984,844],[984,802],[960,762],[940,722]] },
  ];

  /* sofa dựng thành khối chữ L (mặt trước, mặt ngồi, tựa lưng, đỉnh tựa, đầu xa) để xoay vẫn có độ dày */
  const SX = 0.65, SL = 1.15, YN = HD - 0.42, YT = HD - 0.85, SZ0 = 0.4, SZ1 = 4.3;
  const KHOI = {
    sofa: [
      [[SX, YN, SZ0], [0, 0, SZ1 - SZ0], [0, HD + 0.06 - YN, 0]],
      [[SX, YN, SZ0], [0, 0, SZ1 - SZ0], [SL - SX, 0, 0]],
      [[SL, YT, SZ0], [0, 0, SZ1 - SZ0], [0, YN - YT, 0]],
      [[SL, YT, SZ0], [0, 0, SZ1 - SZ0], [XR - SL, 0, 0]],
      [[SX, YT - 0.25, SZ1], [XR - SX, 0, 0], [0, HD - YT + 0.25, 0]],
    ],
  };

  /* mặt đầu tiên mà tia từ máy ảnh qua điểm ảnh (u,v) chạm vào */
  function trungMat(mats, u, v) {
    const d = [(u - CX) / F, (v - CY) / F, 1];
    let tot = -1, tMin = 1e9;
    mats.forEach(([O, A, B], i) => {
      const n = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]];
      const nd = n[0] * d[0] + n[1] * d[1] + n[2] * d[2]; if (Math.abs(nd) < 1e-9) return;
      const t = (n[0] * O[0] + n[1] * O[1] + n[2] * O[2]) / nd; if (t <= 0 || t >= tMin) return;
      const P = [d[0] * t - O[0], d[1] * t - O[1], d[2] * t - O[2]];
      const aa = A[0] * A[0] + A[1] * A[1] + A[2] * A[2], bb = B[0] * B[0] + B[1] * B[1] + B[2] * B[2];
      const s1 = (P[0] * A[0] + P[1] * A[1] + P[2] * A[2]) / aa, s2 = (P[0] * B[0] + P[1] * B[1] + P[2] * B[2]) / bb;
      if (s1 < -0.002 || s1 > 1.002 || s2 < -0.002 || s2 > 1.002) return;
      tMin = t; tot = i;
    });
    return tot;
  }

  const CSS = `
.a3-room{position:relative;width:100%;height:100%;overflow:hidden;background:#141518;cursor:grab;touch-action:none;user-select:none;font-family:"Segoe UI",Arial,sans-serif}
.a3-room:active{cursor:grabbing}
.a3-co{position:absolute;left:0;top:0;width:${IW}px;height:${IH}px;transform-origin:0 0}
.a3-khung{position:absolute;inset:0;overflow:hidden;perspective:${F}px;perspective-origin:${CX}px ${CY}px;background:#d9d2c6}
.a3-goc{position:absolute;left:${CX}px;top:${CY}px;width:0;height:0;transform-style:preserve-3d}
.a3-goc canvas{position:absolute;left:0;top:0;transform-origin:0 0;display:block}
.a3-bar{position:absolute;top:8px;left:8px;right:8px;z-index:5;display:flex;gap:6px;align-items:center;overflow-x:auto;scrollbar-width:none;padding:6px 8px;border-radius:10px;background:rgba(20,22,24,.72)}
.a3-bar::-webkit-scrollbar{display:none}
.a3-bar button{flex:none;white-space:nowrap;font:600 12px "Segoe UI",Arial,sans-serif;color:#eee;background:transparent;border:1px solid rgba(255,255,255,.3);border-radius:6px;padding:6px 9px;cursor:pointer}
.a3-bar button.on,.a3-bar button:hover{background:#8a5a3a;border-color:#8a5a3a}
.a3-note{position:absolute;bottom:8px;left:50%;transform:translateX(-50%);max-width:calc(100% - 16px);overflow:hidden;text-overflow:ellipsis;font-size:12px;color:#eee;white-space:nowrap;pointer-events:none;background:rgba(20,22,24,.6);padding:4px 10px;border-radius:12px}
.a3-cho{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#ddd;font-size:14px}
body.shot .a3-bar,body.shot .a3-note{display:none}`;

  const GOC_XEM = [['Góc ảnh gốc', 0, 0, 0], ['Nhìn từ bên trái', 15, 1, 0.1], ['Nhìn từ bên phải', -10, 1, 0.1], ['Lại gần', 0, 2, 0.45], ['Nhìn từ trên cao', 4, 6, 0.05]];

  /* ---------- tiện ích ---------- */
  const chieu = (X, Y, Z) => [CX + F * X / Z, CY + F * Y / Z];

  function veDuongVien(ctx, vien, dx, dy) {
    ctx.beginPath(); vien.forEach(([x, y], i) => i ? ctx.lineTo(x - dx, y - dy) : ctx.moveTo(x - dx, y - dy)); ctx.closePath();
  }

  /* vá chỗ trống: buf = [r,g,b,w] (rgb đã nhân w) */
  function pullPush(buf, w, h) {
    const tang = [{ b: buf, w, h }];
    while (tang[tang.length - 1].w > 1 || tang[tang.length - 1].h > 1) {
      const t = tang[tang.length - 1], nw = Math.max(1, Math.ceil(t.w / 2)), nh = Math.max(1, Math.ceil(t.h / 2)), nb = new Float32Array(nw * nh * 4);
      for (let y = 0; y < nh; y++) for (let x = 0; x < nw; x++) {
        let r = 0, g = 0, bb = 0, ww = 0;
        for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
          const sx = 2 * x + i, sy = 2 * y + j; if (sx >= t.w || sy >= t.h) continue;
          const k = (sy * t.w + sx) * 4; r += t.b[k]; g += t.b[k + 1]; bb += t.b[k + 2]; ww += t.b[k + 3];
        }
        const k = (y * nw + x) * 4;
        if (ww > 0) { const s = Math.min(1, ww) / ww; nb[k] = r * s; nb[k + 1] = g * s; nb[k + 2] = bb * s; nb[k + 3] = Math.min(1, ww); }
      }
      tang.push({ b: nb, w: nw, h: nh });
    }
    const dinh = tang[tang.length - 1].b; if (dinh[3] > 0) { const s = 1 / dinh[3]; dinh[0] *= s; dinh[1] *= s; dinh[2] *= s; dinh[3] = 1; }
    for (let l = tang.length - 2; l >= 0; l--) {
      const t = tang[l], c = tang[l + 1];
      for (let y = 0; y < t.h; y++) for (let x = 0; x < t.w; x++) {
        const k = (y * t.w + x) * 4, wf = t.b[k + 3]; if (wf >= 1) continue;
        let fx = (x + 0.5) / 2 - 0.5, fy = (y + 0.5) / 2 - 0.5;
        fx = Math.max(0, Math.min(c.w - 1, fx)); fy = Math.max(0, Math.min(c.h - 1, fy));
        const x0 = Math.floor(fx), y0 = Math.floor(fy), x1 = Math.min(c.w - 1, x0 + 1), y1 = Math.min(c.h - 1, y0 + 1), ax = fx - x0, ay = fy - y0;
        const a = (y0 * c.w + x0) * 4, b2 = (y0 * c.w + x1) * 4, c2 = (y1 * c.w + x0) * 4, d2 = (y1 * c.w + x1) * 4, m = 1 - wf;
        for (let q = 0; q < 4; q++) {
          const v = (c.b[a + q] * (1 - ax) + c.b[b2 + q] * ax) * (1 - ay) + (c.b[c2 + q] * (1 - ax) + c.b[d2 + q] * ax) * ay;
          t.b[k + q] += m * v;
        }
      }
    }
  }

  /* vá chỗ bị che theo từng hàng ngang (giữ được sọc ngang của bàn) */
  function vaHang(b, w, h) {
    for (let y = 0; y < h; y++) {
      let trai = -1;
      for (let x = 0; x <= w; x++) {
        const ok = x < w && b[(y * w + x) * 4 + 3] > 0;
        if (!ok) continue;
        if (trai >= 0 && x - trai > 1) {
          const a = (y * w + trai) * 4, c = (y * w + x) * 4;
          for (let k = trai + 1; k < x; k++) { const t = (k - trai) / (x - trai), o = (y * w + k) * 4; for (let q = 0; q < 3; q++) b[o + q] = b[a + q] * (1 - t) + b[c + q] * t; b[o + 3] = 1; }
        }
        trai = x;
      }
    }
  }

  /* chiếu ngược một mặt phẳng (O + s·A + t·B) về ảnh để lấy màu */
  function dungMat(anh, che, O, A, B, w, h, kieu, cheTruoc, va) {
    const px = anh.data, out = new Float32Array(w * h * 4), la = kieu === 'the' ? new Float32Array(w * h) : null;
    for (let j = 0; j < h; j++) {
      const t = (j + 0.5) / h;
      for (let i = 0; i < w; i++) {
        const s = (i + 0.5) / w;
        const X = O[0] + s * A[0] + t * B[0], Y = O[1] + s * A[1] + t * B[1], Z = O[2] + s * A[2] + t * B[2];
        if (Z < 0.05) continue;
        const u = CX + F * X / Z - 0.5, v = CY + F * Y / Z - 0.5;
        if (u < 0 || v < 0 || u > IW - 1.001 || v > IH - 1.001) continue;
        const x0 = u | 0, y0 = v | 0, ax = u - x0, ay = v - y0, k0 = y0 * IW + x0, o = (j * w + i) * 4;
        if (kieu === 'nen') { if (che[k0] || che[k0 + 1] || che[k0 + IW] || che[k0 + IW + 1]) continue; }
        else {
          const al = ((che[k0] * (1 - ax) + che[k0 + 1] * ax) * (1 - ay) + (che[k0 + IW] * (1 - ax) + che[k0 + IW + 1] * ax) * ay) / 255;
          la[j * w + i] = al;
          if (al <= 0.5 || cheTruoc[k0] || cheTruoc[k0 + 1] || cheTruoc[k0 + IW] || cheTruoc[k0 + IW + 1]) continue;
        }
        const a = k0 * 4, b = a + 4, c = a + IW * 4, d = c + 4;
        for (let q = 0; q < 3; q++) out[o + q] = (px[a + q] * (1 - ax) + px[b + q] * ax) * (1 - ay) + (px[c + q] * (1 - ax) + px[d + q] * ax) * ay;
        out[o + 3] = 1;
      }
    }
    if (va === 'hang') vaHang(out, w, h);
    pullPush(out, w, h);
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const cx = cv.getContext('2d'), id = cx.createImageData(w, h), d8 = id.data;
    for (let k = 0; k < w * h; k++) {
      const ww = out[k * 4 + 3], s = ww > 0 ? 1 / ww : 0;
      d8[k * 4] = out[k * 4] * s; d8[k * 4 + 1] = out[k * 4 + 1] * s; d8[k * 4 + 2] = out[k * 4 + 2] * s;
      d8[k * 4 + 3] = la ? Math.round(la[k] * 255) : 255;
    }
    cx.putImageData(id, 0, 0);
    return cv;
  }

  /* đặt tấm canvas vào không gian: P = O + s·A + t·B (mét) → CSS */
  function datMat(cv, O, A, B) {
    const cw = Math.hypot(A[0], A[1], A[2]) * M, ch = Math.hypot(B[0], B[1], B[2]) * M;
    const a = [A[0] * M / cw, A[1] * M / cw, -A[2] * M / cw], b = [B[0] * M / ch, B[1] * M / ch, -B[2] * M / ch];
    let n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; const ln = Math.hypot(...n) || 1; n = n.map(v => v / ln);
    const o = [O[0] * M, O[1] * M, (D - O[2]) * M];
    cv.style.width = cw.toFixed(2) + 'px'; cv.style.height = ch.toFixed(2) + 'px';
    cv.style.transform = `matrix3d(${[...a, 0, ...b, 0, ...n, 0, ...o, 1].map(v => +v.toFixed(5)).join(',')})`;
    return cv;
  }

  function taiAnh(src) {
    return new Promise((ok, loi) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => loi(new Error('Không tải được ảnh gốc văn phòng')); im.src = src; });
  }

  /* ---------- dựng toàn bộ ---------- */
  async function dung(goc, dienThoai) {
    const im = await taiAnh(window.VP_ANH_GOC || 'van-phong/van-phong-goc.webp');
    const c0 = document.createElement('canvas'); c0.width = IW; c0.height = IH;
    const g0 = c0.getContext('2d'); g0.drawImage(im, 0, 0, IW, IH);
    const anh = g0.getImageData(0, 0, IW, IH);
    const nghi = () => new Promise(r => setTimeout(r, 0));

    /* mặt nạ: mọi đồ vật (nới rộng 5px) để vá nền phía sau */
    const cm = document.createElement('canvas'); cm.width = IW; cm.height = IH;
    const gm = cm.getContext('2d'); gm.fillStyle = gm.strokeStyle = '#fff'; gm.lineWidth = 16; gm.lineJoin = 'round';
    DO_VAT.forEach(o => { veDuongVien(gm, o.vien, 0, 0); gm.fill(); gm.stroke(); });
    const mdat = gm.getImageData(0, 0, IW, IH).data, cheNen = new Uint8Array(IW * IH);
    for (let k = 0; k < IW * IH; k++) cheNen[k] = mdat[k * 4 + 3] > 0 ? 1 : 0;

    const R = dienThoai ? 120 : 210, RH = dienThoai ? 110 : 170, DZ = D - ZG;
    const MAT = [
      ['hau', [XL, -HT, D], [RONG, 0, 0], [0, CAO, 0], RH],
      ['san', [XL, HD, ZG], [RONG, 0, 0], [0, 0, DZ], R],
      ['tran', [XL, -HT, ZG], [RONG, 0, 0], [0, 0, DZ], R * 0.6],
      ['trai', [XL, -HT, ZG], [0, 0, DZ], [0, CAO, 0], R],
      ['phai', [XR, -HT, ZG], [0, 0, DZ], [0, CAO, 0], R],
    ];
    for (const [ten, O, A, B, r] of MAT) {
      const w = Math.round(Math.hypot(...A) * r), h = Math.round(Math.hypot(...B) * r);
      const cv = dungMat(anh, cheNen, O, A, B, w, h, 'nen'); cv.dataset.mat = ten;
      goc.appendChild(datMat(cv, O, A, B)); await nghi();
    }

    /* các tấm đồ vật: tính độ sâu, vật ở xa bị vật gần che thì phần bị che được vá màu */
    const tl = dienThoai ? 0.7 : 1;
    const ds = DO_VAT.map(o => {
      const ys = o.vien.map(p => p[1]);
      const z = o.z === 'san' ? F * HD / (Math.max(...ys) - CY) - 0.01 : o.z;
      return Object.assign({}, o, { z: o.khoi ? null : z, zs: o.khoi ? o.zx : z });
    });
    const matNa = (list, net) => {
      const c = document.createElement('canvas'); c.width = IW; c.height = IH;
      const g = c.getContext('2d'); g.fillStyle = g.strokeStyle = '#fff'; g.lineWidth = net || 0.01; g.lineJoin = 'round';
      list.forEach(o => { veDuongVien(g, o.vien, 0, 0); g.fill(); if (net) g.stroke(); });
      const d = g.getImageData(0, 0, IW, IH).data, m = new Uint8Array(IW * IH);
      for (let k = 0; k < IW * IH; k++) m[k] = d[k * 4 + 3];
      return m;
    };
    const tam = async (o, che, cheTruoc, O, A, B, w, h) => {
      const cv = dungMat(anh, che, O, A, B, w, h, 'the', cheTruoc, o.va); cv.dataset.vat = o.ten;
      goc.appendChild(datMat(cv, O, A, B)); await nghi();
    };
    for (const o of ds) {
      const xs = o.vien.map(p => p[0]), ys = o.vien.map(p => p[1]);
      const u0 = Math.max(0, Math.min(...xs) - 2), u1 = Math.min(IW, Math.max(...xs) + 2), v0 = Math.max(0, Math.min(...ys) - 2), v1 = Math.min(IH, Math.max(...ys) + 2);
      const che = matNa([o]), cheTruoc = matNa(ds.filter(p => p !== o && p.zs < o.zs), 4);
      if (o.khoi) {
        /* chia điểm ảnh của vật cho từng mặt của khối */
        const mats = KHOI[o.khoi], thuoc = new Int8Array(IW * IH).fill(-1);
        for (let v = Math.floor(v0); v < v1; v++) for (let u = Math.floor(u0); u < u1; u++) {
          const k = v * IW + u; if (!che[k]) continue;
          let m = trungMat(mats, u + 0.5, v + 0.5); if (m < 0) m = 0; thuoc[k] = m;
        }
        for (let i = 0; i < mats.length; i++) {
          const [O, A, B] = mats[i], cm = new Uint8Array(IW * IH);
          let co = false;
          for (let v = Math.max(1, Math.floor(v0)); v < Math.min(IH - 1, v1); v++) for (let u = Math.max(1, Math.floor(u0)); u < Math.min(IW - 1, u1); u++) {
            const k = v * IW + u; if (!che[k]) continue;
            if (thuoc[k] === i || thuoc[k - 1] === i || thuoc[k + 1] === i || thuoc[k - IW] === i || thuoc[k + IW] === i) { cm[k] = che[k]; co = true; }
          }
          if (!co) continue;
          const r = (dienThoai ? 170 : 260);
          await tam(o, cm, cheTruoc, O, A, B, Math.max(2, Math.round(Math.hypot(...A) * r)), Math.max(2, Math.round(Math.hypot(...B) * r)));
        }
        continue;
      }
      const z = o.z;
      await tam(o, che, cheTruoc, [(u0 - CX) * z / F, (v0 - CY) * z / F, z], [(u1 - u0) * z / F, 0, 0], [0, (v1 - v0) * z / F, 0], Math.round((u1 - u0) * tl), Math.round((v1 - v0) * tl));
    }
  }

  function mount(room) {
    if (!document.getElementById('a3-css')) { const st = document.createElement('style'); st.id = 'a3-css'; st.textContent = CSS; document.head.appendChild(st); }
    room.classList.add('a3-room');
    room.innerHTML = `<div class="a3-bar">${GOC_XEM.map((v, i) => `<button type="button" data-v="${i}" class="${i ? '' : 'on'}">${v[0]}</button>`).join('')}</div>
      <div class="a3-co"><div class="a3-khung"><div class="a3-goc"></div></div></div>
      <div class="a3-cho">Đang dựng 3D từ ảnh gốc…</div>
      <div class="a3-note">Kéo để xoay · cuộn / chụm 2 ngón để lại gần</div>`;
    const co = room.querySelector('.a3-co'), goc = room.querySelector('.a3-goc'), cho = room.querySelector('.a3-cho');
    const dienThoai = Math.min(screen.width, screen.height) < 820 || !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);

    let yaw = 0, pitch = 0, gan = 0, dich = null, raf = 0, tuChay = true;
    const GH = { yTrai: 16, yPhai: -10, pUp: 7, pDn: -6, gan: 0.5 };
    function apply() {
      yaw = Math.max(GH.yPhai, Math.min(GH.yTrai, yaw)); pitch = Math.max(GH.pDn, Math.min(GH.pUp, pitch)); gan = Math.max(0, Math.min(GH.gan, gan));
      const zp = (D - ZP) * M;
      goc.style.transform = `translate3d(0,0,${(gan * M).toFixed(2)}px) translate3d(0,0,${zp.toFixed(2)}px) rotateX(${(-pitch).toFixed(3)}deg) rotateY(${yaw.toFixed(3)}deg) translate3d(0,0,${(-zp).toFixed(2)}px)`;
    }
    function fit() {
      const w = room.clientWidth || innerWidth, h = room.clientHeight || innerHeight, k = Math.min(w / IW, h / IH);
      co.style.transform = `translate(${((w - IW * k) / 2).toFixed(1)}px,${((h - IH * k) / 2).toFixed(1)}px) scale(${k.toFixed(5)})`;
    }
    function bay(t, nhanh) {
      cancelAnimationFrame(raf); tuChay = false;
      const [, y2, p2, g2] = GOC_XEM[t], y1 = yaw, p1 = pitch, g1 = gan, t0 = performance.now(), T = nhanh ? 1 : 900;
      room.querySelectorAll('.a3-bar button').forEach((b, i) => b.classList.toggle('on', i === t));
      const buoc = now => { const x = Math.min(1, (now - t0) / T), e = x < .5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2;
        yaw = y1 + (y2 - y1) * e; pitch = p1 + (p2 - p1) * e; gan = g1 + (g2 - g1) * e; apply(); if (x < 1) raf = requestAnimationFrame(buoc); };
      raf = requestAnimationFrame(buoc);
    }
    /* lắc nhẹ lúc mở để thấy là 3D */
    function lacMo() {
      const t0 = performance.now();
      const buoc = now => { if (!tuChay) return; const x = (now - t0) / 5200; if (x >= 1) { yaw = 0; apply(); return; }
        yaw = Math.sin(x * Math.PI * 2) * 10 * Math.sin(x * Math.PI); pitch = Math.sin(x * Math.PI) * 2; apply(); raf = requestAnimationFrame(buoc); };
      raf = requestAnimationFrame(buoc);
    }
    room.querySelector('.a3-bar').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) bay(+b.dataset.v); });

    const ngon = new Map(); let keo = null, chum = null;
    const thoiTuChay = () => { tuChay = false; cancelAnimationFrame(raf); room.querySelectorAll('.a3-bar button').forEach(b => b.classList.remove('on')); };
    room.addEventListener('pointerdown', e => {
      if (e.target.closest('.a3-bar')) return; thoiTuChay();
      ngon.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (ngon.size === 1) keo = { x: e.clientX, y: e.clientY, yaw, pitch };
      else if (ngon.size === 2) { const [a, b] = [...ngon.values()]; chum = { d: Math.hypot(a.x - b.x, a.y - b.y), gan }; keo = null; }
    });
    addEventListener('pointermove', e => {
      if (!ngon.has(e.pointerId)) return; ngon.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const s = 60 / Math.max(300, room.clientWidth);
      if (chum && ngon.size >= 2) { const [a, b] = [...ngon.values()]; gan = chum.gan + (Math.hypot(a.x - b.x, a.y - b.y) - chum.d) / 400; apply(); }
      else if (keo) { yaw = keo.yaw + (e.clientX - keo.x) * s; pitch = keo.pitch - (e.clientY - keo.y) * s * 0.6; apply(); }
    });
    const tha = e => { ngon.delete(e.pointerId); if (ngon.size < 2) chum = null; if (!ngon.size) keo = null; };
    addEventListener('pointerup', tha); addEventListener('pointercancel', tha);
    room.addEventListener('wheel', e => { e.preventDefault(); thoiTuChay(); gan -= e.deltaY * 0.0012; apply(); }, { passive: false });
    if (window.ResizeObserver) new ResizeObserver(fit).observe(room); else addEventListener('resize', fit);

    fit(); apply();
    const xong = dung(goc, dienThoai).then(() => { cho.remove(); }, err => { cho.textContent = err.message; throw err; });
    return {
      xong, fit,
      setView(i, nhanh) { bay(i, nhanh); },
      setGoc(y, p, g) { thoiTuChay(); yaw = y; pitch = p; gan = g || 0; apply(); },
      lacMo,
    };
  }
  return { mount };
})();
