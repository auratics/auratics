// The page's small motions: reminders arriving over the hero, the evening
// question to try, sections rising in, phones leaning as they pass. Without
// scripts every part of the page is already there.

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

// English, unless the page brings its own words (ja/index.html).
const own = document.getElementById('page-texts');
const TEXTS = own ? JSON.parse(own.textContent) : {
  // What the phone lights up with over a few weeks.
  events: [
    ['Did you keep your rule today?', 'Tap to answer. It takes a second.'],
    ['23 days sugar free 🔥', 'Your longest streak yet.'],
    ['Craving beaten', 'Five minutes, and it passed.'],
    ['Day 23 of 30', 'One week left in your challenge.'],
  ],
  kept: '23 days. Your longest streak yet.',
  slip: 'It happens. What did you have?',
  noted: 'Noted: {note}. Your stats keep every sugar-free day, and show what tempts you most.',
};

const toast = document.querySelector('.toast');
if (toast && !still) {
  const title = toast.querySelector('[data-toast-title]');
  const body = toast.querySelector('[data-toast-body]');
  let i = 0;
  setInterval(() => {
    if (document.hidden) return;
    toast.classList.add('out');
    setTimeout(() => {
      i = (i + 1) % TEXTS.events.length;
      [title.textContent, body.textContent] = TEXTS.events[i];
      toast.classList.remove('out');
    }, 450);
  }, 3400);
}

// The evening question: yes adds a day, no asks what it was.
const demo = document.querySelector('[data-demo]');
if (demo) {
  const ring = demo.querySelector('.ring');
  const count = ring.querySelector('b');
  const status = demo.querySelector('[data-status]');
  const yes = demo.querySelector('[data-yes]');
  const no = demo.querySelector('[data-no]');
  const chips = demo.querySelector('.chips');
  const GOAL = 30;
  const set = (days) => {
    count.textContent = String(days);
    ring.style.setProperty('--p', String(days / GOAL));
    ring.classList.remove('bump');
    void ring.offsetWidth;
    ring.classList.add('bump');
  };
  const done = () => {
    yes.disabled = true;
    no.disabled = true;
  };
  yes.addEventListener('click', () => {
    set(23);
    done();
    status.textContent = TEXTS.kept;
  });
  no.addEventListener('click', () => {
    set(0);
    done();
    chips.hidden = false;
    status.textContent = TEXTS.slip;
  });
  chips.addEventListener('click', (event) => {
    const chip = event.target.closest('button');
    if (!chip) return;
    chips.hidden = true;
    status.textContent = TEXTS.noted.replace('{note}', chip.textContent);
  });
}

// Sections rise in once, as they come into view.
const reveals = document.querySelectorAll('.reveal');
if (!still && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -12% 0px' },
  );
  reveals.forEach((el) => io.observe(el));
} else {
  reveals.forEach((el) => el.classList.add('in'));
}

// Phones lean a little as the page scrolls past them.
const phones = document.querySelectorAll('.phone.tilt');
if (!still && phones.length) {
  let ticking = false;
  const lean = () => {
    ticking = false;
    for (const phone of phones) {
      const r = phone.getBoundingClientRect();
      const mid = (r.top + r.height / 2) / innerHeight - 0.5;
      const flip = phone.closest('.flip') ? 1 : -1;
      phone.style.setProperty('--ry', `${flip * (8 + mid * 10)}deg`);
      phone.style.setProperty('--rx', `${4 - mid * 8}deg`);
    }
  };
  addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(lean);
    }
  }, { passive: true });
  lean();
}
