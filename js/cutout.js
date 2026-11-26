/* =====================================================================
   cutout.js – Tách nền ảnh sản phẩm ngay trong trình duyệt
   Cách làm: lấy màu nền từ mép ảnh, loang từ mép vào để xóa nền,
   bỏ các cụm nhỏ / cụm nằm hẳn ở dải trên (logo), làm mềm mép,
   cắt sát sản phẩm và thu về tối đa 520 px.
   ===================================================================== */
function tachNen(img, opt = {}) {
  const tol = opt.tol ?? 12, bright = !!opt.bright, topCut = opt.topCut ?? 0.19, noCut = !!opt.noCut, maxDim = opt.maxDim || 520;
  const k = Math.min(1, 1400 / Math.max(img.naturalWidth, img.naturalHeight));
  const W = Math.max(1, Math.round(img.naturalWidth * k)), H = Math.max(1, Math.round(img.naturalHeight * k)), N = W * H;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, W, H);
  const id = g.getImageData(0, 0, W, H), d = id.data;
  const a = new Uint8Array(N);

  if (noCut) {
    for (let i = 0; i < N; i++) a[i] = d[i * 4 + 3] > 10 ? 255 : 0;
  } else {
    // 1. màu nền = trung vị các điểm ở mép ảnh
    const rs = [], gs = [], bs = [];
    const add = i => { rs.push(d[i * 4]); gs.push(d[i * 4 + 1]); bs.push(d[i * 4 + 2]); };
    for (let x = 0; x < W; x += 3) { add(x); add((H - 1) * W + x); }
    for (let y = 0; y < H; y += 3) { add(y * W); add(y * W + W - 1); }
    const med = v => v.sort((p, q) => p - q)[v.length >> 1];
    const br = med(rs), bg = med(gs), bb = med(bs);
    const isBg = i => {
      const r = d[i * 4], gg = d[i * 4 + 1], b = d[i * 4 + 2];
      if (d[i * 4 + 3] < 10) return true;
      if (bright && r >= br - 3 && gg >= bg - 3 && b >= bb - 3 && Math.max(r, gg, b) - Math.min(r, gg, b) <= 6) return true;
      return Math.max(Math.abs(r - br), Math.abs(gg - bg), Math.abs(b - bb)) <= tol;
    };
    // 2. loang nền từ mép
    const m = new Uint8Array(N), q = new Int32Array(N); let qh = 0, qt = 0;
    const seed = i => { if (!m[i] && isBg(i)) { m[i] = 1; q[qt++] = i; } };
    for (let x = 0; x < W; x++) { seed(x); seed((H - 1) * W + x); }
    for (let y = 0; y < H; y++) { seed(y * W); seed(y * W + W - 1); }
    while (qh < qt) {
      const i = q[qh++], x = i % W;
      if (x > 0) seed(i - 1); if (x < W - 1) seed(i + 1); if (i >= W) seed(i - W); if (i < N - W) seed(i + W);
    }
    // 3. tách cụm, bỏ cụm nhỏ và cụm logo ở dải trên
    const lab = new Int32Array(N), st = new Int32Array(N), keep = [false]; let L = 0;
    for (let s = 0; s < N; s++) {
      if (m[s] || lab[s]) continue;
      L++; let sp = 0, cnt = 0, maxY = 0; st[sp++] = s; lab[s] = L;
      while (sp) {
        const i = st[--sp]; cnt++; const x = i % W, y = (i / W) | 0; if (y > maxY) maxY = y;
        if (x > 0 && !m[i - 1] && !lab[i - 1]) { lab[i - 1] = L; st[sp++] = i - 1; }
        if (x < W - 1 && !m[i + 1] && !lab[i + 1]) { lab[i + 1] = L; st[sp++] = i + 1; }
        if (y > 0 && !m[i - W] && !lab[i - W]) { lab[i - W] = L; st[sp++] = i - W; }
        if (y < H - 1 && !m[i + W] && !lab[i + W]) { lab[i + W] = L; st[sp++] = i + W; }
      }
      keep.push(cnt > N * 0.0015 && maxY > topCut * H);
    }
    for (let i = 0; i < N; i++) a[i] = (!m[i] && keep[lab[i]]) ? 255 : 0;
  }

  // 4. làm mềm mép 1px + tìm khung bao
  let x0 = W, y0 = H, x1 = -1, y1 = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x; let v = 0;
    if (a[i]) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      let s = 0, c = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; s += a[yy * W + xx]; c++;
      }
      v = (s / c) | 0;
    }
    d[i * 4 + 3] = Math.round(v * d[i * 4 + 3] / 255);
  }
  if (x1 < 0) return null;
  g.putImageData(id, 0, 0);

  // 5. cắt sát và thu nhỏ
  const pad = 2; x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(W - 1, x1 + pad); y1 = Math.min(H - 1, y1 + pad);
  const cw = x1 - x0 + 1, ch = y1 - y0 + 1;
  // Ảnh lưu dạng WebP (nhẹ, giữ nền trong suốt); quá 230 KB thì thu nhỏ dần để vừa kho dữ liệu
  let dim = maxDim, ketQua;
  do {
    const sc = Math.min(1, dim / Math.max(cw, ch));
    const ow = Math.max(1, Math.round(cw * sc)), oh = Math.max(1, Math.round(ch * sc));
    const out = document.createElement('canvas'); out.width = ow; out.height = oh;
    const og = out.getContext('2d'); og.imageSmoothingQuality = 'high'; og.drawImage(cv, x0, y0, cw, ch, 0, 0, ow, oh);
    let url = out.toDataURL('image/webp', 0.9);
    if (!url.startsWith('data:image/webp')) url = out.toDataURL('image/png');
    ketQua = { img: url, w: ow, h: oh };
    dim = Math.round(dim * 0.8);
  } while (ketQua.img.length > 230000 && dim > 160);
  return ketQua;
}
