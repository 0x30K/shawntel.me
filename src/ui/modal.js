export function initReleaseModal({ onPlayTrack }) {
  const modal = document.getElementById('release-modal');
  const backdrop = document.getElementById('modal-backdrop');
  const closeBtn = document.getElementById('modal-close');
  const content = document.getElementById('modal-content');

  const close = () => {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
  };

  backdrop?.addEventListener('click', close);
  closeBtn?.addEventListener('click', close);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
  });

  return {
    open(release, index) {
      const links = release.links || {};
      content.innerHTML = `
        <div class="modal__layout">
          <img class="modal__cover" src="${release.coverSrc}" alt="${release.title}" />
          <div>
            <p class="eyebrow">${release.type} · ${release.year}</p>
            <h3 class="modal__title" id="modal-title">${release.title}</h3>
            ${release.credits ? `<p class="modal__credits">${release.credits}</p>` : ''}
            ${release.description ? `<p class="modal__desc">${release.description}</p>` : ''}
            <div class="modal__links">
              <button class="btn-crt" id="modal-play-btn" data-cursor="PLAY">
                <span>PLAY TRACK (${release.duration})</span>
              </button>
              ${Object.entries(links)
                .map(
                  ([platform, url]) =>
                    `<a class="btn-ghost" href="${url}" target="_blank" rel="noreferrer">${platform.toUpperCase()}</a>`
                )
                .join('')}
            </div>
          </div>
        </div>
      `;

      document.getElementById('modal-play-btn')?.addEventListener('click', () => {
        onPlayTrack(index);
      });

      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
    },
    close,
  };
}
