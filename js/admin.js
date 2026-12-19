/* Shop admin. DEMO ONLY: the login below runs in the browser, so it does not protect anything.
   The real site needs a server that checks the password and stores the stock. */
const $ = (s, r = document) => r.querySelector(s), app = $('#app'), dlg = $('#dlg');
const when = t => new Date(t).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
const typeName = p => TYPES[p.kind].find(t => t.id === p.type)?.name[0] || p.type;
const OST = { new: 'New', packed: 'Packed', sent: 'On the way', delivered: 'Delivered', cancelled: 'Cancelled' }, ONEXT = { new: 'packed', packed: 'sent', sent: 'delivered' };
const CST = { new: 'New', called: 'Called', stitching: 'Stitching', ready: 'Ready', done: 'Given to customer', cancelled: 'Cancelled' };
const BST = { new: 'New', called: 'Called', joined: 'Joined', cancelled: 'Cancelled' };
const opts = (o, v) => Object.entries(o).map(([k, n]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${n}</option>`).join('');
let tT; const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tT); tT = setTimeout(() => t.classList.remove('on'), 2600); };
const saved = (ok, m) => { toast(ok ? m : 'Could not save. Browser storage is full, use fewer new photos.'); return ok; };
const tag = p => p.stock <= 0 ? '<span class="tag no">Sold out</span>' : p.stock <= CONFIG.lowStock ? '<span class="tag low">Low</span>' : '<span class="tag ok">In stock</span>';
let flt = { q: '', kind: '', type: '', st: '' }, photo = '';

const views = {
  overview() {
    const ps = Store.products(), os = Store.orders(), low = ps.filter(p => p.stock <= CONFIG.lowStock).sort((a, b) => a.stock - b.stock), open = os.filter(o => o.status === 'new');
    const val = ps.reduce((a, p) => a + p.price * p.stock, 0), pcs = ps.reduce((a, p) => a + p.stock, 0), sales = os.filter(o => o.status !== 'cancelled').reduce((a, o) => a + o.total, 0);
    const by = Object.keys(TYPES).flatMap(k => TYPES[k].map(t => [k, t])).map(([k, t]) => [t.name[0], ps.filter(p => p.kind === k && p.type === t.id).reduce((a, p) => a + p.stock, 0)]).sort((a, b) => b[1] - a[1]), mx = Math.max(1, ...by.map(x => x[1]));
    return `<div class="head"><h1>Overview</h1><button class="btn" data-a="edit">${icon('plus')}Add product</button></div>
    <div class="stats"><a class="stat" href="#orders"><small>New orders</small><b>${open.length}</b></a><a class="stat" href="#orders"><small>Total order value</small><b>${rupee(sales)}</b></a><a class="stat" href="#inventory"><small>Pieces in stock</small><b>${pcs}</b></a><a class="stat" href="#inventory"><small>Stock value</small><b>${rupee(val)}</b></a></div>
    <div class="cols"><section class="pan"><h2>Running low or sold out (${low.length})</h2>${low.slice(0, 7).map(p => `<div class="row"><img src="${imgSrc(p.imgs[0], 1)}" alt=""><div>${esc(p.name)}<small>${p.stock} left</small></div><button class="btn g" data-a="edit" data-id="${esc(p.id)}">Update</button></div>`).join('') || '<p class="mut">All stock is fine.</p>'}${low.length > 7 ? '<p style="margin-top:8px"><a href="#inventory" data-a="low">See all low stock</a></p>' : ''}</section>
    <div style="display:grid;gap:16px;align-content:start;min-width:0"><section class="pan"><h2>Pieces in stock by type</h2><div class="bars">${by.map(([n, v]) => `<div><span>${esc(n)}</span><i style="width:${v / mx * 100}%"></i><b>${v}</b></div>`).join('')}</div></section>
    <section class="pan"><h2>Latest orders</h2>${os.slice(0, 4).map(o => `<div class="row"><div>${esc(o.name)}<small>${esc(o.id)}, ${when(o.at)}</small></div><b class="num">${rupee(o.total)}</b><span class="tag">${OST[o.status]}</span></div>`).join('') || '<p class="mut">No orders yet.</p>'}</section></div></div>`;
  },
  inventory() {
    return `<div class="head"><h1>Inventory</h1><button class="btn g" data-a="csv">${icon('download-simple')}<span>Download<span class="x"> list</span></span></button><button class="btn" data-a="edit">${icon('plus')}Add product</button></div>
    <div class="tools"><input type="search" data-f="q" placeholder="Search name or number" aria-label="Search name or number" value="${esc(flt.q)}"><select data-f="kind" aria-label="Section">${opts({ '': 'All products', saree: 'Sarees', blouse: 'Blouses', dress: 'Dresses' }, flt.kind)}</select><select data-f="type" aria-label="Type">${opts({ '': 'All types', ...Object.fromEntries((flt.kind ? TYPES[flt.kind] : Object.values(TYPES).flat()).map(t => [t.id, t.name[0]])) }, flt.type)}</select><select data-f="st" aria-label="Stock">${opts({ '': 'Any stock', low: 'Low or sold out', out: 'Sold out', hid: 'Hidden from shop' }, flt.st)}</select></div><div class="tw" id="tbl">${table()}</div>`;
  },
  orders() {
    const os = Store.orders();
    return `<div class="head"><h1>Orders</h1></div><div class="list">${os.map(o => `<article class="job"><div class="top"><b>${esc(o.id)}</b><span class="tag ${o.status === 'delivered' ? 'ok' : o.status === 'new' ? 'low' : o.status === 'cancelled' ? 'no' : ''}">${OST[o.status]}</span><time>${when(o.at)}</time><b>${rupee(o.total)}</b></div>
      <div>${o.items.map(i => `<p>${esc(i.name)} (${esc(i.id)}) x ${i.qty}${i.opt === 'stitch' ? ', with blouse stitching' : i.opt ? `, size ${esc(i.opt)}` : ''}</p>`).join('')}</div>
      <p class="mut">${esc(o.name)}, ${esc(o.phone)}<br>${esc(o.address)}, ${esc(o.pin)}<br>${o.pay === 'upi' ? 'UPI payment' : 'Cash on delivery'}</p>
      <div class="act">${ONEXT[o.status] ? `<button class="btn" data-a="ostat" data-id="${esc(o.id)}" data-s="${ONEXT[o.status]}">Mark as ${OST[ONEXT[o.status]].toLowerCase()}</button>` : ''}<a class="btn g" target="_blank" rel="noopener" href="https://wa.me/91${esc(o.phone)}">${icon('whatsapp-logo')}Message</a>${['new', 'packed'].includes(o.status) ? `<button class="btn bad" data-a="ostat" data-id="${esc(o.id)}" data-s="cancelled">Cancel order</button>` : ''}</div></article>`).join('') || '<p class="mut">No orders yet.</p>'}</div>`;
  },
  custom() {
    return `<div class="head"><h1>Custom designs</h1></div><div class="list">${Store.requests().map(r => `<article class="job"><div class="top"><b>${esc(r.name)}</b><span class="mut">${esc(r.id)}</span><time>${when(r.at)}</time><b>from ${rupee(r.est)}</b></div>${r.photo ? `<a href="${imgSrc(r.photo)}" download="design-${esc(r.id)}.jpg"><img class="big" src="${imgSrc(r.photo)}" alt="Design photo from customer"></a>` : ''}<p>${[r.what, r.neck, r.sleeve + ' sleeve', r.work].map(esc).join(', ')}${r.need ? `<br><b>Needed by ${esc(r.need.split('-').reverse().join('-'))}</b>` : ''}</p>${r.note ? `<p class="mut">${esc(r.note)}</p>` : ''}
      <div class="act"><select data-c="${esc(r.id)}" aria-label="Status of ${esc(r.id)}">${opts(CST, r.status)}</select><a class="btn g" href="tel:+91${esc(r.phone)}">${icon('phone')}${esc(r.phone)}</a></div></article>`).join('') || '<p class="mut">No requests yet.</p>'}</div>`;
  },
  classes() {
    const cs = Store.courses(), bs = Store.bookings();
    return `<div class="head"><h1>Classes</h1><button class="btn" data-a="course">${icon('plus')}Add course</button></div>
    <div class="cols k"><section><h2>Seat bookings</h2><div class="list">${bs.map(b => `<article class="job"><div class="top"><b>${esc(b.name)}</b><span class="mut">${esc(b.id)}</span><time>${when(b.at)}</time><span class="tag ${b.status === 'joined' ? 'ok' : b.status === 'new' ? 'low' : b.status === 'cancelled' ? 'no' : ''}">${BST[b.status]}</span></div><p>${esc(b.courseName)}<br><span class="mut">${esc(b.where)}</span></p>
      <div class="act"><select data-b="${esc(b.id)}" aria-label="Status of ${esc(b.id)}">${opts(BST, b.status)}</select><a class="btn g" href="tel:+91${esc(b.phone)}">${icon('phone')}${esc(b.phone)}</a></div></article>`).join('') || '<p class="mut">No bookings yet.</p>'}</div></section>
    <section><h2>Courses</h2><div class="pan">${cs.map(c => `<div class="row ${c.hidden ? 'hid' : ''}"><div>${esc(c.name)}<small>${c.weeks} weeks, ${c.fee ? rupee(c.fee) : 'fee on asking'}, ${c.seats > 0 ? c.seats + ' seats left' : 'full'}${c.hidden ? ', hidden' : ''}</small></div><button class="ib" data-a="chide" data-id="${esc(c.id)}" aria-label="${c.hidden ? 'Show' : 'Hide'} ${esc(c.name)}" title="${c.hidden ? 'Show in shop' : 'Hide from shop'}">${icon(c.hidden ? 'eye-slash' : 'eye')}</button><button class="ib" data-a="course" data-id="${esc(c.id)}" aria-label="Edit ${esc(c.name)}" title="Edit">${icon('pencil-simple')}</button><button class="ib" data-a="cdel" data-id="${esc(c.id)}" aria-label="Delete ${esc(c.name)}" title="Delete">${icon('trash')}</button></div>`).join('') || '<p class="mut">No courses yet.</p>'}</div><p class="mut" style="margin-top:10px">When you mark a booking as Joined, one seat is taken from that course.</p></section></div>`;
  },
  reviews() {
    return `<div class="head"><h1>Reviews</h1></div><div class="list">${Store.reviews().map(r => `<article class="job"><div class="top"><b>${esc(r.name)}</b><span class="mut">${esc(Array.isArray(r.place) ? r.place[0] : r.place)}</span><span>${r.stars} of 5 stars</span><span class="tag ${r.ok ? 'ok' : 'low'}" style="margin-left:auto">${r.ok ? 'Showing in shop' : 'Waiting or hidden'}</span></div><p>${esc(Array.isArray(r.text) ? r.text[0] : r.text)}</p><div class="act"><button class="btn ${r.ok ? 'g' : ''}" data-a="rev" data-id="${esc(r.id)}">${icon(r.ok ? 'eye-slash' : 'eye')}${r.ok ? 'Hide' : 'Show in shop'}</button></div></article>`).join('')}</div>`;
  }
};
const MENU = [['overview', 'chart-bar', 'Overview'], ['inventory', 'package', 'Inventory'], ['orders', 'receipt', 'Orders'], ['custom', 'scissors', 'Custom<span class="x"> designs</span>'], ['classes', 'graduation-cap', 'Classes'], ['reviews', 'star', 'Reviews']];

function table() {
  const q = flt.q.toLowerCase(), ps = Store.products().filter(p => (!flt.kind || p.kind === flt.kind) && (!flt.type || p.type === flt.type) && (!q || (p.id + ' ' + p.name + ' ' + p.te + ' ' + p.fabric).toLowerCase().includes(q)) && (!flt.st || (flt.st === 'hid' ? p.hidden : flt.st === 'out' ? p.stock <= 0 : p.stock <= CONFIG.lowStock)));
  if (!ps.length) return '<p class="mut" style="padding:28px;text-align:center">No products match. Change the search or filters.</p>';
  return `<table><thead><tr><th></th><th>Product</th><th>Type</th><th>Price</th><th>Stock</th><th>Status</th><th></th></tr></thead><tbody>${ps.map(p => `<tr class="${p.hidden ? 'hid' : ''}"><td class="p0"><img class="th" src="${imgSrc(p.imgs[0], 1)}" alt="" loading="lazy"></td><td class="nm">${esc(p.name)}<small>${esc(p.id)}, ${esc(p.fabric)}${p.hidden ? ', hidden' : ''}</small></td><td class="ty">${esc(typeName(p))}</td><td class="num"><b>${rupee(p.price)}</b></td><td><span class="stk"><button class="ib" data-a="stk" data-d="-1" data-id="${esc(p.id)}" aria-label="One less ${esc(p.name)}">${icon('minus')}</button><input type="number" min="0" value="${p.stock}" data-stock="${esc(p.id)}" aria-label="Stock of ${esc(p.name)}"><button class="ib" data-a="stk" data-d="1" data-id="${esc(p.id)}" aria-label="One more ${esc(p.name)}">${icon('plus')}</button></span></td><td class="sg">${tag(p)}</td><td class="ac"><button class="ib" data-a="hide" data-id="${esc(p.id)}" aria-label="${p.hidden ? 'Show' : 'Hide'} ${esc(p.name)}" title="${p.hidden ? 'Show in shop' : 'Hide from shop'}">${icon(p.hidden ? 'eye-slash' : 'eye')}</button><button class="ib" data-a="edit" data-id="${esc(p.id)}" aria-label="Edit ${esc(p.name)}" title="Edit">${icon('pencil-simple')}</button><button class="ib" data-a="del" data-id="${esc(p.id)}" aria-label="Delete ${esc(p.name)}" title="Delete">${icon('trash')}</button></td></tr>`).join('')}</tbody></table>`;
}
const isIn = () => sessionStorage.getItem('sd_admin') === '1';
function draw() {
  if (!isIn()) {
    app.innerHTML = `<div class="login"><form data-form="login"><p class="logo">${logoHTML(CONFIG.name[0])}</p><h1>Shop owner login</h1><label class="f">User name<input name="u" autocomplete="username" autofocus></label><label class="f">Password<input name="p" type="password" autocomplete="current-password"></label><p class="err" role="alert"></p><button class="btn" style="width:100%">Log in</button><p class="hint">Demo login. User name: <b>${esc(CONFIG.demoLogin.user)}</b>, password: <b>${esc(CONFIG.demoLogin.pass)}</b></p><p style="margin-top:18px"><a href="index.html">Back to the shop</a></p></form><div class="ph"></div></div>`; return;
  }
  const v = views[location.hash.slice(1)] ? location.hash.slice(1) : 'overview';
  const badge = { orders: Store.orders().filter(o => o.status === 'new').length, custom: Store.requests().filter(r => r.status === 'new').length, classes: Store.bookings().filter(b => b.status === 'new').length, reviews: Store.reviews().filter(r => !r.ok && !r.seen).length };
  app.innerHTML = `<div class="shell"><aside class="side"><div class="top"><div class="logo">${logoHTML(CONFIG.name[0])}</div><a class="ib" href="index.html" target="_blank" aria-label="Open shop" title="Open shop">${icon('storefront')}</a><button class="ib" data-a="reset" aria-label="Reset demo" title="Reset demo data">${icon('arrow-counter-clockwise')}</button><button class="ib" data-a="out" aria-label="Log out" title="Log out">${icon('sign-out')}</button></div><nav class="menu">${MENU.map(([k, i, n]) => `<a href="#${k}" class="${k === v ? 'on' : ''}" ${k === v ? 'aria-current="page"' : ''}>${icon(i)}${n}${badge[k] ? `<b>${badge[k]}</b>` : ''}</a>`).join('')}</nav></aside><main class="main">${views[v]()}</main></div>`;
  document.title = v[0].toUpperCase() + v.slice(1) + ' | Shop admin'; const on = $('.menu .on'); on.parentNode.scrollLeft = on.offsetLeft - 60;
}
const redraw = () => { const y = scrollY, x = $('#tbl'); x ? x.innerHTML = table() : draw(); scrollTo(0, y); };

const typeOpts = (kind, v) => TYPES[kind].map(t => `<option value="${t.id}" ${t.id === v ? 'selected' : ''}>${esc(t.name[0])}</option>`).join('');
function editor(id) {
  const p = id ? Store.product(id) : { kind: 'saree', type: 'kanchi', name: '', te: '', price: '', mrp: '', stock: 1, colour: 'red', fabric: '', imgs: [], isNew: true }; if (!p) return; photo = '';
  const f = (n, l, a = '', c = '') => `<label class="f ${c}">${l}<input name="${n}" value="${esc(p[n] || (n === 'stock' ? p.stock : ''))}" ${a}></label>`;
  dlg.innerHTML = `<form data-form="product" data-id="${esc(id || '')}"><h1 id="dlgT">${id ? 'Edit product' : 'Add product'}</h1>
    <label class="photo">${p.imgs[0] ? `<img src="${imgSrc(p.imgs[0], 1)}" alt="">` : icon('camera')}<span>${id ? 'Touch to change photo' : 'Touch to add photo'}</span><input type="file" accept="image/*" data-photo aria-label="Product photo"></label>
    <div class="g2">${f('name', 'Name in English', 'required maxlength="80"', 'full')}${f('te', 'Name in Telugu (optional)', 'maxlength="80" lang="te"', 'full')}<label class="f">Section<select name="kind">${opts({ saree: 'Saree', blouse: 'Blouse', dress: 'Dress' }, p.kind)}</select></label><label class="f">Type<select name="type">${typeOpts(p.kind, p.type)}</select></label>
    ${f('price', 'Price (₹)', 'type="number" min="1" step="1" required')}${f('mrp', 'Old price (₹, optional)', 'type="number" min="0" step="1"')}${f('stock', 'Pieces in stock', 'type="number" min="0" step="1" required')}<label class="f">Colour<select name="colour">${opts(Object.fromEntries(Object.entries(COLOURS).map(([k, v]) => [k, v[0]])), p.colour)}</select></label>${f('fabric', 'Fabric', 'required list="fab" maxlength="40"', 'full')}<datalist id="fab">${Object.keys(FABRIC_TE).map(x => `<option>${x}</option>`).join('')}</datalist></div>
    <label class="chk"><input type="checkbox" name="isNew" ${p.isNew ? 'checked' : ''}>Show in "New in the shop"</label><p class="err" role="alert"></p><div class="dact"><button type="button" class="btn g" data-a="close">Close</button><button class="btn">Save</button></div></form>`;
  dlg.showModal();
}
function courseEditor(id) {
  const c = id ? Store.courses().find(x => x.id === id) : { name: '', te: '', weeks: 4, fee: '', seats: 8, note: '', noteTe: '' }; if (!c) return;
  const f = (n, l, a = '', k = '') => `<label class="f ${k}">${l}<input name="${n}" value="${esc(c[n] ?? '')}" ${a}></label>`;
  dlg.innerHTML = `<form data-form="course" data-id="${esc(id || '')}"><h1 id="dlgT">${id ? 'Edit course' : 'Add course'}</h1><div class="g2">${f('name', 'Name in English', 'required maxlength="60"', 'full')}${f('te', 'Name in Telugu (optional)', 'maxlength="60" lang="te"', 'full')}${f('weeks', 'Weeks', 'type="number" min="1" max="52" step="1" required')}${f('seats', 'Seats left', 'type="number" min="0" step="1" required')}${f('fee', 'Fee (₹, optional)', 'type="number" min="0" step="1"', 'full')}<label class="f full">What they will learn<textarea name="note" rows="2" maxlength="200">${esc(c.note)}</textarea></label><label class="f full">The same in Telugu (optional)<textarea name="noteTe" rows="2" maxlength="200" lang="te">${esc(c.noteTe)}</textarea></label></div><p class="err" role="alert"></p><div class="dact"><button type="button" class="btn g" data-a="close">Close</button><button class="btn">Save</button></div></form>`;
  dlg.showModal();
}
function ask(title, text, yes, fn) {
  dlg.innerHTML = `<h1 id="dlgT">${title}</h1><p style="margin-top:10px">${text}</p><div class="dact"><button class="btn g" data-a="close">No, go back</button><button class="btn" id="yes">${yes}</button></div>`; dlg.showModal(); $('#yes').onclick = () => { dlg.close(); fn(); };
}
const edit = (id, fn, msg) => { const ps = Store.products(), p = ps.find(x => x.id === id); if (!p) return; fn(p); saved(Store.saveProducts(ps), msg); redraw(); };

const acts = {
  out() { sessionStorage.removeItem('sd_admin'); draw(); },
  low() { flt = { q: '', kind: '', type: '', st: 'low' }; },
  course(d) { courseEditor(d.id); },
  chide(d) { const cs = Store.courses(), c = cs.find(x => x.id === d.id); c.hidden = !c.hidden; saved(Store.saveCourses(cs), c.hidden ? 'Hidden from shop' : 'Now showing in shop'); redraw(); },
  cdel(d) { const c = Store.courses().find(x => x.id === d.id); ask('Delete this course?', `${esc(c.name)} will be removed. Its bookings stay in your list.`, 'Delete', () => { saved(Store.saveCourses(Store.courses().filter(x => x.id !== d.id)), 'Course deleted'); redraw(); }); },
  close() { dlg.close(); }, edit(d) { editor(d.id); },
  stk(d) { edit(d.id, p => p.stock = Math.max(0, p.stock + +d.d), 'Stock updated'); $(`[data-a=stk][data-d="${d.d}"][data-id="${CSS.escape(d.id)}"]`)?.focus(); },
  hide(d) { edit(d.id, p => p.hidden = !p.hidden, 'Saved'); },
  del(d) { const p = Store.product(d.id); ask('Delete this product?', `${esc(p.name)} will be removed from the shop. If you may sell it again, hide it instead.`, 'Delete', () => { saved(Store.saveProducts(Store.products().filter(x => x.id !== d.id)), 'Product deleted'); redraw(); }); },
  ostat(d) {
    const go = () => { const os = Store.orders(), o = os.find(x => x.id === d.id); if (!o || o.status === 'cancelled') return draw(); const ok = saved((o.status = d.s, Store.saveOrders(os)), `${o.id}: ${OST[d.s]}`); if (ok && d.s === 'cancelled' && !o.sample) Store.changeStock(o.items, 1); redraw(); };
    d.s === 'cancelled' ? ask('Cancel this order?', 'The pieces will go back into stock.', 'Cancel order', go) : go();
  },
  rev(d) { const rs = Store.reviews(), r = rs.find(x => x.id === d.id); r.ok = !r.ok; r.seen = true; saved(Store.saveReviews(rs), r.ok ? 'Now showing in shop' : 'Hidden'); redraw(); },
  reset() { ask('Reset the demo?', 'All changes, orders and new products made in this browser will be cleared and the sample data comes back.', 'Reset', () => { Store.reset(); draw(); toast('Demo reset'); }); },
  csv() {
    const c = v => { v = String(v); if (/^[=+\-@]/.test(v)) v = "'" + v; return `"${v.replace(/"/g, '""')}"`; };
    const rows = [['Number', 'Name', 'Kind', 'Type', 'Fabric', 'Price', 'Stock', 'Value'], ...Store.products().map(p => [p.id, p.name, p.kind, typeName(p), p.fabric, p.price, p.stock, p.price * p.stock])];
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + rows.map(r => r.map(c).join(',')).join('\n')], { type: 'text/csv' })); a.download = 'sravanthi-inventory.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
};
addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) acts[b.dataset.a](b.dataset); });
addEventListener('submit', e => {
  const k = e.target.dataset.form; if (!k) return; e.preventDefault(); const f = new FormData(e.target), err = $('.err', e.target);
  if (k === 'login') { if (f.get('u').trim() === CONFIG.demoLogin.user && f.get('p') === CONFIG.demoLogin.pass) { sessionStorage.setItem('sd_admin', '1'); draw(); } else err.textContent = 'User name or password is wrong.'; return; }
  if (k === 'course') {
    const cs = Store.courses(), num = x => Math.max(0, Math.round(+f.get(x) || 0)), t = x => f.get(x).trim(); if (!t('name')) { err.textContent = 'Please fill the name.'; return; }
    let c = cs.find(x => x.id === e.target.dataset.id); if (!c) cs.push(c = { id: Store.nextId([...cs, ...Store.bookings().map(b => ({ id: b.course }))], 'K', 0) });
    Object.assign(c, { name: t('name'), te: t('te'), weeks: Math.max(1, num('weeks')), seats: num('seats'), fee: num('fee'), note: t('note'), noteTe: t('noteTe') });
    if (Store.saveCourses(cs)) { dlg.close(); toast('Course saved'); redraw(); } else err.textContent = 'Could not save. Browser storage is full.'; return;
  }
  const id = e.target.dataset.id, ps = Store.products(), n = x => Math.round(+f.get(x) || 0); let p = ps.find(x => x.id === id);
  if (!p && !photo) { err.textContent = 'Please add a photo.'; return; }
  if (!f.get('name').trim() || !f.get('fabric').trim()) { err.textContent = 'Please fill the name and fabric.'; return; }
  const kind = f.get('kind'), isAdd = !p;
  if (isAdd) { const pre = KINDS[kind].code; p = { id: Store.nextId(ps.filter(x => x.id[0] === pre), pre, 900), imgs: [], hidden: false, added: Date.now() }; ps.unshift(p); }
  Object.assign(p, { name: f.get('name').trim(), te: f.get('te').trim(), kind, type: f.get('type'), price: n('price'), mrp: n('mrp'), stock: n('stock'), colour: f.get('colour'), fabric: f.get('fabric').trim(), isNew: f.has('isNew') }); if (photo) p.imgs = [photo];
  if (Store.saveProducts(ps)) { dlg.close(); toast(isAdd ? 'Product added to the shop' : 'Saved'); redraw(); } else err.textContent = 'Could not save. Browser storage is full, use fewer new photos.';
});
addEventListener('change', async e => {
  const t = e.target, d = t.dataset;
  if (d.stock) edit(d.stock, p => p.stock = Math.max(0, Math.round(+t.value || 0)), 'Stock updated');
  if (d.c) { const rs = Store.requests(); rs.find(r => r.id === d.c).status = t.value; saved(Store.saveRequests(rs), CST[t.value]); draw(); }
  if (d.b) {
    const bs = Store.bookings(), b = bs.find(x => x.id === d.b), was = b.status, cs = Store.courses(), c = cs.find(x => x.id === b.course); b.status = t.value;
    if (saved(Store.saveBookings(bs), `${b.name}: ${BST[b.status]}`) && c && (was === 'joined') !== (b.status === 'joined')) { c.seats = Math.max(0, c.seats + (was === 'joined' ? 1 : -1)); Store.saveCourses(cs); } draw();
  }
  if (d.f && d.f !== 'q') { flt[d.f] = t.value; if (d.f === 'kind') { flt.type = ''; draw(); $('[data-f=kind]').focus(); } else $('#tbl').innerHTML = table(); }
  if (t.name === 'kind' && t.closest('dialog')) $('[name=type]', dlg).innerHTML = typeOpts(t.value);
  if ('photo' in d && t.files[0]) { try { photo = await shrinkPhoto(t.files[0]); const l = t.closest('.photo'); $('img,.i', l).remove(); l.insertAdjacentHTML('afterbegin', `<img src="${photo}" alt="">`); $('span', l).textContent = 'Photo added'; } catch { $('.err', dlg).textContent = 'This photo did not open. Try a JPG or PNG.'; } }
});
addEventListener('input', e => { if (e.target.dataset.f === 'q') { flt.q = e.target.value; $('#tbl').innerHTML = table(); } });
addEventListener('hashchange', () => { draw(); scrollTo(0, 0); });
addEventListener('storage', () => { if (isIn() && !dlg.open && !document.activeElement?.matches('input,select')) draw(); });
draw();
