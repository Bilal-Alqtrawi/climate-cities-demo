// Progressive enhancement: every page reads and navigates fine without this file.
const root = document.documentElement;
const motion = root.classList.contains('motion');

/* Count a number up to its final, already rendered value */
function countUp(el: HTMLElement) {
  const out = el.querySelector<HTMLElement>('[data-count-out]');
  if (!motion || !out) return;
  const target = Number(el.dataset.count);
  const digits = Number(el.dataset.digits ?? 0);
  const final = out.textContent;
  const nf = new Intl.NumberFormat(root.lang === 'ar' ? 'ar-EG' : 'en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
    signDisplay: digits ? 'exceptZero' : 'auto',
  });
  const start = performance.now();
  const tick = (now: number) => {
    const p = Math.max(0, Math.min(1, (now - start) / 1400));
    out.textContent = p < 1 ? nf.format(target * (1 - (1 - p) ** 3)) : final;
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* Reveal on scroll */
const revealer = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('in-view');
      revealer.unobserve(e.target);
      if (e.target instanceof HTMLElement && e.target.dataset.count) countUp(e.target);
    }
  },
  { rootMargin: '0px 0px -8% 0px' }
);
document.querySelectorAll('[data-reveal], .fig').forEach((el) => revealer.observe(el));

/* Header shadow, reading progress, back-to-top */
const header = document.querySelector<HTMLElement>('.site-header');
const progress = document.querySelector<HTMLElement>('.progress');
const toTop = document.querySelector<HTMLElement>('.to-top');
let queued = false;
function onScroll() {
  queued = false;
  const y = window.scrollY;
  const max = root.scrollHeight - window.innerHeight;
  header?.classList.toggle('is-scrolled', y > 8);
  progress?.style.setProperty('--p', String(max > 0 ? y / max : 0));
  toTop?.classList.toggle('is-visible', y > window.innerHeight);
}
addEventListener('scroll', () => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(onScroll);
}, { passive: true });
onScroll();

/* Mobile menu */
const toggle = document.querySelector<HTMLButtonElement>('.menu-toggle');
const setMenu = (open: boolean) => {
  toggle?.setAttribute('aria-expanded', String(open));
  header?.classList.toggle('menu-open', open);
};
toggle?.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
header?.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || !header.classList.contains('menu-open')) return;
  setMenu(false);
  toggle?.focus();
});
header?.querySelectorAll('nav a').forEach((a) => a.addEventListener('click', () => setMenu(false)));

/* Report whichever step / heading is crossing the lower middle of the screen */
function spy(targets: Element[], onActive: (el: Element) => void) {
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => e.isIntersecting && onActive(e.target)),
    { rootMargin: '-55% 0px -40% 0px' }
  );
  targets.forEach((t) => io.observe(t));
}

/* Scroll story: highlight the stripes of the period being read */
const story = document.querySelector<HTMLElement>('.story');
if (story) {
  const steps = [...story.querySelectorAll<HTMLElement>('.story-step')];
  const show = (step: Element) => {
    const { from, to, index } = (step as HTMLElement).dataset;
    story.dataset.step = index;
    story.querySelectorAll<SVGRectElement>('rect[data-year]').forEach((r) => {
      const year = Number(r.dataset.year);
      r.classList.toggle('dim', year < Number(from) || year > Number(to));
    });
  };
  show(steps[0]);
  spy(steps, show);
}

/* Chapter page: mark the section being read */
const tocLinks = [...document.querySelectorAll<HTMLAnchorElement>('.toc-sub a')];
if (tocLinks.length) {
  const idOf = (a: HTMLAnchorElement) => decodeURIComponent(a.hash.slice(1));
  const headings = tocLinks.map((a) => document.getElementById(idOf(a))).filter((h) => h !== null);
  spy(headings, (h) =>
    tocLinks.forEach((a) => {
      if (idOf(a) === h.id) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    })
  );
}

/* Cursor ring: decorative, mouse only. The system cursor stays visible. */
const ring = document.querySelector<HTMLElement>('.cursor-ring');
if (ring && motion && matchMedia('(hover: hover) and (pointer: fine)').matches) {
  let x = 0, y = 0, cx = 0, cy = 0, raf = 0;
  const draw = () => {
    cx += (x - cx) * 0.2;
    cy += (y - cy) * 0.2;
    ring.style.translate = `${cx}px ${cy}px`;
    raf = Math.abs(x - cx) + Math.abs(y - cy) > 0.1 ? requestAnimationFrame(draw) : 0;
  };
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    x = e.clientX;
    y = e.clientY;
    if (!ring.classList.contains('is-on')) {
      cx = x;
      cy = y;
      ring.classList.add('is-on');
    }
    const target = e.target as Element;
    ring.classList.toggle('is-link', !!target.closest('a, button, summary'));
    // A modal dialog sits in the top layer, above the ring.
    ring.classList.toggle('is-hidden', !!target.closest('dialog, input, iframe'));
    if (!raf) raf = requestAnimationFrame(draw);
  }, { passive: true });
  root.addEventListener('pointerleave', () => ring.classList.remove('is-on'));

  /* Soft light that follows the pointer across cards */
  document.querySelectorAll<HTMLElement>('.spotlight').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });
}
