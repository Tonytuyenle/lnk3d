/* =====================================================================
   editor.js – Bảng chỉnh sửa bên trái: màu kệ, banner, từng mặt kệ,
   thư viện sản phẩm (thêm sản phẩm mới có tách nền).
   ===================================================================== */
const APP = { designs: [], cur: null, P: {}, tab: 'chung', view: null };
const $ = s => document.querySelector(s);
const escH = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- hộp thông báo / xác nhận / nhập chữ ngay trong trang
   (dùng thay alert/confirm/prompt, vì trang web nhúng không hiện được các hộp đó) ---------- */
function _hop(msg, { nhap = null, huy = true, ok = 'Đồng ý' } = {}) {
  return new Promise(xong => {
    const dlg = $('#dlgMsg'), inp = $('#msgInput');
    $('#msgText').textContent = msg;
    inp.hidden = nhap == null; inp.value = nhap ?? '';
    $('#msgCancel').hidden = !huy; $('#msgOk').textContent = ok;
    const ketThuc = v => { dlg.close(); $('#msgOk').onclick = $('#msgCancel').onclick = dlg.oncancel = null; xong(v); };
    $('#msgOk').onclick = e => { e.preventDefault(); ketThuc(nhap == null ? true : inp.value); };
    $('#msgCancel').onclick = e => { e.preventDefault(); ketThuc(nhap == null ? false : null); };
    dlg.oncancel = e => { e.preventDefault(); ketThuc(nhap == null ? false : null); };
    inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); ketThuc(inp.value); } };
    dlg.showModal(); (nhap == null ? $('#msgOk') : inp).focus();
  });
}
const thongBao = msg => _hop(msg, { huy: false, ok: 'Đã hiểu' });
const hoiXacNhan = (msg, ok = 'Đồng ý') => _hop(msg, { ok });
const hoiNhap = (msg, giaTri) => _hop(msg, { nhap: giaTri, ok: 'Lưu' });

/* ---------- đọc / ghi theo đường dẫn "banner.eyebrow", "faces.pots.rows.0" ---------- */
function getPath(o, p) { return p.split('.').reduce((a, k) => a == null ? a : a[k], o); }
function setPath(o, p, v) { const ks = p.split('.'), last = ks.pop(); const t = ks.reduce((a, k) => { if (a[k] == null) a[k] = {}; return a[k]; }, o); t[last] = v; }

/* ---------- vẽ lại + tự lưu ---------- */
let _tVe = 0, _tLuu = 0;
function daSua() {
  APP.cur.updated = Date.now();
  clearTimeout(_tVe); _tVe = setTimeout(veLai, 120);
  clearTimeout(_tLuu); $('#status').textContent = 'Đang lưu…';
  _tLuu = setTimeout(async () => {
    try { await Kho.luu('designs', APP.cur); $('#status').textContent = 'Đã lưu lúc ' + new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }); }
    catch (e) { $('#status').textContent = Kho.cloud ? 'Không lưu được – bạn có thể chỉ có quyền xem' : 'Không lưu được – hãy dùng nút Sao lưu'; }
    veDanhSachThietKe();
  }, 500);
}
function veLai() { APP.view.render(APP.cur, APP.P, LOGO); }

/* ---------- danh sách thiết kế ---------- */
function veDanhSachThietKe() {
  const sel = $('#designSel');
  const ds = [...APP.designs].sort((a, b) => b.updated - a.updated);
  sel.innerHTML = ds.map(d => `<option value="${d.id}" ${d.id === APP.cur.id ? 'selected' : ''}>${escH(d.name)}</option>`).join('');
}

/* ---------- chọn sản phẩm ---------- */
function nhomSanPham() {
  const g = {};
  Object.values(APP.P).forEach(p => { const c = p.cat || 'Khác'; (g[c] = g[c] || []).push(p); });
  Object.values(g).forEach(a => a.sort((x, y) => x.name.localeCompare(y.name, 'vi')));
  return g;
}
function luaChonSP(selected, rong) {
  const g = nhomSanPham();
  return (rong ? `<option value="">${rong}</option>` : '') + Object.keys(g).sort((a, b) => a.localeCompare(b, 'vi')).map(cat =>
    `<optgroup label="${escH(cat)}">${g[cat].map(p => `<option value="${p.id}" ${p.id === selected ? 'selected' : ''}>${escH(p.name)}</option>`).join('')}</optgroup>`).join('');
}

/* ---------- 1 tầng kệ ---------- */
function tangKe(path, tieuDe, choPhepDatTren) {
  const arr = getPath(APP.cur, path) || [];
  const chips = arr.map((it, i) => {
    const id = Array.isArray(it) ? it[0] : it, top = Array.isArray(it) ? it[1] : '';
    const p = APP.P[id];
    return `<div class="chip" data-i="${i}">
      <div class="thumb">${p ? `<img src="${p.img}" alt="">` : '<span>?</span>'}</div>
      <div class="cn"><b>${p ? escH(p.name) : 'Sản phẩm đã bị xóa'}</b>
        ${choPhepDatTren ? `<select data-top="${i}" title="Đặt thêm một sản phẩm lên trên (vd: nồi trên bếp từ)">${luaChonSP(top, '— Không đặt gì lên trên —')}</select>` : ''}</div>
      <div class="cb"><button type="button" data-act="trai" data-i="${i}" title="Dời sang trái" ${i === 0 ? 'disabled' : ''}>‹</button><button type="button" data-act="phai" data-i="${i}" title="Dời sang phải" ${i === arr.length - 1 ? 'disabled' : ''}>›</button><button type="button" data-act="xoa" data-i="${i}" title="Bỏ khỏi tầng">×</button></div>
    </div>`;
  }).join('');
  return `<section class="tier" data-path="${path}">
    <div class="tier-h"><b>${tieuDe}</b><span>${arr.length} sản phẩm</span></div>
    <div class="chips">${chips || '<p class="empty">Tầng trống – chọn sản phẩm ở ô bên dưới.</p>'}</div>
    <select class="add" data-add="${path}">${luaChonSP('', '+ Thêm sản phẩm vào tầng này…')}</select>
  </section>`;
}

/* ---------- các thẻ (tab) ---------- */
const o = (f, nhan, kieu = 'text', goiY = '') => {
  const v = getPath(APP.cur, f) ?? '';
  if (kieu === 'area') return `<label class="f"><span>${nhan}</span><textarea data-f="${f}" rows="2">${escH(v)}</textarea>${goiY ? `<small>${goiY}</small>` : ''}</label>`;
  return `<label class="f"><span>${nhan}</span><input type="${kieu}" data-f="${f}" value="${escH(v)}">${goiY ? `<small>${goiY}</small>` : ''}</label>`;
};

const TAB = {
  chung() {
    const t = APP.cur.theme;
    return `<h2>Thông tin chung</h2>
      ${o('name', 'Tên mẫu kệ')}
      <h3>Màu kệ</h3>
      <div class="swatches">${CHU_DE.map((c, i) => `<button type="button" class="sw ${c.main.toLowerCase() === (t.main || '').toLowerCase() && c.banner.toLowerCase() === (t.banner || '').toLowerCase() ? 'on' : ''}" data-theme="${i}">
        <i style="background:${c.main}"></i><i style="background:${c.banner}"></i><i style="background:${c.accent}"></i><span>${c.ten}</span></button>`).join('')}</div>
      <div class="colors">
        <label class="f c"><span>Màu kệ</span><input type="color" data-f="theme.main" value="${t.main}"></label>
        <label class="f c"><span>Nền banner</span><input type="color" data-f="theme.banner" value="${t.banner}"></label>
        <label class="f c"><span>Màu nhấn</span><input type="color" data-f="theme.accent" value="${t.accent}"></label>
      </div>
      <p class="hint">Kệ gồm 4 mặt: <b>mặt trước</b> là banner, <b>hông phải</b> là kệ nồi 3 tầng, <b>hông trái</b> treo chảo, <b>mặt sau</b> là kệ 3 tầng. Chọn từng thẻ phía trên để sửa từng mặt; khung xem 3D tự xoay tới mặt đang sửa.</p>`;
  },
  banner() {
    return `<h2>Banner mặt trước</h2>
      <label class="f"><span>Sản phẩm chính trên banner</span><select data-f="banner.hero">${luaChonSP(APP.cur.banner.hero, '— Không có ảnh —')}</select></label>
      ${o('banner.eyebrow', 'Dòng nhỏ trên cùng')}
      <div class="two">${o('banner.nameSmall', 'Tên dòng 1')}${o('banner.nameBig', 'Tên sản phẩm (chữ lớn)')}</div>
      <div class="two">${o('banner.techSmall', 'Nhãn công nghệ')}${o('banner.tech', 'Tên công nghệ')}</div>
      <div class="two">${o('banner.claim1', 'Câu nhấn mạnh', 'area', 'Xuống dòng bằng Enter')}${o('banner.claim2', 'Chữ trước con số')}</div>
      <div class="two">${o('banner.number', 'Con số lớn', 'text', 'Để trống nếu không dùng')}${o('banner.unit', 'Đơn vị (trong vòng tròn)')}</div>
      ${o('banner.footnote', 'Chú thích (*)')}
      <h3>3 điểm nổi bật</h3>
      ${[0, 1, 2].map(i => `<div class="two">${o(`banner.feats.${i}.0`, `Điểm ${i + 1} – tiêu đề`)}${o(`banner.feats.${i}.1`, 'Mô tả ngắn')}</div>`).join('')}
      ${o('banner.bottom', 'Dải chữ cuối banner')}`;
  },
  noi() {
    return `<h2>Hông kệ nồi</h2>
      ${o('faces.pots.band', 'Chữ trên biển (cạnh logo)', 'text', 'Để trống để chỉ hiện logo ở giữa')}
      ${tangKe('faces.pots.rows.0', 'Tầng trên')}${tangKe('faces.pots.rows.1', 'Tầng giữa')}${tangKe('faces.pots.rows.2', 'Tầng dưới')}
      <p class="hint">Sản phẩm trong một tầng tự chia đều, cùng chiều cao và có bảng tên ngay dưới. Nên để 3–4 món mỗi tầng.</p>`;
  },
  chao() {
    const p = APP.cur.faces.pans;
    return `<h2>Hông treo chảo</h2>
      ${o('faces.pans.band', 'Chữ trên biển (cạnh logo)')}
      <div class="two"><label class="f"><span>Số cột móc treo</span><input type="number" min="2" max="8" data-f="faces.pans.hooks" value="${p.hooks || 6}"></label>
      <label class="f chk"><input type="checkbox" data-f="faces.pans.tags" ${p.tags !== false ? 'checked' : ''}><span>Treo tem tròn "Chính hãng"</span></label></div>
      ${tangKe('faces.pans.bottom', 'Bậc trưng bày dưới chảo')}`;
  },
  sau() {
    return `<h2>Mặt sau – kệ 3 tầng</h2>
      ${o('faces.back.band', 'Chữ trên biển (cạnh logo)', 'text', 'Để trống để chỉ hiện logo ở giữa')}
      ${tangKe('faces.back.rows.0', 'Tầng trên', true)}${tangKe('faces.back.rows.1', 'Tầng giữa', true)}${tangKe('faces.back.rows.2', 'Tầng dưới', true)}
      <p class="hint">Ở mặt sau có thể đặt thêm một món lên trên sản phẩm (ví dụ nồi trên bếp từ), giống cách bày ở cửa hàng.</p>`;
  },
  sanpham() {
    const g = nhomSanPham();
    return `<h2>Thư viện sản phẩm</h2>
      <button type="button" class="primary wide" id="btnThemSP">+ Thêm sản phẩm mới</button>
      <p class="hint">Tải ảnh sản phẩm (nền trắng hoặc xám nhạt), phần mềm tự tách nền. Sản phẩm mới dùng được ngay ở mọi mẫu kệ.</p>
      ${Object.keys(g).sort((a, b) => a.localeCompare(b, 'vi')).map(cat => `<h3>${escH(cat)} <small>${g[cat].length}</small></h3>
        <div class="lib">${g[cat].map(p => `<div class="card">
          <div class="thumb">${`<img src="${p.img}" alt="">`}</div>
          <b>${escH(p.name)}</b>
          ${p.builtin ? '<small>Có sẵn</small>' : `<div class="cardb"><button type="button" data-sua-sp="${p.id}">Đổi tên</button><button type="button" data-xoa-sp="${p.id}" class="danger">Xóa</button></div>`}
        </div>`).join('')}</div>`).join('')}`;
  },
};
const TAB_VIEW = { chung: 0, banner: 2, noi: 3, chao: 4, sau: 5 };

function veBang() {
  $('#panel').innerHTML = TAB[APP.tab]();
  document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === APP.tab));
}

/* ---------- sự kiện của bảng chỉnh sửa ---------- */
function ganSuKienBang() {
  document.querySelector('.tabs').addEventListener('click', e => {
    const b = e.target.closest('[data-tab]'); if (!b) return;
    APP.tab = b.dataset.tab; veBang();
    if (TAB_VIEW[APP.tab] != null) APP.view.setView(TAB_VIEW[APP.tab]);
  });
  const panel = $('#panel');
  panel.addEventListener('input', e => {
    const f = e.target.dataset.f; if (!f) return;
    let v = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    if (e.target.type === 'number') v = Math.max(+e.target.min || 0, Math.min(+e.target.max || 99, parseInt(v) || 0));
    setPath(APP.cur, f, v);
    if (f === 'name') veDanhSachThietKe();
    daSua();
  });
  panel.addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.f && t.tagName === 'SELECT') { setPath(APP.cur, t.dataset.f, t.value); daSua(); return; }
    if (t.dataset.add) {
      if (!t.value) return;
      const arr = getPath(APP.cur, t.dataset.add) || []; arr.push(t.value); setPath(APP.cur, t.dataset.add, arr);
      daSua(); veBang(); return;
    }
    if (t.dataset.top != null) {
      const path = t.closest('.tier').dataset.path, arr = getPath(APP.cur, path), i = +t.dataset.top;
      const id = Array.isArray(arr[i]) ? arr[i][0] : arr[i];
      arr[i] = t.value ? [id, t.value] : id; daSua();
    }
  });
  panel.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.theme != null) {
      const c = CHU_DE[+b.dataset.theme]; Object.assign(APP.cur.theme, { main: c.main, banner: c.banner, accent: c.accent });
      daSua(); veBang(); return;
    }
    if (b.dataset.act) {
      const path = b.closest('.tier').dataset.path, arr = getPath(APP.cur, path), i = +b.dataset.i;
      if (b.dataset.act === 'xoa') arr.splice(i, 1);
      if (b.dataset.act === 'trai' && i > 0) [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]];
      if (b.dataset.act === 'phai' && i < arr.length - 1) [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]];
      daSua(); veBang(); return;
    }
    if (b.id === 'btnThemSP') { moHopThemSP(); return; }
    if (b.dataset.suaSp) {
      const p = APP.P[b.dataset.suaSp]; const ten = await hoiNhap('Tên mới cho sản phẩm:', p.name);
      if (ten && ten.trim()) { p.name = ten.trim(); await Kho.luu('products', p); veBang(); }
      return;
    }
    if (b.dataset.xoaSp) {
      const p = APP.P[b.dataset.xoaSp];
      if (!await hoiXacNhan(`Xóa sản phẩm "${p.name}" khỏi thư viện? Các kệ đang dùng sản phẩm này sẽ bỏ trống vị trí đó.`, 'Xóa')) return;
      await Kho.xoa('products', p.id); delete APP.P[p.id]; veBang(); veLai();
    }
  });
}

/* ---------- hộp thêm sản phẩm mới ---------- */
let _anhGoc = null, _ketQua = null;
function moHopThemSP() {
  _anhGoc = null; _ketQua = null;
  $('#upFile').value = ''; $('#upName').value = ''; $('#upCat').value = '';
  $('#catList').innerHTML = Object.keys(nhomSanPham()).map(c => `<option value="${escH(c)}">`).join('');
  $('#upInfo').textContent = 'Chọn ảnh sản phẩm để bắt đầu.';
  const cv = $('#upCanvas'); cv.width = 1; cv.height = 1;
  $('#upSave').disabled = true;
  $('#dlgUp').showModal();
}
function xuLyAnh() {
  if (!_anhGoc) return;
  const tol = +$('#upTol').value, topCut = +$('#upTop').value / 100;
  $('#upTolV').textContent = tol; $('#upTopV').textContent = Math.round(topCut * 100) + '%';
  _ketQua = tachNen(_anhGoc, { tol, topCut, bright: $('#upBright').checked, noCut: $('#upNoCut').checked });
  const cv = $('#upCanvas'), g = cv.getContext('2d');
  if (!_ketQua) { cv.width = 1; cv.height = 1; $('#upInfo').textContent = 'Không tìm thấy sản phẩm trong ảnh – thử giảm độ nhạy hoặc bỏ phần cắt logo.'; $('#upSave').disabled = true; return; }
  const im = new Image(); im.onload = () => { cv.width = _ketQua.w; cv.height = _ketQua.h; g.clearRect(0, 0, cv.width, cv.height); g.drawImage(im, 0, 0); };
  im.src = _ketQua.img;
  $('#upInfo').textContent = `Ảnh sau khi tách nền: ${_ketQua.w} × ${_ketQua.h} px. Nếu còn sót nền thì tăng độ nhạy; nếu bị ăn vào sản phẩm thì giảm.`;
  $('#upSave').disabled = !$('#upName').value.trim();
}
function ganSuKienHopSP() {
  $('#upFile').addEventListener('change', e => {
    const f = e.target.files[0]; if (!f) return;
    if (!$('#upName').value.trim()) $('#upName').value = f.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');
    const r = new FileReader();
    r.onload = () => { const im = new Image(); im.onload = () => { _anhGoc = im; xuLyAnh(); }; im.src = r.result; };
    r.readAsDataURL(f);
  });
  ['#upTol', '#upTop'].forEach(s => $(s).addEventListener('input', xuLyAnh));
  ['#upBright', '#upNoCut'].forEach(s => $(s).addEventListener('change', xuLyAnh));
  $('#upName').addEventListener('input', () => $('#upSave').disabled = !(_ketQua && $('#upName').value.trim()));
  $('#upSave').addEventListener('click', async e => {
    e.preventDefault();
    if (!_ketQua) return;
    const p = { id: taoId('sp'), name: $('#upName').value.trim(), cat: $('#upCat').value.trim() || 'Khác', ..._ketQua };
    try { await Kho.luu('products', p); }
    catch (err) { thongBao('Không lưu được sản phẩm' + (Kho.cloud ? ' – bạn có thể chỉ có quyền xem phần mềm này.' : '.')); return; }
    APP.P[p.id] = p;
    $('#dlgUp').close(); APP.tab = 'sanpham'; veBang();
  });
  $('#upCancel').addEventListener('click', e => { e.preventDefault(); $('#dlgUp').close(); });
}
