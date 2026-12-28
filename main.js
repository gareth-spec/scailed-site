// Fill these in before launch. Booking and shop buttons stay hidden until their link is set.
const LINKS = {
  booking: '', // calendar page, e.g. Calendly
  shop: '',    // digital products store
};

const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);

function connect(selector, url, label) {
  if (!url) return;
  $$(selector).forEach((a) => { a.href = url; a.textContent = label; a.hidden = false; });
}
connect('[data-book]', LINKS.booking, 'Book a call');
connect('[data-shop]', LINKS.shop, 'Browse products');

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
}
