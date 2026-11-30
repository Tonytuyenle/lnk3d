/* =====================================================================
   vp-cay.js – Vẽ cây xanh trang trí (bàng Singapore lá to, chậu gốm trắng)
   Vẽ bằng canvas ở độ phân giải cao nên phóng to vẫn sắc nét; dùng số ngẫu nhiên
   có hạt giống nên lần nào vẽ cũng ra cùng một cây.
   veCayXanh(w, h, hat) → canvas w×h, đáy chậu chạm đáy canvas.
   ===================================================================== */
function veCayXanh(w, h, hat) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const g = cv.getContext('2d');
  let s = (hat || 7) >>> 0;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const tron = (a, b) => a + (b - a) * rnd();

  /* ---- chậu ---- */
  const cw = w * 0.40, cx = w / 2, cTop = h * 0.74, cBot = h * 0.995, rx = cw / 2, ry = cw * 0.11;
  const chau = () => {
    const gr = g.createLinearGradient(cx - rx, 0, cx + rx, 0);
    gr.addColorStop(0, '#b9b1a5'); gr.addColorStop(0.18, '#e6e0d7'); gr.addColorStop(0.42, '#f6f2ec'); gr.addColorStop(0.75, '#d9d2c7'); gr.addColorStop(1, '#a79e91');
    g.fillStyle = gr;
    g.beginPath(); g.moveTo(cx - rx, cTop); g.lineTo(cx - rx * 0.9, cBot - ry * 0.6);
    g.ellipse(cx, cBot - ry * 0.6, rx * 0.9, ry * 0.6, 0, Math.PI, 0, true);
    g.lineTo(cx + rx, cTop); g.closePath(); g.fill();
    /* vân gốm nhẹ */
    g.globalAlpha = 0.06; g.fillStyle = '#5b5145';
    for (let i = 0; i < 260; i++) { const x = tron(cx - rx * 0.92, cx + rx * 0.92), y = tron(cTop + ry, cBot - ry); g.fillRect(x, y, tron(1, 2.5) * w / 600, tron(1, 2.5) * w / 600); }
    g.globalAlpha = 1;
    /* miệng chậu + đất */
    g.fillStyle = '#ece6dc'; g.beginPath(); g.ellipse(cx, cTop, rx, ry, 0, 0, Math.PI * 2); g.fill();
    const gd = g.createRadialGradient(cx, cTop, 1, cx, cTop, rx * 0.9);
    gd.addColorStop(0, '#3d2c1f'); gd.addColorStop(1, '#22170f');
    g.fillStyle = gd; g.beginPath(); g.ellipse(cx, cTop + ry * 0.12, rx * 0.88, ry * 0.72, 0, 0, Math.PI * 2); g.fill();
  };

  /* ---- thân + cành ---- */
  const goc = [cx, cTop + ry * 0.1], dinh = [cx + w * 0.02, h * 0.2];
  const diemThan = t => [goc[0] + (dinh[0] - goc[0]) * t + Math.sin(t * 3.2) * w * 0.018, goc[1] + (dinh[1] - goc[1]) * t];
  const veThan = () => {
    g.lineCap = 'round';
    for (let k = 0; k < 2; k++) {
      g.strokeStyle = k ? '#8a7a62' : '#5b4a36'; g.lineWidth = (k ? 0.012 : 0.026) * w;
      g.beginPath(); for (let t = 0; t <= 1.0001; t += 0.02) { const [x, y] = diemThan(t); t ? g.lineTo(x - (k ? w * 0.004 : 0), y) : g.moveTo(x, y); } g.stroke();
    }
  };

  /* ---- lá bàng Singapore: hình trứng ngược, mép gợn, gân rõ ---- */
  const la = [];
  const nLa = 54;
  for (let i = 0; i < nLa; i++) {
    const t = 0.30 + 0.70 * Math.pow(i / (nLa - 1), 0.8);
    const [bx, by] = diemThan(t);
    const ben = i % 2 ? 1 : -1;
    const tan = 1 - Math.pow((t - 0.62) / 0.4, 2) * 0.45;   /* tán phình ở giữa, thu lại ở ngọn */
    const ang = -Math.PI / 2 + ben * tron(0.45, 1.45) * Math.max(0.35, tan) + tron(-0.2, 0.2);
    const dai = w * tron(0.19, 0.26) * (0.8 + 0.3 * Math.max(0, tan));
    const cuong = w * tron(0.03, 0.15) * Math.max(0.3, tan);
    la.push({ bx: bx + Math.cos(ang) * cuong, by: by + Math.sin(ang) * cuong, ang, dai, rong: dai * tron(0.62, 0.75), sau: rnd(), ben, cuong, x0: bx, y0: by });
  }
  /* lá xa (tối) vẽ trước, lá gần (sáng) vẽ sau */
  la.sort((a, b) => a.sau - b.sau);
  const veLa = L => {
    const { bx, by, ang, dai, rong, sau } = L;
    /* cuống */
    g.strokeStyle = '#4f6b2c'; g.lineWidth = w * 0.006; g.beginPath(); g.moveTo(L.x0, L.y0); g.lineTo(bx, by); g.stroke();
    g.save(); g.translate(bx, by); g.rotate(ang + Math.PI / 2);
    /* hình lá theo trục -y (gốc ở 0, ngọn ở -dai) */
    const p = new Path2D();
    p.moveTo(0, 0);
    p.bezierCurveTo(-rong * 0.18, -dai * 0.10, -rong * 0.62, -dai * 0.45, -rong * 0.52, -dai * 0.80);
    p.bezierCurveTo(-rong * 0.44, -dai * 1.02, -rong * 0.08, -dai * 1.04, 0, -dai * 0.96);
    p.bezierCurveTo(rong * 0.08, -dai * 1.04, rong * 0.44, -dai * 1.02, rong * 0.52, -dai * 0.80);
    p.bezierCurveTo(rong * 0.62, -dai * 0.45, rong * 0.18, -dai * 0.10, 0, 0);
    const toi = 0.55 + 0.45 * sau;
    const gr = g.createLinearGradient(-rong * 0.5, 0, rong * 0.5, -dai);
    const c = (r, gg, b, k) => `rgb(${Math.round(r * k)},${Math.round(gg * k)},${Math.round(b * k)})`;
    gr.addColorStop(0, c(34, 78, 30, toi)); gr.addColorStop(0.55, c(58, 118, 44, toi)); gr.addColorStop(1, c(96, 152, 62, toi));
    g.fillStyle = gr; g.fill(p);
    /* bóng một nửa lá (nếp gấp dọc gân giữa) */
    g.save(); g.clip(p); g.fillStyle = `rgba(10,30,8,${0.22 - 0.1 * sau})`; g.fillRect(L.ben > 0 ? 0 : -rong, -dai * 1.1, rong, dai * 1.2); g.restore();
    /* gân giữa + gân phụ */
    g.strokeStyle = `rgba(214,226,160,${0.55 + 0.3 * sau})`; g.lineWidth = w * 0.0035;
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(rong * 0.04, -dai * 0.5, 0, -dai * 0.93); g.stroke();
    g.lineWidth = w * 0.0016; g.strokeStyle = `rgba(200,220,150,${0.35 + 0.25 * sau})`;
    for (let k = 1; k <= 5; k++) { const y = -dai * (0.12 + k * 0.14), d = rong * (0.36 - Math.abs(k - 3) * 0.03);
      g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(-d * 0.5, y - dai * 0.02, -d, y - dai * 0.09); g.moveTo(0, y); g.quadraticCurveTo(d * 0.5, y - dai * 0.02, d, y - dai * 0.09); g.stroke(); }
    /* viền bóng sáng */
    g.strokeStyle = `rgba(170,210,120,${0.15 + 0.25 * sau})`; g.lineWidth = w * 0.002; g.stroke(p);
    g.restore();
  };

  /* bóng đổ dưới chậu */
  const gb = g.createRadialGradient(cx, cBot - ry * 0.4, 1, cx, cBot - ry * 0.4, rx * 1.5);
  gb.addColorStop(0, 'rgba(40,25,10,.45)'); gb.addColorStop(1, 'rgba(40,25,10,0)');
  g.save(); g.translate(cx, cBot - ry * 0.4); g.scale(1, 0.18); g.translate(-cx, -(cBot - ry * 0.4)); g.fillStyle = gb; g.fillRect(cx - rx * 1.6, cBot - ry * 0.4 - rx * 1.6, rx * 3.2, rx * 3.2); g.restore();

  chau();
  veThan();
  la.forEach(veLa);
  return cv;
}
