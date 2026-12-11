// ============================================
// script.js — small interactive touches
// ============================================

// 1. Keep the footer year current automatically.
document.getElementById('year').textContent = new Date().getFullYear();

// 2. Gently fade sections in as they scroll into view.
//    If the browser doesn't support this, sections just stay visible.
const sections = document.querySelectorAll('.section');

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );

  sections.forEach((section) => {
    section.classList.add('fade-in');
    observer.observe(section);
  });
}

// The styles for the fade effect are added here so the site still
// looks complete even if JavaScript is turned off.
const fadeStyles = document.createElement('style');
fadeStyles.textContent = `
  .fade-in {
    opacity: 0;
    transform: translateY(14px);
    transition: opacity 0.6s ease, transform 0.6s ease;
  }
  .fade-in.visible {
    opacity: 1;
    transform: translateY(0);
  }
`;
document.head.appendChild(fadeStyles);

// ============================================
// DEC 2026 REFRESH: typing title, counters, card reveal,
// scroll bar, dark mode
// ============================================
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// 3. Typing title in the hero.
const typedEl = document.querySelector('.typed-text');
const phrases = ['HR & Payroll', 'Accounting & Finance', 'Data Analytics', 'AI & Automation', 'People + Technology'];
if (typedEl && !reduceMotion) {
  let p = 0, i = phrases[0].length, deleting = true;
  const tick = () => {
    const word = phrases[p];
    typedEl.textContent = word.slice(0, i);
    if (deleting) {
      i--;
      if (i < 0) { deleting = false; p = (p + 1) % phrases.length; i = 0; }
      setTimeout(tick, i === 0 && !deleting ? 300 : 45);
    } else {
      i++;
      if (i > phrases[p].length) { deleting = true; i = phrases[p].length; setTimeout(tick, 1800); return; }
      setTimeout(tick, 85);
    }
  };
  setTimeout(tick, 2200);
}

// 4. Numbers count up when the stats strip appears.
const counters = document.querySelectorAll('.stat-number');
const runCounter = (el) => {
  const target = +el.dataset.target, suffix = el.dataset.suffix || '';
  if (reduceMotion) { el.textContent = target + suffix; return; }
  const start = performance.now(), dur = 1400;
  const step = (now) => {
    const t = Math.min((now - start) / dur, 1);
    el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3))) + (t === 1 ? suffix : '');
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};
// 5. Cards slide in one after another.
const items = document.querySelectorAll('.card, .background-item, .project-card, .badge-row');
if ('IntersectionObserver' in window) {
  const countObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { runCounter(e.target); countObs.unobserve(e.target); } });
  }, { threshold: 0.5 });
  counters.forEach((c) => countObs.observe(c));

  const itemObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        const el = e.target;
        el.classList.add('visible');
        itemObs.unobserve(el);
        setTimeout(() => { el.style.transitionDelay = ''; }, 1500); // keep hover quick afterwards
      }
    });
  }, { threshold: 0.15 });
  items.forEach((el) => {
    const siblings = Array.from(el.parentElement.children);
    el.style.transitionDelay = (siblings.indexOf(el) % 6) * 0.1 + 's';
    el.classList.add('reveal-item');
    itemObs.observe(el);
  });
}

// 6. Thin progress bar at the top shows how far down the page you are.
const bar = document.querySelector('.scroll-progress');
if (bar) {
  const update = () => {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (h > 0 ? (window.scrollY / h) * 100 : 0) + '%';
  };
  window.addEventListener('scroll', update, { passive: true });
  update();
}

// 7. Dark / light mode button (remembers the choice).
const toggle = document.querySelector('.theme-toggle');
if (toggle) {
  const apply = (dark) => {
    document.body.classList.toggle('dark', dark);
    toggle.textContent = dark ? '☀️' : '🌙';
  };
  apply(localStorage.getItem('theme') === 'dark');
  toggle.addEventListener('click', () => {
    const dark = !document.body.classList.contains('dark');
    localStorage.setItem('theme', dark ? 'dark' : 'light');
    apply(dark);
  });
}
