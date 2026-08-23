import { uploadFileToDrive } from '../data/syncService';

/**
 * Compresses an image file using HTML5 Canvas to prevent QuotaExceededError in localStorage
 * and ensure fast syncing across Google Sheets & network requests.
 */
export async function compressImageFile(
  file: File,
  maxDimension: number = 1200,
  quality: number = 0.82
): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onerror = () => {
      resolve('');
    };
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (!dataUrl) {
        resolve('');
        return;
      }

      // 1. SVG files bypass canvas rasterization to preserve crisp vectors & transparency
      if (file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg')) {
        resolve(dataUrl);
        return;
      }

      // 2. Small files (< 150KB) don't need canvas re-compression
      if (file.size > 0 && file.size < 150 * 1024) {
        resolve(dataUrl);
        return;
      }

      const img = new Image();
      img.onerror = () => {
        // Fallback to raw dataUrl if image loading fails on canvas
        resolve(dataUrl);
      };

      img.onload = () => {
        try {
          let width = img.width || maxDimension;
          let height = img.height || maxDimension;

          if (width > maxDimension || height > maxDimension) {
            if (width > height) {
              height = Math.round((height * maxDimension) / width);
              width = maxDimension;
            } else {
              width = Math.round((width * maxDimension) / height);
              height = maxDimension;
            }
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(dataUrl);
            return;
          }

          // Preserve PNG/WEBP format to keep transparency for logos
          const isTransparentFormat = file.type === 'image/png' || file.type === 'image/webp';
          const mimeType = isTransparentFormat ? file.type : 'image/jpeg';

          ctx.drawImage(img, 0, 0, width, height);
          const compressedDataUrl = canvas.toDataURL(mimeType, quality);
          resolve(compressedDataUrl);
        } catch (err) {
          // Fallback to raw data URL if canvas conversion throws an error
          resolve(dataUrl);
        }
      };

      img.src = dataUrl;
    };

    reader.readAsDataURL(file);
  });
}

/**
 * Smart image uploader:
 * 1. Uploads to Google Drive Vault if Apps Script is configured (returning permanent Drive URL).
 * 2. Fallbacks to Canvas Compression (~30-80KB base64) if Drive is not configured or fails.
 */
export async function processAndUploadImage(
  file: File,
  maxDimension: number = 1200
): Promise<{ url: string; isDriveUrl: boolean }> {
  // Check if Apps Script is configured for Google Drive upload
  const appscriptUrl = localStorage.getItem('TLOGOWATU_APPSCRIPT_URL');
  if (appscriptUrl && appscriptUrl.includes('/exec')) {
    try {
      const driveResult = await uploadFileToDrive(file);
      if (driveResult.success && driveResult.fileUrl) {
        return { url: driveResult.fileUrl, isDriveUrl: true };
      }
    } catch (err) {
      console.warn('Upload to Google Drive failed, falling back to local compressed base64:', err);
    }
  }

  // Fallback to high-performance Canvas compression
  const compressedBase64 = await compressImageFile(file, maxDimension);
  return { url: compressedBase64, isDriveUrl: false };
}
