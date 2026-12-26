const MAX_IMAGE_WIDTH = 1600;
export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

// Shrinks photos before upload so pages stay quick to load.
export async function readImage(file) {
  if (!IMAGE_TYPES.includes(file.type)) throw new Error('Choose a JPEG, PNG or WebP image.');
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode().catch(() => { throw new Error('Could not read this image. Please try another file.'); });
    const scale = Math.min(1, MAX_IMAGE_WIDTH / image.naturalWidth);
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(image.naturalWidth * scale);
    canvas.height = Math.round(image.naturalHeight * scale);
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/webp', 0.85);
  } finally {
    URL.revokeObjectURL(url);
  }
}
