// Booking buttons stay hidden until their link is set. The shop link is in build.mjs.
const LINKS = {
  booking: '', // calendar page, e.g. Calendly
};

const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);

function connect(selector, url, label) {
  if (!url) return;
  $$(selector).forEach((a) => { a.href = url; a.textContent = label; a.hidden = false; });
}
connect('[data-book]', LINKS.booking, 'Book a call');

// Play each piece once, when it comes into view.
const seen = new IntersectionObserver((entries) => entries.forEach(({ isIntersecting, target }) => {
  if (!isIntersecting) return;
  target.classList.add('in');
  seen.unobserve(target);
}), { threshold: 0.1 });
$$('.paths > div').forEach((el) => seen.observe(el));
document.documentElement.classList.add('motion');

// The two choices wait in grey until he looks at them. If he cannot move (reduced motion, no 3D), pointing at one does the same job.
{
  const stage = document.querySelector('.stage'), calm = matchMedia('(prefers-reduced-motion: reduce)'), stuck = () => calm.matches || !stage.querySelector('.face').classList.contains('live');
  if (!calm.matches) { stage.dataset.look = 'wait'; setTimeout(() => { if (stage.dataset.look === 'wait' && stuck()) stage.dataset.look = ''; }, 4000); }
  const pick = (e) => { if (stuck()) stage.dataset.look = e.target.closest?.('.choice')?.dataset.side ?? ''; };
  for (const type of ['pointerover', 'pointerleave', 'focusin']) stage.addEventListener(type, pick);
  // Going to the shop: travel through his rings, starting from the button. Undone for anyone who comes back.
  const root = document.documentElement, shop = stage.querySelector('a.choice'), portal = document.createElement('div'); let late;
  portal.className = 'portal'; portal.ariaHidden = 'true'; portal.innerHTML = [0, 1, 2, 3].map((n) => `<i style="--n:${n}"></i>`).join(''); document.body.append(portal);
  const back = () => { clearTimeout(late); root.classList.remove('travelling'); };
  shop.addEventListener('click', (e) => {
    if (stuck() || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const b = shop.querySelector('.button').getBoundingClientRect(), x = Math.min(innerWidth, b.left + b.width / 2), mid = Math.min(innerHeight, b.top + b.height / 2) + scrollY,
      top = Math.max(0, scrollY - 120), tall = Math.min(root.scrollHeight, scrollY + innerHeight + 120) - top, y = mid - top; // 120px spare each way, for the strips behind a phone's bars
    for (const [k, v] of [['--x', x], ['--y', y], ['--page-y', mid], ['--from-y', top], ['--tall', tall], ['--reach', 2 * Math.hypot(Math.max(x, innerWidth - x), Math.max(y, tall - y)) + 4]]) root.style.setProperty(k, v + 'px');
    root.classList.add('travelling'); late = setTimeout(back, 8000);
  });
  addEventListener('pageshow', back);
}

{
// Bend what is behind each pane near its edges, like thick glass. Only Chromium can do this; elsewhere the panes stay frosted.
const bends = 'chrome' in window && CSS.supports('backdrop-filter', 'url(#a)');
const defs = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); defs.setAttribute('class', 'defs'); defs.setAttribute('width', 0); defs.setAttribute('height', 0); defs.setAttribute('aria-hidden', 'true'); document.body.append(defs);
const pane = (el, i) => {
  const w = el.offsetWidth, h = el.offsetHeight, r = Math.min(parseFloat(getComputedStyle(el).borderRadius) || 0, w / 2, h / 2), round = el.matches('.lens') ? w / 2 : r, e = Math.min(26, h * .22);
  const map = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><linearGradient id="x"><stop stop-color="#000"/><stop offset="1" stop-color="#f00"/></linearGradient><linearGradient id="y" x2="0" y2="1"><stop stop-color="#000"/><stop offset="1" stop-color="#00f"/></linearGradient><filter id="s" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${e * .45}"/></filter></defs><rect width="100%" height="100%" fill="#000"/><rect width="100%" height="100%" fill="url(#x)"/><rect width="100%" height="100%" fill="url(#y)" style="mix-blend-mode:screen"/><rect x="${e}" y="${e}" width="${w - 2 * e}" height="${h - 2 * e}" rx="${Math.max(0, round - e)}" fill="#800080" filter="url(#s)"/></svg>`;
  let f = document.getElementById('bend' + i);
  if (!f) { defs.insertAdjacentHTML('beforeend', `<filter id="bend${i}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feImage preserveAspectRatio="none" result="m"/><feDisplacementMap in="SourceGraphic" in2="m" scale="-80" xChannelSelector="R" yChannelSelector="B"/></filter>`); f = document.getElementById('bend' + i); }
  for (const n of [f, f.firstChild]) for (const [k, v] of [['x', 0], ['y', 0], ['width', w], ['height', h]]) n.setAttribute(k, v);
  f.firstChild.setAttribute('href', 'data:image/svg+xml,' + encodeURIComponent(map));
  el.style.setProperty('--bend', `url(#bend${i})`);
};
if (bends) { const all = [...document.querySelectorAll('.lens, .bar, .choice, .hero-words, .words')], sized = new ResizeObserver((es) => es.forEach(({ target }) => pane(target, all.indexOf(target)))); all.forEach((el) => sized.observe(el)); }
// The rim light follows the pointer.
if (matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) addEventListener('pointermove', (e) => document.documentElement.style.setProperty('--light', Math.atan2(e.clientY - innerHeight / 2, e.clientX - innerWidth / 2) * 180 / Math.PI + 90 + 180 + 'deg'), { passive: true });
}
