/**
 * Resizes and compresses an uploaded image file to a compact JPEG data URL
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
 * Extracts exact latitude & longitude from a Google Maps URL or raw "lat, lng" text.
 * Prioritizes exact place pin (!3dLAT!4dLNG) over camera viewport center (@lat,lng)
 * so pins land on the exact building instead of the offset map center.
 */
export function extractCoordsFromGoogleMapsUrl(
  input: string,
): { lat: number; lng: number; source: 'pin' | 'query' | 'viewport' } | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  // 1. Direct "lat, lng" pasted from Google Maps right-click copy
  const plainCoords = /^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/.exec(trimmed);
  if (plainCoords) {
    return {
      lat: Number.parseFloat(plainCoords[1]),
      lng: Number.parseFloat(plainCoords[2]),
      source: 'pin',
    };
  }

  // 2. Exact Google Maps place pin (!3dLAT!4dLNG) — take the last match in data=
  const bangMatches = Array.from(
    trimmed.matchAll(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/g),
  );
  if (bangMatches.length > 0) {
    const last = bangMatches[bangMatches.length - 1];
    return {
      lat: Number.parseFloat(last[1]),
      lng: Number.parseFloat(last[2]),
      source: 'pin',
    };
  }

  // 3. Explicit query pin (?q=lat,lng or ll=lat,lng)
  const queryMatch = /[?&](?:q|ll|query)=(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/.exec(
    trimmed,
  );
  if (queryMatch) {
    return {
      lat: Number.parseFloat(queryMatch[1]),
      lng: Number.parseFloat(queryMatch[2]),
      source: 'query',
    };
  }

  // 4. Fallback: map camera center (@lat,lng)
  const atMatch = /@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/.exec(trimmed);
  if (atMatch) {
    return {
      lat: Number.parseFloat(atMatch[1]),
      lng: Number.parseFloat(atMatch[2]),
      source: 'viewport',
    };
  }

  return null;
}
