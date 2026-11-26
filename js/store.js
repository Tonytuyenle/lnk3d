/* =====================================================================
   store.js – Lưu trữ trên máy (IndexedDB) + mẫu thiết kế mặc định
   - "designs": các mẫu kệ đã thiết kế
   - "products": sản phẩm do người dùng thêm (sản phẩm có sẵn nằm trong du-lieu-san-pham.js)
   ===================================================================== */
const Kho = {
  db: null,
  cloud: null,     // kho dùng chung của trang web (khi phần mềm chạy bằng link claude.ai)
  _hang: Promise.resolve(),  // ghi lần lượt từng lệnh một
  bo_nho: { designs: new Map(), products: new Map() }, // dự phòng khi trình duyệt chặn IndexedDB
  async mo() {
    // 1) Chạy trên web: dùng kho chung để cả nhóm thấy cùng một dữ liệu
    if (window.claude && typeof window.claude.use === 'function') {
      try { this.cloud = await window.claude.use('db'); } catch (e) { this.cloud = null; }
      if (this.cloud) return 'cloud';
    }
    // 2) Chạy trên máy: IndexedDB của trình duyệt
    try {
      this.db = await new Promise((ok, loi) => {
        const r = indexedDB.open('phan-mem-thiet-ke-lockking', 1);
        r.onupgradeneeded = () => {
          const db = r.result;
          if (!db.objectStoreNames.contains('designs')) db.createObjectStore('designs', { keyPath: 'id' });
          if (!db.objectStoreNames.contains('products')) db.createObjectStore('products', { keyPath: 'id' });
        };
        r.onsuccess = () => ok(r.result);
        r.onerror = () => loi(r.error);
      });
      return 'local';
    } catch (e) { this.db = null; return false; }
  },
  _tx(store, mode, fn) {
    return new Promise((ok, loi) => {
      const tx = this.db.transaction(store, mode), st = tx.objectStore(store), req = fn(st);
      tx.oncomplete = () => ok(req && req.result); tx.onerror = () => loi(tx.error);
    });
  },
  async tatCa(store) {
    if (this.cloud) {
      const snap = await this.cloud.collection(store).get();
      return snap.docs.map(d => JSON.parse(JSON.stringify(d.data()))); // chép ra để sửa được
    }
    if (!this.db) return [...this.bo_nho[store].values()];
    return this._tx(store, 'readonly', st => st.getAll());
  },
  luu(store, obj) {
    if (this.cloud) {
      const body = JSON.parse(JSON.stringify(obj));
      return this._hang = this._hang.catch(() => {}).then(() => this.cloud.collection(store).doc(obj.id).set(body));
    }
    if (!this.db) { this.bo_nho[store].set(obj.id, obj); return Promise.resolve(); }
    return this._tx(store, 'readwrite', st => st.put(obj));
  },
  xoa(store, id) {
    if (this.cloud) return this._hang = this._hang.catch(() => {}).then(() => this.cloud.collection(store).doc(id).delete());
    if (!this.db) { this.bo_nho[store].delete(id); return Promise.resolve(); }
    return this._tx(store, 'readwrite', st => st.delete(id));
  },
};

const taoId = p => p + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/* Bảng màu có sẵn: main = màu kệ, banner = nền banner, accent = màu nhấn (chữ ánh kim) */
const CHU_DE = [
  { ten: 'Xanh sage', main: '#9DB48F', banner: '#1F3B2C', accent: '#C9A86A' },
  { ten: 'Navy – vàng', main: '#14294B', banner: '#14294B', accent: '#C9A86A' },
  { ten: 'Xanh thương hiệu', main: '#2F55B4', banner: '#0E1E45', accent: '#E0C27A' },
  { ten: 'Đỏ – trắng', main: '#C8232B', banner: '#3A0D12', accent: '#E9C46A' },
  { ten: 'Đen – vàng', main: '#2B2B2E', banner: '#141414', accent: '#D4AF37' },
  { ten: 'Be ấm', main: '#B59C7E', banner: '#3B2E22', accent: '#E3C58F' },
];

function thietKeMacDinh() {
  return {
    id: taoId('tk'),
    name: 'Kệ đảo Lock&King – mẫu chuẩn',
    updated: Date.now(),
    theme: { main: '#9DB48F', banner: '#1F3B2C', accent: '#C9A86A' },
    banner: {
      eyebrow: 'BỘ SƯU TẬP CAO CẤP',
      nameSmall: 'CHẢO XÀO 2 QUAI', nameBig: 'BIGTIAN',
      techSmall: 'LỚP PHỦ', tech: 'TITANIUM AURA',
      claim1: 'CHỐNG\nTRẦY XƯỚC', claim2: 'GẤP', footnote: '(*) So với chảo thường',
      number: '5', unit: 'LẦN',
      hero: 'chao_xao_sau_long_nap',
      feats: [['Titanium Aura', 'Lớp phủ siêu bền'], ['Chống trầy xước', 'Gấp 5 lần (*)'], ['Thiết kế 2 quai', 'Chắc tay, sang trọng']],
      bottom: 'LOCK&KING · 완벽한선택 · LỰA CHỌN HOÀN HẢO',
    },
    faces: {
      pots: { band: '', rows: [
        ['bo_noi_inox_3c', 'bo_noi_5_mon', 'bo_noi_3c_quai_nau'],
        ['noi_hap_inox', 'noi_luoc_ga_32cm', 'noi_hap_inox', 'noi_luoc_ga_32cm'],
        ['chao_xao_sau_long_nap', 'chao_xao_sau_long_nap', 'chao_xao_sau_long_nap'] ] },
      back: { band: '', rows: [
        ['am_sieu_toc_inox', 'binh_thuy_dien_truoc', 'may_lam_sua_hat'],
        ['noi_com_dien_xam', 'noi_ap_suat_dien', 'noi_com_dien_trang'],
        [['bep_tu_den', 'noi_hap_inox'], ['bep_tu_kem', 'chao_xao_sau_long_nap'], ['bep_tu_vuong', 'noi_luoc_ga_32cm']] ] },
      pans: { band: 'CHẢO CHỐNG DÍNH', hooks: 6, tags: true,
        bottom: ['chao_xao_sau_long_nap', 'chao_inox_titanium', 'chao_xao_sau_long_nap'] },
    },
  };
}
