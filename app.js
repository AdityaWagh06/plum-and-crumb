const $ = s => document.querySelector(s);

/* ---------- shared header, bag and footer ---------- */
const links = `<a href="index.html#about">About</a><a href="menu.html">Menu</a><a href="index.html#scoops">Our craft</a><a href="index.html#visit">Visit</a>`;
$('#header').innerHTML = `
  <a class="skip" href="#main">Skip to content</a>
  <nav class="nav-links" aria-label="Main">${links}</nav>
  <a class="logo" href="index.html" aria-label="Plum & Crumb home">Plum<span>&amp;</span>Crumb</a>
  <div class="nav-actions">
    <button class="bag-btn" id="openBag" aria-label="Open bag">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2"/></svg><b id="bagCount" hidden></b>
    </button>
    <a class="btn small" href="menu.html">Order now</a>
    <button class="burger" id="burger" aria-label="Menu" aria-expanded="false" aria-controls="mobileNav"><i></i><i></i></button>
  </div>
  <nav class="mobile-nav" id="mobileNav" aria-label="Mobile" hidden>${links}<img src="images/croissant.webp" alt="" loading="lazy"></nav>`;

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