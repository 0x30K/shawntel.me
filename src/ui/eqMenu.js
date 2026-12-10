export function initEqMenu(lenis) {
  const toggle = document.getElementById('eq-toggle');
  const menu = document.getElementById('eq-menu');
  const preview = document.getElementById('eq-menu-preview');
  const links = [...document.querySelectorAll('.eq-link')];

  if (!toggle || !menu) return;

  let isOpen = false;

  const setOpen = (next) => {
    isOpen = next;
    menu.classList.toggle('is-open', isOpen);
    menu.setAttribute('aria-hidden', String(!isOpen));
    toggle.setAttribute('aria-expanded', String(isOpen));
    const textEl = toggle.querySelector('.eq-toggle__text');
    if (textEl) textEl.textContent = isOpen ? 'CLOSE' : 'MENU';
  };

  toggle.addEventListener('click', () => setOpen(!isOpen));

  for (const link of links) {
    link.addEventListener('mouseenter', () => {
      const img = link.getAttribute('data-preview');
      if (img && preview) {
        preview.style.backgroundImage = `url('${img}')`;
        preview.classList.add('is-visible');
      }
    });
    link.addEventListener('mouseleave', () => {
      preview?.classList.remove('is-visible');
    });
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const href = link.getAttribute('href');
      setOpen(false);
      if (href && href.startsWith('#')) {
        const target = document.querySelector(href);
        if (target) lenis.scrollTo(target, { duration: 1.1 });
      }
    });
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen) setOpen(false);
  });
}
