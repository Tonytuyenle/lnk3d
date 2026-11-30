/* =====================================================================
   vp-anh3d.js – Bộ dựng 3D từ ảnh chụp thật (dùng chung cho mọi phòng)
   Cách làm: với mỗi cảnh (js/vp-canh.js) đã ước lượng máy ảnh (tâm phối cảnh,
   tiêu cự) và hộp phòng; từng điểm của tường / sàn / trần được chiếu ngược về
   ảnh gốc để lấy màu. Đồ nội thất là tấm cắt theo đường viền hoặc khối nhiều mặt
   đứng đúng độ sâu; chỗ bị che được vá màu (pull-push). Sản phẩm LOCK&KING được
   dựng thành tấm đứng trên mặt kệ.
   Ở góc mặc định, khung 3D trùng khít từng điểm ảnh với ảnh gốc.
   ===================================================================== */
const VPAnh3D = (() => {
  const CSS = `
.a3-room{position:relative;width:100%;height:100%;overflow:hidden;background:#141518;cursor:grab;touch-action:none;user-select:none;font-family:"Segoe UI",Arial,sans-serif}
.a3-room:active{cursor:grabbing}
.a3-co{position:absolute;left:0;top:0;transform-origin:0 0}
.a3-khung{position:absolute;inset:0;overflow:hidden;background:#d9d2c6}
.a3-goc{position:absolute;width:0;height:0;transform-style:preserve-3d}
.a3-goc canvas{position:absolute;left:0;top:0;transform-origin:0 0;display:block}
.a3-bar{position:absolute;top:8px;left:8px;right:8px;z-index:5;display:flex;gap:6px;align-items:center;overflow-x:auto;scrollbar-width:none;padding:6px 8px;border-radius:10px;background:rgba(20,22,24,.72)}
.a3-bar::-webkit-scrollbar{display:none}
.a3-bar button{flex:none;white-space:nowrap;font:600 12px "Segoe UI",Arial,sans-serif;color:#eee;background:transparent;border:1px solid rgba(255,255,255,.3);border-radius:6px;padding:6px 9px;cursor:pointer}
.a3-bar button.on,.a3-bar button:hover{background:#8a5a3a;border-color:#8a5a3a}
.a3-note{position:absolute;bottom:8px;left:50%;transform:translateX(-50%);max-width:calc(100% - 16px);overflow:hidden;text-overflow:ellipsis;font-size:12px;color:#eee;white-space:nowrap;pointer-events:none;background:rgba(20,22,24,.6);padding:4px 10px;border-radius:12px}
.a3-cho{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#eee;font-size:14px;background:rgba(20,22,24,.55);z-index:4}
.a3-cho[hidden]{display:none}
body.shot .a3-bar,body.shot .a3-note{display:none}`;

  /* ---------- tiện ích chung ---------- */
  function veDuongVien(ctx, vien) {
    ctx.beginPath(); vien.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath();
  }
  const taiAnh = src => new Promise((ok, loi) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => loi(new Error('Không tải được ảnh ' + String(src).slice(0, 60))); im.src = src; });
  const nguonAnh = p => (window.VP_ANH && VP_ANH[p]) || p;
  const nghi = () => new Promise(r => setTimeout(r, 0));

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
        for (let q = 0; q < 4; q++) t.b[k + q] += m * ((c.b[a + q] * (1 - ax) + c.b[b2 + q] * ax) * (1 - ay) + (c.b[c2 + q] * (1 - ax) + c.b[d2 + q] * ax) * ay);
      }
    }
  }

  /* vá chỗ bị che theo từng hàng ngang (giữ được sọc ngang) */
  function vaHang(b, w, h) {
    for (let y = 0; y < h; y++) {
      let trai = -1;
      for (let x = 0; x < w; x++) {
        if (!(b[(y * w + x) * 4 + 3] > 0)) continue;
        if (trai >= 0 && x - trai > 1) {
          const a = (y * w + trai) * 4, c = (y * w + x) * 4;
          for (let k = trai + 1; k < x; k++) { const t = (k - trai) / (x - trai), o = (y * w + k) * 4; for (let q = 0; q < 3; q++) b[o + q] = b[a + q] * (1 - t) + b[c + q] * t; b[o + 3] = 1; }
        }
        trai = x;
      }
    }
  }

  /* ---------- một cảnh: máy ảnh + hàm chiếu ---------- */
  function MayAnh(cfg) {
    const { IW, IH, CX, CY, F } = cfg.cam, { D } = cfg.phong, M = F / D;

    /* mặt đầu tiên mà tia qua điểm ảnh (u,v) chạm vào */
    function trungMat(mats, u, v) {
      const d = [(u - CX) / F, (v - CY) / F, 1];
      let tot = -1, tMin = 1e9;
      mats.forEach(({ O, A, B }, i) => {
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

    /* chiếu ngược mặt phẳng (O + s·A + t·B) về ảnh để lấy màu.
       kieu 'nen': che = mặt nạ vật (bỏ qua, vá lại); 'the': che = độ trong của tấm; dac: tấm đặc (vá cả alpha) */
    function dungMat(anh, che, O, A, B, w, h, kieu, cheTruoc, va, dac) {
      const px = anh.data, out = new Float32Array(w * h * 4), la = kieu === 'the' && !dac ? new Float32Array(w * h) : null;
      for (let j = 0; j < h; j++) {
        const t = (j + 0.5) / h;
        for (let i = 0; i < w; i++) {
          const s = (i + 0.5) / w;
          const X = O[0] + s * A[0] + t * B[0], Y = O[1] + s * A[1] + t * B[1], Z = O[2] + s * A[2] + t * B[2];
          if (Z < 0.05) continue;
          const u = CX + F * X / Z - 0.5, v = CY + F * Y / Z - 0.5;
          if (u < 0 || v < 0 || u > IW - 1.001 || v > IH - 1.001) continue;
          const x0 = u | 0, y0 = v | 0, ax = u - x0, ay = v - y0, k0 = y0 * IW + x0, o = (j * w + i) * 4;
          if (kieu === 'nen') { if (che && (che[k0] || che[k0 + 1] || che[k0 + IW] || che[k0 + IW + 1])) continue; }
          else {
            const al = ((che[k0] * (1 - ax) + che[k0 + 1] * ax) * (1 - ay) + (che[k0 + IW] * (1 - ax) + che[k0 + IW + 1] * ax) * ay) / 255;
            if (la) la[j * w + i] = al;
            if (al <= 0.5 || (cheTruoc && (cheTruoc[k0] || cheTruoc[k0 + 1] || cheTruoc[k0 + IW] || cheTruoc[k0 + IW + 1]))) continue;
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

    async function docAnh(p) {
      const im = await taiAnh(nguonAnh(p));
      const c = document.createElement('canvas'); c.width = IW; c.height = IH;
      const g = c.getContext('2d'); g.drawImage(im, 0, 0, IW, IH);
      return g.getImageData(0, 0, IW, IH);
    }
    function matNa(list, net) {
      const c = document.createElement('canvas'); c.width = IW; c.height = IH;
      const g = c.getContext('2d'); g.fillStyle = g.strokeStyle = '#fff'; g.lineWidth = net || 0.01; g.lineJoin = 'round';
      list.forEach(o => { veDuongVien(g, o.vien); g.fill(); if (net) g.stroke(); });
      const d = g.getImageData(0, 0, IW, IH).data, m = new Uint8Array(IW * IH);
      for (let k = 0; k < IW * IH; k++) m[k] = d[k * 4 + 3];
      return m;
    }

    /* dựng phòng + đồ vật vào khối goc */
    async function dung(goc, dienThoai) {
      const { HD, HT, XL, XR, ZG } = cfg.phong, CAO = HD + HT, RONG = XR - XL, DZ = D - ZG;
      const cache = {};
      const anhCua = async p => cache[p] || (cache[p] = await docAnh(p));
      const anhNen = await anhCua(cfg.anhNen || cfg.anh);

      const ds = (cfg.doVat || []).map(o => {
        const ys = o.vien.map(p => p[1]);
        const z = o.z === 'san' ? F * HD / (Math.max(...ys) - CY) - 0.01 : o.z;
        return Object.assign({}, o, { z: o.khoi ? null : z, zs: o.khoi ? o.zx : z });
      });
      /* nền bỏ qua các vật lấy từ chính ảnh nền; vật lấy từ ảnh khác thì nền đã sạch sẵn */
      const tuNen = ds.filter(o => !o.anh || o.anh === (cfg.anhNen || cfg.anh));
      const cheNen = tuNen.length ? matNa(tuNen, 16).map(v => v ? 1 : 0) : null;

      const R = dienThoai ? 120 : 210, RH = dienThoai ? 110 : 170;
      const MAT = [
        ['hau', [XL, -HT, D], [RONG, 0, 0], [0, CAO, 0], RH],
        ['san', [XL, HD, ZG], [RONG, 0, 0], [0, 0, DZ], R],
        ['tran', [XL, -HT, ZG], [RONG, 0, 0], [0, 0, DZ], R * 0.6],
        ['trai', [XL, -HT, ZG], [0, 0, DZ], [0, CAO, 0], R],
        ['phai', [XR, -HT, ZG], [0, 0, DZ], [0, CAO, 0], R],
      ];
      for (const [ten, O, A, B, r] of MAT) {
        const w = Math.round(Math.hypot(...A) * r), h = Math.round(Math.hypot(...B) * r);
        const cv = dungMat(anhNen, cheNen, O, A, B, w, h, 'nen'); cv.dataset.mat = ten;
        goc.appendChild(datMat(cv, O, A, B)); await nghi();
      }

      const tl = dienThoai ? 0.7 : 1;
      for (const o of ds) {
        const anh = await anhCua(o.anh || cfg.anhNen || cfg.anh);
        const xs = o.vien.map(p => p[0]), ys = o.vien.map(p => p[1]);
        const u0 = Math.max(0, Math.min(...xs) - 2), u1 = Math.min(IW, Math.max(...xs) + 2), v0 = Math.max(0, Math.min(...ys) - 2), v1 = Math.min(IH, Math.max(...ys) + 2);
        const che = matNa([o]), cheTruoc = matNa(ds.filter(p => p !== o && p.zs < o.zs), 4);
        const tam = (cm, O, A, B, w, h, mat) => {
          let cv;
          if (mat && mat.mau) { cv = document.createElement('canvas'); cv.width = 8; cv.height = 8; const g = cv.getContext('2d'); g.fillStyle = mat.mau; g.fillRect(0, 0, 8, 8); }
          else cv = dungMat(anh, cm, O, A, B, w, h, 'the', cheTruoc, o.va, mat && mat.dac);
          cv.dataset.vat = o.ten; goc.appendChild(datMat(cv, O, A, B));
        };
        if (o.khoi) {
          /* chia điểm ảnh của vật cho từng mặt của khối */
          const mats = o.khoi, thuoc = new Int8Array(IW * IH).fill(-1);
          for (let v = Math.floor(v0); v < v1; v++) for (let u = Math.floor(u0); u < u1; u++) {
            const k = v * IW + u; if (!che[k]) continue;
            let m = trungMat(mats, u + 0.5, v + 0.5); if (m < 0) m = 0; thuoc[k] = m;
          }
          for (let i = 0; i < mats.length; i++) {
            const { O, A, B } = mats[i], cm = new Uint8Array(IW * IH);
            let co = false;
            for (let v = Math.max(1, Math.floor(v0)); v < Math.min(IH - 1, v1); v++) for (let u = Math.max(1, Math.floor(u0)); u < Math.min(IW - 1, u1); u++) {
              const k = v * IW + u; if (!che[k]) continue;
              if (thuoc[k] === i || thuoc[k - 1] === i || thuoc[k + 1] === i || thuoc[k - IW] === i || thuoc[k + IW] === i) { cm[k] = che[k]; co = true; }
            }
            if (!co && !mats[i].mau) continue;
            const r = dienThoai ? 170 : 260;
            tam(cm, O, A, B, Math.max(2, Math.round(Math.hypot(...A) * r)), Math.max(2, Math.round(Math.hypot(...B) * r)), mats[i]);
            await nghi();
          }
          continue;
        }
        const z = o.z;
        tam(che, [(u0 - CX) * z / F, (v0 - CY) * z / F, z], [(u1 - u0) * z / F, 0, 0], [0, (v1 - v0) * z / F, 0], Math.round((u1 - u0) * tl), Math.round((v1 - v0) * tl));
        await nghi();
      }
        await datTrangTri(goc, anhCua, dienThoai);
  }

    /* ---------- vật trang trí vẽ sẵn (cây xanh – js/vp-cay.js), đứng trên sàn ---------- */
    async function datTrangTri(goc, anhCua, dienThoai) {
      for (const t of cfg.trangTri || []) {
        if (typeof veCayXanh !== 'function') continue;
        const hm = t.cao, wm = t.rong, pxM = dienThoai ? 300 : 520;
        const cv = veCayXanh(Math.round(wm * pxM), Math.round(hm * pxM), t.hat);
        cv.dataset.vat = t.ten;
        goc.appendChild(datMat(cv, [t.X - wm / 2, cfg.phong.HD - hm, t.Z], [wm, 0, 0], [0, hm, 0]));
        await nghi();
      }
    }

    /* ---------- sản phẩm trên kệ ---------- */
    const RONG_SP = { 'Chảo': 0.50, 'Bộ nồi': 0.62, 'Nồi': 0.42, 'Nồi điện': 0.40, 'Đồ điện': 0.27, 'Bếp từ': 0.44 };
    const catSan = {};
    /* tải ảnh sản phẩm và cắt bỏ viền trong suốt để đáy sản phẩm chạm đúng mặt kệ */
    async function anhSP(p) {
      if (catSan[p.id]) return catSan[p.id];
      const im = await taiAnh(p.img), w = im.naturalWidth || p.w, h = im.naturalHeight || p.h;
      const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
      const d = g.getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = -1, y1 = -1;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 < 0) { x0 = y0 = 0; x1 = w - 1; y1 = h - 1; }
      return (catSan[p.id] = { im, sx: x0, sy: y0, sw: x1 - x0 + 1, sh: y1 - y0 + 1 });
    }
    function tamSanPham(a, wm, hm, toi, dienThoai) {
      const pxM = dienThoai ? 380 : 650, cw = Math.max(8, Math.round(wm * pxM)), ch = Math.max(8, Math.round(hm * pxM)), du = Math.round(ch * 0.07);
      const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch + du;
      const g = cv.getContext('2d');
      /* bóng đổ mềm dưới đáy */
      const gr = g.createRadialGradient(cw / 2, ch, 1, cw / 2, ch, cw * 0.5);
      gr.addColorStop(0, 'rgba(40,25,10,.42)'); gr.addColorStop(1, 'rgba(40,25,10,0)');
      g.save(); g.translate(cw / 2, ch - 1); g.scale(1, 0.11); g.translate(-cw / 2, -ch + 1); g.fillStyle = gr; g.fillRect(0, ch - cw * 0.5, cw, cw); g.restore();
      g.drawImage(a.im, a.sx, a.sy, a.sw, a.sh, 0, 0, cw, ch);
      if (toi) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(60,38,15,${toi})`; g.fillRect(0, 0, cw, ch); }
      return { cv, du: du / pxM };
    }
    async function datSanPham(goc, chon, P, dienThoai) {
      const moi = [];
      for (const ke of cfg.ke || []) {
        const ids = (chon[ke.id] || []).filter(id => P[id]); if (!ids.length) continue;
        const anhs = []; for (const id of ids) anhs.push(await anhSP(P[id]));
        const Yday = (ke.y - CY) * ke.zMep / F, z = ke.z;
        const X0 = (ke.x0 - CX) * z / F, X1 = (ke.x1 - CX) * z / F, rong = X1 - X0;
        const maxH = (ke.y - ke.tran) * z / F * 0.92;
        const kt = ids.map((id, i) => { const w = RONG_SP[P[id].cat] || 0.36; let ww = w, hh = w * anhs[i].sh / anhs[i].sw; if (hh > maxH) { ww *= maxH / hh; hh = maxH; } return [ww, hh]; });
        const tong = kt.reduce((s, k) => s + k[0], 0), k = Math.min(1, rong / (tong * 1.08));
        const khe = (rong - tong * k) / (ids.length + 1);
        let x = X0 + khe;
        for (let i = 0; i < ids.length; i++) {
          const ww = kt[i][0] * k, hh = kt[i][1] * k;
          const { cv, du } = tamSanPham(anhs[i], ww, hh, ke.toi, dienThoai);
          cv.dataset.sp = ids[i]; cv.title = P[ids[i]].name;
          moi.push(datMat(cv, [x, Yday - hh, z], [ww, 0, 0], [0, hh + du, 0]));
          x += ww + khe;
        }
      }
      goc.querySelectorAll('[data-sp]').forEach(e => e.remove());
      moi.forEach(c => goc.appendChild(c));
    }
    return { dung, datSanPham, M, D };
  }

  /* ---------- khung xem + điều khiển ---------- */
  function mount(room) {
    if (!document.getElementById('a3-css')) { const st = document.createElement('style'); st.id = 'a3-css'; st.textContent = CSS; document.head.appendChild(st); }
    room.classList.add('a3-room');
    room.innerHTML = `<div class="a3-bar"></div>
      <div class="a3-co"><div class="a3-khung"><div class="a3-goc"></div></div></div>
      <div class="a3-cho">Đang dựng 3D từ ảnh gốc…</div>
      <div class="a3-note">Kéo để xoay · cuộn / chụm 2 ngón để lại gần</div>`;
    const co = room.querySelector('.a3-co'), khung = room.querySelector('.a3-khung'), cho = room.querySelector('.a3-cho'), bar = room.querySelector('.a3-bar');
    let goc = room.querySelector('.a3-goc');
    const dienThoai = Math.min(screen.width, screen.height) < 820 || !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);

    let cfg = null, may = null, yaw = 0, pitch = 0, gan = 0, raf = 0, tuChay = false, luot = 0;
    const GH = () => cfg.gioiHan;
    function apply() {
      if (!cfg) return;
      const g = GH();
      yaw = Math.max(g.yPhai, Math.min(g.yTrai, yaw)); pitch = Math.max(g.pDn, Math.min(g.pUp, pitch)); gan = Math.max(0, Math.min(g.gan, gan));
      const zp = (may.D - cfg.ZP) * may.M;
      goc.style.transform = `translate3d(0,0,${(gan * may.M).toFixed(2)}px) translate3d(0,0,${zp.toFixed(2)}px) rotateX(${(-pitch).toFixed(3)}deg) rotateY(${yaw.toFixed(3)}deg) translate3d(0,0,${(-zp).toFixed(2)}px)`;
    }
    function fit() {
      if (!cfg) return;
      const { IW, IH } = cfg.cam, w = room.clientWidth || innerWidth, h = room.clientHeight || innerHeight, k = Math.min(w / IW, h / IH);
      co.style.transform = `translate(${((w - IW * k) / 2).toFixed(1)}px,${((h - IH * k) / 2).toFixed(1)}px) scale(${k.toFixed(5)})`;
    }
    function bay(t, nhanh) {
      cancelAnimationFrame(raf); tuChay = false;
      const [, y2, p2, g2] = cfg.gocXem[t], y1 = yaw, p1 = pitch, g1 = gan, t0 = performance.now(), T = nhanh ? 1 : 900;
      bar.querySelectorAll('button').forEach((b, i) => b.classList.toggle('on', i === t));
      const buoc = now => { const x = Math.min(1, (now - t0) / T), e = x < .5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2;
        yaw = y1 + (y2 - y1) * e; pitch = p1 + (p2 - p1) * e; gan = g1 + (g2 - g1) * e; apply(); if (x < 1) raf = requestAnimationFrame(buoc); };
      raf = requestAnimationFrame(buoc);
    }
    /* lắc nhẹ lúc mở để thấy là 3D */
    function lacMo() {
      tuChay = true; const t0 = performance.now();
      const buoc = now => { if (!tuChay) return; const x = (now - t0) / 5200; if (x >= 1) { yaw = 0; pitch = 0; apply(); return; }
        yaw = Math.sin(x * Math.PI * 2) * 10 * Math.sin(x * Math.PI); pitch = Math.sin(x * Math.PI) * 2; apply(); raf = requestAnimationFrame(buoc); };
      raf = requestAnimationFrame(buoc);
    }
    bar.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) bay(+b.dataset.v); });

    const ngon = new Map(); let keo = null, chum = null;
    const thoiTuChay = () => { tuChay = false; cancelAnimationFrame(raf); bar.querySelectorAll('button').forEach(b => b.classList.remove('on')); };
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

    /* nạp một cảnh (dựng lại toàn bộ) */
    async function nap(c, sp) {
      const lan = ++luot;
      cfg = c; may = MayAnh(c);
      const { IW, IH, CX, CY, F } = c.cam;
      co.style.width = IW + 'px'; co.style.height = IH + 'px';
      khung.style.perspective = F + 'px'; khung.style.perspectiveOrigin = `${CX}px ${CY}px`;
      const moi = document.createElement('div'); moi.className = 'a3-goc'; moi.style.left = CX + 'px'; moi.style.top = CY + 'px';
      bar.innerHTML = c.gocXem.map((v, i) => `<button type="button" data-v="${i}" class="${i ? '' : 'on'}">${v[0]}</button>`).join('');
      cho.hidden = false; cho.textContent = 'Đang dựng 3D từ ảnh gốc…';
      try {
        await may.dung(moi, dienThoai);
        if (sp) await may.datSanPham(moi, sp.chon, sp.P, dienThoai);
      } catch (err) { if (lan === luot) cho.textContent = err.message; throw err; }
      if (lan !== luot) return false;
      goc.replaceWith(moi); goc = moi;
      cancelAnimationFrame(raf); yaw = pitch = gan = 0; fit(); apply();
      cho.hidden = true;
      return true;
    }
    return {
      nap, fit, lacMo,
      async datSanPham(chon, P) { if (may) await may.datSanPham(goc, chon, P, dienThoai); },
      setView(i, nhanh) { bay(i, nhanh); },
      setGoc(y, p, g) { thoiTuChay(); yaw = y; pitch = p; gan = g || 0; apply(); },
    };
  }
  return { mount };
})();
