const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_EDGE = 2400;

function canvasToWebp(canvas, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('This browser could not convert the image to WebP. Try a current version of Chrome, Edge, Firefox or Safari.')), 'image/webp', quality);
  });
}

/** Converts uploaded JPG/PNG files to optimized WebP before they are sent to Cloudinary. */
export async function prepareImageForUpload(file) {
  if (!file || !['image/jpeg', 'image/jpg', 'image/png'].includes(file.type)) return file;
  if (typeof createImageBitmap !== 'function') throw new Error('This browser does not support image conversion. Use a current version of Chrome, Edge, Firefox or Safari.');

  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext('2d', { alpha: true });
    if (!context) throw new Error('Could not prepare this image for upload.');
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

    let webp;
    for (const quality of [0.84, 0.76, 0.68, 0.58]) {
      webp = await canvasToWebp(canvas, quality);
      if (webp.size <= MAX_IMAGE_BYTES) break;
    }
    if (!webp || webp.size > MAX_IMAGE_BYTES) throw new Error('This image is still over 5 MB after WebP conversion. Choose a smaller image.');

    const baseName = file.name.replace(/\.(jpe?g|png)$/i, '') || 'image';
    return new File([webp], `${baseName}.webp`, { type: 'image/webp', lastModified: file.lastModified });
  } catch (error) {
    if (error instanceof Error) throw error;
    throw new Error('Could not convert this image to WebP. Please try another image.');
  } finally {
    bitmap?.close?.();
  }
}
