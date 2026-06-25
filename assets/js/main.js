/* ─── THEME DEFINITIONS ─── */
const THEMES = [
  { id: 'bay',         name: 'Bay',         hue: 212, chroma: 100 },
  { id: 'wintergreen', name: 'Wintergreen', hue: 162, chroma: 100 },
  { id: 'peony',       name: 'Peony',       hue: 338, chroma: 95  },
  { id: 'hazel',       name: 'Hazel',       hue:  36, chroma: 88  },
  { id: 'coral',       name: 'Coral',       hue:  14, chroma: 100 },
  { id: 'violet',      name: 'Violet',      hue: 270, chroma: 85  },
  { id: 'sage',        name: 'Sage',        hue: 145, chroma: 65  },
  { id: 'obsidian',    name: 'Obsidian',    hue: 220, chroma: 18  },
];

const MODE_KEY = 'sr-mode';
const LAST_THEME_INDEX_KEY = 'sr-last-theme-index';
const FAVICON_ID = 'sr-favicon';

const AVATAR_BLOB_SETS = [
  [
    '60% 40% 55% 45% / 45% 55% 40% 60%',
    '45% 55% 40% 60% / 55% 45% 60% 40%',
    '50% 50% 45% 55% / 40% 60% 55% 45%',
    '40% 60% 60% 40% / 60% 40% 45% 55%'
  ],
  [
    '58% 42% 38% 62% / 57% 36% 64% 43%',
    '44% 56% 63% 37% / 42% 62% 38% 58%',
    '66% 34% 49% 51% / 48% 57% 43% 52%',
    '39% 61% 54% 46% / 63% 45% 55% 37%'
  ],
  [
    '52% 48% 67% 33% / 38% 68% 32% 62%',
    '62% 38% 42% 58% / 61% 35% 65% 39%',
    '47% 53% 58% 42% / 52% 48% 60% 40%',
    '69% 31% 45% 55% / 40% 56% 44% 60%'
  ],
  [
    '36% 64% 49% 51% / 60% 42% 58% 40%',
    '54% 46% 31% 69% / 47% 63% 37% 53%',
    '63% 37% 56% 44% / 33% 69% 31% 67%',
    '42% 58% 66% 34% / 56% 40% 60% 44%'
  ],
  [
    '68% 32% 52% 48% / 44% 61% 39% 56%',
    '49% 51% 36% 64% / 67% 34% 66% 33%',
    '57% 43% 61% 39% / 51% 47% 53% 49%',
    '41% 59% 47% 53% / 59% 41% 48% 52%'
  ]
];

let currentTheme = 0;
let isDark = false;
let currentAvatarBlobSet = -1;

const root = document.documentElement;

function applyAvatarBlobSet() {
  if (AVATAR_BLOB_SETS.length === 0) return;

  let next = currentAvatarBlobSet;
  if (AVATAR_BLOB_SETS.length === 1) {
    next = 0;
  } else {
    while (next === currentAvatarBlobSet) {
      next = Math.floor(Math.random() * AVATAR_BLOB_SETS.length);
    }
  }

  const [a, b, c, d] = AVATAR_BLOB_SETS[next];
  root.style.setProperty('--blob-a', a);
  root.style.setProperty('--blob-b', b);
  root.style.setProperty('--blob-c', c);
  root.style.setProperty('--blob-d', d);
  currentAvatarBlobSet = next;
}

function updateFavicon() {
  const styles = getComputedStyle(root);
  const bg = styles.getPropertyValue('--primary').trim() || '#0f766e';
  const fg = styles.getPropertyValue('--on-primary').trim() || '#ffffff';

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${bg}"/><text x="32" y="40" font-size="24" text-anchor="middle" fill="${fg}" font-family="Arial,sans-serif">SR</text></svg>`;
  const href = `data:image/svg+xml,${encodeURIComponent(svg)}`;

  let icon = document.getElementById(FAVICON_ID) || document.querySelector('link[rel~="icon"]');
  if (!icon) {
    icon = document.createElement('link');
    icon.rel = 'icon';
    icon.id = FAVICON_ID;
    document.head.appendChild(icon);
  }
  icon.type = 'image/svg+xml';
  icon.href = href;
}

/* ─── THEME CYCLING ─── */
function applyTheme(index) {
  const t = THEMES[index];
  root.style.setProperty('--h', t.hue);
  root.style.setProperty('--c', t.chroma + '%');
  currentTheme = index;
  localStorage.setItem(LAST_THEME_INDEX_KEY, index);
  document.querySelectorAll('.theme-name-label').forEach(el => el.textContent = t.name);
  applyAvatarBlobSet();
  requestAnimationFrame(() => updateFavicon());
}

function cycleTheme() {
  applyTheme((currentTheme + 1) % THEMES.length);
}

/* ─── DARK MODE ─── */
function setMode(dark) {
  isDark = dark;
  root.setAttribute('data-mode', dark ? 'dark' : 'light');
  localStorage.setItem(MODE_KEY, dark ? 'dark' : 'light');
  document.querySelectorAll('[id$="-dark-icon"]').forEach(el => {
    el.textContent = dark ? 'light_mode' : 'dark_mode';
  });
  requestAnimationFrame(() => updateFavicon());
}

function toggleMode() {
  setMode(!isDark);
}

/* ─── SCROLL-SPY NAVIGATION ─── */
function initScrollSpy() {
  const sections = document.querySelectorAll('section[id]');
  const navItems = document.querySelectorAll('.nav-item[data-section]');

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navItems.forEach(item => {
          item.classList.toggle('active', item.dataset.section === entry.target.id);
        });
      }
    });
  }, { rootMargin: '-20% 0px -60% 0px' });

  sections.forEach(s => observer.observe(s));
}

/* ─── REVEAL ON SCROLL ─── */
function initReveal() {
  const reveals = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  reveals.forEach(el => observer.observe(el));
}

/* ─── SMOOTH SCROLL FOR NAV LINKS ─── */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      const target = document.querySelector(link.getAttribute('href'));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

/* ─── CHIP FILTER FOR PROJECTS ─── */
function initChipFilter() {
  const chips = document.querySelectorAll('.chip-group .chip');
  const cards = document.querySelectorAll('.proj-card');

  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      chips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      const filter = chip.dataset.filter;

      cards.forEach(card => {
        if (filter === 'all' || card.dataset.tags.includes(filter)) {
          card.style.display = '';
          card.style.animation = 'fadeSlideUp 0.4s var(--spring) forwards';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });
}

/* ─── INIT ─── */
document.addEventListener('DOMContentLoaded', () => {
  // Restore saved theme
  const savedIndex = parseInt(localStorage.getItem(LAST_THEME_INDEX_KEY), 10);
  if (!isNaN(savedIndex) && savedIndex >= 0 && savedIndex < THEMES.length) {
    applyTheme(savedIndex);
  } else {
    applyTheme(0);
  }

  // Restore dark mode
  const savedMode = localStorage.getItem(MODE_KEY);
  if (savedMode === 'dark') {
    setMode(true);
  } else {
    setMode(false);
  }

  // Bind theme buttons
  document.querySelectorAll('.theme-ctrl').forEach(btn => btn.addEventListener('click', cycleTheme));
  document.querySelectorAll('.dark-ctrl').forEach(btn => btn.addEventListener('click', toggleMode));

  // Init features
  initScrollSpy();
  initReveal();
  initSmoothScroll();
  initChipFilter();

  // Avatar blob auto-morph
  setInterval(applyAvatarBlobSet, 4000);
});
