self.addEventListener('message', async (e) => {
  const { id, file, options } = e.data;
  try {
    const bitmap = await createImageBitmap(file);
    const origW = bitmap.width;
    const origH = bitmap.height;
    let targetW = origW;
    let targetH = origH;

    if (options && options.maxSide > 0) {
      const maxSide = options.maxSide;
      if (origW >= origH) {
        if (origW > maxSide) {
          targetW = maxSide;
          targetH = Math.round((origH * maxSide) / origW);
        }
      } else {
        if (origH > maxSide) {
          targetH = maxSide;
          targetW = Math.round((origW * maxSide) / origH);
        }
      }
    } else if (options && options.width > 0 && options.height > 0) {
      targetW = options.width;
      targetH = options.height;
    } else if (options && options.width > 0) {
      targetW = options.width;
      targetH = Math.round((origH * options.width) / origW);
    } else if (options && options.height > 0) {
      targetH = options.height;
      targetW = Math.round((origW * options.height) / origH);
    }

    // OffscreenCanvas in worker
    const canvas = new OffscreenCanvas(targetW || 1, targetH || 1);
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await canvas.convertToBlob({ type: 'image/png' });
    const buffer = await blob.arrayBuffer();
    self.postMessage({ id, buffer, mime: 'image/png' }, [buffer]);
  } catch (err) {
    self.postMessage({ id, error: err && err.message ? err.message : String(err) });
  }
});
