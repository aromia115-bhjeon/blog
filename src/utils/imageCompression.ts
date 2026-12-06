export async function compressImageFile(
  file: File,
  maxDimension = 1400,
  quality = 0.82,
): Promise<string> {
  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('이미지 파일을 읽을 수 없습니다.'));
      }
    };
    reader.onerror = () => reject(new Error('이미지 파일 읽기에 실패했습니다.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('이미지 디코딩에 실패했습니다.'));
    image.src = rawDataUrl;
  });

  const { naturalWidth, naturalHeight } = img;
  if (!naturalWidth || !naturalHeight) {
    return rawDataUrl;
  }

  const scale = Math.min(1, maxDimension / Math.max(naturalWidth, naturalHeight));
  const targetWidth = Math.max(1, Math.round(naturalWidth * scale));
  const targetHeight = Math.max(1, Math.round(naturalHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return rawDataUrl;
  }

  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
  const webp = canvas.toDataURL('image/webp', quality);
  if (webp.startsWith('data:image/webp')) {
    return webp.length < rawDataUrl.length ? webp : rawDataUrl;
  }
  const jpeg = canvas.toDataURL('image/jpeg', quality);
  return jpeg.length < rawDataUrl.length ? jpeg : rawDataUrl;
}
