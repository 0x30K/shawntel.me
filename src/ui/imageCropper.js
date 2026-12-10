export function openImageCropper(file, { aspect = 1, outputWidth = 1000, title = 'Crop & Zoom' } = {}) {
  return new Promise((resolve) => {
    const modal = document.getElementById('crop-modal');
    const canvas = document.getElementById('crop-canvas');
    const zoomInput = document.getElementById('crop-zoom');
    const titleEl = document.getElementById('crop-title');
    const applyBtn = document.getElementById('crop-apply');
    const cancelBtn = document.getElementById('crop-cancel');

    const ctx = canvas.getContext('2d');
    const viewW = 360;
    const viewH = Math.round(viewW / aspect);
    canvas.width = viewW;
    canvas.height = viewH;

    if (titleEl) titleEl.textContent = title;
    zoomInput.value = '1';

    const img = new Image();
    const objUrl = URL.createObjectURL(file);

    let zoom = 1;
    let panX = 0;
    let panY = 0;
    let baseScale = 1;
    let dragging = false;
    let startX = 0;
    let startY = 0;

    const clampPan = () => {
      const drawW = img.width * baseScale * zoom;
      const drawH = img.height * baseScale * zoom;
      const maxX = Math.max(0, (drawW - viewW) / 2);
      const maxY = Math.max(0, (drawH - viewH) / 2);
      panX = Math.max(-maxX, Math.min(maxX, panX));
      panY = Math.max(-maxY, Math.min(maxY, panY));
    };

    const draw = () => {
      clampPan();
      ctx.clearRect(0, 0, viewW, viewH);
      const drawW = img.width * baseScale * zoom;
      const drawH = img.height * baseScale * zoom;
      const x = (viewW - drawW) / 2 + panX;
      const y = (viewH - drawH) / 2 + panY;
      ctx.drawImage(img, x, y, drawW, drawH);
    };

    const cleanup = (result) => {
      modal.classList.add('hidden');
      URL.revokeObjectURL(objUrl);
      canvas.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      zoomInput.removeEventListener('input', onZoom);
      applyBtn.removeEventListener('click', onApply);
      cancelBtn.removeEventListener('click', onCancel);
      resolve(result);
    };

    const onDown = (e) => {
      dragging = true;
      startX = e.clientX - panX;
      startY = e.clientY - panY;
    };
    const onMove = (e) => {
      if (!dragging) return;
      panX = e.clientX - startX;
      panY = e.clientY - startY;
      draw();
    };
    const onUp = () => {
      dragging = false;
    };
    const onZoom = () => {
      zoom = Number(zoomInput.value);
      draw();
    };
    const onCancel = () => cleanup(null);
    const onApply = () => {
      const outH = Math.round(outputWidth / aspect);
      const outCanvas = document.createElement('canvas');
      outCanvas.width = outputWidth;
      outCanvas.height = outH;
      const outCtx = outCanvas.getContext('2d');

      const ratio = outputWidth / viewW;
      const drawW = img.width * baseScale * zoom * ratio;
      const drawH = img.height * baseScale * zoom * ratio;
      const x = (outputWidth - drawW) / 2 + panX * ratio;
      const y = (outH - drawH) / 2 + panY * ratio;
      outCtx.drawImage(img, x, y, drawW, drawH);

      outCanvas.toBlob(
        (blob) => cleanup(blob),
        'image/jpeg',
        0.92
      );
    };

    img.onload = () => {
      baseScale = Math.max(viewW / img.width, viewH / img.height);
      draw();
      modal.classList.remove('hidden');
    };
    img.src = objUrl;

    canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    zoomInput.addEventListener('input', onZoom);
    applyBtn.addEventListener('click', onApply);
    cancelBtn.addEventListener('click', onCancel);
  });
}
