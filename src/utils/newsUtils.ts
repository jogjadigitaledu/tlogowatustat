import { NewsArticle } from '../types';

/**
 * Months dictionary in Indonesian for reliable timestamp parsing and sorting
 */
const ID_MONTHS: Record<string, number> = {
  januari: 0, jan: 0,
  februari: 1, feb: 1,
  maret: 2, mar: 2,
  april: 3, apr: 3,
  mei: 4, may: 4,
  juni: 5, jun: 5,
  juli: 6, jul: 6,
  agustus: 7, agu: 7, ags: 7, aug: 7,
  september: 8, sep: 8,
  oktober: 9, okt: 9, oct: 9,
  november: 10, nov: 10,
  desember: 11, des: 11, dec: 11
};

/**
 * Parses Indonesian date strings (e.g. "14 Agustus 2026", "2026-08-14", "6/8/2026") into epoch timestamp
 */
export function parseIndonesianDateToTimestamp(dateStr?: string): number {
  if (!dateStr || typeof dateStr !== 'string') return 0;

  const trimmed = dateStr.trim();
  if (!trimmed) return 0;

  // 1. Direct standard parse (ISO format or standard JS format)
  const parsedDirect = Date.parse(trimmed);
  if (!isNaN(parsedDirect)) {
    return parsedDirect;
  }

  // 2. Custom Indonesian date parsing (e.g. "14 Agustus 2026" or "14-Agustus-2026")
  const parts = trimmed.toLowerCase().split(/[\s,/-]+/);
  if (parts.length >= 3) {
    let day = parseInt(parts[0], 10);
    let monthName = parts[1];
    let year = parseInt(parts[2], 10);

    // If format is Month Day Year or YYYY-MM-DD
    if (isNaN(day) && !isNaN(parseInt(parts[1], 10))) {
      monthName = parts[0];
      day = parseInt(parts[1], 10);
    } else if (parts[0].length === 4 && !isNaN(parseInt(parts[0], 10))) {
      year = parseInt(parts[0], 10);
      monthName = parts[1];
      day = parseInt(parts[2], 10);
    }

    const monthIndex = ID_MONTHS[monthName] !== undefined ? ID_MONTHS[monthName] : -1;
    if (monthIndex !== -1 && !isNaN(day) && !isNaN(year)) {
      return new Date(year, monthIndex, day).getTime();
    }
  }

  return 0;
}

/**
 * Normalizes any raw news item (from LocalStorage, Server JSON, Google Sheets) into a crash-proof NewsArticle
 */
export function normalizeNewsArticle(raw: any, index: number = 0): NewsArticle {
  if (!raw || typeof raw !== 'object') {
    return {
      id: `news-${Date.now()}-${index}`,
      title: 'Kabar Desa Tlogowatu',
      slug: 'kabar-desa-tlogowatu',
      category: 'Kegiatan',
      date: '14 Agustus 2026',
      author: 'Tim Humas Pemdes Tlogowatu',
      readTime: '3 menit',
      summary: 'Informasi terkini pembangunan dan kegiatan warga Desa Tlogowatu.',
      content: ['Informasi terkini pembangunan dan kegiatan warga Desa Tlogowatu.'],
      imageUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=1200',
      imageAlt: 'Kabar Desa Tlogowatu',
      tags: ['Tlogowatu', 'Desa']
    };
  }

  // 1. Tags Normalization
  let tags: string[] = [];
  if (Array.isArray(raw.tags)) {
    tags = raw.tags.map((t: any) => String(t || '').trim().replace(/^#/, '')).filter(Boolean);
  } else if (typeof raw.tags === 'string' && raw.tags.trim()) {
    try {
      const parsedTags = JSON.parse(raw.tags);
      if (Array.isArray(parsedTags)) {
        tags = parsedTags.map((t: any) => String(t || '').trim().replace(/^#/, '')).filter(Boolean);
      } else {
        tags = raw.tags.split(/[,;#]+/).map((t: string) => t.trim().replace(/^#/, '')).filter(Boolean);
      }
    } catch {
      tags = raw.tags.split(/[,;#]+/).map((t: string) => t.trim().replace(/^#/, '')).filter(Boolean);
    }
  }
  if (tags.length === 0) {
    tags = ['Tlogowatu', 'Desa'];
  }

  // 2. Content Paragraphs Normalization
  let content: string[] = [];
  if (Array.isArray(raw.content)) {
    content = raw.content.map((c: any) => String(c || '').trim()).filter(Boolean);
  } else if (typeof raw.content === 'string' && raw.content.trim()) {
    try {
      const parsedContent = JSON.parse(raw.content);
      if (Array.isArray(parsedContent)) {
        content = parsedContent.map((c: any) => String(c || '').trim()).filter(Boolean);
      } else {
        content = raw.content.split('\n').map((c: string) => c.trim()).filter(Boolean);
      }
    } catch {
      content = raw.content.split('\n').map((c: string) => c.trim()).filter(Boolean);
    }
  }

  const title = String(raw.title || 'Kabar Desa Tlogowatu').trim();
  const summary = String(raw.summary || (content.length > 0 ? content[0] : 'Informasi terkini pembangunan dan kegiatan warga Desa Tlogowatu.')).trim();
  
  if (content.length === 0) {
    content = [summary, 'Pemerintah Desa Tlogowatu terus mendorong partisipasi aktif warga dalam setiap program desa.'];
  }

  const slug = raw.slug 
    ? String(raw.slug).trim() 
    : title.toLowerCase().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-');

  const validCategories: NewsArticle['category'][] = ['Pertanian', 'Peternakan', 'Ekonomi', 'Kegiatan', 'Pengumuman'];
  const category = validCategories.includes(raw.category) ? raw.category : 'Pertanian';

  const defaultImageUrl = 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=1200';
  const imageUrl = String(raw.imageUrl || defaultImageUrl).trim();

  return {
    id: String(raw.id || `news-${Date.now()}-${index}`),
    title,
    slug: slug || 'kabar-desa-tlogowatu',
    category,
    date: String(raw.date || '14 Agustus 2026').trim(),
    author: String(raw.author || 'Tim Humas Pemdes Tlogowatu').trim(),
    readTime: String(raw.readTime || '3 menit').trim(),
    summary,
    content,
    imageUrl: imageUrl || defaultImageUrl,
    imageAlt: String(raw.imageAlt || title).trim(),
    tags
  };
}

/**
 * Sorts news articles in descending chronological order (Newest first)
 */
export function sortNewsByLatest(articles: NewsArticle[]): NewsArticle[] {
  if (!Array.isArray(articles)) return [];

  const normalized = articles.map((item, idx) => normalizeNewsArticle(item, idx));

  return [...normalized].sort((a, b) => {
    const timeA = parseIndonesianDateToTimestamp(a.date) || (a.id.startsWith('news-') ? parseInt(a.id.replace('news-', ''), 10) || 0 : 0);
    const timeB = parseIndonesianDateToTimestamp(b.date) || (b.id.startsWith('news-') ? parseInt(b.id.replace('news-', ''), 10) || 0 : 0);

    if (timeB !== timeA) {
      return timeB - timeA; // Newest first
    }
    return b.id.localeCompare(a.id);
  });
}
