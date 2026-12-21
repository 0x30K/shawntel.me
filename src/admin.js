import defaults from './data/defaults.json';
import { isSupabaseConfigured, supabase } from './lib/supabase.js';
import { openImageCropper } from './ui/imageCropper.js';

const loginView = document.getElementById('login-view');
const editorView = document.getElementById('editor-view');
const loginForm = document.getElementById('login-form');
const loginStatus = document.getElementById('login-status');
const logoutBtn = document.getElementById('btn-logout');
const socialsEditor = document.getElementById('socials-editor');
const releasesEditor = document.getElementById('releases-editor');
const sectionsEditor = document.getElementById('sections-editor');
const profileEditor = document.getElementById('profile-editor');
const slideshowTimingEl = document.getElementById('slideshow-timing');
const slideshowEditor = document.getElementById('slideshow-editor');
const unlockSpeedModal = document.getElementById('unlock-speed-modal');
const unlockSpeedCancel = document.getElementById('unlock-speed-cancel');
const unlockSpeedConfirm = document.getElementById('unlock-speed-confirm');
const saveBtn = document.getElementById('btn-save');
const saveStatus = document.getElementById('save-status');

const SECTION_LABELS = [
  { key: 'catalog', label: "Shawntel's Music" },
  { key: 'visuals', label: 'Visual Gallery' },
  { key: 'profile', label: 'Artist Profile' },
  { key: 'dates', label: 'Upcoming Appearances' },
  { key: 'booking', label: 'Booking & Contact' },
];

let state = {
  sections: { ...defaults.sections },
  profile: { ...defaults.profile },
  slideshow: {
    fadeDurationMs: defaults.slideshow.fadeDurationMs,
    intervalMs: defaults.slideshow.intervalMs,
    slides: defaults.slideshow.slides.map((s) => ({ ...s })),
  },
  socials: [...defaults.socials],
  releases: [...defaults.releases],
};

let slideSpeedUnlocked = false;

function renderSlideshowTiming() {
  if (!slideshowTimingEl) return;
  const fadeSec = ((Number(state.slideshow?.fadeDurationMs) || 2000) / 1000).toFixed(1);
  const intervalSec = ((Number(state.slideshow?.intervalMs) || 5000) / 1000).toFixed(1);
  slideshowTimingEl.classList.toggle('is-unlocked', slideSpeedUnlocked);
  slideshowTimingEl.innerHTML = `
    <div class="timing-head">
      <div>
        <div class="lock-badge">${slideSpeedUnlocked ? '● UNLOCKED — EDITING ENABLED' : 'LOCKED — SLIDE SPEED PROTECTED'}</div>
        <p class="muted" style="margin: 4px 0 0; font-size: 11px;">
          ${slideSpeedUnlocked ? 'Adjust fade speed and slide duration below, then click Save & Publish.' : 'Unlock and confirm to change fade speed or slide display time.'}
        </p>
      </div>
      <button type="button" class="btn btn--sm ${slideSpeedUnlocked ? 'btn--primary' : ''}" id="btn-toggle-speed-lock">
        ${slideSpeedUnlocked ? 'LOCK SPEED' : 'UNLOCK SPEED'}
      </button>
    </div>
    <div class="grid-2">
      <div class="field" style="margin-bottom: 0;">
        <label>Fade Speed (seconds)</label>
        <input
          type="number"
          min="0.2"
          max="10"
          step="0.1"
          data-ss-field="fadeSec"
          value="${escapeAttr(fadeSec)}"
          ${slideSpeedUnlocked ? '' : 'disabled'}
        />
      </div>
      <div class="field" style="margin-bottom: 0;">
        <label>Slide Display Time (seconds)</label>
        <input
          type="number"
          min="1"
          max="30"
          step="0.5"
          data-ss-field="intervalSec"
          value="${escapeAttr(intervalSec)}"
          ${slideSpeedUnlocked ? '' : 'disabled'}
        />
      </div>
    </div>
  `;
}

function renderSlideshow() {
  if (!slideshowEditor) return;
  const slides = state.slideshow?.slides || [];
  if (!slides.length) {
    slideshowEditor.innerHTML = `<p class="muted" style="margin: 0;">No slides yet. Click <strong>+ ADD SLIDE</strong> to add one.</p>`;
    return;
  }
  slideshowEditor.innerHTML = slides
    .map(
      (s, i) => `
    <div class="item-card" data-slide-idx="${i}">
      <div class="item-top">
        <span>SLIDE #${i + 1}</span>
        <div class="bar-actions">
          <button type="button" class="btn btn--sm" data-move-slide-up="${i}" ${i === 0 ? 'disabled' : ''}>↑</button>
          <button type="button" class="btn btn--sm" data-move-slide-down="${i}" ${i === slides.length - 1 ? 'disabled' : ''}>↓</button>
          <button type="button" class="btn btn--danger" data-del-slide="${i}">REMOVE</button>
        </div>
      </div>
      <div class="grid-2">
        <div class="field" style="margin-bottom: 0;">
          <label>Desktop Image (16:9)</label>
          <div class="cover-row">
            <img class="slide-thumb-wide" src="${escapeAttr(s.desktopSrc)}" alt="" />
            <input data-slide-field="desktopSrc" value="${escapeAttr(s.desktopSrc)}" placeholder="https://... or /assets/..." />
            <label class="btn btn--sm">
              UPLOAD
              <input type="file" accept="image/*" data-upload-slide-desktop="${i}" hidden />
            </label>
          </div>
        </div>
        <div class="field" style="margin-bottom: 0;">
          <label>Mobile Image (9:16)</label>
          <div class="cover-row">
            <img class="slide-thumb-tall" src="${escapeAttr(s.mobileSrc)}" alt="" />
            <input data-slide-field="mobileSrc" value="${escapeAttr(s.mobileSrc)}" placeholder="https://... or /assets/..." />
            <label class="btn btn--sm">
              UPLOAD
              <input type="file" accept="image/*" data-upload-slide-mobile="${i}" hidden />
            </label>
          </div>
        </div>
      </div>
    </div>
  `
    )
    .join('');
}

function renderProfile() {
  if (!profileEditor) return;
  const p = state.profile || defaults.profile;
  profileEditor.innerHTML = `
    <div class="grid-2">
      <div class="field">
        <label>Bio Title</label>
        <input data-p-field="title" value="${escapeAttr(p.title)}" placeholder="Shawntel Black" />
      </div>
      <div class="field">
        <label>Section Eyebrow</label>
        <input data-p-field="eyebrow" value="${escapeAttr(p.eyebrow)}" placeholder="// ARTIST PROFILE" />
      </div>
    </div>
    <div class="field">
      <label>Lead Headline</label>
      <textarea data-p-field="lead">${escapeAttr(p.lead)}</textarea>
    </div>
    <div class="field">
      <label>Artist Bio</label>
      <textarea data-p-field="body">${escapeAttr(p.body)}</textarea>
    </div>
    <div class="grid-3">
      <div class="field">
        <label>Imprint</label>
        <input data-p-field="imprint" value="${escapeAttr(p.imprint)}" placeholder="IT'S ME, SHAWNTEL!" />
      </div>
      <div class="field">
        <label>Latest Single</label>
        <input data-p-field="latestSingle" value="${escapeAttr(p.latestSingle)}" placeholder="SPECTACULAR (2026)" />
      </div>
      <div class="field">
        <label>Base / Location</label>
        <input data-p-field="base" value="${escapeAttr(p.base)}" placeholder="OKLAHOMA" />
      </div>
    </div>
    <div class="field" style="margin-bottom: 0;">
      <label>Artist Portrait (Upload or URL)</label>
      <div class="cover-row">
        <img class="cover-thumb" src="${escapeAttr(p.portraitSrc)}" alt="" />
        <input data-p-field="portraitSrc" value="${escapeAttr(p.portraitSrc)}" />
        <label class="btn btn--sm">
          UPLOAD
          <input type="file" accept="image/*" id="upload-portrait" hidden />
        </label>
      </div>
    </div>
  `;
}

let previewAudio = null;
let previewTimer = null;

function formatSec(sec) {
  const s = Math.max(0, Math.floor(Number(sec) || 0));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

function stopAdminPreview() {
  if (previewTimer) clearInterval(previewTimer);
  previewTimer = null;
  if (previewAudio) {
    previewAudio.pause();
    previewAudio = null;
  }
}

function renderSections() {
  if (!sectionsEditor) return;
  sectionsEditor.innerHTML = SECTION_LABELS.map(
    ({ key, label }) => `
    <label class="toggle-item">
      <span>${label}</span>
      <input type="checkbox" data-sec-key="${key}" ${state.sections?.[key] !== false ? 'checked' : ''} />
    </label>
  `
  ).join('');
}

function setAuthUI(isAuthed) {
  loginView.classList.toggle('hidden', isAuthed);
  editorView.classList.toggle('hidden', !isAuthed);
  logoutBtn.classList.toggle('hidden', !isAuthed);
}

function escapeAttr(val) {
  return String(val ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function renderSocials() {
  socialsEditor.innerHTML = state.socials
    .map(
      (s, i) => `
    <div class="item-card" data-social-idx="${i}">
      <div class="item-top">
        <span>LINK #${i + 1}</span>
        <button type="button" class="btn btn--danger" data-del-social="${i}">REMOVE</button>
      </div>
      <div class="grid-3">
        <div class="field">
          <label>Platform Label</label>
          <input data-s-field="label" value="${escapeAttr(s.label)}" placeholder="Instagram" />
        </div>
        <div class="field">
          <label>Display Handle</label>
          <input data-s-field="handle" value="${escapeAttr(s.handle)}" placeholder="MARRIOMICHAEL_" />
        </div>
        <div class="field">
          <label>URL</label>
          <input data-s-field="url" value="${escapeAttr(s.url)}" placeholder="https://..." />
        </div>
      </div>
    </div>
  `
    )
    .join('');
}

function renderReleases() {
  releasesEditor.innerHTML = state.releases
    .map(
      (r, i) => `
    <div class="item-card" data-release-idx="${i}">
      <div class="item-top">
        <span>#${i + 1} — ${escapeAttr(r.title)}</span>
        <div class="bar-actions">
          <label class="toggle-item" style="padding: 6px 12px; gap: 8px; font-size: 10px; letter-spacing: 0.14em;">
            <input type="checkbox" data-first-release="${i}" ${i === 0 ? 'checked' : ''} style="width: 14px; height: 14px;" />
            <span>FIRST IN CATALOG</span>
          </label>
          <button type="button" class="btn btn--danger" data-del-release="${i}">DELETE</button>
        </div>
      </div>
      <div class="grid-3">
        <div class="field">
          <label>Title</label>
          <input data-r-field="title" value="${escapeAttr(r.title)}" />
        </div>
        <div class="field">
          <label>Type</label>
          <input data-r-field="type" value="${escapeAttr(r.type)}" />
        </div>
        <div class="field">
          <label>Year</label>
          <input data-r-field="year" value="${escapeAttr(r.year)}" />
        </div>
        <div class="field">
          <label>Duration</label>
          <input data-r-field="duration" value="${escapeAttr(r.duration)}" />
        </div>
        <div class="field">
          <label>30s Preview Start (sec)</label>
          <div class="cover-row">
            <input
              type="number"
              min="0"
              step="1"
              data-r-field="clipStart"
              value="${escapeAttr(r.clipStart ?? 0)}"
              style="width: 82px; flex: 0 0 82px;"
            />
            <span class="muted" data-clip-window style="margin: 0; font-size: 11px; white-space: nowrap;">
              ${formatSec(r.clipStart ?? 0)} → ${formatSec((Number(r.clipStart) || 0) + 30)}
            </span>
            <button type="button" class="btn btn--sm" data-preview-clip="${i}">PREVIEW</button>
          </div>
        </div>
      </div>
      <div class="grid-2">
        <div class="field">
          <label>Song Audio (Upload or URL)</label>
          <div class="cover-row">
            <input data-r-field="audioSrc" value="${escapeAttr(r.audioSrc)}" />
            <label class="btn btn--sm">
              UPLOAD
              <input type="file" accept="audio/*,.m4a,.mp3,.wav" data-upload-audio="${i}" hidden />
            </label>
          </div>
        </div>
        <div class="field">
          <label>Cover Image (Upload or URL)</label>
          <div class="cover-row">
            <img class="cover-thumb" src="${escapeAttr(r.coverSrc)}" alt="" />
            <input data-r-field="coverSrc" value="${escapeAttr(r.coverSrc)}" />
            <label class="btn btn--sm">
              UPLOAD
              <input type="file" accept="image/*" data-upload-cover="${i}" hidden />
            </label>
          </div>
        </div>
      </div>
      <div class="field">
        <label>Credits</label>
        <input data-r-field="credits" value="${escapeAttr(r.credits)}" />
      </div>
      <div class="grid-3">
        <div class="field">
          <label>Spotify URL</label>
          <input data-r-link="spotify" value="${escapeAttr(r.links?.spotify || '')}" />
        </div>
        <div class="field">
          <label>Apple Music URL</label>
          <input data-r-link="apple" value="${escapeAttr(r.links?.apple || '')}" />
        </div>
        <div class="field">
          <label>YouTube URL</label>
          <input data-r-link="youtube" value="${escapeAttr(r.links?.youtube || '')}" />
        </div>
      </div>
    </div>
  `
    )
    .join('');
}

function syncFromDom() {
  if (sectionsEditor) {
    const nextSections = { ...defaults.sections };
    sectionsEditor.querySelectorAll('[data-sec-key]').forEach((input) => {
      nextSections[input.getAttribute('data-sec-key')] = input.checked;
    });
    state.sections = nextSections;
  }

  if (profileEditor) {
    state.profile = {
      eyebrow: profileEditor.querySelector('[data-p-field="eyebrow"]').value,
      title: profileEditor.querySelector('[data-p-field="title"]').value,
      lead: profileEditor.querySelector('[data-p-field="lead"]').value,
      body: profileEditor.querySelector('[data-p-field="body"]').value,
      imprint: profileEditor.querySelector('[data-p-field="imprint"]').value,
      latestSingle: profileEditor.querySelector('[data-p-field="latestSingle"]').value,
      base: profileEditor.querySelector('[data-p-field="base"]').value,
      portraitSrc: profileEditor.querySelector('[data-p-field="portraitSrc"]').value,
    };
  }

  if (slideshowTimingEl) {
    const fadeInput = slideshowTimingEl.querySelector('[data-ss-field="fadeSec"]');
    const intervalInput = slideshowTimingEl.querySelector('[data-ss-field="intervalSec"]');
    const fadeSec = Number(fadeInput?.value);
    const intervalSec = Number(intervalInput?.value);
    if (Number.isFinite(fadeSec) && fadeSec > 0) {
      state.slideshow.fadeDurationMs = Math.round(Math.min(10000, Math.max(200, fadeSec * 1000)));
    }
    if (Number.isFinite(intervalSec) && intervalSec > 0) {
      state.slideshow.intervalMs = Math.round(Math.min(30000, Math.max(1000, intervalSec * 1000)));
    }
  }

  if (slideshowEditor) {
    state.slideshow.slides = [...slideshowEditor.querySelectorAll('[data-slide-idx]')].map((card) => ({
      desktopSrc: card.querySelector('[data-slide-field="desktopSrc"]').value.trim(),
      mobileSrc: card.querySelector('[data-slide-field="mobileSrc"]').value.trim(),
    }));
  }

  state.socials = [...socialsEditor.querySelectorAll('[data-social-idx]')].map((card) => ({
    label: card.querySelector('[data-s-field="label"]').value,
    handle: card.querySelector('[data-s-field="handle"]').value,
    url: card.querySelector('[data-s-field="url"]').value,
  }));

  state.releases = [...releasesEditor.querySelectorAll('[data-release-idx]')].map((card, i) => {
    const prev = state.releases[i] || {};
    const links = { ...(prev.links || {}) };
    card.querySelectorAll('[data-r-link]').forEach((input) => {
      const key = input.getAttribute('data-r-link');
      const val = input.value.trim();
      if (val) links[key] = val;
      else delete links[key];
    });

    return {
      ...prev,
      id: prev.id || `release-${i + 1}`,
      title: card.querySelector('[data-r-field="title"]').value,
      type: card.querySelector('[data-r-field="type"]').value,
      year: card.querySelector('[data-r-field="year"]').value,
      duration: card.querySelector('[data-r-field="duration"]').value,
      clipStart: Math.max(0, Number(card.querySelector('[data-r-field="clipStart"]').value) || 0),
      clipDuration: 30,
      audioSrc: card.querySelector('[data-r-field="audioSrc"]').value,
      coverSrc: card.querySelector('[data-r-field="coverSrc"]').value,
      credits: card.querySelector('[data-r-field="credits"]').value,
      links,
    };
  });
}

async function loadData() {
  if (!supabase) return;
  const { data, error } = await supabase
    .from('site_content')
    .select('*')
    .eq('id', 'main')
    .maybeSingle();

  if (!error && data) {
    if (data.sections && typeof data.sections === 'object') {
      state.sections = { ...defaults.sections, ...data.sections };
    }
    if (data.profile && typeof data.profile === 'object') {
      state.profile = { ...defaults.profile, ...data.profile };
    }
    if (data.slideshow && typeof data.slideshow === 'object') {
      state.slideshow = {
        fadeDurationMs: Number(data.slideshow.fadeDurationMs) || defaults.slideshow.fadeDurationMs,
        intervalMs: Number(data.slideshow.intervalMs) || defaults.slideshow.intervalMs,
        slides: Array.isArray(data.slideshow.slides)
          ? data.slideshow.slides.map((s) => ({ ...s }))
          : defaults.slideshow.slides.map((s) => ({ ...s })),
      };
    }
    if (Array.isArray(data.socials) && data.socials.length) state.socials = data.socials;
    if (Array.isArray(data.releases) && data.releases.length) state.releases = data.releases;
  }
  slideSpeedUnlocked = false;
  renderSections();
  renderSlideshowTiming();
  renderSlideshow();
  renderProfile();
  renderSocials();
  renderReleases();
}

slideshowTimingEl?.addEventListener('click', (e) => {
  const toggleBtn = e.target.closest('#btn-toggle-speed-lock');
  if (!toggleBtn) return;
  if (slideSpeedUnlocked) {
    syncFromDom();
    slideSpeedUnlocked = false;
    renderSlideshowTiming();
  } else {
    unlockSpeedModal?.classList.remove('hidden');
  }
});

unlockSpeedCancel?.addEventListener('click', () => {
  unlockSpeedModal?.classList.add('hidden');
});

unlockSpeedConfirm?.addEventListener('click', () => {
  unlockSpeedModal?.classList.add('hidden');
  syncFromDom();
  slideSpeedUnlocked = true;
  renderSlideshowTiming();
  slideshowTimingEl?.querySelector('[data-ss-field="fadeSec"]')?.focus();
});

unlockSpeedModal?.addEventListener('click', (e) => {
  if (e.target === unlockSpeedModal) unlockSpeedModal.classList.add('hidden');
});

document.getElementById('btn-add-slide')?.addEventListener('click', () => {
  syncFromDom();
  state.slideshow.slides.push({
    desktopSrc: '/assets/placeholder1-widescreen.jpg',
    mobileSrc: '/assets/placeholder1-vertical.jpg',
  });
  renderSlideshow();
});

slideshowEditor?.addEventListener('click', (e) => {
  const delBtn = e.target.closest('[data-del-slide]');
  if (delBtn) {
    syncFromDom();
    state.slideshow.slides.splice(Number(delBtn.getAttribute('data-del-slide')), 1);
    renderSlideshow();
    return;
  }

  const upBtn = e.target.closest('[data-move-slide-up]');
  if (upBtn) {
    const idx = Number(upBtn.getAttribute('data-move-slide-up'));
    if (idx > 0) {
      syncFromDom();
      const [item] = state.slideshow.slides.splice(idx, 1);
      state.slideshow.slides.splice(idx - 1, 0, item);
      renderSlideshow();
    }
    return;
  }

  const downBtn = e.target.closest('[data-move-slide-down]');
  if (downBtn) {
    const idx = Number(downBtn.getAttribute('data-move-slide-down'));
    syncFromDom();
    if (idx < state.slideshow.slides.length - 1) {
      const [item] = state.slideshow.slides.splice(idx, 1);
      state.slideshow.slides.splice(idx + 1, 0, item);
      renderSlideshow();
    }
  }
});

slideshowEditor?.addEventListener('change', async (e) => {
  const desktopInput = e.target.closest('[data-upload-slide-desktop]');
  const mobileInput = e.target.closest('[data-upload-slide-mobile]');
  const input = desktopInput || mobileInput;
  if (!input || !supabase) return;

  const file = input.files?.[0];
  input.value = '';
  if (!file) return;

  const isDesktop = Boolean(desktopInput);
  const idx = Number(input.getAttribute(isDesktop ? 'data-upload-slide-desktop' : 'data-upload-slide-mobile'));
  const croppedBlob = await openImageCropper(file, {
    aspect: isDesktop ? 16 / 9 : 9 / 16,
    outputWidth: isDesktop ? 1600 : 900,
    title: isDesktop ? 'Crop Desktop Slide (16:9)' : 'Crop Mobile Slide (9:16)',
  });
  if (!croppedBlob) return;

  const card = input.closest('[data-slide-idx]');
  const field = isDesktop ? 'desktopSrc' : 'mobileSrc';
  const urlInput = card?.querySelector(`[data-slide-field="${field}"]`);
  const thumb = card?.querySelector(isDesktop ? '.slide-thumb-wide' : '.slide-thumb-tall');

  saveStatus.className = 'status-msg';
  saveStatus.textContent = `Uploading cropped ${isDesktop ? 'desktop' : 'mobile'} slide...`;

  const safeName = `slide-${isDesktop ? 'desktop' : 'mobile'}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}.jpg`;
  const { error } = await supabase.storage.from('covers').upload(safeName, croppedBlob, {
    upsert: false,
    contentType: 'image/jpeg',
  });

  if (error) {
    saveStatus.className = 'status-msg err';
    saveStatus.textContent = `Slide upload failed: ${error.message}`;
    return;
  }

  const { data } = supabase.storage.from('covers').getPublicUrl(safeName);
  if (data?.publicUrl) {
    if (urlInput) urlInput.value = data.publicUrl;
    if (thumb) thumb.src = data.publicUrl;
    if (state.slideshow.slides[idx]) state.slideshow.slides[idx][field] = data.publicUrl;
    saveStatus.className = 'status-msg ok';
    saveStatus.textContent = 'Slide uploaded! Click "SAVE & PUBLISH CHANGES" to apply.';
  }
});

socialsEditor.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-del-social]');
  if (!btn) return;
  syncFromDom();
  state.socials.splice(Number(btn.getAttribute('data-del-social')), 1);
  renderSocials();
});

profileEditor?.addEventListener('change', async (e) => {
  const input = e.target.closest('#upload-portrait');
  if (!input || !supabase) return;
  const file = input.files?.[0];
  input.value = '';
  if (!file) return;

  const croppedBlob = await openImageCropper(file, {
    aspect: 4 / 5,
    outputWidth: 1000,
    title: 'Crop Artist Portrait (4:5)',
  });
  if (!croppedBlob) return;

  const urlInput = profileEditor.querySelector('[data-p-field="portraitSrc"]');
  const thumb = profileEditor.querySelector('.cover-thumb');

  saveStatus.className = 'status-msg';
  saveStatus.textContent = `Uploading cropped portrait...`;

  const safeName = `portrait-${Date.now()}.jpg`;

  const { error } = await supabase.storage.from('covers').upload(safeName, croppedBlob, {
    upsert: false,
    contentType: 'image/jpeg',
  });

  if (error) {
    saveStatus.className = 'status-msg err';
    saveStatus.textContent = `Portrait upload failed: ${error.message}`;
    return;
  }

  const { data } = supabase.storage.from('covers').getPublicUrl(safeName);
  if (data?.publicUrl) {
    if (urlInput) urlInput.value = data.publicUrl;
    if (thumb) thumb.src = data.publicUrl;
    state.profile.portraitSrc = data.publicUrl;
    saveStatus.className = 'status-msg ok';
    saveStatus.textContent = 'Portrait uploaded! Click "SAVE & PUBLISH CHANGES" to apply.';
  }
});

releasesEditor.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-del-release]');
  if (btn) {
    syncFromDom();
    state.releases.splice(Number(btn.getAttribute('data-del-release')), 1);
    renderReleases();
    return;
  }

  const prevBtn = e.target.closest('[data-preview-clip]');
  if (prevBtn) {
    const card = prevBtn.closest('[data-release-idx]');
    const src = card?.querySelector('[data-r-field="audioSrc"]')?.value?.trim();
    const start = Math.max(0, Number(card?.querySelector('[data-r-field="clipStart"]')?.value) || 0);
    if (!src) return;

    if (previewAudio && prevBtn.textContent === 'STOP') {
      stopAdminPreview();
      prevBtn.textContent = 'PREVIEW';
      return;
    }

    stopAdminPreview();
    releasesEditor.querySelectorAll('[data-preview-clip]').forEach((b) => (b.textContent = 'PREVIEW'));

    previewAudio = new Audio(src);
    previewAudio.addEventListener(
      'loadedmetadata',
      () => {
        previewAudio.currentTime = Math.min(start, Math.max(0, (previewAudio.duration || start) - 2));
        previewAudio.play().catch(() => {});
      },
      { once: true }
    );
    prevBtn.textContent = 'STOP';
    previewTimer = setInterval(() => {
      if (!previewAudio) return;
      if (previewAudio.currentTime >= start + 30 || previewAudio.ended) {
        stopAdminPreview();
        prevBtn.textContent = 'PREVIEW';
      }
    }, 250);
  }
});

releasesEditor.addEventListener('input', (e) => {
  const clipInput = e.target.closest('[data-r-field="clipStart"]');
  if (!clipInput) return;
  const start = Math.max(0, Number(clipInput.value) || 0);
  const windowLabel = clipInput.closest('.cover-row')?.querySelector('[data-clip-window]');
  if (windowLabel) {
    windowLabel.textContent = `${formatSec(start)} → ${formatSec(start + 30)}`;
  }
});

releasesEditor.addEventListener('change', async (e) => {
  const firstCheck = e.target.closest('[data-first-release]');
  if (firstCheck) {
    const idx = Number(firstCheck.getAttribute('data-first-release'));
    syncFromDom();
    if (firstCheck.checked && idx > 0 && idx < state.releases.length) {
      const [picked] = state.releases.splice(idx, 1);
      state.releases.unshift(picked);
    }
    renderReleases();
    return;
  }

  const audioInput = e.target.closest('[data-upload-audio]');
  if (audioInput && supabase) {
    const file = audioInput.files?.[0];
    if (!file) return;

    const idx = Number(audioInput.getAttribute('data-upload-audio'));
    const card = audioInput.closest('[data-release-idx]');
    const urlInput = card?.querySelector('[data-r-field="audioSrc"]');
    const durInput = card?.querySelector('[data-r-field="duration"]');

    saveStatus.className = 'status-msg';
    saveStatus.textContent = `Uploading ${file.name}...`;

    const ext = file.name.split('.').pop()?.toLowerCase() || 'm4a';
    const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;

    const { error } = await supabase.storage.from('audio').upload(safeName, file, {
      upsert: false,
      contentType: file.type || 'audio/mp4',
    });

    if (error) {
      saveStatus.className = 'status-msg err';
      saveStatus.textContent = `Audio upload failed: ${error.message}`;
      return;
    }

    const { data } = supabase.storage.from('audio').getPublicUrl(safeName);
    if (data?.publicUrl) {
      if (urlInput) urlInput.value = data.publicUrl;
      if (state.releases[idx]) state.releases[idx].audioSrc = data.publicUrl;

      // Read audio duration automatically
      const probe = new Audio(data.publicUrl);
      probe.addEventListener(
        'loadedmetadata',
        () => {
          if (probe.duration && durInput) {
            durInput.value = formatSec(probe.duration);
          }
        },
        { once: true }
      );

      saveStatus.className = 'status-msg ok';
      saveStatus.textContent = 'Song uploaded! Set your 30s start time and click "SAVE & PUBLISH CHANGES".';
    }
    return;
  }

  const input = e.target.closest('[data-upload-cover]');
  if (!input || !supabase) return;
  const file = input.files?.[0];
  input.value = '';
  if (!file) return;

  const croppedBlob = await openImageCropper(file, {
    aspect: 1,
    outputWidth: 1000,
    title: 'Crop Album Cover (1:1)',
  });
  if (!croppedBlob) return;

  const idx = Number(input.getAttribute('data-upload-cover'));
  const card = input.closest('[data-release-idx]');
  const urlInput = card?.querySelector('[data-r-field="coverSrc"]');
  const thumb = card?.querySelector('.cover-thumb');

  saveStatus.className = 'status-msg';
  saveStatus.textContent = `Uploading cropped cover...`;

  const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}.jpg`;

  const { error } = await supabase.storage.from('covers').upload(safeName, croppedBlob, {
    upsert: false,
    contentType: 'image/jpeg',
  });

  if (error) {
    saveStatus.className = 'status-msg err';
    saveStatus.textContent = `Upload failed: ${error.message}`;
    return;
  }

  const { data } = supabase.storage.from('covers').getPublicUrl(safeName);
  if (data?.publicUrl) {
    if (urlInput) urlInput.value = data.publicUrl;
    if (thumb) thumb.src = data.publicUrl;
    if (state.releases[idx]) state.releases[idx].coverSrc = data.publicUrl;
    saveStatus.className = 'status-msg ok';
    saveStatus.textContent = 'Cover uploaded! Click "SAVE & PUBLISH CHANGES" to apply.';
  }
});

document.getElementById('btn-add-social').addEventListener('click', () => {
  syncFromDom();
  state.socials.push({ label: 'New Platform', handle: 'MARRIO MICHAEL', url: '#' });
  renderSocials();
});

document.getElementById('btn-add-release').addEventListener('click', () => {
  syncFromDom();
  const num = state.releases.length + 1;
  state.releases.push({
    id: `release-${Date.now()}`,
    channel: `CH 0${num}`,
    title: 'New Track',
    type: 'Single',
    year: '2026',
    duration: '03:00',
    audioSrc: '/media/LovelyLady.m4a',
    coverSrc: '/media/cover-static.svg',
    credits: 'Shawntel Black',
    links: { spotify: '#', apple: '#', youtube: '#' },
  });
  renderReleases();
});

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  loginStatus.textContent = '';
  if (!supabase) {
    loginStatus.textContent = 'Supabase env vars (VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY) are not set.';
    return;
  }

  const email = document.getElementById('admin-email').value.trim();
  const password = document.getElementById('admin-password').value;

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    loginStatus.textContent = error.message;
    return;
  }

  setAuthUI(true);
  await loadData();
});

logoutBtn.addEventListener('click', async () => {
  if (supabase) await supabase.auth.signOut();
  setAuthUI(false);
});

saveBtn.addEventListener('click', async () => {
  if (!supabase) return;
  syncFromDom();
  saveStatus.className = 'status-msg';
  saveStatus.textContent = 'Saving to Supabase...';

  const { error } = await supabase.from('site_content').upsert({
    id: 'main',
    sections: state.sections,
    profile: state.profile,
    slideshow: state.slideshow,
    socials: state.socials,
    releases: state.releases,
    updated_at: new Date().toISOString(),
  });

  if (error) {
    saveStatus.className = 'status-msg err';
    saveStatus.textContent = error.message.includes('slideshow')
      ? `${error.message} — Re-run supabase/schema.sql in your Supabase SQL Editor to add the slideshow column.`
      : error.message;
  } else {
    slideSpeedUnlocked = false;
    renderSlideshowTiming();
    saveStatus.className = 'status-msg ok';
    saveStatus.textContent = 'Saved to Supabase! Live site updated.';
  }
});

(async function init() {
  if (!isSupabaseConfigured) {
    loginStatus.textContent = 'Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable login.';
    setAuthUI(false);
    return;
  }

  const { data } = await supabase.auth.getSession();
  const isAuthed = Boolean(data?.session);
  setAuthUI(isAuthed);
  if (isAuthed) {
    await loadData();
  }
})();
