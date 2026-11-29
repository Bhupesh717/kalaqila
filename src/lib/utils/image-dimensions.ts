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
