import React, { useState, useEffect, useRef } from 'react';
import { NewsArticle } from '../types';
import { X, Newspaper, Image, Tag, Calendar, User, Clock, CheckCircle2, AlertCircle, Upload, Loader2 } from 'lucide-react';
import { processAndUploadImage } from '../utils/imageCompressor';

interface InputBeritaModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveNews: (news: NewsArticle) => void;
  initialNewsArticle?: NewsArticle | null;
}

export const InputBeritaModal: React.FC<InputBeritaModalProps> = ({
  isOpen,
  onClose,
  onSaveNews,
  initialNewsArticle = null
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<NewsArticle['category']>('Pertanian');
  const [author, setAuthor] = useState('Tim Humas Pemdes Tlogowatu');
  const [readTime, setReadTime] = useState('3 menit');
  const [date, setDate] = useState('');
  const [summary, setSummary] = useState('');
  const [contentRaw, setContentRaw] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [imageAlt, setImageAlt] = useState('');
  const [tagsRaw, setTagsRaw] = useState('');

  const [submitted, setSubmitted] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const newsFileInputRef = useRef<HTMLInputElement>(null);

  const handleNewsImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsUploading(true);
      try {
        const result = await processAndUploadImage(file, 1200);
        setImageUrl(result.url);
      } catch (err: any) {
        alert('Gagal mengunggah foto berita: ' + err.message);
      } finally {
        setIsUploading(false);
        if (e.target) e.target.value = '';
      }
    }
  };

  // Preset images for easy selection
  const presetImages = [
    { label: 'Panen Alpukat', url: 'https://images.unsplash.com/photo-1586771107445-d3ca888129ff?auto=format&fit=crop&q=80&w=1200' },
    { label: 'Peternakan Sapi', url: 'https://images.unsplash.com/photo-1570042707223-92f72df9b7e9?auto=format&fit=crop&q=80&w=1200' },
    { label: 'Pabrik BUMDes', url: 'https://images.unsplash.com/photo-1527153857715-3908f2bae5e8?auto=format&fit=crop&q=80&w=1200' },
    { label: 'Musyawarah Desa', url: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=1200' },
    { label: 'Balai Desa', url: 'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&q=80&w=1200' }
  ];

  useEffect(() => {
    if (initialNewsArticle) {
      setTitle(initialNewsArticle.title || '');
      setCategory(initialNewsArticle.category || 'Pertanian');
      setAuthor(initialNewsArticle.author || 'Tim Humas Pemdes Tlogowatu');
      setReadTime(initialNewsArticle.readTime || '3 menit');
      setDate(initialNewsArticle.date || '14 Agustus 2026');
      setSummary(initialNewsArticle.summary || '');
      
      const safeContent = Array.isArray(initialNewsArticle.content) 
        ? initialNewsArticle.content.join('\n\n') 
        : (typeof initialNewsArticle.content === 'string' ? initialNewsArticle.content : '');
      setContentRaw(safeContent);

      setImageUrl(initialNewsArticle.imageUrl || presetImages[0].url);
      setImageAlt(initialNewsArticle.imageAlt || initialNewsArticle.title || '');

      const safeTags = Array.isArray(initialNewsArticle.tags)
        ? initialNewsArticle.tags.join(', ')
        : (typeof initialNewsArticle.tags === 'string' ? initialNewsArticle.tags : '');
      setTagsRaw(safeTags);
    } else {
      // Default creation state
      const now = new Date();
      const options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' };
      const formattedDate = now.toLocaleDateString('id-ID', options);

      setTitle('');
      setCategory('Pertanian');
      setAuthor('Tim Humas Pemdes Tlogowatu');
      setReadTime('3 menit');
      setDate(formattedDate || '14 Agustus 2026');
      setSummary('');
      setContentRaw('');
      setImageUrl(presetImages[0].url);
      setImageAlt('Kabar Desa Tlogowatu');
      setTagsRaw('Tlogowatu, Pertanian, Sapi');
    }
    setSubmitted(false);
  }, [initialNewsArticle, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const contentParagraphs = contentRaw
      .split('\n')
      .map(p => p.trim())
      .filter(p => p.length > 0);

    const defaultContent = contentParagraphs.length > 0 ? contentParagraphs : [
      summary,
      `Pemerintah Desa Tlogowatu mengimbau seluruh warga RT untuk terus bersinergi dan berpartisipasi aktif dalam menyukseskan kegiatan desa.`
    ];

    const tagsList = tagsRaw
      .split(/[,;]+/)
      .map(t => t.trim().replace(/^#/, ''))
      .filter(t => t.length > 0);

    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-');

    const newsData: NewsArticle = {
      id: initialNewsArticle ? initialNewsArticle.id : `news-${Date.now()}`,
      title: title.trim(),
      slug: slug || 'kabar-desa-tlogowatu',
      category,
      date: date.trim() || '6 Agustus 2026',
      author: author.trim() || 'Tim Humas Pemdes Tlogowatu',
      readTime: readTime.trim() || '3 menit',
      summary: summary.trim(),
      content: defaultContent,
      imageUrl: imageUrl.trim() || presetImages[0].url,
      imageAlt: imageAlt.trim() || title.trim(),
      tags: tagsList.length > 0 ? tagsList : ['Tlogowatu', 'Desa']
    };

    onSaveNews(newsData);
    setSubmitted(true);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-6 relative shadow-2xl border border-[#c1c8c2] max-h-[92vh] overflow-y-auto">

        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 text-gray-500 transition-colors"
          title="Tutup"
        >
          <X className="w-5 h-5" />
        </button>

        {submitted ? (
          <div className="text-center py-8 space-y-4 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-full bg-[#c1ecd4] text-[#002114] flex items-center justify-center mx-auto shadow-md">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <h2 className="text-2xl font-extrabold text-[#012d1d]">
              {initialNewsArticle ? 'Berita Berhasil Diperbarui!' : 'Berita Baru Berhasil Diterbitkan!'}
            </h2>

            <p className="text-xs text-[#414844] max-w-md mx-auto leading-relaxed">
              Artikel <span className="font-bold text-[#012d1d]">"{title}"</span> telah tersimpan dan tampil di Portal Berita Desa Tlogowatu.
            </p>

            <div className="pt-2 flex justify-center">
              <button
                onClick={onClose}
                className="bg-[#1b4332] text-white px-6 py-2.5 rounded-xl text-xs font-bold hover:bg-[#012d1d] transition-colors"
              >
                Tutup & Lihat Portal Berita
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Modal Header */}
            <div className="space-y-1.5 border-b border-[#c1c8c2] pb-4">
              <span className="text-xs font-bold text-[#7e562e] uppercase tracking-wider flex items-center gap-1">
                <Newspaper className="w-4 h-4 text-[#1b4332]" /> Redaksi & Publikasi Desa
              </span>
              <h2 className="text-2xl font-extrabold text-[#012d1d]">
                {initialNewsArticle ? 'Edit Artikel Berita Desa' : 'Input & Terbitkan Berita Baru'}
              </h2>
              <p className="text-xs text-[#717973]">
                Lengkapi formulir di bawah ini untuk menerbitkan kabar kegiatan, program pertanian, peternakan, atau pengumuman resmi warga.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">

              {/* Judul & Kategori */}
              <div className="space-y-1">
                <label className="font-bold text-[#012d1d] block">Judul Berita / Kabar Desa *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: Panen Raya Alpukat Mentega Tlogowatu Tembus 45 Ton Bulan Ini"
                  className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2] focus:outline-none focus:border-[#1b4332] text-sm text-[#012d1d] font-bold"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-[#012d1d] block">Kategori Berita *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as NewsArticle['category'])}
                    className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2] font-semibold text-[#012d1d]"
                  >
                    <option value="Pertanian">Pertanian</option>
                    <option value="Peternakan">Peternakan</option>
                    <option value="Ekonomi">Ekonomi & BUMDes</option>
                    <option value="Kegiatan">Kegiatan Desa</option>
                    <option value="Pengumuman">Pengumuman Resmi</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-[#012d1d] block">Tanggal Terbit *</label>
                  <input
                    type="text"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    placeholder="Contoh: 6 Agustus 2026"
                    className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-[#012d1d] block">Estimasi Baca *</label>
                  <input
                    type="text"
                    required
                    value={readTime}
                    onChange={(e) => setReadTime(e.target.value)}
                    placeholder="3 menit"
                    className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#012d1d] block">Penulis / Sumber Berita *</label>
                <input
                  type="text"
                  required
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="Tim Humas Pemdes Tlogowatu / Kelompok Tani"
                  className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2]"
                />
              </div>

              {/* Ringkasan */}
              <div className="space-y-1">
                <label className="font-bold text-[#012d1d] block">Ringkasan Singkat (Lead Story) *</label>
                <textarea
                  required
                  rows={2}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Ringkasan 1-2 kalimat yang menarik minat warga membaca..."
                  className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2] text-xs text-[#012d1d]"
                />
              </div>

              {/* Isi Berita Lengkap */}
              <div className="space-y-1">
                <label className="font-bold text-[#012d1d] block">Isi Berita Lengkap (Satu paragraf per baris) *</label>
                <textarea
                  required
                  rows={5}
                  value={contentRaw}
                  onChange={(e) => setContentRaw(e.target.value)}
                  placeholder="Tuliskan isi berita berita di sini. Pisahkan antar paragraf dengan menekan Enter dua kali..."
                  className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2] text-xs text-[#012d1d] leading-relaxed"
                />
              </div>

              {/* Gambar Banner */}
              <div className="space-y-2 bg-[#e8eff1]/60 p-3 rounded-2xl border border-[#c1c8c2]">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-[#012d1d] text-xs block">
                    Foto Utama Berita *
                  </label>
                  <span className="text-[10px] text-[#717973] font-normal">Upload ke Drive / Pilih Preset</span>
                </div>

                {/* File Upload Button */}
                <div className="flex items-center gap-2">
                  <input
                    type="file"
                    ref={newsFileInputRef}
                    onChange={handleNewsImageUpload}
                    accept="image/*"
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={isUploading}
                    onClick={() => newsFileInputRef.current?.click()}
                    className="bg-[#1b4332] hover:bg-[#012d1d] disabled:opacity-50 text-white px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm"
                  >
                    {isUploading ? (
                      <Loader2 className="w-3.5 h-3.5 text-[#c1ecd4] animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5 text-[#c1ecd4]" />
                    )}
                    <span>{isUploading ? 'Mengunggah ke Drive...' : 'Upload Foto ke Google Drive'}</span>
                  </button>
                </div>

                {/* Preset Selector */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {presetImages.map((p, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setImageUrl(p.url);
                        setImageAlt(p.label);
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                        imageUrl === p.url
                          ? 'bg-[#1b4332] text-white shadow'
                          : 'bg-white text-[#012d1d] hover:bg-[#c1ecd4]'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>

                <input
                  type="url"
                  required
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/... atau link Google Drive"
                  className="w-full p-2 rounded-xl bg-white border border-[#c1c8c2] text-xs font-mono"
                />
              </div>

              {/* Tags */}
              <div className="space-y-1">
                <label className="font-bold text-[#012d1d] block">Label / Tagar (Pisahkan dengan koma)</label>
                <input
                  type="text"
                  value={tagsRaw}
                  onChange={(e) => setTagsRaw(e.target.value)}
                  placeholder="Alpukat, Sapi Perah, Musrenbang, BUMDes"
                  className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2]"
                />
              </div>

              {/* Submit Button */}
              <div className="pt-3 flex justify-end gap-3 border-t border-[#c1c8c2]/60">
                <button
                  type="button"
                  onClick={onClose}
                  className="bg-[#e8eff1] text-[#012d1d] px-4 py-2.5 rounded-xl font-bold hover:bg-gray-200 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="bg-[#1b4332] hover:bg-[#012d1d] px-6 py-2.5 rounded-xl font-bold text-white flex items-center gap-1.5 shadow transition-all"
                >
                  <Newspaper className="w-4 h-4 text-[#c1ecd4]" />
                  <span>{initialNewsArticle ? 'Simpan Perubahan Berita' : 'Terbitkan Berita'}</span>
                </button>
              </div>

            </form>
          </>
        )}

      </div>
    </div>
  );
};
