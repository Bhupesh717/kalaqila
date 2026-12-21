/**
 * Reads the natural pixel dimensions of an image File without creating leaked object URLs.
 */
export async function readImageDimensions(
  file: File,
): Promise<{ width: number; height: number }> {
  if (typeof createImageBitmap === "function") {
    const bitmap = await createImageBitmap(file);
    const dimensions = { width: bitmap.width, height: bitmap.height };
    bitmap.close();
    return dimensions;
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error(`Could not decode image: ${file.name}`));
      }
    };
    reader.onerror = () =>
      reject(new Error(`Could not read image: ${file.name}`));
    reader.readAsDataURL(file);
  });

  return new Promise<{ width: number; height: number }>((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => {
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
    };
    img.onerror = () => {
      reject(new Error(`Could not decode image: ${file.name}`));
    };
    img.src = dataUrl;
  });
}

/**
 * Reads the natural pixel dimensions of a video File using an offscreen video element.
 */
export function readVideoDimensions(
  file: File,
): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.preload = "metadata";
    video.muted = true;
    video.playsInline = true;

    let settled = false;
    const cleanup = () => {
      window.clearTimeout(timer);
      video.onloadedmetadata = null;
      video.onerror = null;
      video.removeAttribute("src");
      video.load();
      URL.revokeObjectURL(objectUrl);
    };

    const timer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new Error(`Timed out reading video dimensions: ${file.name}`));
    }, 8000);

    video.onloadedmetadata = () => {
      if (settled) return;
      settled = true;
      const width = video.videoWidth;
      const height = video.videoHeight;
      cleanup();
      if (!width || !height) {
        reject(new Error(`Could not read video dimensions: ${file.name}`));
        return;
      }
      resolve({ width, height });
    };

    video.onerror = () => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new Error(`Could not decode video: ${file.name}`));
    };

    video.src = objectUrl;
  });
}
