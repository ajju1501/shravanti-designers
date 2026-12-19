/* Shop pages. Every page is a function that returns HTML; the address after # decides which one shows. */
let lang = Store.lang();
const L = (en, te) => lang === 'te' ? te : en;
const P = pair => pair[lang === 'te' ? 1 : 0];
const $ = (s, r = document) => r.querySelector(s);
const pname = p => lang === 'te' && p.te ? p.te : p.name;
const live = () => Store.products().filter(p => !p.hidden);
const typeOf = p => TYPES[p.kind].find(t => t.id === p.type);
const PRICE = [[0, 1500], [1500, 5000], [5000, 10000], [10000, 1e9]];
const priceName = i => [L('Under ₹1,500', '₹1,500 లోపు'), '₹1,500 - ₹5,000', '₹5,000 - ₹10,000', L('Above ₹10,000', '₹10,000 పైన')][i];
const inPrice = (p, i) => p.price >= PRICE[i][0] && (p.price < PRICE[i][1]);
const waLink = text => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;
const NAV = () => [
  ['sarees', 'flower-lotus', L('Sarees', 'చీరలు')], ['blouses', 't-shirt', L('Blouses', 'బ్లౌజులు')], ['dresses', 'dress', L('Dresses', 'డ్రెస్సులు')],
  ['custom', 'scissors', L('Custom Designing', 'కస్టమ్ డిజైనింగ్'), L('Custom', 'కస్టమ్')], ['reviews', 'star', L('Customer Reviews', 'కస్టమర్ రివ్యూలు'), L('Reviews', 'రివ్యూలు')]];

/* ---------- frame ---------- */
function frame(section) {
  document.documentElement.lang = lang;
  const n = Store.cart().reduce((a, i) => a + i.qty, 0);
  const logo = logoHTML(P(CONFIG.name));
  $('#top').innerHTML = `<div class="wrap bar"><a class="logo" href="#/" aria-label="${P(CONFIG.name)}">${logo}</a>
    <nav class="nav" aria-label="${L('Main', 'ప్రధాన')}">${NAV().map(([k, , t]) => `<a href="#/${k}" class="${section === k ? 'on' : ''}">${t}</a>`).join('')}</nav>
    <button class="lang" data-act="lang" lang="${lang === 'te' ? 'en' : 'te'}">${lang === 'te' ? 'English' : 'తెలుగు'}</button>
    <a class="ib" href="#/search" aria-label="${L('Search', 'వెతకండి')}">${icon('magnifying-glass')}</a>
    <a class="ib" href="#/cart" aria-label="${L('Cart', 'కార్ట్')}, ${n}">${icon('bag')}${n ? `<span class="count">${n}</span>` : ''}</a></div>`;
  $('#tabs').innerHTML = [['', 'house', L('Home', 'హోమ్')], ...NAV()].map(([k, i, t, s]) => `<a href="#/${k}" class="${section === k ? 'on' : ''}">${icon(i)}${s || t}</a>`).join('');
  $('#wa').href = waLink(L('Hello Shravanti Designers, I want to ask about sarees and blouses.', 'నమస్తే శ్రావంతి డిజైనర్స్, చీరలు, బ్లౌజుల గురించి అడగాలి.'));
  $('#wa').setAttribute('aria-label', L('Chat on WhatsApp', 'వాట్సాప్‌లో మాట్లాడండి')); $('#wa').innerHTML = icon('whatsapp-logo');
  $('#foot').innerHTML = `<div class="wrap"><div class="cols"><div><div class="logo">${logo}</div>
      <p>${icon('map-pin')}${esc(P(CONFIG.address))}</p><p>${icon('storefront')}${esc(P(CONFIG.hours))}</p>${CONFIG.phone ? `<p>${icon('phone')}<a href="tel:${esc(CONFIG.phone)}">${esc(CONFIG.phone)}</a></p>` : ''}</div>
      <div>${NAV().map(([k, , t]) => `<a class="l" href="#/${k}">${t}</a>`).join('')}</div>
      <div><a class="l" href="#/orders">${L('My orders', 'నా ఆర్డర్లు')}</a><a class="l" href="admin.html">${L('Shop owner login', 'షాపు యజమాని లాగిన్')}</a></div></div>
      <p class="demo">${L('This is a demo website. Products, prices and reviews are samples, and no real orders are taken.', 'ఇది డెమో వెబ్‌సైట్. వస్తువులు, ధరలు, రివ్యూలు నమూనా మాత్రమే. నిజమైన ఆర్డర్లు తీసుకోబడవు.')}</p></div>`;
}
let toastT;
function toast(msg, link) { const t = $('#toast'); t.innerHTML = `<span>${esc(msg)}</span>${link ? `<a href="${link[0]}">${link[1]}</a>` : '<i></i>'}`; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3600); }

/* ---------- pieces ---------- */
const stock = p => p.stock <= 0 ? `<span class="st no">${L('Sold out', 'అయిపోయింది')}</span>` : p.stock <= CONFIG.lowStock ? `<span class="st low">${L(`Only ${p.stock} left`, `${p.stock} మాత్రమే ఉన్నాయి`)}</span>` : `<span class="st ok">${L('Available', 'అందుబాటులో ఉంది')}</span>`;
const price = p => `<div class="price">${rupee(p.price)}${p.mrp > p.price ? `<s>${rupee(p.mrp)}</s><em>${Math.round((1 - p.price / p.mrp) * 100)}% ${L('off', 'తగ్గింపు')}</em>` : ''}</div>`;
const card = p => `<article class="card ${p.stock <= 0 ? 'out' : ''}"><a href="#/product/${esc(p.id)}"><div class="im"><img src="${imgSrc(p.imgs[0], 1)}" alt="${esc(pname(p))}" loading="lazy" width="480" height="640"></div><h3>${esc(pname(p))}</h3></a><div class="buy"><div class="pr">${price(p)}${stock(p)}</div>
  ${p.stock <= 0 ? `<a class="btn ghost" href="#/product/${esc(p.id)}">${icon('caret-right')}<span>${L('See details', 'వివరాలు')}</span></a>` : p.kind !== 'saree' ? `<a class="btn ghost" href="#/product/${esc(p.id)}">${icon('bag')}<span>${L('Choose size', 'సైజు ఎంచుకోండి')}</span></a>` : `<button class="btn" data-act="add" data-id="${esc(p.id)}">${icon('bag')}<span>${L('Add to cart', 'కార్ట్‌లో వేయండి')}</span></button>`}</div></article>`;
/* Phone-only banners. Each: link, photo, background colour taken from the photo, dark text?, title, line */
const banners = () => [
  ['sarees', 'hero', '#EA93B0', 1, L('Sarees for every happy day', 'ప్రతి శుభదినానికి ఒక చీర'), L('From ₹899', '₹899 నుండి')],
  ['sarees/kanchi', 'kanchi-purple', '#BF8446', 1, L('Kanchi Pattu for weddings', 'పెళ్లిళ్లకు కంచి పట్టు'), L('Pure silk, gold zari', 'ప్యూర్ సిల్క్, బంగారు జరీ')],
  ['dresses', 'leh-orange', '#4A403D', 0, L('Lehengas and half sarees', 'లెహంగాలు, లంగా ఓణీలు'), L('From ₹3,200', '₹3,200 నుండి')],
  ['custom', 'embroidery', '#5C0D18', 0, L('Your design, your size', 'మీ డిజైన్, మీ కొలత'), L('Stitching from ₹650', 'కుట్టు ₹650 నుండి')]
].map(([h, m, c, dark, t, s]) => `<a class="ban ${dark ? 'dk' : ''}" href="#/${h}" style="--c:${c}"><span><b>${t}</b><small>${s}</small></span><img src="${imgSrc(m, 1)}" alt=""></a>`).join('');
const arch = (t, kind) => `<a class="arch" href="#/${KINDS[kind].url}/${t.id}"><div class="im"><img src="${imgSrc(t.img, 1)}" alt="" loading="lazy"></div><b>${P(t.name)}</b><small>${P(t.note)}</small></a>`;
const stars = n => `<div class="stars" role="img" aria-label="${n} / 5">${[1, 2, 3, 4, 5].map(i => icon('star-fill', i > n ? 'off' : '')).join('')}</div>`;
const rev = r => { const p = Store.product(r.product); return `<article class="rev">${stars(r.stars)}<p>${esc(Array.isArray(r.text) ? P(r.text) : r.text)}</p><div class="who">${p ? `<a href="#/product/${esc(p.id)}"><img src="${imgSrc(p.imgs[0], 1)}" alt="${esc(pname(p))}" loading="lazy"></a>` : ''}<div><b>${esc(r.name)}</b><small>${esc(Array.isArray(r.place) ? P(r.place) : r.place)}</small></div></div></article>`; };
/* Newest first, taking turns between sarees, dresses and blouses so every section is seen */
const mixNew = ps => { const n = ps.filter(p => p.isNew && p.stock > 0), mine = n.filter(p => p.added).sort((a, b) => b.added - a.added), q = ['saree', 'dress', 'saree', 'blouse'], by = k => n.filter(p => !p.added && p.kind === k), pool = { saree: by('saree'), dress: by('dress'), blouse: by('blouse') }, out = [...mine]; while (out.length < 8 && Object.values(pool).some(x => x.length)) q.forEach(k => { const p = pool[k].shift(); if (p) out.push(p); }); return out.slice(0, 8); };
const okReviews = () => Store.reviews().filter(r => r.ok);
const sampleNote = () => `<p class="note">${L('Sample reviews, shown for the demo.', 'డెమో కోసం చూపించిన నమూనా రివ్యూలు.')}</p>`;
const empty = (i, h, p, href, b) => `<div class="empty">${icon(i)}<h2>${h}</h2><p>${p}</p><a class="btn" href="${href}">${b}</a></div>`;
const radio = (name, val, label, on, extra = '', cls = '') => `<label class="opt ${cls}"><input type="radio" name="${name}" value="${esc(val)}" ${on ? 'checked' : ''}>${label}${extra}</label>`;
const field = (id, label, attr = '', val = '') => `<div class="f"><label for="${id}">${label}</label><input id="${id}" name="${id}" value="${esc(val)}" ${attr} aria-describedby="${id}-e"><span class="err" id="${id}-e"></span></div>`;

const INSIDE = { halfsaree: ['Langa, blouse and voni', 'లంగా, బ్లౌజ్, ఓణీ'], lehenga: ['Skirt, blouse and dupatta', 'లెహంగా, బ్లౌజ్, దుపట్టా'], pajama: ['Kurta and pajama', 'కుర్తా, పైజామా'], anarkali: ['Dress, bottom and dupatta', 'డ్రెస్, బాటమ్, దుపట్టా'] };

/* ---------- pages ---------- */
const pages = {
  home() {
    const ps = live();
    return `<div class="mtop"><a class="sbar" href="#/search">${icon('magnifying-glass')}${L('Search sarees, kurtas, colours', 'చీర, కుర్తా, రంగు వెతకండి')}</a><div class="bans">${banners()}</div></div><section class="hero"><div class="ph"><img src="assets/img/hero.webp" alt="${L('Woman in a red silk saree with a silver border', 'వెండి అంచు ఎరుపు పట్టు చీరలో మహిళ')}" fetchpriority="high" loading="lazy"></div><div class="tx"><h1>${L('Sarees for every happy day', 'ప్రతి శుభదినానికి ఒక చీర')}</h1><p>${L('Sarees, half sarees, lehengas and kurtas, with blouses stitched to your size.', 'చీరలు, లంగా ఓణీలు, లెహంగాలు, కుర్తాలు. మీ కొలతకు కుట్టిన బ్లౌజులు.')}</p><div class="cta"><a class="btn" href="#/sarees">${L('See sarees', 'చీరలు చూడండి')}</a></div></div></section>
    <section class="wrap sec dsec"><div class="doors">${[['sarees', 'silk-magenta', L('Sarees', 'చీరలు'), L('From ₹899', '₹899 నుండి')], ['blouses', 'bl-violet', L('Blouses', 'బ్లౌజులు'), L('Ready designs', 'రెడీ డిజైన్లు')], ['dresses', 'half-navy', L('Dresses', 'డ్రెస్సులు'), L('Half sarees, lehengas, kurtas', 'లంగా ఓణీ, లెహంగా, కుర్తా')], ['custom', 'embroidery', L('Custom Designing', 'కస్టమ్ డిజైనింగ్'), L('Made for you', 'మీ కోసం కుడతాం')], ['reviews', 'banarasi-peach', L('Customer Reviews', 'కస్టమర్ రివ్యూలు'), L('What women say', 'మహిళల మాటల్లో')]].map(d => `<a class="door" href="#/${d[0]}"><div class="im"><img src="${imgSrc(d[1])}" alt="" style="object-position:50% 18%"></div><b>${d[2]} ${icon('caret-right')}</b><small>${d[3]}</small></a>`).join('')}</div></section>
    <section class="wrap"><h2>${L('Choose your saree type', 'మీ చీర రకం ఎంచుకోండి')}</h2><div class="arches">${TYPES.saree.map(t => arch(t, 'saree')).join('')}</div></section>
    <section class="wrap sec" style="padding-bottom:0"><h2>${L('Traditional dresses', 'సంప్రదాయ డ్రెస్సులు')}</h2><div class="arches five">${TYPES.dress.map(t => arch(t, 'dress')).join('')}</div></section>
    <section class="wrap sec"><h2>${L('New in the shop', 'కొత్తగా వచ్చినవి')}</h2><div class="grid">${mixNew(ps).map(card).join('')}</div></section>
    <section class="wrap"><h2>${L('Shop by your budget', 'మీ బడ్జెట్‌లో చూడండి')}</h2><div class="ptiles">${['print-rose', 'silk-rose', 'jam-blue-2', 'zari'].map((m, i) => `<a class="ptile" href="#/sarees/all?price=${i}"><img src="${imgSrc(m, 1)}" alt="" loading="lazy"><b>${priceName(i)}</b></a>`).join('')}</div></section>
    <section class="sec csec"><div class="band"><div class="wrap sec split"><img src="assets/img/tailor.webp" alt="${L('Tailor stitching red fabric on a sewing machine', 'కుట్టు మిషన్‌పై ఎర్ర బట్ట కుడుతున్న టైలర్')}" loading="lazy"><div><h2>${L('Tell us the design, we will stitch it', 'డిజైన్ చెప్పండి, మేము కుడతాం')}</h2><ul class="how"><li>${icon('camera')}${L('Send a photo or pick a neck design', 'ఫోటో పంపండి లేదా నెక్ డిజైన్ ఎంచుకోండి')}</li><li>${icon('ruler')}${L('We call you and take measurements', 'మేము ఫోన్ చేసి కొలతలు తీసుకుంటాం')}</li><li>${icon('package')}${L('Collect it at the shop or get it at home', 'షాపులో తీసుకోండి లేదా ఇంటికి పంపుతాం')}</li></ul><a class="btn" href="#/custom">${L('Start my design', 'నా డిజైన్ మొదలుపెట్టు')}</a></div></div></div></section>
    <section class="wrap" style="padding-bottom:56px"><h2>${L('Our customers say', 'మా కస్టమర్ల మాట')}</h2><div class="rail">${okReviews().slice(0, 6).map(rev).join('')}</div>${sampleNote()}</section>`;
  },
  list(kind, type, q) {
    const all = TYPES[kind], K = KINDS[kind], base = `#/${K.url}`;
    if (!type) return `<div class="wrap sec"><h1>${P(K.ask)}</h1><p class="lead">${L('Touch a picture to see all designs and prices.', 'డిజైన్లు, ధరలు చూడటానికి ఫోటోపై నొక్కండి.')}</p><div class="types">${all.map(t => arch(t, kind)).join('')}</div><p style="margin-top:34px"><a class="btn ghost" href="${base}/all">${P(K.all)}</a></p></div>`;
    const t = all.find(x => x.id === type); if (!t && type !== 'all') return pages.missing();
    let ps = live().filter(p => p.kind === kind && (type === 'all' || p.type === type));
    const cols = [...new Set(ps.map(p => p.colour))], pr = q.get('price'), co = q.get('colour'), so = q.get('sort') || '';
    if (pr !== null && PRICE[pr]) ps = ps.filter(p => inPrice(p, pr)); if (co) ps = ps.filter(p => p.colour === co);
    ps.sort((a, b) => (b.stock > 0) - (a.stock > 0) || (so === 'low' ? a.price - b.price : so === 'high' ? b.price - a.price : 0));
    const sel = (k, label, opts, v) => `<label>${label}<select data-filter="${k}">${opts.map(([a, b]) => `<option value="${a}" ${String(v ?? '') === String(a) ? 'selected' : ''}>${b}</option>`).join('')}</select></label>`;
    return `<div class="wrap" style="padding-bottom:56px"><a class="back" href="${base}">${icon('arrow-left')}${P(K.types)}</a><h1>${t ? P(t.name) : P(K.allOf)}</h1>
      <div class="chips">${[{ id: 'all', name: ['All', 'అన్నీ'] }, ...all].map(x => `<a class="chip ${x.id === type ? 'on' : ''}" href="${base}/${x.id}">${P(x.name)}</a>`).join('')}</div>
      <div class="tools"><p>${L(`${ps.length} ${ps.length === 1 ? 'design' : 'designs'}`, `${ps.length} డిజైన్లు`)}</p>${sel('price', L('Price', 'ధర'), [['', L('Any price', 'ఏ ధరైనా')], ...PRICE.map((_, i) => [i, priceName(i)])], pr)}${sel('colour', L('Colour', 'రంగు'), [['', L('Any colour', 'ఏ రంగైనా')], ...cols.map(c => [c, P(COLOURS[c] || [c, c])])], co)}${sel('sort', L('Show first', 'ముందు చూపు'), [['', L('Popular', 'పాపులర్')], ['low', L('Low price', 'తక్కువ ధర')], ['high', L('High price', 'ఎక్కువ ధర')]], so)}</div>
      ${ps.length ? `<div class="grid">${ps.map(card).join('')}</div>` : empty('magnifying-glass', L('Nothing found', 'ఏమీ దొరకలేదు'), L('Try another price or colour.', 'వేరే ధర లేదా రంగు చూడండి.'), `${base}/${type}`, L('Show all', 'అన్నీ చూపించు'))}</div>`;
  },
  product(id) {
    const p = Store.product(id); if (!p || p.hidden) return pages.missing();
    const t = typeOf(p), c = COLOURS[p.colour] || [p.colour, p.colour, '#ccc'], S = p.kind === 'saree';
    const ask = L(`Hello, I like this: ${p.name} (${p.id}), ${rupee(p.price)}. Is it available?`, `నమస్తే, నాకు ఇది నచ్చింది: ${pname(p)} (${p.id}), ${rupee(p.price)}. ఉందా?`);
    return `<div class="wrap"><a class="back" href="#/${KINDS[p.kind].url}/${p.type}">${icon('arrow-left')}${t ? P(t.name) : L('Back', 'వెనక్కి')}</a><div class="pd"><div class="pdl"><div class="gal ${p.imgs.length > 1 ? 'peek' : ''}">${p.imgs.map(m => `<button class="zoom" data-act="zoom" aria-label="${L('Zoom photo', 'ఫోటో పెద్దగా చూడండి')}"><img src="${imgSrc(m)}" alt="${esc(pname(p))}"></button>`).join('')}</div><p class="hint">${icon('magnifying-glass')}${L('Touch the photo to see it bigger', 'పెద్దగా చూడటానికి ఫోటోపై నొక్కండి')}</p></div>
      <form data-form="add" data-id="${esc(p.id)}" novalidate><h1>${esc(pname(p))}</h1>${price(p)}${stock(p)}
      <div class="facts"><div><small>${L('Fabric', 'బట్ట')}</small><b>${esc(lang === 'te' ? FABRIC_TE[p.fabric] || p.fabric : p.fabric)}</b></div><div><small>${L('Colour', 'రంగు')}</small><b><span class="dot" style="background:${c[2]}"></span>${esc(P(c))}</b></div>${S ? `<div><small>${L('Length', 'పొడవు')}</small><b>${L('5.5 metres', '5.5 మీటర్లు')}</b></div><div><small>${L('Blouse piece', 'బ్లౌజ్ పీస్')}</small><b>${L('Included', 'ఉంది')}</b></div>` : p.kind === 'dress' && INSIDE[p.type] ? `<div class="wide"><small>${L('You get', 'ఇందులో ఉండేవి')}</small><b>${P(INSIDE[p.type])}</b></div>` : ''}</div>
      ${p.stock > 0 ? (S ? `<fieldset><legend>${L('Do you want the blouse stitched?', 'బ్లౌజ్ కుట్టించాలా?')}</legend><div class="opts">${radio('opt', '', L('No, only the saree', 'వద్దు, చీర మాత్రమే'), 1)}${radio('opt', 'stitch', L('Yes, stitch my blouse', 'అవును, బ్లౌజ్ కుట్టండి'), 0, `<b>+ ${rupee(CONFIG.stitchingFee)}</b>`)}</div></fieldset>` : `<fieldset><legend>${p.kind === 'dress' ? L('Choose your size', 'మీ సైజు ఎంచుకోండి') : L('Choose your size (chest, inches)', 'మీ సైజు ఎంచుకోండి (ఛాతి, అంగుళాలు)')}</legend><div class="opts row">${(p.kind === 'dress' ? ['S', 'M', 'L', 'XL', 'XXL'] : [32, 34, 36, 38, 40, 42, 44]).map(s => radio('opt', s, s)).join('')}</div><span class="st no" id="sizeErr" role="alert"></span></fieldset>`) : ''}
      <div class="acts">${p.stock > 0 ? `<button class="btn full" name="go" value="cart">${icon('bag')}${L('Add to cart', 'కార్ట్‌లో వేయండి')}</button>` : `<button class="btn full" disabled>${L('Sold out', 'అయిపోయింది')}</button>`}<a class="btn ghost full" target="_blank" rel="noopener" href="${esc(waLink(ask))}">${icon('whatsapp-logo')}${L('Ask on WhatsApp', 'వాట్సాప్‌లో అడగండి')}</a></div>
      <ul class="trust"><li>${icon('money')}${L('Pay cash when it reaches home', 'ఇంటికి వచ్చాక డబ్బు ఇవ్వండి')}</li><li>${icon('truck')}${L(`Free delivery above ${rupee(CONFIG.freeDeliveryAbove)}`, `${rupee(CONFIG.freeDeliveryAbove)} పైన ఉచిత డెలివరీ`)}</li></ul></form></div>
      <section style="padding-bottom:56px"><h2>${L('You may also like', 'ఇవి కూడా చూడండి')}</h2><div class="grid">${live().filter(x => x.id !== p.id && x.kind === p.kind && x.stock > 0).sort((a, b) => (b.type === p.type) - (a.type === p.type)).slice(0, 4).map(card).join('')}</div></section></div>`;
  },
  custom() {
    const body = 'M{n}L92 16 112 42 97 52 90 42 88 90 32 90 30 42 23 52 8 42 28 16Z';
    const neck = [['Round', 'రౌండ్', '44 10C44 40 76 40 76 10'], ['Pot neck', 'పాట్ నెక్', '46 10C54 18 42 22 42 32 42 48 78 48 78 32 78 22 66 18 74 10'], ['V neck', 'వి నెక్', '44 10L60 48 76 10'], ['Square', 'స్క్వేర్', '45 10L45 38 75 38 75 10'], ['Boat neck', 'బోట్ నెక్', '36 13C46 24 74 24 84 13'], ['Sweetheart', 'స్వీట్‌హార్ట్', '43 10L43 32C48 24 57 28 60 40 63 28 72 24 77 32L77 10']];
    const opt = (n, en, te, on, extra) => radio(n, en, L(en, te), on, extra);
    return `<div class="wrap sec"><h1>${L('Design your own', 'మీకు నచ్చిన డిజైన్')}</h1><p class="lead">${L('Choose by touching the pictures. We will call you to confirm everything.', 'బొమ్మలపై నొక్కి ఎంచుకోండి. మేము ఫోన్ చేసి అన్నీ నిర్ధారిస్తాం.')}</p>
      <form data-form="custom" class="cform" style="margin-top:30px" novalidate><div>
      <fieldset><legend>${L('What should we stitch?', 'ఏం కుట్టాలి?')}</legend><div class="opts c2">${opt('what', 'Blouse', 'బ్లౌజ్', 1)}${opt('what', 'Saree and blouse', 'చీర, బ్లౌజ్')}${opt('what', 'Lehenga', 'లెహంగా')}${opt('what', 'Half saree', 'లంగా ఓణీ')}${opt('what', 'Kurta or chudidar', 'కుర్తా లేదా చుడీదార్')}${opt('what', 'Kids pattu dress', 'పిల్లల పట్టు డ్రెస్')}</div></fieldset>
      <fieldset><legend>${L('Neck design', 'నెక్ డిజైన్')}</legend><div class="pics">${neck.map((n, i) => `<label class="opt"><input type="radio" name="neck" value="${n[0]}" ${i ? '' : 'checked'}><svg class="n" viewBox="0 0 120 98" aria-hidden="true"><path d="${body.replace('{n}', n[2])}"/></svg>${L(n[0], n[1])}</label>`).join('')}</div></fieldset>
      <fieldset><legend>${L('Sleeves', 'స్లీవ్స్')}</legend><div class="opts c2 sl">${opt('sleeve', 'Short', 'షార్ట్', 1)}${opt('sleeve', 'Elbow', 'ఎల్బో (మోచేతి వరకు)')}${opt('sleeve', 'Puff', 'పఫ్')}${opt('sleeve', 'Full', 'ఫుల్')}</div></fieldset>
      <fieldset><legend>${L('Work', 'వర్క్')}</legend><div class="opts c2">${opt('work', 'Plain', 'ప్లెయిన్', 1)}${opt('work', 'Piping and lace', 'పైపింగ్, లేస్', 0, '<b>+ ₹350</b>')}${opt('work', 'Computer embroidery', 'కంప్యూటర్ ఎంబ్రాయిడరీ', 0, '<b>+ ₹1,200</b>')}${opt('work', 'Maggam work', 'మగ్గం వర్క్', 0, '<b>+ ₹3,000</b>')}</div></fieldset>
      <div class="f"><span class="lab">${L('Photo of the design you like (optional)', 'మీకు నచ్చిన డిజైన్ ఫోటో (ఉంటే)')}</span><label class="up" id="up">${icon('camera')}<span>${L('Touch to add a photo', 'ఫోటో పెట్టడానికి నొక్కండి')}</span><input type="file" accept="image/*" data-photo aria-label="${L('Add a photo', 'ఫోటో పెట్టండి')}"></label></div>
      <div class="two">${field('name', L('Your name', 'మీ పేరు'), 'autocomplete="name" required')}${field('phone', L('Mobile number', 'మొబైల్ నంబర్'), 'type="tel" inputmode="numeric" maxlength="10" autocomplete="tel-national" required')}${field('need', L('When do you need it? (optional)', 'ఎప్పటికి కావాలి? (ఉంటే)'), `type="date" min="${new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10)}"`)}</div>
      <div class="f"><label for="note">${L('Anything else? (optional)', 'ఇంకేమైనా చెప్పాలా? (ఉంటే)')}</label><textarea id="note" name="note" maxlength="500"></textarea></div></div>
      <div class="est"><span>${L('Starting from', 'ప్రారంభ ధర')}</span><b id="est"></b><p style="margin:8px 0 18px">${L('Cloth is extra. Final price after we talk to you.', 'బట్ట ఖర్చు అదనం. మీతో మాట్లాడాక తుది ధర.')}</p><button class="btn ghost full">${L('Send my design', 'నా డిజైన్ పంపండి')}</button></div></form></div>`;
  },
  reviews() {
    const rs = okReviews(), avg = rs.length ? rs.reduce((a, r) => a + r.stars, 0) / rs.length : 0;
    return `<div class="wrap sec"><h1>${L('Customer reviews', 'కస్టమర్ రివ్యూలు')}</h1>${rs.length ? `<div style="display:flex;gap:14px;align-items:center;margin-top:12px"><b style="font:400 44px/1 var(--display)">${avg.toFixed(1)}</b><div>${stars(Math.round(avg))}<span>${L(`${rs.length} reviews`, `${rs.length} రివ్యూలు`)}</span></div></div>` : ''}${sampleNote()}<div class="revs">${rs.map(rev).join('')}</div>
      <form data-form="review" style="max-width:640px;margin-top:56px" novalidate><h2>${L('Tell us your experience', 'మీ అనుభవం చెప్పండి')}</h2><fieldset style="margin-top:20px"><legend>${L('How many stars?', 'ఎన్ని స్టార్లు?')}</legend><div class="opts row" style="grid-template-columns:repeat(5,1fr)">${[1, 2, 3, 4, 5].map(n => radio('stars', n, n + ' ', n === 5, `<span class="stars">${icon('star-fill')}</span>`)).join('')}</div></fieldset>
      <div class="two">${field('name', L('Your name', 'మీ పేరు'), 'maxlength="60"')}${field('place', L('Your town or village', 'మీ ఊరు'), 'maxlength="60"')}</div><div class="f"><label for="text">${L('Your review', 'మీ రివ్యూ')}</label><textarea id="text" name="text" maxlength="300" aria-describedby="text-e"></textarea><span class="err" id="text-e"></span></div><button class="btn">${L('Send review', 'రివ్యూ పంపండి')}</button></form></div>`;
  },
  cart() {
    const c = lines(); if (!c.length) return `<div class="wrap">${empty('bag', L('Your cart is empty', 'మీ కార్ట్ ఖాళీగా ఉంది'), L('Pick a saree you like and it will show here.', 'నచ్చిన చీర ఎంచుకోండి, ఇక్కడ కనిపిస్తుంది.'), '#/sarees', L('See sarees', 'చీరలు చూడండి'))}</div>`;
    const t = totals(c);
    return `<div class="wrap sec"><h1>${L('Your cart', 'మీ కార్ట్')}</h1><div class="cart"><div>${c.map((i, n) => `<div class="line"><a href="#/product/${esc(i.id)}"><img src="${imgSrc(i.p.imgs[0], 1)}" alt=""></a><div><h3>${esc(pname(i.p))}</h3><small>${optName(i)}</small><div class="price">${rupee(i.price * i.qty)}</div><div class="qty"><button data-act="qty" data-n="${n}" data-d="-1" aria-label="${L('One less', 'ఒకటి తగ్గించు')}" ${i.qty < 2 ? 'disabled' : ''}>${icon('minus')}</button><b>${i.qty}</b><button data-act="qty" data-n="${n}" data-d="1" aria-label="${L('One more', 'ఒకటి పెంచు')}" ${room(i.p, c) < 1 ? 'disabled' : ''}>${icon('plus')}</button><button class="rm" data-act="rm" data-n="${n}" aria-label="${L('Remove', 'తీసేయండి')}">${icon('trash')}</button></div></div></div>`).join('')}</div><div class="sum stick">${sumRows(t)}<a class="btn full" href="#/checkout">${L('Buy now', 'ఇప్పుడే కొనండి')}</a></div></div></div>`;
  },
  checkout() {
    const c = lines(); if (!c.length) return pages.cart(); const t = totals(c);
    return `<div class="wrap"><a class="back" href="#/cart">${icon('arrow-left')}${L('Cart', 'కార్ట్')}</a><h1>${L('Where should we send it?', 'ఎక్కడికి పంపాలి?')}</h1><form class="cart" data-form="order" style="padding-bottom:56px" novalidate><div>
      <div class="two">${field('name', L('Your name', 'మీ పేరు'), 'autocomplete="name" maxlength="80"')}${field('phone', L('Mobile number', 'మొబైల్ నంబర్'), 'type="tel" inputmode="numeric" maxlength="10" autocomplete="tel-national"')}</div>
      <div class="f"><label for="address">${L('House, street, village or town', 'ఇంటి నంబర్, వీధి, ఊరు')}</label><textarea id="address" name="address" autocomplete="street-address" maxlength="300" aria-describedby="address-e"></textarea><span class="err" id="address-e"></span></div>${field('pin', L('PIN code', 'పిన్ కోడ్'), 'inputmode="numeric" maxlength="6" autocomplete="postal-code" style="max-width:220px"')}
      <fieldset><legend>${L('How will you pay?', 'డబ్బు ఎలా ఇస్తారు?')}</legend><div class="opts">${radio('pay', 'cod', icon('money') + L('Cash when it reaches home', 'ఇంటికి వచ్చాక నగదు'), 1)}${radio('pay', 'upi', icon('qr-code') + L('PhonePe, Google Pay or UPI', 'ఫోన్‌పే, గూగుల్ పే, UPI'))}</div></fieldset></div>
      <div class="sum stick">${c.map(i => `<div><span>${esc(pname(i.p))} x ${i.qty}</span><span>${rupee(i.price * i.qty)}</span></div>`).join('')}<hr style="border:0;border-top:1px solid var(--line);margin:14px 0">${sumRows(t)}<button class="btn full">${L('Place order', 'ఆర్డర్ చేయండి')}</button><p class="note">${L('Demo: no money is taken and nothing is delivered. Please do not type real personal details.', 'డెమో: డబ్బు తీసుకోబడదు, ఏదీ డెలివరీ కాదు. మీ నిజమైన వివరాలు ఇవ్వకండి.')}</p></div></form></div>`;
  },
  order(id) {
    const o = Store.orders().find(x => x.id === id && Store.mine().includes(id)); if (!o) return pages.missing();
    const msg = `${L('New order', 'కొత్త ఆర్డర్')} ${o.id}\n${o.items.map(i => `${i.name} (${i.id}) x ${i.qty}`).join('\n')}\n${L('Total', 'మొత్తం')}: ${rupee(o.total)}`;
    return `<div class="wrap"><div class="empty done">${icon('check')}<h2>${L('Your order is placed', 'మీ ఆర్డర్ అందింది')}</h2><p>${L('Order number', 'ఆర్డర్ నంబర్')} <b>${o.id}</b>. ${L('Total', 'మొత్తం')} <b>${rupee(o.total)}</b></p><div style="display:flex;flex-wrap:wrap;gap:12px;justify-content:center"><a class="btn" target="_blank" rel="noopener" href="${esc(waLink(msg))}">${icon('whatsapp-logo')}${L('Send on WhatsApp', 'వాట్సాప్‌లో పంపండి')}</a><a class="btn ghost" href="#/orders">${L('My orders', 'నా ఆర్డర్లు')}</a></div></div></div>`;
  },
  orders() {
    const m = Store.mine(), os = Store.orders().filter(o => m.includes(o.id)), s = { new: L('Order received', 'ఆర్డర్ అందింది'), packed: L('Packed', 'ప్యాక్ చేశాం'), sent: L('On the way', 'దారిలో ఉంది'), delivered: L('Delivered', 'చేరింది'), cancelled: L('Cancelled', 'రద్దయింది') };
    if (!os.length) return `<div class="wrap">${empty('package', L('No orders yet', 'ఇంకా ఆర్డర్లు లేవు'), L('Your orders from this phone will show here.', 'ఈ ఫోన్ నుండి చేసిన ఆర్డర్లు ఇక్కడ కనిపిస్తాయి.'), '#/sarees', L('See sarees', 'చీరలు చూడండి'))}</div>`;
    return `<div class="wrap sec"><h1>${L('My orders', 'నా ఆర్డర్లు')}</h1><div class="revs">${os.map(o => `<article class="rev"><b>${o.id}: ${s[o.status]}</b>${o.items.map(i => { const p = Store.product(i.id); return `<div class="who" style="margin:0">${p ? `<img src="${imgSrc(p.imgs[0], 1)}" alt="">` : ''}<div><b>${esc(p ? pname(p) : i.name)}</b><small>x ${i.qty}</small></div></div>`; }).join('')}<div class="price">${rupee(o.total)}</div></article>`).join('')}</div></div>`;
  },
  search() { return `<div class="wrap sec"><h1>${L('Search', 'వెతకండి')}</h1><div class="f" style="max-width:640px;margin-top:20px"><label for="q">${L('Type a saree name, colour or number', 'చీర పేరు, రంగు లేదా నంబర్ రాయండి')}</label><input id="q" type="search" autocomplete="off"></div><div id="res"></div></div>`; },
  thanks() { return `<div class="wrap"><div class="empty done">${icon('check')}<h2>${L('We got your design', 'మీ డిజైన్ అందింది')}</h2><p>${L('In the real shop, we would now call you to take measurements.', 'అసలు షాపులో, ఇప్పుడు మేము ఫోన్ చేసి కొలతలు తీసుకుంటాం.')}</p><a class="btn" href="#/sarees">${L('See sarees', 'చీరలు చూడండి')}</a></div></div>`; },
  missing() { return `<div class="wrap">${empty('magnifying-glass', L('This page is not here', 'ఈ పేజీ లేదు'), L('It may have been sold or removed.', 'అది అమ్ముడై ఉండవచ్చు లేదా తీసేసి ఉండవచ్చు.'), '#/', L('Go home', 'హోమ్‌కి వెళ్ళండి'))}</div>`; }
};

/* ---------- cart maths ---------- */
const unit = (p, opt) => p.price + (opt === 'stitch' ? CONFIG.stitchingFee : 0);
/* Cart joined with live products. Hidden or sold-out items drop out, and quantity never goes above stock. */
function lines() {
  const ps = live(), left = {};
  return Store.cart().map(i => { const p = ps.find(x => x.id === i.id); if (!p) return null; left[p.id] ??= p.stock; const qty = Math.min(i.qty, left[p.id]); left[p.id] -= qty; return qty > 0 ? { ...i, qty, p, price: unit(p, i.opt) } : null; }).filter(Boolean);
}
const bare = c => c.map(({ id, qty, opt }) => ({ id, qty, opt }));
const room = (p, c) => p.stock - c.filter(i => i.id === p.id).reduce((a, i) => a + i.qty, 0);
const totals = c => { const sub = c.reduce((a, i) => a + i.price * i.qty, 0), fee = sub >= CONFIG.freeDeliveryAbove ? 0 : CONFIG.deliveryFee; return { sub, fee, total: sub + fee }; };
const sumRows = t => `<div><span>${L('Items', 'వస్తువులు')}</span><span>${rupee(t.sub)}</span></div><div><span>${L('Delivery', 'డెలివరీ')}</span><span>${t.fee ? rupee(t.fee) : L('Free', 'ఉచితం')}</span></div><div class="tot"><span>${L('Total', 'మొత్తం')}</span><span>${rupee(t.total)}</span></div>`;
const optName = i => i.opt === 'stitch' ? L('With blouse stitching', 'బ్లౌజ్ కుట్టుతో') : i.opt ? `${L('Size', 'సైజు')} ${esc(i.opt)}` : L('Saree only', 'చీర మాత్రమే');
function addToCart(id, opt) {
  const c = bare(lines()), p = Store.product(id);
  if (!p || p.hidden || room(p, c) < 1) return toast(L('No more pieces left', 'ఇంకా పీసులు లేవు'), ['#/cart', L('Cart', 'కార్ట్')]);
  const f = c.find(i => i.id === id && i.opt === opt); f ? f.qty++ : c.push({ id, qty: 1, opt });
  Store.saveCart(c); frame(cur.section); $('.count')?.classList.add('bump');
  toast(L('Added to your cart', 'కార్ట్‌లో వేశాం'), ['#/cart', L('See cart', 'కార్ట్ చూడండి')]);
}

/* ---------- router ---------- */
let cur = {}, photo = '';
const kindOf = url => Object.keys(KINDS).find(k => KINDS[k].url === url);
function route(keep) {
  const [path, qs] = location.hash.replace(/^#\/?/, '').split('?'), [a = '', b] = path.split('/').map(decodeURIComponent), q = new URLSearchParams(qs);
  const section = a === 'product' ? KINDS[Store.product(b)?.kind]?.url || '' : a;
  cur = { a, b, q, section }; photo = ''; document.body.dataset.page = a || 'home';
  const html = a === '' ? pages.home() : kindOf(a) ? pages.list(kindOf(a), b, q) : ['product', 'order'].includes(a) ? pages[a](b) : ['custom', 'reviews', 'cart', 'checkout', 'orders', 'search', 'thanks'].includes(a) ? pages[a]() : pages.missing();
  frame(section); $('#main').innerHTML = `<div class="${keep ? '' : 'page'}">${html}</div>`;
  document.title = `${a ? ($('#main h1, #main h2')?.textContent || '') + ' | ' : ''}${P(CONFIG.name)}`;
  if (!keep) { scrollTo(0, 0); $('#toast').classList.remove('on'); if (route.ready) $('#main').focus({ preventScroll: true }); } route.ready = true;
  if (a === 'custom') estimate(); if (a === 'search') { $('#q').focus(); }
}
const WORK = { 'Plain': 0, 'Piping and lace': 350, 'Computer embroidery': 1200, 'Maggam work': 3000 }, BASE = { 'Blouse': 650, 'Saree and blouse': 900, 'Lehenga': 3500, 'Kids pattu dress': 1800, 'Half saree': 2200, 'Kurta or chudidar': 750 };
const estOf = f => BASE[f.get('what')] + WORK[f.get('work')];
function estimate() { $('#est').textContent = rupee(estOf(new FormData($('[data-form=custom]')))); }

/* ---------- forms ---------- */
function showPhoto() { const u = $('#up'); u.querySelector('img,.i')?.remove(); u.insertAdjacentHTML('afterbegin', `<img src="${photo}" alt="">`); $('span', u).textContent = L('Photo added. Touch to change.', 'ఫోటో పెట్టారు. మార్చడానికి నొక్కండి.'); }
const must = L2 => v => v.trim() ? '' : L2();
const RULES = {
  name: must(() => L('Please type your name', 'మీ పేరు రాయండి')), address: must(() => L('Please type your address', 'మీ చిరునామా రాయండి')), text: must(() => L('Please write a few words', 'కొన్ని మాటలు రాయండి')),
  phone: v => /^[6-9]\d{9}$/.test(v.trim()) ? '' : L('Please type a 10 digit mobile number', '10 అంకెల మొబైల్ నంబర్ రాయండి'), pin: v => /^[1-9]\d{5}$/.test(v.trim()) ? '' : L('Please type a 6 digit PIN code', '6 అంకెల పిన్ కోడ్ రాయండి')
};
function valid(form) { let first; for (const k in RULES) { const el = form.elements[k]; if (!el) continue; const e = RULES[k](el.value); el.setAttribute('aria-invalid', !!e); $('#' + k + '-e').textContent = e; if (e) first ??= el; } first?.focus(); return !first; }
const submit = {
  add(form, f) { const p = Store.product(form.dataset.id), opt = f.get('opt'); if (p.kind !== 'saree' && !opt) { $('#sizeErr').textContent = L('Please choose a size', 'సైజు ఎంచుకోండి'); form.querySelector('[name=opt]').focus(); return; } if ($('#sizeErr')) $('#sizeErr').textContent = ''; addToCart(p.id, opt || ''); },
  order(form, f) {
    if (!valid(form)) return; const c = lines(), t = totals(c);
    const o = Store.placeOrder({ name: f.get('name').trim(), phone: f.get('phone').trim(), address: f.get('address').trim(), pin: f.get('pin').trim(), pay: f.get('pay'), items: c.map(i => ({ id: i.id, qty: i.qty, opt: i.opt, price: i.price, name: i.p.name })), fee: t.fee, total: t.total });
    if (!o) { toast(L('Stock changed. Please check your cart.', 'స్టాక్ మారింది. కార్ట్ చూడండి.'), ['#/cart', L('Cart', 'కార్ట్')]); return; } location.hash = '#/order/' + o.id;
  },
  custom(form, f) {
    if (!valid(form)) return; const rs = Store.requests(), g = k => String(f.get(k) || '').trim();
    const ok = Store.saveRequests([{ id: Store.nextId(rs, 'C', 100), at: Date.now(), name: g('name'), phone: g('phone'), what: g('what'), neck: g('neck'), sleeve: g('sleeve'), work: g('work'), need: g('need'), note: g('note'), photo, est: estOf(f), status: 'new' }, ...rs]);
    ok ? location.hash = '#/thanks' : toast(L('Could not save. Try without the photo.', 'సేవ్ కాలేదు. ఫోటో లేకుండా ప్రయత్నించండి.'));
  },
  review(form, f) {
    if (!valid(form)) return; const rs = Store.reviews();
    Store.saveReviews([{ id: Store.nextId(rs, 'R', 0), name: f.get('name').trim(), place: f.get('place').trim(), stars: +f.get('stars'), product: '', ok: false, text: f.get('text').trim() }, ...rs]);
    form.reset(); toast(L('Thank you. It will show after the shop checks it.', 'ధన్యవాదాలు. షాపు చూశాక కనిపిస్తుంది.'));
  }
};
addEventListener('submit', e => { const k = e.target.dataset.form; if (!k) return; e.preventDefault(); submit[k](e.target, new FormData(e.target)); });
addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return; const d = b.dataset;
  if (d.act === 'lang') { lang = lang === 'te' ? 'en' : 'te'; Store.setLang(lang);
    const y = scrollY, old = $('main form'), kept = old ? [...new FormData(old)].filter(x => typeof x[1] === 'string') : [], ph = photo; route(true);
    const fm = $('main form'); if (fm) kept.forEach(([k, v]) => { if (fm.elements[k]) fm.elements[k].value = v; }); if (cur.a === 'custom') { photo = ph; if (ph) showPhoto(); estimate(); } scrollTo(0, y); }
  if (d.act === 'add') addToCart(d.id, '');
  if (d.act === 'zoom') { const r = b.getBoundingClientRect(); b.firstChild.style.transformOrigin = e.detail ? `${(e.clientX - r.left) / r.width * 100}% ${(e.clientY - r.top) / r.height * 100}%` : '50% 50%'; b.classList.toggle('in'); }
  if (d.act === 'qty' || d.act === 'rm') { const c = lines(); d.act === 'rm' ? c.splice(d.n, 1) : c[d.n].qty += +d.d; Store.saveCart(bare(c)); const y = scrollY; route(true); scrollTo(0, y); }
});
addEventListener('change', async e => {
  const t = e.target;
  if (t.dataset.filter) { const q = cur.q; t.value ? q.set(t.dataset.filter, t.value) : q.delete(t.dataset.filter); history.replaceState(null, '', `#/${cur.a}/${cur.b}${q.size ? '?' + q : ''}`); const y = scrollY, k = t.dataset.filter; route(true); scrollTo(0, y); $(`[data-filter=${k}]`).focus({ preventScroll: true }); }
  if (t.closest('[data-form=custom]') && t.type === 'radio') estimate();
  if ('photo' in t.dataset && t.files[0]) { try { photo = await shrinkPhoto(t.files[0]); showPhoto(); } catch { toast(L('This photo did not open. Try another.', 'ఈ ఫోటో తెరుచుకోలేదు. వేరేది ప్రయత్నించండి.')); } }
});
addEventListener('input', e => {
  if (e.target.id !== 'q') return; const w = e.target.value.toLowerCase().split(/\s+/).filter(Boolean);
  const hit = w.length ? live().filter(p => { const t = typeOf(p), s = [p.id, p.name, p.te, p.fabric, p.kind, ...(t?.name || []), ...(COLOURS[p.colour] || []).slice(0, 2)].join(' ').toLowerCase(); return w.every(x => s.includes(x)); }) : [];
  $('#res').innerHTML = !w.length ? '' : hit.length ? `<div class="grid">${hit.map(card).join('')}</div>` : `<p>${L('Nothing found. Try a colour like red or pink.', 'ఏమీ దొరకలేదు. ఎరుపు, గులాబీ లాంటి రంగు రాయండి.')}</p>`;
});
addEventListener('hashchange', () => route());
/* Admin changes in another tab show up here straight away, unless the customer is filling a form */
addEventListener('storage', () => { if (!['custom', 'checkout', 'reviews', 'search'].includes(cur.a)) { const y = scrollY; route(true); scrollTo(0, y); } });
route();
