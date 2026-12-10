export function initLookbook(container, track, frames) {
  track.innerHTML = frames
    .map(
      (frame) => `
      <article class="lookbook-card">
        <div class="lookbook-card__frame">
          <img src="${frame.image}" alt="${frame.caption}" loading="lazy" />
          <div class="release-card__scanlines"></div>
        </div>
        <div class="lookbook-card__meta">
          <span>${frame.code}</span>
          <span>${frame.caption}</span>
        </div>
      </article>
    `
    )
    .join('');

  let isDragging = false;
  let startX = 0;
  let currentX = 0;
  let targetX = 0;
  let velocity = 0;

  const getMaxScroll = () => Math.max(0, track.scrollWidth - container.clientWidth);

  container.addEventListener('pointerdown', (e) => {
    isDragging = true;
    startX = e.clientX;
    container.setPointerCapture(e.pointerId);
  });

  container.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - startX;
    startX = e.clientX;
    targetX = Math.max(-getMaxScroll(), Math.min(0, targetX + dx * 1.35));
  });

  const endDrag = () => {
    isDragging = false;
  };
  container.addEventListener('pointerup', endDrag);
  container.addEventListener('pointercancel', endDrag);

  container.addEventListener(
    'wheel',
    (e) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) {
        e.preventDefault();
        const delta = e.deltaX || e.deltaY;
        targetX = Math.max(-getMaxScroll(), Math.min(0, targetX - delta));
      }
    },
    { passive: false }
  );

  const cards = [...track.querySelectorAll('.lookbook-card')];

  function tick() {
    const prev = currentX;
    currentX += (targetX - currentX) * 0.1;
    velocity = currentX - prev;

    track.style.transform = `translate3d(${currentX}px, 0, 0)`;

    // Velocity-based skew & subtle tilt
    const skew = Math.max(-9, Math.min(9, velocity * 0.28));
    for (const card of cards) {
      card.style.transform = `skewX(${skew}deg)`;
    }

    requestAnimationFrame(tick);
  }
  tick();
}
