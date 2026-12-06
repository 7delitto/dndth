/**
 * Resizes and compresses an uploaded image file to a compact WebP/JPEG data URL
 * so store logos and atmosphere photos load fast and stay within localStorage limits.
 */
export function compressImageFile(
  file: File,
  maxDimension: number,
  quality = 0.8,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('อ่านไฟล์รูปภาพไม่สำเร็จ'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('ไฟล์นี้ไม่ใช่รูปภาพที่รองรับ'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          const ratio = Math.min(maxDimension / width, maxDimension / height);
          width = Math.max(1, Math.round(width * ratio));
          height = Math.max(1, Math.round(height * ratio));
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('เบราว์เซอร์ไม่รองรับการย่อรูปภาพ'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(dataUrl);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Attempts to extract latitude & longitude from a Google Maps URL
 * (supports @lat,lng, ?q=lat,lng, and !3dLAT!4dLNG formats).
 */
export function extractCoordsFromGoogleMapsUrl(
  url: string,
): { lat: number; lng: number } | null {
  const trimmed = url.trim();
  if (!trimmed) return null;

  const atMatch = /@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/.exec(trimmed);
  if (atMatch) {
    return {
      lat: Number.parseFloat(atMatch[1]),
      lng: Number.parseFloat(atMatch[2]),
    };
  }

  const bangMatch = /!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/.exec(trimmed);
  if (bangMatch) {
    return {
      lat: Number.parseFloat(bangMatch[1]),
      lng: Number.parseFloat(bangMatch[2]),
    };
  }

  const queryMatch = /[?&](?:q|ll|query)=(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/.exec(
    trimmed,
  );
  if (queryMatch) {
    return {
      lat: Number.parseFloat(queryMatch[1]),
      lng: Number.parseFloat(queryMatch[2]),
    };
  }

  return null;
}
