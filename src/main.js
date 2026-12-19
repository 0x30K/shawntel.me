import './styles/main.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

import { ARTIST_INFO, RELEASES, LOOKBOOK_FRAMES, LIVE_DATES } from './data/catalog.js';
import { supabase } from './lib/supabase.js';
import { AudioEngine, formatTime } from './audio/audioEngine.js';
import { initCursor } from './ui/cursor.js';
import { initLookbook } from './ui/lookbook.js';
import { initEqMenu } from './ui/eqMenu.js';
import { initReleaseModal } from './ui/modal.js';

gsap.registerPlugin(ScrollTrigger);

// 1. Smooth Scroll (Lenis + GSAP ScrollTrigger)
const lenis = new Lenis({
  lerp: 0.085,
  smoothWheel: true,
});
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);

// 2. Hero Slideshow + Particles (Preserved from Shawntel's original hero)
let slideshowTimer = null;
let slideshowInitTimer = null;

function applySlideshow(config) {
  const container = document.getElementById('slideshow');
  if (!container) return;

  const fadeMs = Math.min(10000, Math.max(200, Number(config?.fadeDurationMs) || 2000));
  const intervalMs = Math.min(30000, Math.max(1000, Number(config?.intervalMs) || 5000));
  container.style.setProperty('--slide-fade', `${fadeMs}ms`);

  if (Array.isArray(config?.slides) && config.slides.length) {
    const validSlides = config.slides.filter((s) => (s?.desktopSrc || s?.mobileSrc));
    if (validSlides.length) {
      container.innerHTML = validSlides
        .map((s) => {
          const desktop = String(s.desktopSrc || s.mobileSrc || '').replaceAll("'", "\\'");
          const mobile = String(s.mobileSrc || s.desktopSrc || '').replaceAll("'", "\\'");
          return `<div class="slide" style="--bg-desktop: url('${desktop}'); --bg-mobile: url('${mobile}');"></div>`;
        })
        .join('');
    }
  }

  const slides = container.querySelectorAll('.slide');
  if (!slides.length) return;

  if (slideshowTimer) clearInterval(slideshowTimer);
  if (slideshowInitTimer) clearTimeout(slideshowInitTimer);

  let currentSlide = 0;
  slides.forEach((s) => s.classList.remove('active'));
  slideshowInitTimer = setTimeout(() => {
    slides[currentSlide]?.classList.add('active');
  }, 60);

  if (slides.length > 1) {
    slideshowTimer = setInterval(() => {
      slides[currentSlide]?.classList.remove('active');
      currentSlide = (currentSlide + 1) % slides.length;
      slides[currentSlide]?.classList.add('active');
    }, intervalMs);
  }
}

applySlideshow();

(function initHeroParticles() {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);
  const mouse = { x: -1000, y: -1000 };

  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });
  window.addEventListener(
    'touchmove',
    (e) => {
      if (e.touches.length > 0) {
        mouse.x = e.touches[0].clientX;
        mouse.y = e.touches[0].clientY;
      }
    },
    { passive: true }
  );
  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  class Particle {
    constructor() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.size = Math.random() * 1 + 0.5;
      this.speedX = (Math.random() - 0.5) * 0.25;
      this.speedY = -Math.random() * 0.5 - 0.1;
      const hue = Math.floor(Math.random() * 80) + 280;
      const lightness = Math.floor(Math.random() * 20) + 60;
      this.color = `hsl(${hue}, 100%, ${lightness}%)`;
      this.opacity = Math.random() * 0.5 + 0.3;
    }

    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      const dx = mouse.x - this.x;
      const dy = mouse.y - this.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      const maxDistance = 150;
      if (distance > 0 && distance < maxDistance) {
        const force = (maxDistance - distance) / maxDistance;
        this.x -= (dx / distance) * force * 5;
        this.y -= (dy / distance) * force * 5;
      }
      if (this.y < -10) {
        this.y = height + 10;
        this.x = Math.random() * width;
      }
      if (this.x < -10) this.x = width + 10;
      if (this.x > width + 10) this.x = -10;
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.shadowBlur = 10;
      ctx.shadowColor = this.color;
      ctx.fillStyle = this.color;
      ctx.globalAlpha = this.opacity;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
    }
  }

  const count = Math.floor((width * height) / 20000);
  const particles = Array.from({ length: count }, () => new Particle());

  const animate = () => {
    ctx.clearRect(0, 0, width, height);
    for (const p of particles) {
      p.update();
      p.draw();
    }
    requestAnimationFrame(animate);
  };
  animate();
})();

// 3. Render Hero Socials
const socialsContainer = document.getElementById('hero-socials');
const iconMap = {
  instagram: `<svg class="social-item__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/></svg>`,
  'nam ok jr. teen': `<svg class="social-item__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/></svg>`,
  youtube: `<svg class="social-item__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="2.5" y="5.5" width="19" height="13" rx="3.5"/><path d="M10 9.5l5 2.5-5 2.5z" fill="currentColor" stroke="none"/></svg>`,
  tiktok: `<svg class="social-item__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M14 4v11a4 4 0 1 1-4-4"/><path d="M14 4c1.2 2.4 3.2 3.8 6 4"/></svg>`,
  'apple music': `<svg class="social-item__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12.2 6.8c1-1.2 2.4-1.9 3.6-1.8.2 1.3-.4 2.6-1.3 3.6-.9 1-2.2 1.6-3.4 1.5-.2-1.2.3-2.4 1.1-3.3Z"/><path d="M16.8 18.6c-.9 1.3-1.8 2.4-3.1 2.4-1.3 0-1.7-.8-3.2-.8s-2 .8-3.2.8c-1.3 0-2.3-1.2-3.2-2.5-1.8-2.6-3.1-7.2-1.3-10.3.9-1.5 2.5-2.5 4.2-2.5 1.3 0 2.5.9 3.3.9.8 0 2.2-1.1 3.8-.9.6 0 2.5.3 3.7 2-3.2 1.9-2.7 6.2.6 7.5-.5 1.3-1 2.4-1.6 3.4Z"/></svg>`,
  spotify: `<svg class="social-item__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M7.5 10.2c3-.8 6.4-.5 9.2.9"/><path d="M8.3 13.2c2.4-.6 5-.4 7.3.7"/><path d="M9.1 16c1.8-.4 3.7-.2 5.4.5"/></svg>`,
  default: `<svg class="social-item__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M9 18V5l10-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="16" cy="16" r="3"/></svg>`,
};

let activeReleases = [...RELEASES];

function renderSocials(socials) {
  if (!socialsContainer) return;
  socialsContainer.innerHTML = socials
    .map((s) => {
      const key = (s.label || '').trim().toLowerCase();
      return `
      <a class="social-item social-item--collapsible" data-platform="${key}" href="${s.url}" aria-label="${s.label} — ${s.handle}" ${s.url.startsWith('http') ? 'target="_blank" rel="noreferrer"' : ''}>
        ${iconMap[key] || iconMap.default}
        <div class="social-item__text">
          <span class="social-item__label">${s.label}</span>
          <span class="social-item__handle">${s.handle}</span>
        </div>
      </a>
    `;
    })
    .join('');
}

renderSocials(ARTIST_INFO.socials);

// 4. Live Oscilloscope Renderer (Light Theme Accent)
const scopeCanvas = document.getElementById('scope-canvas');
const scopeCtx = scopeCanvas?.getContext('2d');

function drawOscilloscope(timeData, isPlaying) {
  if (!scopeCtx || !scopeCanvas) return;
  const { width, height } = scopeCanvas;
  scopeCtx.clearRect(0, 0, width, height);

  scopeCtx.lineWidth = 1.6;
  scopeCtx.strokeStyle = isPlaying ? '#279CF5' : 'rgba(38, 39, 40, 0.22)';
  scopeCtx.beginPath();

  if (!timeData || !isPlaying) {
    scopeCtx.moveTo(0, height / 2);
    scopeCtx.lineTo(width, height / 2);
    scopeCtx.stroke();
    return;
  }

  const slice = width / timeData.length;
  for (let i = 0; i < timeData.length; i++) {
    const v = timeData[i] / 128.0;
    const y = (v * height) / 2;
    if (i === 0) scopeCtx.moveTo(0, y);
    else scopeCtx.lineTo(i * slice, y);
  }
  scopeCtx.stroke();
}

// 5. Audio Engine & UI Sync
const heroPlayBtn = document.getElementById('hero-play-btn');
const heroPlayLabel = document.getElementById('hero-play-label');
const playerCover = document.getElementById('player-cover');
const playerTitle = document.getElementById('player-title');
const playIcon = document.getElementById('play-icon');
const scrubFill = document.getElementById('scrub-fill');
const playerTime = document.getElementById('player-time');

let activeTrackIndex = 0;

const audioEngine = new AudioEngine({
  onTrackChange(track, idx) {
    activeTrackIndex = idx;
    if (playerCover && track.coverSrc) playerCover.src = track.coverSrc;
    if (playerTitle) playerTitle.textContent = track.title;
    if (heroPlayLabel && !audioEngine.isPlaying) {
      heroPlayLabel.textContent = 'PLAY — ALL MUSIC';
    }

    document.querySelectorAll('.release-card').forEach((card, cIdx) => {
      card.classList.toggle('is-active', cIdx === idx);
    });
  },
  onStateChange(playing) {
    if (playIcon) playIcon.textContent = playing ? '❚❚' : '▶';
    const track = activeReleases[activeTrackIndex];
    if (heroPlayLabel && track) {
      heroPlayLabel.textContent = playing
        ? `NOW PLAYING — ${track.title.toUpperCase()}`
        : 'PLAY — ALL MUSIC';
    }
  },
  onMetrics({ timeData, isPlaying, progress }) {
    drawOscilloscope(timeData, isPlaying);

    if (scrubFill) {
      scrubFill.style.width = `${(progress.ratio * 100).toFixed(2)}%`;
    }
    if (playerTime) {
      const dur = progress.duration || 0;
      const fallback = activeReleases[activeTrackIndex]?.duration || '00:00';
      playerTime.textContent = `${formatTime(progress.current)} / ${dur ? formatTime(dur) : fallback}`;
    }
  },
});

audioEngine.loadPlaylist(activeReleases, 0);

function safePlayTrack(index) {
  const target = activeReleases[index];
  if (!target?.audioSrc) {
    const playableIdx = activeReleases.findIndex((r) => Boolean(r.audioSrc));
    if (playableIdx >= 0) {
      audioEngine.playTrack(playableIdx);
    } else if (heroPlayLabel) {
      heroPlayLabel.textContent = 'UPLOAD TRACK IN /ADMIN';
      setTimeout(() => {
        if (!audioEngine.isPlaying) heroPlayLabel.textContent = 'PLAY — ALL MUSIC';
      }, 2200);
    }
    return;
  }
  audioEngine.playTrack(index);
}

function safeTogglePlay() {
  const current = activeReleases[activeTrackIndex];
  if (!current?.audioSrc && !audioEngine.isPlaying) {
    safePlayTrack(activeTrackIndex);
    return;
  }
  audioEngine.togglePlay();
}

heroPlayBtn?.addEventListener('click', safeTogglePlay);
document.getElementById('btn-play')?.addEventListener('click', safeTogglePlay);
document.getElementById('btn-next')?.addEventListener('click', () => audioEngine.next());
document.getElementById('btn-prev')?.addEventListener('click', () => audioEngine.prev());

document.getElementById('scrub-bar')?.addEventListener('click', (e) => {
  const rect = e.currentTarget.getBoundingClientRect();
  const ratio = (e.clientX - rect.left) / rect.width;
  audioEngine.seek(ratio);
});

// 6. Quick View Modal & Catalog Grid
const modal = initReleaseModal({
  onPlayTrack: (idx) => safePlayTrack(idx),
});

const catalogGrid = document.getElementById('catalog-grid');

function renderCatalog(releases) {
  if (!catalogGrid) return;
  catalogGrid.innerHTML = releases
    .map(
      (rel, idx) => `
    <article class="release-card ${idx === activeTrackIndex ? 'is-active' : ''}">
      <div class="release-card__media">
        <img src="${rel.coverSrc}" alt="${rel.title}" loading="lazy" />
        <div class="release-card__scanlines"></div>
      </div>
      <div class="release-card__body">
        <div class="release-card__top">
          <h3 class="release-card__title">${rel.title}</h3>
          <span class="release-card__year">${rel.year}</span>
        </div>
        <p class="release-card__type">${rel.type} · ${rel.duration}</p>
        <div class="release-card__actions">
          <button class="card-btn card-btn--primary" data-play="${idx}" data-cursor="PLAY">TUNE IN</button>
          <button class="card-btn" data-inspect="${idx}" data-cursor="VIEW">QUICK VIEW</button>
        </div>
      </div>
    </article>
  `
    )
    .join('');
}

if (catalogGrid) {
  renderCatalog(activeReleases);

  catalogGrid.addEventListener('click', (e) => {
    const playBtn = e.target.closest('[data-play]');
    if (playBtn) {
      safePlayTrack(Number(playBtn.getAttribute('data-play')));
      return;
    }
    const viewBtn = e.target.closest('[data-inspect]');
    if (viewBtn) {
      const idx = Number(viewBtn.getAttribute('data-inspect'));
      modal.open(activeReleases[idx], idx);
    }
  });
}

function applySections(sections = {}) {
  const showCatalog = sections.catalog !== false;
  const showVisuals = sections.visuals !== false;
  const showProfile = sections.profile !== false;
  const showDates = sections.dates !== false;
  const showBooking = sections.booking !== false;

  const setHidden = (el, hide) => {
    if (el) el.style.display = hide ? 'none' : '';
  };

  setHidden(document.getElementById('catalog'), !showCatalog);
  setHidden(document.getElementById('visuals'), !showVisuals);
  setHidden(document.querySelector('.profile__bio'), !showProfile);
  setHidden(document.getElementById('profile-portrait-wrap'), !showProfile);
  setHidden(document.querySelector('.profile__dates'), !showDates);
  setHidden(document.getElementById('profile'), !showProfile && !showDates);
  setHidden(document.getElementById('booking'), !showBooking);

  const linkMap = {
    '#catalog': showCatalog,
    '#visuals': showVisuals,
    '#profile': showProfile || showDates,
    '#booking': showBooking,
  };
  Object.entries(linkMap).forEach(([href, visible]) => {
    const li = document.querySelector(`.eq-link[href="${href}"]`)?.closest('li');
    setHidden(li, !visible);
  });

  ScrollTrigger.refresh();
}

function applyProfile(profile) {
  if (!profile || typeof profile !== 'object') return;
  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el && val != null) el.textContent = val;
  };

  setText('profile-eyebrow', profile.eyebrow);
  setText('profile-lead', profile.lead);
  setText('profile-body', profile.body);
  setText('profile-imprint', profile.imprint);
  setText('profile-latest', profile.latestSingle);
  setText('profile-base', profile.base);

  const titleEl = document.getElementById('profile-title');
  if (titleEl && profile.title) {
    const parts = profile.title.trim().split(/\s+/);
    if (parts.length > 1) {
      const last = parts.pop();
      titleEl.innerHTML = `${parts.join(' ')} <em>${last}</em>`;
    } else {
      titleEl.textContent = profile.title;
    }
  }

  const portraitEl = document.getElementById('profile-portrait');
  const portraitWrap = document.getElementById('profile-portrait-wrap');
  if (portraitEl && profile.portraitSrc) {
    portraitEl.src = profile.portraitSrc;
  }
  if (portraitWrap && !profile.portraitSrc) {
    portraitWrap.style.display = 'none';
  }
}

function initSectionAnimations() {
  gsap.utils.toArray('.section').forEach((sec) => {
    if (sec.style.display === 'none') return;
    gsap.from(
      sec.querySelectorAll('.section__header, .release-card, .profile__bio, .profile__portrait, .profile__dates, .booking__card'),
      {
        y: 28,
        opacity: 0,
        duration: 0.85,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sec,
          start: 'top 82%',
          once: true,
        },
      }
    );
  });
}

// Apply cached section visibility immediately to prevent flash/jump
const SECTIONS_CACHE_KEY = 'shawntel:sections';
try {
  const cached = localStorage.getItem(SECTIONS_CACHE_KEY);
  if (cached) {
    applySections(JSON.parse(cached));
  }
} catch {
  // Ignore storage errors
}

// Hydrate live catalog, sections, profile & socials from Supabase
if (supabase) {
  const mainEl = document.getElementById('smooth-wrapper');
  const hasCachedSections = Boolean(localStorage.getItem(SECTIONS_CACHE_KEY));
  if (!hasCachedSections && mainEl) {
    mainEl.querySelectorAll('.section').forEach((s) => (s.style.opacity = '0'));
  }

  let settled = false;
  const finishSections = () => {
    if (settled) return;
    settled = true;
    if (mainEl) mainEl.querySelectorAll('.section').forEach((s) => (s.style.opacity = ''));
    initSectionAnimations();
  };

  setTimeout(finishSections, 1200);

  supabase
    .from('site_content')
    .select('*')
    .eq('id', 'main')
    .maybeSingle()
    .then(({ data }) => {
      if (data) {
        if (data.slideshow && typeof data.slideshow === 'object') {
          applySlideshow(data.slideshow);
        }
        if (data.sections && typeof data.sections === 'object') {
          applySections(data.sections);
          try {
            localStorage.setItem(SECTIONS_CACHE_KEY, JSON.stringify(data.sections));
          } catch {
            // Ignore
          }
        }
        if (data.profile && typeof data.profile === 'object') {
          applyProfile(data.profile);
        }
        if (Array.isArray(data.socials) && data.socials.length) {
          renderSocials(data.socials);
        }
        if (Array.isArray(data.releases) && data.releases.length) {
          activeReleases = data.releases;
          renderCatalog(activeReleases);
          if (!audioEngine.isPlaying) {
            audioEngine.loadPlaylist(activeReleases, 0);
          }
        }
      }
      finishSections();
    })
    .catch(() => {
      finishSections();
    });
} else {
  initSectionAnimations();
}

// 7. Lookbook Strip & Live Dates
const lookbookEl = document.getElementById('lookbook');
const lookbookTrack = document.getElementById('lookbook-track');
if (lookbookEl && lookbookTrack) {
  initLookbook(lookbookEl, lookbookTrack, LOOKBOOK_FRAMES);
}

const datesList = document.getElementById('dates-list');
if (datesList) {
  datesList.innerHTML = LIVE_DATES.map(
    (d) => `
    <div class="date-row">
      <span class="date-row__date">${d.date}</span>
      <div>
        <span class="date-row__venue">${d.venue}</span>
        <span class="date-row__city">${d.city}</span>
      </div>
      <a href="#booking" class="date-row__cta" data-cursor="INFO">${d.status.toUpperCase()}</a>
    </div>
  `
  ).join('');
}

// 8. Cursor, EQ Menu & Hero Entrance
initCursor();
initEqMenu(lenis);

gsap.from('.hero__identity, .hero__socials, .hero__actions', {
  y: 20,
  opacity: 0,
  duration: 0.9,
  stagger: 0.12,
  delay: 0.35,
  ease: 'power3.out',
});
