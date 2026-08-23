import { FarmerData, RTData, WebsiteSettings, NewsArticle, PerangkatDesa, VillageContactInfo } from '../types';
import { getCalculatedRtList } from '../utils/commodityCalculator';

export const APPSCRIPT_URL_KEY = 'TLOGOWATU_APPSCRIPT_URL';
export const DEFAULT_APPSCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwXbtfz6eJbiGyWVv6mX_AuXdypADqX6aXO4Mo4DLiy-mz7-KY656As2gwLRF8mh0iz/exec';

export function getActiveAppScriptUrl(): string {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem(APPSCRIPT_URL_KEY);
    if (saved && saved.trim().includes('/exec')) {
      return saved.trim();
    }
  }
  return DEFAULT_APPSCRIPT_URL;
}

export async function fetchServerDatabase(): Promise<{
  success: boolean;
  data?: {
    farmersList?: FarmerData[];
    rtList?: RTData[];
    websiteSettings?: Partial<WebsiteSettings>;
    newsList?: NewsArticle[];
    officialsList?: PerangkatDesa[];
    contactInfo?: VillageContactInfo;
    appScriptUrl?: string;
    lastUpdated?: string;
  };
}> {
  try {
    const res = await fetch('/api/data/load');
    const result = await res.json();
    if (result.success && result.data) {
      return { success: true, data: result.data };
    }
    return { success: false };
  } catch (err) {
    console.error('Fetch server DB error:', err);
    return { success: false };
  }
}

export async function saveServerDatabase(data: {
  farmersList?: FarmerData[];
  rtList?: RTData[];
  websiteSettings?: WebsiteSettings;
  newsList?: NewsArticle[];
  officialsList?: PerangkatDesa[];
  contactInfo?: VillageContactInfo;
  appScriptUrl?: string;
}): Promise<{ success: boolean; message?: string }> {
  try {
    const res = await fetch('/api/data/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const result = await res.json();
    return result;
  } catch (err: any) {
    console.error('Save server DB error:', err);
    return { success: false, message: err?.message };
  }
}

export async function saveServerAppScriptUrl(url: string): Promise<boolean> {
  try {
    await fetch('/api/data/save-appscript-url', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ appScriptUrl: url })
    });
    return true;
  } catch (err) {
    console.error('Save AppScript URL error:', err);
    return false;
  }
}

export async function autoSyncToGoogleSheets(data: {
  farmersList: FarmerData[];
  rtList: RTData[];
  websiteSettings: WebsiteSettings;
  newsList: NewsArticle[];
  officialsList?: PerangkatDesa[];
  contactInfo?: VillageContactInfo;
}): Promise<{ success: boolean; message?: string }> {
  const url = getActiveAppScriptUrl();

  // Always persist to server database first so every visitor and published URL gets the latest data
  saveServerDatabase({
    farmersList: data.farmersList,
    rtList: data.rtList,
    websiteSettings: data.websiteSettings,
    newsList: data.newsList,
    officialsList: data.officialsList,
    contactInfo: data.contactInfo,
    appScriptUrl: url
  }).catch(() => {});

  if (!url) {
    return { success: true, message: 'Data tersimpan di Database Server' };
  }

  try {
    const calculatedRtData = getCalculatedRtList(data.rtList, data.farmersList);

    const response = await fetch('/api/google/appscript-proxy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        webAppUrl: url,
        payload: {
          action: 'saveAllData',
          data: {
            petani: data.farmersList,
            rtData: calculatedRtData,
            settings: data.websiteSettings,
            berita: data.newsList,
            perangkat: data.officialsList
          }
        }
      })
    });

    const result = await response.json();
    if (result.success) {
      const now = new Date().toLocaleString('id-ID');
      localStorage.setItem('TLOGOWATU_LAST_SYNC', now);
      return { success: true, message: 'Berhasil disinkronkan ke Google Sheets' };
    } else {
      return { success: false, message: result.error || 'Gagal sinkronisasi' };
    }
  } catch (err: any) {
    console.error('Auto sync error:', err);
    return { success: false, message: err?.message || 'Gagal tersambung' };
  }
}

export async function fetchFromGoogleSheets(urlOverride?: string): Promise<{
  success: boolean;
  data?: {
    petani?: FarmerData[];
    rtData?: RTData[];
    perangkat?: PerangkatDesa[];
    settings?: Partial<WebsiteSettings>;
    berita?: NewsArticle[];
  };
}> {
  const url = (urlOverride || getActiveAppScriptUrl())?.trim();
  if (!url) return { success: false };

  try {
    // 1. Primary: Use backend proxy to avoid CORS and browser redirect problems
    const response = await fetch('/api/google/appscript-proxy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        webAppUrl: url,
        payload: { action: 'getAllData' }
      })
    });

    const result = await response.json();
    if (result.success && result.data) {
      return { success: true, data: result.data };
    }

    // 2. Secondary fallback: Direct GET if proxy is unavailable
    const fetchUrl = `${url}${url.includes('?') ? '&' : '?'}action=getAllData`;
    const res = await fetch(fetchUrl);
    const directResult = await res.json();
    if (directResult.success && directResult.data) {
      return { success: true, data: directResult.data };
    }
    return { success: false };
  } catch (err) {
    console.error('Fetch Google Sheets error:', err);
    return { success: false };
  }
}

export async function uploadFileToDrive(file: File): Promise<{ success: boolean; fileUrl?: string; error?: string }> {
  const url = getActiveAppScriptUrl();
  if (!url) {
    return { success: false, error: 'URL Google Apps Script belum diset di Integrasi Database.' };
  }

  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onerror = () => {
      resolve({ success: false, error: 'Gagal membaca file lokal.' });
    };
    reader.onload = async (e) => {
      const base64Data = e.target?.result as string;
      try {
        const response = await fetch('/api/google/appscript-proxy', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            webAppUrl: url,
            payload: {
              action: 'uploadDriveFile',
              fileName: file.name,
              mimeType: file.type,
              base64Data
            }
          })
        });

        const result = await response.json();
        if (result.success && result.fileUrl) {
          resolve({ success: true, fileUrl: result.fileUrl });
        } else {
          resolve({ success: false, error: result.error || 'Gagal mengunggah file ke Google Drive.' });
        }
      } catch (err: any) {
        resolve({ success: false, error: err.message || 'Error koneksi ke server.' });
      }
    };
    reader.readAsDataURL(file);
  });
}
