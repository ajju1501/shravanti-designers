/* Shared by the shop and the admin page. Demo storage: everything is kept in this browser (localStorage).
   For the live site, replace these functions with calls to a real database. */
const Store = (() => {
  const K = 'sd1_';
  const read = (k, d) => { try { const v = localStorage.getItem(K + k); return v ? JSON.parse(v) : d; } catch { return d; } };
  const write = (k, v) => { try { localStorage.setItem(K + k, JSON.stringify(v)); return true; } catch { return false; } };
  // Browsers that already saved a product list get the sections added later, once, without losing their changes
  const old = read('products', null);
  if (old && read('seed', 1) < 2) write('products', [...old, ...SEED_PRODUCTS.filter(p => p.kind === 'dress' && !old.some(o => o.id === p.id))]);
  write('seed', 2);
  const ago = h => Date.now() - h * 36e5;
  const item = (id, qty, opt) => { const p = SEED_PRODUCTS.find(x => x.id === id); return { id, qty, opt: opt || '', price: p.price + (opt === 'stitch' ? CONFIG.stitchingFee : 0), name: p.name }; };
  const order = (id, h, name, phone, town, pin, pay, status, items) => { const sub = items.reduce((a, i) => a + i.price * i.qty, 0); const fee = sub >= CONFIG.freeDeliveryAbove ? 0 : CONFIG.deliveryFee; return { id, at: ago(h), name, phone, address: town, pin, pay, status, items, fee, total: sub + fee, sample: true }; };
  const seedOrders = () => [
    order('SD1004', 3, 'Sample: Kavitha', '9000000001', 'Siddipet', '502103', 'cod', 'new', [item('S401', 1, 'stitch')]),
    order('SD1003', 20, 'Sample: Bhavani', '9000000002', 'Jangaon', '506167', 'upi', 'new', [item('S501', 2), item('B301', 1, '36')]),
    order('SD1002', 46, 'Sample: Madhavi', '9000000003', 'Warangal', '506002', 'cod', 'packed', [item('S102', 1)]),
    order('SD1001', 98, 'Sample: Renuka', '9000000004', 'Hyderabad', '500018', 'upi', 'delivered', [item('S602', 1)])
  ];
  const seedRequests = () => [
    { id: 'C102', at: ago(6), name: 'Sample: Sravani', phone: '9000000005', what: 'Blouse', neck: 'Pot neck', sleeve: 'Puff', work: 'Maggam work', need: '', note: 'For my sister\'s wedding. I will bring my own cloth.', photo: '', est: 3650, status: 'new' },
    { id: 'C101', at: ago(52), name: 'Sample: Aruna', phone: '9000000006', what: 'Lehenga', neck: 'Boat neck', sleeve: 'Elbow', work: 'Computer embroidery', need: '', note: 'Green and pink, for my daughter, age 9.', photo: '', est: 4700, status: 'stitching' }
  ];
  const seedBookings = () => [
    { id: 'T102', at: ago(9), name: 'Sample: Swapna', phone: '9000000007', course: 'K1', courseName: 'Basic stitching', where: 'At the shop', status: 'new' },
    { id: 'T101', at: ago(70), name: 'Sample: Jyothi', phone: '9000000008', course: 'K3', courseName: 'Maggam and bridal work', where: 'At home, on phone', status: 'joined' }
  ];
  const api = {
    courses: () => read('courses', null) || SEED_COURSES.map(c => ({ ...c })), saveCourses: v => write('courses', v),
    bookings: () => read('bookings', null) || seedBookings(), saveBookings: v => write('bookings', v),
    products: () => read('products', null) || SEED_PRODUCTS.map(p => ({ ...p })),
    saveProducts: v => write('products', v),
    product: id => api.products().find(p => p.id === id),
    cart: () => read('cart', []), saveCart: v => write('cart', v),
    orders: () => read('orders', null) || seedOrders(), saveOrders: v => write('orders', v),
    requests: () => read('requests', null) || seedRequests(), saveRequests: v => write('requests', v),
    reviews: () => read('reviews', null) || SEED_REVIEWS.map(r => ({ ...r })), saveReviews: v => write('reviews', v),
    mine: () => read('mine', []),
    lang: () => read('lang', 'en'), setLang: v => write('lang', v),
    nextId: (list, prefix, start) => prefix + (Math.max(start, ...list.map(x => +String(x.id).replace(/\D/g, '') || 0)) + 1),
    changeStock(items, dir) {
      const ps = api.products();
      items.forEach(i => { const p = ps.find(x => x.id === i.id); if (p) p.stock = Math.max(0, p.stock + dir * i.qty); });
      return api.saveProducts(ps);
    },
    placeOrder(o) {
      const ps = api.products(), need = {};
      o.items.forEach(i => need[i.id] = (need[i.id] || 0) + i.qty);
      for (const id in need) { const p = ps.find(x => x.id === id); if (!p || p.hidden || p.stock < need[id]) return null; }
      const list = api.orders(); o.id = api.nextId(list, 'SD', 1000); o.at = Date.now(); o.status = 'new';
      if (!api.saveOrders([o, ...list])) return null;
      api.changeStock(o.items, -1);
      write('mine', [o.id, ...api.mine()]); api.saveCart([]);
      return o;
    },
    reset() { ['products', 'orders', 'requests', 'reviews', 'courses', 'bookings', 'cart', 'mine'].forEach(k => localStorage.removeItem(K + k)); }
  };
  return api;
})();

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rupee = n => '₹' + Math.round(n).toLocaleString('en-IN');
const icon = (n, c = '') => `<svg class="i ${c}" aria-hidden="true"><use href="#${n}"/></svg>`;
const imgSrc = (n, small) => !n ? '' : n.startsWith('data:image/') ? esc(n) : `assets/img/${esc(n)}${small ? '-s' : ''}.webp`;
/* Shrinks a chosen photo so it fits in browser storage */
const shrinkPhoto = (file, max = 900) => new Promise((ok, no) => {
  const u = URL.createObjectURL(file), im = new Image();
  im.onload = () => { const k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', .78)); };
  im.onerror = () => { URL.revokeObjectURL(u); no(new Error('bad image')); };
  im.src = u;
});
/* The logo: arch emblem, shop name, and a small second line between two fine rules */
const logoHTML = name => { const w = name.split(' '); return `<svg class="mark" aria-hidden="true"><use href="#logo"/></svg><span class="word"><b>${esc(w[0])}</b><i>${esc(w.slice(1).join(' '))}</i></span>`; };
