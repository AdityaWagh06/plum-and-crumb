// Set to the café's number with country code, digits only (e.g. "919800000000").
// Empty: WhatsApp opens and the guest picks who to send to.
const WHATSAPP = '';

// id: [name, category, image alt, [[size, price], ...], width, height]
const MENU = {
  botanicup: ['House filter to go', 'Coffee', 'Cream takeaway cup with coffee leaves, red cherries and a green wave', [['Small', 150], ['Large', 190]], 744, 1200],
  iced: ['Iced vanilla latte', 'Coffee', 'Layered iced latte in a tall glass', [['Regular', 210], ['Large', 250]], 576, 1200],
  flatwhite: ['Flat white', 'Coffee', 'Flat white with latte art on a saucer', [['Single', 190], ['Double', 220]], 957, 796],
  mocha: ['Iced ribbed mocha', 'Coffee', 'Iced mocha in a ribbed glass', [['Regular', 230], ['Large', 270]], 413, 1200],
  mug: ['Bottomless mug', 'Coffee', 'Mustard mug filled with black coffee', [['One mug', 160], ['Refills', 240]], 1100, 881],
  icedmatcha: ['Iced matcha latte', 'Matcha', 'Iced green matcha in a round glass', [['Regular', 240], ['Large', 280]], 1072, 1200],
  tallmatcha: ['Tall matcha cloud', 'Matcha', 'Matcha over milk in a tall ribbed glass', [['Regular', 270], ['Large', 310]], 431, 1200],
  croissant: ['Butter croissant', 'Bakes', 'Golden butter croissant', [['One', 160], ['Box of 4', 580]], 1100, 781],
  cookie: ['Choc-chip cookie', 'Bakes', 'Chocolate chip cookie', [['One', 130], ['Box of 4', 460]], 1100, 974],
  donut: ['Pink party donut', 'Bakes', 'Pink iced donut with sprinkles', [['One', 140], ['Box of 4', 500]], 1100, 724],
  chocdonut: ['Dark choc donut', 'Bakes', 'Chocolate glazed donut with sprinkles', [['One', 150], ['Box of 4', 540]], 1100, 693],
  sugarknot: ['Cinnamon knot', 'Bakes', 'Cinnamon knot with pearl sugar', [['One', 170], ['Box of 4', 620]], 1100, 1192],
  glazedroll: ['Glazed cinnamon roll', 'Bakes', 'Cinnamon roll with white glaze', [['One', 180], ['Box of 4', 660]], 1100, 723],
  tiramisu: ['Classic tiramisu', 'Cakes', 'Square of tiramisu with cocoa, mint and coffee beans on a plate', [['Slice', 280], ['Box of 4', 1040]], 1100, 738],
  cake: ['Truffle layer cake', 'Cakes', 'Slice of chocolate layer cake', [['Slice', 260], ['Whole', 1900]], 1008, 1200],
  fudge: ['Midnight fudge cake', 'Cakes', 'Dark fudge cake on a white plate', [['Slice', 240], ['With scoop', 320]], 1100, 1072],
  bluescoop: ['Blue vanilla coupe', 'Scoops', 'Blue ice cream in a glass coupe', [['Two scoops', 220], ['Three', 290]], 869, 1200],
  sundae: ['Berry ripple sundae', 'Scoops', 'Berry ripple sundae in a glass with a gold spoon', [['Regular', 260], ['Sharing', 420]], 1100, 1083],
  combo: ['Four o’clock combo', null, 'Flat white with latte art', [['Flat white + croissant', 290]], 957, 796],
};
const FAVOURITES = ['croissant', 'tiramisu', 'iced', 'donut', 'bluescoop', 'cake', 'icedmatcha', 'glazedroll'];

const $ = s => document.querySelector(s);
const rupees = n => '₹' + n.toLocaleString('en-IN');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- shared header, bag and footer ---------- */
const links = `<a href="index.html#about">About</a><a href="menu.html">Menu</a><a href="index.html#scoops">Our craft</a><a href="index.html#visit">Visit</a>`;
$('#header').innerHTML = `
  <a class="skip" href="#main">Skip to content</a>
  <nav class="nav-links" aria-label="Main">${links}</nav>
  <a class="logo" href="index.html" aria-label="Plum & Crumb home"><img src="images/logo.svg?v=2" width="44" height="44" alt=""><span>Plum<br>&amp; Crumb</span></a>
  <div class="nav-actions">
    <button class="bag-btn" id="openBag" aria-label="Open bag">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2"/></svg><b id="bagCount" hidden></b>
    </button>
    <a class="btn small" href="menu.html">Order now</a>
    <button class="burger" id="burger" aria-label="Menu" aria-expanded="false" aria-controls="mobileNav"><i></i><i></i></button>
  </div>
  <nav class="mobile-nav" id="mobileNav" aria-label="Mobile" hidden>${links}<img src="images/croissant.webp" alt="" loading="lazy"></nav>`;
$('#footer').innerHTML = `
  <p class="foot-logo">Plum &amp; Crumb</p>
  <div class="foot-grid">
    <nav aria-label="Footer">${links}</nav>
    <p>12 Orchard Lane<br>Koregaon Park, Pune</p>
    <p>Every day<br>8 AM to 10 PM</p>
    <a href="#header">Back to top ↑</a>
  </div>
  <p class="fine">© ${new Date().getFullYear()} Plum &amp; Crumb. Photos from Unsplash.</p>`;
document.body.insertAdjacentHTML('beforeend', `
  <dialog class="bag" id="bag" aria-labelledby="bagTitle">
    <div class="bag-head"><h2 id="bagTitle">Your bag</h2><button class="round" id="closeBag" aria-label="Close bag">✕</button></div>
    <div class="bag-items" id="bagItems"></div>
    <div class="bag-foot" id="bagFoot"><p><span>Total</span><strong id="bagTotal"></strong></p><button class="btn" id="checkout">Send order on WhatsApp</button></div>
  </dialog>
  <div class="toast" id="toast" role="status"></div>`);

const burger = $('#burger'), mobileNav = $('#mobileNav');
function setNav(open) {
  mobileNav.hidden = !open;
  burger.setAttribute('aria-expanded', open);
  document.body.classList.toggle('locked', open);
}
burger.onclick = () => setNav(mobileNav.hidden);
mobileNav.onclick = e => e.target.closest('a') && setNav(false);
addEventListener('keydown', e => e.key === 'Escape' && setNav(false));
matchMedia('(min-width: 861px)').onchange = () => setNav(false);

/* ---------- bag ---------- */
// Keys are "id:sizeIndex", values are quantities.
function cleanBag(raw) {
  const out = {};
  for (const [key, qty] of Object.entries(raw || {})) {
    const [id, size] = key.split(':');
    if (Object.hasOwn(MENU, id) && MENU[id][3][size] && Number.isInteger(qty) && qty > 0) out[key] = Math.min(qty, 50);
  }
  return out;
}
let bag = {};
try { bag = cleanBag(JSON.parse(localStorage.getItem('bag'))); } catch { /* blocked or broken storage: start empty */ }
const bagLines = b => Object.entries(b).map(([key, qty]) => {
  const [id, size] = key.split(':'), [name, , , sizes] = MENU[id], [label, price] = sizes[size];
  return { key, id, name, label, qty, sum: price * qty };
});
const bagTotal = b => bagLines(b).reduce((t, l) => t + l.sum, 0);
console.assert(bagTotal({ 'croissant:0': 2, 'iced:1': 1 }) === 570, 'bag total is wrong');
console.assert(Object.keys(cleanBag({ 'nope:0': 1, 'iced:9': 1, 'iced:0': -2, 'iced:1': 1 })).join() === 'iced:1', 'bag cleaning is wrong');

function changeBag(key, by) {
  bag = cleanBag({ ...bag, [key]: (bag[key] || 0) + by });
  try { localStorage.setItem('bag', JSON.stringify(bag)); } catch { /* still works for this visit */ }
  drawBag();
}
function drawBag() {
  const lines = bagLines(bag), count = lines.reduce((n, l) => n + l.qty, 0);
  $('#bagCount').textContent = count;
  $('#bagCount').hidden = !count;
  $('#openBag').setAttribute('aria-label', `Open bag, ${count} item${count === 1 ? '' : 's'}`);
  $('#bagFoot').hidden = !count;
  $('#bagTotal').textContent = rupees(bagTotal(bag));
  $('#bagItems').innerHTML = lines.map(l => `
    <div class="bag-line"><img src="images/${l.id === 'combo' ? 'flatwhite' : l.id}.webp" alt="">
      <div><h3>${l.name}</h3><p>${l.label}, ${rupees(l.sum)}</p></div>
      <div class="qty"><button data-key="${l.key}" data-by="-1" aria-label="Remove one ${l.name}">−</button><span>${l.qty}</span><button data-key="${l.key}" data-by="1" aria-label="Add one ${l.name}">+</button></div>
    </div>`).join('') || `<div class="bag-empty"><img src="images/mug.webp" alt=""><p>Nothing here yet. Start with a coffee.</p><a class="btn" href="menu.html">See the menu</a></div>`;
}
$('#bagItems').onclick = e => {
  const b = e.target.closest('[data-key]');
  if (!b) return;
  const { key, by } = b.dataset;
  changeBag(key, +by);
  ($(`#bagItems [data-key="${key}"][data-by="${by}"]`) || $('#closeBag')).focus(); // the redraw drops focus
};
$('#openBag').onclick = () => { setNav(false); $('#bag').showModal(); };
$('#closeBag').onclick = () => $('#bag').close();
$('#bag').onclick = e => e.target === $('#bag') && $('#bag').close();
addEventListener('storage', e => {
  if (e.key !== 'bag') return;
  try { bag = cleanBag(JSON.parse(e.newValue)); drawBag(); } catch { /* ignore bad data */ }
});

const whatsapp = text => open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
$('#checkout').onclick = () => whatsapp(['Hi Plum & Crumb, I would like to order:', ...bagLines(bag).map(l => `${l.qty} x ${l.name} (${l.label}) ${rupees(l.sum)}`), `Total: ${rupees(bagTotal(bag))}`].join('\n'));

let toastTimer;
document.addEventListener('click', e => {
  const b = e.target.closest('[data-add]');
  if (!b) return;
  changeBag(`${b.dataset.add}:${b.dataset.size}`, 1);
  $('#toast').textContent = `${MENU[b.dataset.add][0]} added to your bag`;
  $('#toast').classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('#toast').classList.remove('show'), 2200);
});
drawBag();

/* ---------- dishes ---------- */
const dish = id => {
  const [name, , alt, sizes, w, h] = MENU[id];
  return `<article class="dish"><h3>${name}</h3>
    <div class="dish-pic"><img src="images/${id}.webp" width="${w}" height="${h}" alt="${alt}" loading="lazy" draggable="false"></div>
    <div class="sizes">${sizes.map(([label, price], i) => `<button data-add="${id}" data-size="${i}" aria-label="Add ${name}, ${label}, ${rupees(price)}"><span>${label}</span><b>${rupees(price)}</b><i aria-hidden="true">+</i></button>`).join('')}</div></article>`;
};

if ($('#favs')) {
  const favs = $('#favs'), stage = $('#favStage');
  favs.innerHTML = FAVOURITES.map(id => `<li><button data-fav="${id}">${MENU[id][0]}<small>${rupees(MENU[id][3][0][1])}</small></button></li>`).join('');
  const showFav = id => {
    const next = favs.querySelector(`[data-fav="${id}"]`);
    if (next.getAttribute('aria-pressed') === 'true') return;
    favs.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === next));
    stage.innerHTML = dish(id);
    if (!calm) stage.querySelector('img').animate([{ transform: 'translateY(40px) rotate(-10deg) scale(.92)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 500, easing: 'cubic-bezier(.23,1,.32,1)' });
  };
  favs.onclick = e => { const b = e.target.closest('[data-fav]'); if (b) showFav(b.dataset.fav); };
  // Wait a moment on hover, so crossing the list to reach the dish does not change it.
  let hover;
  favs.onpointerover = e => {
    const b = e.target.closest('[data-fav]');
    clearTimeout(hover);
    if (b && e.pointerType === 'mouse') hover = setTimeout(showFav, 110, b.dataset.fav);
  };
  favs.onpointerleave = () => clearTimeout(hover);
  showFav(FAVOURITES[0]);
  addEventListener('load', () => FAVOURITES.forEach(id => { new Image().src = `images/${id}.webp`; }));

  const words = ['Fresh crumbs', 'cookie', 'Slow coffee', 'bean1', 'Cold scoops', 'donut', 'Late counter', 'croissant'];
  const strip = words.map((w, i) => i % 2 ? `<img src="images/${w}.webp" alt="">` : `<span>${w}</span>`).join('');
  $('#marquee').innerHTML = strip.repeat(2);

  const form = $('#booking'), now = new Date();
  form.date.min = new Date(now - now.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  form.onsubmit = e => {
    e.preventDefault();
    const f = new FormData(form);
    whatsapp(`Hi Plum & Crumb, please book a table.\nName: ${f.get('name')}\nDate: ${f.get('date')}\nTime: ${f.get('time')}\nGuests: ${f.get('guests')}`);
  };
}

if ($('#menu')) {
  const cats = [...new Set(Object.values(MENU).map(d => d[1]).filter(Boolean))];
  $('#filters').innerHTML = ['All', ...cats].map(c => `<button data-cat="${c}">${c}</button>`).join('');
  const show = cat => {
    $('#filters').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.cat === cat));
    $('#menu').innerHTML = cats.filter(c => cat === 'All' || c === cat).map(c => `<section class="menu-cat"><h2>${c}</h2><div class="dish-grid">${Object.keys(MENU).filter(id => MENU[id][1] === c).map(dish).join('')}</div></section>`).join('');
  };
  $('#filters').onclick = e => e.target.dataset.cat && show(e.target.dataset.cat);
  show('All');
}

/* ---------- motion ---------- */
if (!calm) {
  const floats = [...document.querySelectorAll('[data-speed]')];
  let queued = false;
  const drift = () => {
    queued = false;
    for (const el of floats) {
      const box = el.parentElement.getBoundingClientRect();
      if (box.bottom < -200 || box.top > innerHeight + 200) continue;
      const off = el.closest('.hero') ? scrollY * .4 : box.top + box.height / 2 - innerHeight / 2;
      el.style.translate = `0 ${(off * el.dataset.speed).toFixed(1)}px`;
    }
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(drift); } }, { passive: true });
  drift();

  $('.hero')?.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const { style } = e.currentTarget;
    style.setProperty('--px', (e.clientX / innerWidth - .5).toFixed(3));
    style.setProperty('--py', (e.clientY / innerHeight - .5).toFixed(3));
  });

  const seen = new IntersectionObserver(items => items.forEach(i => {
    if (i.isIntersecting) { i.target.classList.add('in'); seen.unobserve(i.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.craft-card > img, .place-photos img, .story > img, .combo-sum img, .review-grid figure').forEach(el => { el.classList.add('reveal'); seen.observe(el); });

  if (window.gsap && $('.hero')) document.fonts.ready.then(() => {
    gsap.registerPlugin(ScrollTrigger, SplitText);
    // Headings rise line by line out of a mask.
    document.querySelectorAll('main h2').forEach(h => {
      const story = h.closest('.story');
      SplitText.create(h, story ? { type: 'words' } : {
        type: 'lines', mask: 'lines', linesClass: 'line', autoSplit: true,
        onSplit: s => gsap.from(s.lines, { yPercent: 110, duration: 1, stagger: .09, ease: 'power4.out', scrollTrigger: { trigger: h, start: 'top 88%', once: true } }),
      });
      if (story) gsap.from(h.children, { color: '#86abc8', stagger: .1, ease: 'none', scrollTrigger: { trigger: h, start: 'top 75%', end: 'bottom 55%', scrub: true } });
    });
    // The hero drink swings down in a curve, turning once like a cup on a turntable, and lands exactly on .about-glass.
    const art = $('.hero-art'), drink = $('.hero-drink'), slot = $('.about-glass'), about = $('.about'), header = $('#header');
    const turn = cupSpin($('.hero-cup')), cup = { turn: 0 };
    about.classList.add('travels');
    const mid = (el, from, size, home, edge) => { const a = el.getBoundingClientRect(); return a[from] + a[size] / 2 - home.getBoundingClientRect()[edge]; };
    const dx = () => mid(slot, 'left', 'width', about, 'left') - mid(art, 'left', 'width', about, 'left');
    const dy = () => mid(slot, 'top', 'height', about, 'top') - mid(art, 'top', 'height', $('.hero'), 'bottom');
    const swing = k => () => k * Math.min(innerWidth * (innerWidth > 860 ? .16 : .13), 240);
    const line = () => `top top+=${header.offsetHeight}`;
    const tl = gsap.timeline({ defaults: { ease: 'sine.inOut' }, scrollTrigger: { trigger: '.stage', start: line, endTrigger: about, end: line, scrub: 1.1, invalidateOnRefresh: true } });
    // Steady all the way, so the cup stays in view while the page slides past it.
    tl.to(drink, { y: dy, duration: 1, ease: 'none' }, 0)
      .to(drink, { x: swing(1), duration: .3 }, 0)
      .to(drink, { x: swing(-1), duration: .38 }, .3)
      .to(drink, { x: dx, duration: .32 }, .68)
      .to(cup, { turn: 1, duration: 1, onUpdate: () => turn(cup.turn) }, 0)
      .to(drink, { rotation: 7, duration: .3 }, 0)
      .to(drink, { rotation: -9, duration: .38 }, .3)
      .to(drink, { rotation: 0, duration: .32 }, .68)
      .to(drink, { scale: 1.16, duration: .45 }, 0)
      .to(drink, { scale: () => slot.offsetHeight / drink.offsetHeight, duration: .55 }, .45)
      .to('.ghost p', { opacity: 0, duration: .06, ease: 'none' }, 0)
      .fromTo('.rings circle', { strokeDashoffset: (_, line) => parseFloat(line.getAttribute('stroke-dasharray')) + 6 }, { strokeDashoffset: 0, duration: .26, stagger: .012 }, .62)
      .to('.about .note', { opacity: 1, y: 0, duration: .1, stagger: .02 }, .84);
    // The whole site changes colour just as the cup touches down, and changes back when the cup leaves.
    const bar = $('meta[name=theme-color]');
    const tint = gsap.fromTo(document.documentElement, { '--shift': '0%' }, { '--shift': '100%', duration: .6, ease: 'sine.inOut', paused: true });
    let landed = false;
    tl.eventCallback('onUpdate', () => {
      const now = tl.progress() > (landed ? .84 : .9);
      if (now === landed) return;
      landed = now;
      tint.reversed(!now).resume();
      bar.content = now ? '#b3cee2' : '#ffffff';
    });
    // Beans spill out, chase the drink along its curve, and are gone before it lands.
    [[-.62, -.3], [.6, -.42], [-.5, .38], [.66, .2], [.1, -.68], [-.12, .66]].forEach(([ox, oy], n) => {
      const bean = new Image(), lag = .03 + n * .015, spot = (v, size) => v * art[size];
      bean.src = `images/bean${n % 3 + 1}.webp`;
      bean.alt = '';
      bean.className = 'spill';
      art.append(bean);
      tl.to(bean, { y: () => dy() + spot(oy, 'offsetHeight') * .7, duration: 1 - lag, ease: 'none' }, lag)
        .to(bean, { x: () => swing(1)() + spot(ox, 'offsetWidth'), duration: .3 }, lag)
        .to(bean, { x: () => swing(-1)() - spot(ox, 'offsetWidth'), duration: .38 }, lag + .3)
        .to(bean, { rotation: n % 2 ? 200 : -180, duration: .8, ease: 'none' }, lag)
        .fromTo(bean, { opacity: 0, scale: .3 }, { opacity: 1, scale: 1, duration: .14 }, lag + .06)
        .to(bean, { opacity: 0, scale: .3, duration: .14 }, .66 + n * .01);
    });
    addEventListener('load', () => ScrollTrigger.refresh());
  });
}

/* ---------- loader ---------- */
// The CSS also hides the loader after 5s, so a failed image can never trap the page.
const loader = $('.loader'), started = performance.now();
const hero = $('.hero-cup');
Promise.race([
  Promise.allSettled([document.fonts.ready, hero ? hero.decode() : 0]),
  new Promise(r => setTimeout(r, 4000)),
]).then(() => setTimeout(() => {
  loader.classList.add('done');
  document.body.classList.add('ready');
  loader.addEventListener('transitionend', () => loader.remove(), { once: true });
}, calm ? 0 : Math.max(0, 1300 - (performance.now() - started))));
