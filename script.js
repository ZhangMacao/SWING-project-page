const nav = document.getElementById('nav');
const menuBtn = document.querySelector('.nav__menu');
const navLinks = document.querySelector('.nav__links');

const onScroll = () => {
  const y = window.scrollY;
  nav.classList.toggle('is-scrolled', y > 24);
  const hero = document.querySelector('.hero');
  const lightAt = hero ? hero.offsetHeight - 120 : 24;
  nav.classList.toggle('is-light', y > lightAt);
};
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

menuBtn?.addEventListener('click', () => {
  const open = nav.classList.toggle('is-open');
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  document.body.classList.toggle('menu-open', open);
});
navLinks?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  nav.classList.remove('is-open');
  menuBtn?.setAttribute('aria-expanded', 'false');
  document.body.classList.remove('menu-open');
}));

const io = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-in');
      io.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

const sectionIds = ['overview', 'film', 'dances'];
const navAnchors = [...document.querySelectorAll('.nav__links a')];
const sectionIO = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    navAnchors.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + entry.target.id));
  });
}, { rootMargin: '-35% 0px -55% 0px' });
sectionIds.forEach(id => {
  const el = document.getElementById(id);
  if (el) sectionIO.observe(el);
});

const film = document.getElementById('filmVideo');
const filmPlay = document.getElementById('filmPlay');
const filmStage = document.querySelector('.film__stage');

const loadFilm = async () => {
  if (!film.src) {
    film.src = film.dataset.src;
    film.load();
  }
  try { await film.play(); } catch (e) { /* user can press native controls */ }
  film.setAttribute('controls', 'controls');
};

filmPlay?.addEventListener('click', loadFilm);
film?.addEventListener('playing', () => {
  filmStage.classList.add('is-playing');
});
film?.addEventListener('pause', () => {
  if (film.ended) filmStage.classList.remove('is-playing');
});

const lightbox = document.getElementById('lightbox');
const lightboxVideo = document.getElementById('lightboxVideo');
const lightboxCaption = document.getElementById('lightboxCaption');
const lightboxClose = document.getElementById('lightboxClose');
let lastFocused = null;

const openVideo = (src, caption) => {
  lastFocused = document.activeElement;
  lightboxVideo.src = src;
  lightboxCaption.textContent = caption;
  lightbox.classList.add('is-open');
  document.body.style.overflow = 'hidden';
  lightboxVideo.play().catch(() => {});
  lightboxClose.focus();
};

const closeVideo = () => {
  lightbox.classList.remove('is-open');
  document.body.style.overflow = '';
  lightboxVideo.pause();
  lightboxVideo.removeAttribute('src');
  lightboxVideo.load();
  lastFocused?.focus?.();
};

document.querySelectorAll('.dance').forEach(card => {
  card.addEventListener('click', () => {
    openVideo(card.dataset.video, `${card.dataset.title} — ${card.dataset.artist}`);
  });
  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openVideo(card.dataset.video, `${card.dataset.title} — ${card.dataset.artist}`);
    }
  });
  card.tabIndex = 0;
  card.setAttribute('role', 'button');
  card.setAttribute('aria-label', `Play ${card.dataset.title} by ${card.dataset.artist}`);
});

lightboxClose?.addEventListener('click', closeVideo);
lightbox?.addEventListener('click', (e) => { if (e.target === lightbox) closeVideo(); });
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (lightbox.classList.contains('is-open')) {
    closeVideo();
    return;
  }
  if (nav.classList.contains('is-open')) {
    nav.classList.remove('is-open');
    menuBtn?.setAttribute('aria-expanded', 'false');
    menuBtn?.setAttribute('aria-label', 'Open menu');
    document.body.classList.remove('menu-open');
  }
});

// Hero footage carries the only soundtrack on the page. Browsers block
// unmuted autoplay, so try once, then unmute on the first real interaction.
const heroVideo = document.querySelector('.hero__video');
const hero = document.querySelector('.hero');
const heroSoundBtn = document.getElementById('heroSound');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
if (heroVideo && hero) {
  heroVideo.volume = 0.55;

  const soundOn = () => {
    if (reduceMotion.matches) return;
    heroVideo.muted = false;
    heroVideo.volume = 0.55;
    heroVideo.play().then(() => {
      if (heroSoundBtn) heroSoundBtn.hidden = true;
    }).catch(() => {
      heroVideo.muted = true;
      if (heroSoundBtn) heroSoundBtn.hidden = false;
    });
  };

  heroSoundBtn?.addEventListener('click', (event) => {
    event.stopPropagation();
    soundOn();
  });

  if (reduceMotion.matches) {
    heroVideo.pause();
  } else {
    heroVideo.muted = false;
    const attempt = heroVideo.play();
    if (attempt) {
      attempt.catch(() => {
        heroVideo.muted = true;
        heroVideo.play().catch(() => {});
        if (heroSoundBtn) heroSoundBtn.hidden = false;
      });
    }
    ['pointerdown', 'touchstart', 'keydown'].forEach(evt => {
      document.addEventListener(evt, soundOn, { once: true, passive: true });
    });
  }

  const heroIO = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && !reduceMotion.matches) heroVideo.play().catch(() => {});
    else heroVideo.pause();
  }, { threshold: 0.15 });
  heroIO.observe(hero);

  window.addEventListener('scroll', () => {
    if (heroVideo.muted) return;
    const visible = Math.max(0, Math.min(1, hero.getBoundingClientRect().bottom / window.innerHeight));
    heroVideo.volume = 0.55 * Math.min(1, visible / 0.4);
  }, { passive: true });
}



