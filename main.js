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

// Four steps per job: one for each coloured band of the mark, outermost first.
const JOBS = {
  enquiries: [
    ['ai', 'Reads the message and works out what it’s about'],
    ['ai', 'Finds the answer in your documents and drafts a reply'],
    ['you', 'Check the draft and change anything you like'],
    ['ai', 'Sends the reply and logs it'],
  ],
  invoices: [
    ['ai', 'Picks the invoice out of your inbox and reads it'],
    ['ai', 'Matches it to the order and flags any difference'],
    ['you', 'Approve the payment'],
    ['ai', 'Enters it in your accounts'],
  ],
  meetings: [
    ['you', 'Hold the meeting'],
    ['ai', 'Writes the notes and lists who agreed to do what'],
    ['you', 'Correct the list'],
    ['ai', 'Sends it round and sets the reminders'],
  ],
  report: [
    ['ai', 'Collects the numbers from each tool'],
    ['ai', 'Fills in your report template'],
    ['ai', 'Points out what changed since last week'],
    ['you', 'Decide what to do about it'],
  ],
};

const bands = [...$$('.job-mark .band')];
const EASE = 'cubic-bezier(.16, 1, .3, 1)';

// The new colour sweeps over the old one, which stays underneath until it is covered.
function sweep(band, who, delay) {
  band.getAnimations().forEach((a) => a.cancel());
  const old = band.cloneNode();
  band.before(old);
  band.setAttribute('class', `band ${who}`);
  const run = band.animate(
    [{ strokeDasharray: 1.02, strokeDashoffset: 1.02 }, { strokeDasharray: 1.02, strokeDashoffset: 0 }],
    { duration: 650, delay, easing: EASE, fill: 'backwards' },
  );
  run.onfinish = run.oncancel = () => old.remove();
}

function showJob(id, animate) {
  const steps = JOBS[id];
  bands.forEach((band, i) => {
    const who = steps[i][0];
    if (animate && !band.classList.contains(who)) sweep(band, who, i * 70);
    else band.setAttribute('class', `band ${who}`);
  });
  $$('#steps li').forEach((li, i) => {
    const [who, text] = steps[i];
    if (animate) {
      li.animate(
        [{ opacity: 0, transform: 'translateY(8px)', filter: 'blur(4px)' }, { opacity: 1, transform: 'none', filter: 'none' }],
        { duration: 320, delay: i * 70, easing: EASE, fill: 'backwards' },
      );
    }
    li.className = who;
    li.firstElementChild.textContent = who === 'ai' ? 'AI' : 'You';
    li.lastElementChild.textContent = text;
  });
  const yours = steps.filter(([who]) => who === 'you').length;
  $('#tally').textContent = `You do ${yours} of the 4 steps.`;
}
const calm = matchMedia('(prefers-reduced-motion: reduce)');
// Arrow keys change the job instantly; only a click or tap animates.
$$('[name=job]').forEach((r) => r.addEventListener('change', () => showJob(r.value, !calm.matches && !r.matches(':focus-visible'))));
showJob($('[name=job]:checked').value); // the browser may restore an earlier choice

$$('#menu a').forEach((a) => a.addEventListener('click', () => {
  if ($('#menu').matches(':popover-open')) $('#menu').hidePopover();
}));

// Play each piece once, when it comes into view.
bands.forEach((band, i) => band.style.setProperty('--i', i));
$$('#steps li').forEach((li, i) => li.style.setProperty('--i', i));
const inOrder = (circles, start) => [...circles].reverse().forEach((c, i) => c.style.setProperty('--d', `${start + i * 60}ms`));
$$('.process li').forEach((li, i) => inOrder(li.querySelectorAll('circle'), i * 140));
inOrder($$('.mono circle'), 0);

const seen = new IntersectionObserver((entries) => entries.forEach(({ isIntersecting, target }) => {
  if (!isIntersecting) return;
  target.classList.add('in');
  seen.unobserve(target);
}), { threshold: 0.3 });
$$('.job-mark, .services dl > div, .process li, .portrait, .products svg').forEach((el) => seen.observe(el));
document.documentElement.classList.add('motion');

// Rings lean slightly towards the pointer.
if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const mark = $('.mark');
  const lean = (x, y) => { mark.style.setProperty('--px', x); mark.style.setProperty('--py', y); };
  $('.hero').addEventListener('pointermove', (e) => lean((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1));
  $('.hero').addEventListener('pointerleave', () => lean(0, 0));
}
