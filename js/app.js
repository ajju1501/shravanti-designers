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
  ['custom', 'scissors', L('Custom Designing', 'కస్టమ్ డిజైనింగ్'), L('Custom', 'కస్టమ్')], ['classes', 'graduation-cap', L('Classes', 'క్లాసులు')], ['reviews', 'star', L('Customer Reviews', 'కస్టమర్ రివ్యూలు'), L('Reviews', 'రివ్యూలు')]];

/* ---------- frame ---------- */
function frame(section) {
  document.documentElement.lang = lang;
  const n = Store.cart().reduce((a, i) => a + i.qty, 0);
  const logo = logoHTML(P(CONFIG.name));
  $('#top').innerHTML = `<div class="wrap bar"><a class="logo" href="#/" aria-label="${P(CONFIG.name)}">${logo}</a>
    <nav class="nav" aria-label="${L('Main', 'ప్రధాన')}">${NAV().map(([k, , t, s]) => `<a href="#/${k}" class="${section === k ? 'on' : ''}">${s ? `<span class="wide">${t}</span><span class="slim">${s}</span>` : t}</a>`).join('')}</nav>
    <button class="lang" data-act="lang" lang="${lang === 'te' ? 'en' : 'te'}">${lang === 'te' ? 'English' : 'తెలుగు'}</button>
    <a class="ib" href="#/search" aria-label="${L('Search', 'వెతకండి')}">${icon('magnifying-glass')}</a>
    <a class="ib" href="#/cart" aria-label="${L('Cart', 'కార్ట్')}, ${n}">${icon('bag')}${n ? `<span class="count">${n}</span>` : ''}</a></div>`;
  $('#tabs').innerHTML = [['', 'house', L('Home', 'హోమ్')], ...NAV().filter(n => n[0] !== 'reviews')].map(([k, i, t, s]) => `<a href="#/${k}" class="${section === k ? 'on' : ''}">${icon(i)}${s || t}</a>`).join('');
  $('#wa').href = waLink(L('Hello Shravanti Designers, I want to ask about sarees and blouses.', 'నమస్తే శ్రావంతి డిజైనర్స్, చీరలు, బ్లౌజుల గురించి అడగాలి.'));
  $('#wa').setAttribute('aria-label', L('Chat on WhatsApp', 'వాట్సాప్‌లో మాట్లాడండి')); $('#wa').innerHTML = icon('whatsapp-logo');
  $('#foot').innerHTML = `<div class="wrap"><div class="cols"><div><div class="logo">${logo}</div>
      <p>${icon('map-pin')}${esc(P(CONFIG.address))}</p><p>${icon('storefront')}${esc(P(CONFIG.hours))}</p>${CONFIG.phone ? `<p>${icon('phone')}<a href="tel:${esc(CONFIG.phone)}">${esc(CONFIG.phone)}</a></p>` : ''}</div>
      <div>${NAV().map(([k, , t]) => `<a class="l" href="#/${k}">${t}</a>`).join('')}</div>
      <div><a class="l" target="_blank" rel="noopener" href="${esc($('#wa').href)}">${L('Chat on WhatsApp', 'వాట్సాప్‌లో మాట్లాడండి')}</a><a class="l" href="#/orders">${L('My orders', 'నా ఆర్డర్లు')}</a><a class="l" href="admin.html">${L('Shop owner login', 'షాపు యజమాని లాగిన్')}</a></div></div>
      <p class="demo">${L('This is a demo website. Products, prices and reviews are samples, and no real orders are taken.', 'ఇది డెమో వెబ్‌సైట్. వస్తువులు, ధరలు, రివ్యూలు నమూనా మాత్రమే. నిజమైన ఆర్డర్లు తీసుకోబడవు.')}</p></div>`;
}
let toastT;
function toast(msg, link) { const t = $('#toast'); t.innerHTML = `<span>${esc(msg)}</span>${link ? `<a href="${link[0]}">${link[1]}</a>` : '<i></i>'}`; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3600); }

/* ---------- pieces ---------- */
const stock = p => p.stock <= 0 ? `<span class="st no">${L('Sold out', 'అయిపోయింది')}</span>` : p.stock <= CONFIG.lowStock ? `<span class="st low">${L(`Only ${p.stock} left`, `${p.stock} మాత్రమే ఉన్నాయి`)}</span>` : `<span class="st ok">${L('Available', 'అందుబాటులో ఉంది')}</span>`;
const price = p => `<div class="price">${rupee(p.price)}${p.mrp > p.price ? `<s>${rupee(p.mrp)}</s><em>${Math.round((1 - p.price / p.mrp) * 100)}% ${L('off', 'తగ్గింపు')}</em>` : ''}</div>`;
const card = p => `<article class="card ${p.stock <= 0 ? 'out' : ''}"><a href="#/product/${esc(p.id)}"><div class="im"><img src="${imgSrc(p.imgs[0], 1)}" alt="${esc(pname(p))}" loading="lazy" width="480" height="640"></div><h3>${esc(pname(p))}</h3></a><div class="buy"><div class="pr">${price(p)}${stock(p)}</div>
  ${p.stock <= 0 ? `<a class="btn ghost" href="#/product/${esc(p.id)}">${icon('caret-right')}<span>${L('See details', 'వివరాలు')}</span></a>` : p.kind !== 'saree' ? `<a class="btn ghost" href="#/product/${esc(p.id)}">${icon('bag')}<span>${L('Choose size', 'సైజు ఎంచుకోండి')}</span></a>` : `<button class="btn" data-act="add" data-id="${esc(p.id)}">${icon('bag')}<span>${L('Add to cart', 'కార్ట్‌లో వేయండి')}</span></button>`}</div></article>`;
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

/* ---------- home and class pieces ---------- */
const courses = () => Store.courses().filter(c => !c.hidden);
const cname = c => lang === 'te' && c.te ? c.te : c.name, cnote = c => lang === 'te' && c.noteTe ? c.noteTe : c.note;
const weeks = c => L(`${c.weeks} ${c.weeks == 1 ? 'week' : 'weeks'}`, `${c.weeks} వారాలు`);
const sampleCourse = () => L('Sample courses. The real names, fees and timings will come from the shop.', 'నమూనా కోర్సులు. అసలు పేర్లు, ఫీజులు, సమయాలు షాపు ఇస్తుంది.');
const lesson = (html, cls) => { const al = cls === 'playb' ? ` aria-label="${L('Play the free lesson', 'ఉచిత పాఠం చూడండి')}"` : ''; return CONFIG.lessonVideo ? `<a class="${cls}" target="_blank" rel="noopener" href="${esc(CONFIG.lessonVideo)}"${al}>${html}</a>` : `<button type="button" class="${cls}" data-act="lesson"${al}>${html}</button>`; };
/* One full-screen outfit. The next one slides up over it as you scroll. */
const slide = p => `<article class="one"><a class="im" href="#/product/${esc(p.id)}" tabindex="-1" aria-hidden="true"><img src="${imgSrc(p.imgs[0])}" alt="" loading="lazy"></a><form class="tx" data-form="add" data-id="${esc(p.id)}" novalidate><h2><a href="#/product/${esc(p.id)}">${esc(pname(p))}</a></h2>${lang === 'en' && p.te ? `<p class="te" lang="te">${esc(p.te)}</p>` : ''}${price(p)}
  ${p.kind === 'saree' ? `<p class="d">${L('Blouse piece included', 'బ్లౌజ్ పీస్ ఉంది')}</p>` : `<div class="sz" role="radiogroup" aria-label="${L('Size', 'సైజు')}">${(p.kind === 'dress' ? ['S', 'M', 'L', 'XL', 'XXL'] : [32, 34, 36, 38, 40]).map(z => `<label><input type="radio" name="opt" value="${z}"><span>${z}</span></label>`).join('')}</div><span class="sizeErr" role="alert"></span>`}
  <div class="go"><button class="btn">${L('Add to cart', 'కార్ట్‌లో వేయండి')}</button><a class="btn o" target="_blank" rel="noopener" href="${esc(waLink(L(`Hello, I like this: ${p.name} (${p.id}), ${rupee(p.price)}. Is it available?`, `నమస్తే, నాకు ఇది నచ్చింది: ${pname(p)} (${p.id}), ${rupee(p.price)}. ఉందా?`)))}">${L('Ask on WhatsApp', 'వాట్సాప్‌లో అడగండి')}</a></div></form></article>`;
const NECK = { 'Round': 'C205 168 315 168 320 62', 'Square': 'L208 146 L312 146 L320 62', 'V neck': 'L260 176 L320 62', 'Boat neck': 'C215 92 305 92 320 62' };
const cutPath = n => `M200 62 ${NECK[n]} L388 88 L470 176 L412 222 L384 190 C376 250 382 300 388 356 L132 356 C138 300 144 250 136 190 L108 222 L50 176 L132 88 Z`;

/* ---------- pages ---------- */
const pages = {
  home() {
    const ps = live(), from = (kind, type) => { const x = ps.filter(p => p.kind === kind && (!type || p.type === type)).map(p => p.price); return x.length ? L(`From ${rupee(Math.min(...x))}`, `${rupee(Math.min(...x))} నుండి`) : ''; };
    const roll = [['saree', 'kanchi', 'kanchi-cream'], ['saree', 'banarasi', 'banarasi-sea'], ['dress', 'halfsaree', 'half-navy'], ['saree', 'uppada', 'jam-sunset'], ['dress', 'lehenga', 'leh-orange'], ['blouse', '', 'bl-violet'], ['dress', 'kurta', 'kur-wine'], ['saree', 'cotton', 'cotton-mustard'], ['dress', 'anarkali', 'ana-blue']];
    // Products added in the admin come first, then the chosen favourites, then anything new
    const pick = [...new Map([...ps.filter(p => p.added && p.isNew).sort((a, b) => b.added - a.added).slice(0, 2), ...['S404', 'D103', 'D205'].map(id => ps.find(p => p.id === id)), ...mixNew(ps)].filter(p => p && p.stock > 0).map(p => [p.id, p])).values()].slice(0, 3);
    const rack = mixNew(ps.filter(p => !pick.includes(p) && p.imgs[0] !== 'kanchi-purple')).slice(0, 6), cs = courses();
    return `<a class="sbar" href="#/search">${icon('magnifying-glass')}${L('Search sarees, kurtas, colours', 'చీర, కుర్తా, రంగు వెతకండి')}</a>
    <section class="open"><div><h1>${L('Wear it, or learn to make it.', 'కట్టుకోండి, లేదా కుట్టడం నేర్చుకోండి.')}</h1><p>${L('Sarees and dresses from our shop. Tailoring classes from the same hands.', 'మా షాపు చీరలు, డ్రెస్సులు. అవే చేతుల నుండి కుట్టు క్లాసులు.')}</p><div class="go"><a class="btn" href="#/sarees">${L('See the sarees', 'చీరలు చూడండి')}</a><a class="btn ghost" href="#/classes">${L('Join a class', 'క్లాసులో చేరండి')}</a></div></div>
      <div class="gates"><a class="gate" href="#/sarees"><div class="im"><img src="${imgSrc('kanchi-purple')}" alt="${L('Woman in a purple pattu saree', 'ఊదా పట్టు చీరలో మహిళ')}" fetchpriority="high"></div><b>${L('The shop', 'షాపు')}</b></a><a class="gate" href="#/classes"><div class="im"><img src="${imgSrc('tailor')}" alt="${L('Woman stitching red cloth at a sewing machine', 'కుట్టు మిషన్‌పై ఎర్ర బట్ట కుడుతున్న మహిళ')}"></div><b>${L('The class', 'క్లాసు')}</b></a></div></section>
    <section class="cloth"><div class="chd"><h2>${L('Pull the saree to see more', 'మరిన్ని చూడటానికి చీరను లాగండి')}</h2><div class="arr"><button class="ib" data-act="roll" data-d="-1" aria-label="${L('Go back', 'వెనక్కి')}">${icon('caret-left')}</button><button class="ib" data-act="roll" data-d="1" aria-label="${L('See more', 'మరిన్ని')}">${icon('caret-right')}</button></div></div><div class="zari"></div>
      <div class="roll" tabindex="0" role="group" aria-label="${L('Types', 'రకాలు')}">${roll.map(([k, t, m]) => `<a href="#/${KINDS[k].url}${t ? '/' + t : ''}"><img src="${imgSrc(m, 1)}" srcset="${imgSrc(m, 1)} 480w, ${imgSrc(m)} 1000w" sizes="(max-width:699px) 224px, 34vw" alt="" loading="lazy"><span>${t ? P(TYPES[k].find(x => x.id === t).name) : P(KINDS[k].many)}<small>${from(k, t)}</small></span></a>`).join('')}</div><div class="zari"></div></section>
    <section class="stack" aria-label="${L('New in the shop', 'కొత్తగా వచ్చినవి')}">${pick.map(slide).join('')}</section>
    ${rack.length ? `<section class="rack"><h2>${L('On the rack today', 'ఈరోజు షాపులో')}</h2><div class="hang">${rack.map(p => `<a href="#/product/${esc(p.id)}"><div class="im"><img src="${imgSrc(p.imgs[0], 1)}" alt="" loading="lazy"></div><b>${esc(pname(p))}</b><span>${rupee(p.price)}</span></a>`).join('')}</div></section>` : ''}
    <section class="stack"><article class="one"><div class="im"><img src="${imgSrc('tailor')}" alt="" loading="lazy">${lesson(`<span class="play">${icon('play')}</span>`, 'playb')}</div><div class="tx"><h2>${L('Free lesson: measure for a blouse', 'ఉచిత పాఠం: బ్లౌజ్ కొలతలు')}</h2><p class="d">${L('Watch one short lesson. If you like it, join the full class.', 'ఒక చిన్న పాఠం చూడండి. నచ్చితే పూర్తి క్లాసులో చేరండి.')}</p><div class="go">${lesson(L('Watch the lesson', 'పాఠం చూడండి'), 'btn')}</div>${CONFIG.lessonVideo ? '' : `<p class="smp">${L('Sample. The video will be recorded at the shop.', 'నమూనా. వీడియో షాపులో తీస్తారు.')}</p>`}</div></article></section>
    ${cs.length ? `<section class="school"><div class="ph"><img src="${imgSrc('embroidery')}" alt="" loading="lazy"></div><div class="tx"><h2>${L('Learn tailoring with us', 'మా దగ్గర కుట్టు నేర్చుకోండి')}</h2><p>${L('Start with no experience. Come to the shop, or learn from home on your phone.', 'అనుభవం అవసరం లేదు. షాపుకు రండి, లేదా ఇంటి నుండే ఫోన్‌లో నేర్చుకోండి.')}</p>
      ${cs.slice(0, 5).map((c, i) => `<button class="lv" data-act="course" aria-expanded="${!i}"><b>${esc(cname(c))}<i>${weeks(c)}</i></b><span><em>${esc(cnote(c))}</em></span></button>`).join('')}
      <a class="btn w" href="#/classes">${L('Book a seat', 'సీటు బుక్ చేయండి')}</a><p class="smp">${sampleCourse()}</p></div></section>` : ''}
    <section class="loop"><div class="paper"><svg viewBox="30 40 460 336" role="img" aria-label="${L('Blouse front pattern', 'బ్లౌజ్ ముందు భాగం')}"><path class="cut" d="${cutPath('Round')}"/><path class="m" d="M128 214H392M260 190V352M86 110v84"/><text x="300" y="206">${L('Chest', 'ఛాతి')}</text><text x="268" y="340">${L('Length', 'పొడవు')}</text><text x="60" y="246">${L('Sleeve', 'స్లీవ్')}</text></svg><div class="necks" role="group" aria-label="${L('Neck design', 'నెక్ డిజైన్')}">${[['Round', 'రౌండ్'], ['Square', 'స్క్వేర్'], ['V neck', 'వి నెక్'], ['Boat neck', 'బోట్']].map((n, i) => `<button data-act="neck" data-n="${n[0]}" aria-pressed="${!i}">${L(n[0].replace('Boat neck', 'Boat'), n[1])}</button>`).join('')}</div></div>
      <div><h2>${L('Bring the cloth. We will stitch it.', 'బట్ట తీసుకురండి. మేము కుడతాం.')}</h2><p>${L('Tap a neck to see the shape. Choose sleeves and work next, and we call you to confirm before cutting. From ₹650.', 'నెక్ నొక్కి ఆకారం చూడండి. తర్వాత స్లీవ్స్, వర్క్ ఎంచుకోండి. కత్తిరించే ముందు ఫోన్ చేసి నిర్ధారిస్తాం. ₹650 నుండి.')}</p><a class="btn" id="mk" href="#/custom?neck=Round">${L('Design my blouse', 'నా బ్లౌజ్ డిజైన్ చేయండి')}</a></div></section>
    ${okReviews().length ? `<section class="said"><h2>${L('Our customers say', 'మా కస్టమర్ల మాట')}</h2><div class="rail">${okReviews().slice(0, 6).map(rev).join('')}</div>${sampleNote()}<p><a class="lnk" href="#/reviews">${L('Read all reviews', 'అన్ని రివ్యూలు చదవండి')}${icon('caret-right')}</a></p></section>` : ''}`;
  },
  classes() {
    const cs = courses(), open = cs.find(c => c.seats > 0);
    const head = `<section class="chead"><div><h1>${L('Learn tailoring with us', 'మా దగ్గర కుట్టు నేర్చుకోండి')}</h1><p class="lead">${L('Start with no experience. Come to the shop, or learn from home on your phone.', 'అనుభవం అవసరం లేదు. షాపుకు రండి, లేదా ఇంటి నుండే ఫోన్‌లో నేర్చుకోండి.')}</p>${lesson(icon('play') + L('Watch a free lesson', 'ఉచిత పాఠం చూడండి'), 'btn ghost')}</div><div class="im"><img src="${imgSrc('tailor')}" alt="${L('Woman stitching red cloth at a sewing machine', 'కుట్టు మిషన్‌పై ఎర్ర బట్ట కుడుతున్న మహిళ')}"></div></section>`;
    if (!cs.length) return `<div class="wrap sec">${head}${empty('graduation-cap', L('New classes soon', 'త్వరలో కొత్త క్లాసులు'), L('Please ask us on WhatsApp.', 'వాట్సాప్‌లో అడగండి.'), '#/', L('Go home', 'హోమ్‌కి వెళ్ళండి'))}</div>`;
    return `<div class="wrap sec">${head}<form data-form="classes" class="cform" novalidate><div>
      <fieldset><legend>${L('Choose your course', 'మీ కోర్సు ఎంచుకోండి')}</legend><div class="opts">${cs.map(c => `<label class="opt crs ${c.seats > 0 ? '' : 'full'}"><input type="radio" name="course" value="${esc(c.id)}" ${c === open ? 'checked' : ''} ${c.seats > 0 ? '' : 'disabled'}><span><strong>${esc(cname(c))}</strong><small>${esc(cnote(c))}</small></span><b>${c.fee ? rupee(c.fee) : L('Ask for fee', 'ఫీజు అడగండి')}<small>${weeks(c)}</small><small class="${c.seats > 3 ? '' : 'st no'}">${c.seats > 0 ? L(`${c.seats} ${c.seats === 1 ? 'seat' : 'seats'} left`, `${c.seats} సీట్లు ఉన్నాయి`) : L('Batch full', 'సీట్లు నిండాయి')}</small></b></label>`).join('')}</div></fieldset>
      <fieldset><legend>${L('Where will you learn?', 'ఎక్కడ నేర్చుకుంటారు?')}</legend><div class="opts c2">${radio('where', 'At the shop', icon('storefront') + L('At the shop', 'షాపులో'), 1)}${radio('where', 'At home, on phone', icon('house') + L('At home, on phone', 'ఇంట్లో, ఫోన్‌లో'))}</div></fieldset>
      <div class="two">${field('name', L('Your name', 'మీ పేరు'), 'autocomplete="name" maxlength="80"')}${field('phone', L('Mobile number', 'మొబైల్ నంబర్'), 'type="tel" inputmode="numeric" maxlength="10" autocomplete="tel-national"')}</div></div>
      <div class="est"><span id="cn"></span><b id="cf"></b><p style="margin:8px 0 18px">${L('Pay at the shop after we call you. Nothing to pay now.', 'మేము ఫోన్ చేశాక షాపులో చెల్లించండి. ఇప్పుడు ఏమీ కట్టనవసరం లేదు.')}</p><button class="btn w full" ${open ? '' : 'disabled'}>${L('Book a seat', 'సీటు బుక్ చేయండి')}</button></div></form><p class="note">${sampleCourse()}</p></div>`;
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
      ${p.stock > 0 ? (S ? `<fieldset><legend>${L('Do you want the blouse stitched?', 'బ్లౌజ్ కుట్టించాలా?')}</legend><div class="opts">${radio('opt', '', L('No, only the saree', 'వద్దు, చీర మాత్రమే'), 1)}${radio('opt', 'stitch', L('Yes, stitch my blouse', 'అవును, బ్లౌజ్ కుట్టండి'), 0, `<b>+ ${rupee(CONFIG.stitchingFee)}</b>`)}</div></fieldset>` : `<fieldset><legend>${p.kind === 'dress' ? L('Choose your size', 'మీ సైజు ఎంచుకోండి') : L('Choose your size (chest, inches)', 'మీ సైజు ఎంచుకోండి (ఛాతి, అంగుళాలు)')}</legend><div class="opts row">${(p.kind === 'dress' ? ['S', 'M', 'L', 'XL', 'XXL'] : [32, 34, 36, 38, 40, 42, 44]).map(s => radio('opt', s, s)).join('')}</div><span class="st no sizeErr" role="alert"></span></fieldset>`) : ''}
      <div class="acts">${p.stock > 0 ? `<button class="btn full" name="go" value="cart">${icon('bag')}${L('Add to cart', 'కార్ట్‌లో వేయండి')}</button>` : `<button class="btn full" disabled>${L('Sold out', 'అయిపోయింది')}</button>`}<a class="btn ghost full" target="_blank" rel="noopener" href="${esc(waLink(ask))}">${icon('whatsapp-logo')}${L('Ask on WhatsApp', 'వాట్సాప్‌లో అడగండి')}</a></div>
      <ul class="trust"><li>${icon('money')}${L('Pay cash when it reaches home', 'ఇంటికి వచ్చాక డబ్బు ఇవ్వండి')}</li><li>${icon('truck')}${L(`Free delivery above ${rupee(CONFIG.freeDeliveryAbove)}`, `${rupee(CONFIG.freeDeliveryAbove)} పైన ఉచిత డెలివరీ`)}</li></ul></form></div>
      <section style="padding-bottom:56px"><h2>${L('You may also like', 'ఇవి కూడా చూడండి')}</h2><div class="grid">${live().filter(x => x.id !== p.id && x.kind === p.kind && x.stock > 0).sort((a, b) => (b.type === p.type) - (a.type === p.type)).slice(0, 4).map(card).join('')}</div></section></div>`;
  },
  custom(q) {
    const body = 'M{n}L92 16 112 42 97 52 90 42 88 90 32 90 30 42 23 52 8 42 28 16Z';
    const neck = [['Round', 'రౌండ్', '44 10C44 40 76 40 76 10'], ['Pot neck', 'పాట్ నెక్', '46 10C54 18 42 22 42 32 42 48 78 48 78 32 78 22 66 18 74 10'], ['V neck', 'వి నెక్', '44 10L60 48 76 10'], ['Square', 'స్క్వేర్', '45 10L45 38 75 38 75 10'], ['Boat neck', 'బోట్ నెక్', '36 13C46 24 74 24 84 13'], ['Sweetheart', 'స్వీట్‌హార్ట్', '43 10L43 32C48 24 57 28 60 40 63 28 72 24 77 32L77 10']];
    const opt = (n, en, te, on, extra) => radio(n, en, L(en, te), on, extra);
    return `<div class="wrap sec"><h1>${L('Design your own', 'మీకు నచ్చిన డిజైన్')}</h1><p class="lead">${L('Choose by touching the pictures. We will call you to confirm everything.', 'బొమ్మలపై నొక్కి ఎంచుకోండి. మేము ఫోన్ చేసి అన్నీ నిర్ధారిస్తాం.')}</p>
      <form data-form="custom" class="cform" style="margin-top:30px" novalidate><div>
      <fieldset><legend>${L('What should we stitch?', 'ఏం కుట్టాలి?')}</legend><div class="opts c2">${opt('what', 'Blouse', 'బ్లౌజ్', 1)}${opt('what', 'Saree and blouse', 'చీర, బ్లౌజ్')}${opt('what', 'Lehenga', 'లెహంగా')}${opt('what', 'Half saree', 'లంగా ఓణీ')}${opt('what', 'Kurta or chudidar', 'కుర్తా లేదా చుడీదార్')}${opt('what', 'Kids pattu dress', 'పిల్లల పట్టు డ్రెస్')}</div></fieldset>
      <fieldset><legend>${L('Neck design', 'నెక్ డిజైన్')}</legend><div class="pics">${neck.map((n, i) => `<label class="opt"><input type="radio" name="neck" value="${n[0]}" ${n[0] === (neck.some(x => x[0] === q.get('neck')) ? q.get('neck') : 'Round') ? 'checked' : ''}><svg class="n" viewBox="0 0 120 98" aria-hidden="true"><path d="${body.replace('{n}', n[2])}"/></svg>${L(n[0], n[1])}</label>`).join('')}</div></fieldset>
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
  thanks(b) { if (b === 'class') return `<div class="wrap"><div class="empty done">${icon('check')}<h2>${L('Your seat request is with us', 'మీ సీటు అభ్యర్థన అందింది')}</h2><p>${L('In the real shop, we would now call you with the start date.', 'అసలు షాపులో, ఇప్పుడు మేము ఫోన్ చేసి ప్రారంభ తేదీ చెబుతాం.')}</p><a class="btn" href="#/">${L('Go home', 'హోమ్‌కి వెళ్ళండి')}</a></div></div>`;
    return `<div class="wrap"><div class="empty done">${icon('check')}<h2>${L('We got your design', 'మీ డిజైన్ అందింది')}</h2><p>${L('In the real shop, we would now call you to take measurements.', 'అసలు షాపులో, ఇప్పుడు మేము ఫోన్ చేసి కొలతలు తీసుకుంటాం.')}</p><a class="btn" href="#/sarees">${L('See sarees', 'చీరలు చూడండి')}</a></div></div>`; },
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
  const html = a === '' ? pages.home() : kindOf(a) ? pages.list(kindOf(a), b, q) : ['product', 'order'].includes(a) ? pages[a](b) : ['custom', 'classes', 'reviews', 'cart', 'checkout', 'orders', 'search', 'thanks'].includes(a) ? pages[a](a === 'custom' ? q : b) : pages.missing();
  frame(section); $('#main').innerHTML = `<div class="${keep ? '' : 'page'}">${html}</div>`;
  document.title = `${a ? ($('#main h1, #main h2')?.textContent || '') + ' | ' : ''}${P(CONFIG.name)}`;
  if (!keep) { scrollTo(0, 0); $('#toast').classList.remove('on'); if (route.ready) $('#main').focus({ preventScroll: true }); } route.ready = true;
  if (a === 'custom') estimate(); if (a === 'classes') courseSum(); if (a === 'search') { $('#q').focus(); }
}
const WORK = { 'Plain': 0, 'Piping and lace': 350, 'Computer embroidery': 1200, 'Maggam work': 3000 }, BASE = { 'Blouse': 650, 'Saree and blouse': 900, 'Lehenga': 3500, 'Kids pattu dress': 1800, 'Half saree': 2200, 'Kurta or chudidar': 750 };
const estOf = f => BASE[f.get('what')] + WORK[f.get('work')];
function estimate() { $('#est').textContent = rupee(estOf(new FormData($('[data-form=custom]')))); }

function courseSum() { const f = $('[data-form=classes]'); if (!f) return; const c = courses().find(x => x.id === new FormData(f).get('course')); $('#cn').textContent = c ? `${cname(c)}, ${weeks(c)}` : L('All batches are full', 'అన్ని సీట్లు నిండాయి'); $('#cf').textContent = c ? c.fee ? rupee(c.fee) : L('Ask for fee', 'ఫీజు అడగండి') : ''; }

/* ---------- forms ---------- */
function showPhoto() { const u = $('#up'); u.querySelector('img,.i')?.remove(); u.insertAdjacentHTML('afterbegin', `<img src="${photo}" alt="">`); $('span', u).textContent = L('Photo added. Touch to change.', 'ఫోటో పెట్టారు. మార్చడానికి నొక్కండి.'); }
const must = L2 => v => v.trim() ? '' : L2();
const RULES = {
  name: must(() => L('Please type your name', 'మీ పేరు రాయండి')), address: must(() => L('Please type your address', 'మీ చిరునామా రాయండి')), text: must(() => L('Please write a few words', 'కొన్ని మాటలు రాయండి')),
  phone: v => /^[6-9]\d{9}$/.test(v.trim()) ? '' : L('Please type a 10 digit mobile number', '10 అంకెల మొబైల్ నంబర్ రాయండి'), pin: v => /^[1-9]\d{5}$/.test(v.trim()) ? '' : L('Please type a 6 digit PIN code', '6 అంకెల పిన్ కోడ్ రాయండి')
};
function valid(form) { let first; for (const k in RULES) { const el = form.elements[k]; if (!el) continue; const e = RULES[k](el.value); el.setAttribute('aria-invalid', !!e); $('#' + k + '-e').textContent = e; if (e) first ??= el; } first?.focus(); return !first; }
const submit = {
  add(form, f) { const p = Store.product(form.dataset.id), opt = f.get('opt'); if (p.kind !== 'saree' && !opt) { $('.sizeErr', form).textContent = L('Please choose a size', 'సైజు ఎంచుకోండి'); form.querySelector('[name=opt]').focus(); return; } const er = $('.sizeErr', form); if (er) er.textContent = ''; addToCart(p.id, opt || ''); },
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
  classes(form, f) {
    const c = courses().find(x => x.id === f.get('course') && x.seats > 0); if (!c) { route(true); return toast(L('This batch is full. Choose another.', 'సీట్లు నిండాయి. వేరేది ఎంచుకోండి.')); }
    if (!valid(form)) return; const bs = Store.bookings();
    Store.saveBookings([{ id: Store.nextId(bs, 'T', 100), at: Date.now(), name: f.get('name').trim(), phone: f.get('phone').trim(), course: c.id, courseName: c.name, where: f.get('where'), status: 'new' }, ...bs]) ? location.hash = '#/thanks/class' : toast(L('Could not save. Please try again.', 'సేవ్ కాలేదు. మళ్ళీ ప్రయత్నించండి.'));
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
    const fm = $('main form'); if (fm) kept.forEach(([k, v]) => { if (fm.elements[k]) fm.elements[k].value = v; }); if (cur.a === 'custom') { photo = ph; if (ph) showPhoto(); estimate(); } if (cur.a === 'classes') courseSum(); scrollTo(0, y); }
  if (d.act === 'add') addToCart(d.id, '');
  if (d.act === 'lesson') toast(L('The lesson video will be added by the shop', 'పాఠం వీడియో షాపు పెడుతుంది'));
  if (d.act === 'roll') { const r = $('.roll'); r.scrollBy({ left: d.d * r.clientWidth * .7, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }
  if (d.act === 'course') document.querySelectorAll('.lv').forEach(x => x.setAttribute('aria-expanded', x === b && b.getAttribute('aria-expanded') !== 'true'));
  if (d.act === 'neck') { const o = $('.cut'), n = o.cloneNode(); n.setAttribute('d', cutPath(d.n)); o.replaceWith(n); document.querySelectorAll('.necks button').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#mk').href = '#/custom?neck=' + encodeURIComponent(d.n); }
  if (d.act === 'zoom') { const r = b.getBoundingClientRect(); b.firstChild.style.transformOrigin = e.detail ? `${(e.clientX - r.left) / r.width * 100}% ${(e.clientY - r.top) / r.height * 100}%` : '50% 50%'; b.classList.toggle('in'); }
  if (d.act === 'qty' || d.act === 'rm') { const c = lines(); d.act === 'rm' ? c.splice(d.n, 1) : c[d.n].qty += +d.d; Store.saveCart(bare(c)); const y = scrollY; route(true); scrollTo(0, y); }
});
/* Pull the saree sideways with the mouse. Touch screens already scroll it by themselves. */
let drag = null;
addEventListener('pointerdown', e => { const r = e.target.closest('.roll'); if (r && e.pointerType === 'mouse' && !e.button) drag = { r, x: e.clientX, s: r.scrollLeft, moved: false }; });
addEventListener('pointermove', e => { if (!drag || drag.up) return; const dx = e.clientX - drag.x; if (Math.abs(dx) > 5) drag.moved = true; drag.r.scrollLeft = drag.s - dx; });
addEventListener('pointerup', () => { if (drag) { drag.up = true; setTimeout(() => drag = null); } });
addEventListener('dragstart', e => { if (e.target.closest('.roll')) e.preventDefault(); });
addEventListener('click', e => { if (drag?.moved) { e.preventDefault(); e.stopPropagation(); } }, true);
addEventListener('change', async e => {
  const t = e.target;
  if (t.dataset.filter) { const q = cur.q; t.value ? q.set(t.dataset.filter, t.value) : q.delete(t.dataset.filter); history.replaceState(null, '', `#/${cur.a}/${cur.b}${q.size ? '?' + q : ''}`); const y = scrollY, k = t.dataset.filter; route(true); scrollTo(0, y); $(`[data-filter=${k}]`).focus({ preventScroll: true }); }
  if (t.closest('[data-form=custom]') && t.type === 'radio') estimate(); if (t.name === 'course') courseSum();
  if ('photo' in t.dataset && t.files[0]) { try { photo = await shrinkPhoto(t.files[0]); showPhoto(); } catch { toast(L('This photo did not open. Try another.', 'ఈ ఫోటో తెరుచుకోలేదు. వేరేది ప్రయత్నించండి.')); } }
});
addEventListener('input', e => {
  if (e.target.id !== 'q') return; const w = e.target.value.toLowerCase().split(/\s+/).filter(Boolean);
  const hit = w.length ? live().filter(p => { const t = typeOf(p), s = [p.id, p.name, p.te, p.fabric, p.kind, ...(t?.name || []), ...(COLOURS[p.colour] || []).slice(0, 2)].join(' ').toLowerCase(); return w.every(x => s.includes(x)); }) : [];
  $('#res').innerHTML = !w.length ? '' : hit.length ? `<div class="grid">${hit.map(card).join('')}</div>` : `<p>${L('Nothing found. Try a colour like red or pink.', 'ఏమీ దొరకలేదు. ఎరుపు, గులాబీ లాంటి రంగు రాయండి.')}</p>`;
});
addEventListener('hashchange', () => route());
/* Admin changes in another tab show up here straight away, unless the customer is filling a form */
addEventListener('storage', () => { if (!['custom', 'classes', 'checkout', 'reviews', 'search'].includes(cur.a)) { const y = scrollY; route(true); scrollTo(0, y); } });
route();
