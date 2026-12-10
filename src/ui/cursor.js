export function initCursor() {
  const cursor = document.getElementById('cursor');
  const label = document.getElementById('cursor-label');
  if (!cursor || !label) return;
  if (window.matchMedia('(pointer: coarse)').matches) return;

  let x = window.innerWidth / 2;
  let y = window.innerHeight / 2;
  let tx = x;
  let ty = y;

  window.addEventListener('pointermove', (e) => {
    tx = e.clientX;
    ty = e.clientY;
    const target = e.target.closest('[data-cursor]');
    if (target) {
      label.textContent = target.getAttribute('data-cursor');
      cursor.classList.add('is-labeled');
    } else {
      cursor.classList.remove('is-labeled');
    }
  });

  document.addEventListener('mouseleave', () => {
    cursor.style.opacity = '0';
  });
  document.addEventListener('mouseenter', () => {
    cursor.style.opacity = '1';
  });

  function render() {
    x += (tx - x) * 0.22;
    y += (ty - y) * 0.22;
    cursor.style.left = `${x}px`;
    cursor.style.top = `${y}px`;
    requestAnimationFrame(render);
  }
  render();
}
