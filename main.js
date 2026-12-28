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

// Rings lean slightly towards the pointer.
if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const mark = $('.mark');
  const lean = (x, y) => { mark.style.setProperty('--px', x); mark.style.setProperty('--py', y); };
  $('.hero').addEventListener('pointermove', (e) => lean((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1));
  $('.hero').addEventListener('pointerleave', () => lean(0, 0));
}
