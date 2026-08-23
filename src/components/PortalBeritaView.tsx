import React, { useState } from 'react';
import { NewsArticle } from '../types';
import { Search, Tag, Calendar, User, Clock, ChevronRight, Share2, ThumbsUp, MessageSquare, ArrowLeft, X, Plus, Edit3, Trash2, ShieldCheck, Check, Sparkles, AlertCircle } from 'lucide-react';
import { ConfirmDialogModal } from './ConfirmDialogModal';
import { sortNewsByLatest, normalizeNewsArticle } from '../utils/newsUtils';

interface PortalBeritaViewProps {
  newsList: NewsArticle[];
  selectedNews: NewsArticle | null;
  onSelectNews: (news: NewsArticle | null) => void;
  onOpenAddNews?: () => void;
  onEditNews?: (news: NewsArticle) => void;
  onDeleteNews?: (id: string) => void;
}

export const PortalBeritaView: React.FC<PortalBeritaViewProps> = ({
  newsList = [],
  selectedNews,
  onSelectNews,
  onOpenAddNews,
  onEditNews,
  onDeleteNews
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [likes, setLikes] = useState<number>(24);
  const [hasLiked, setHasLiked] = useState<boolean>(false);
  const [copiedShare, setCopiedShare] = useState<boolean>(false);
  const [comments, setComments] = useState<string[]>([
    "Sangat bermanfaat informasinya, semoga bibit alpukat Miki segera didistribusikan ke RT 03.",
    "BUMDes Maju Sejahtera keren sekali! Keju mozzarella-nya gurih dan cocok untuk pesanan resto & cafe."
  ]);
  const [newComment, setNewComment] = useState<string>('');

  const [confirmModalConfig, setConfirmModalConfig] = useState<{
    isOpen: boolean;
    title?: string;
    message: string;
    confirmText?: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    message: '',
    onConfirm: () => {}
  });

  const categories = ['Semua', 'Pertanian', 'Peternakan', 'Ekonomi', 'Kegiatan', 'Pengumuman'];

  // Always normalize and sort news by newest first
  const sortedArticles = sortNewsByLatest(newsList);

  const filteredNews = sortedArticles.filter((item) => {
    const safeItem = normalizeNewsArticle(item);
    const matchesCategory = selectedCategory === 'Semua' || safeItem.category === selectedCategory;
    const query = searchQuery.trim().toLowerCase();
    
    if (!query) return matchesCategory;

    const titleMatch = (safeItem.title || '').toLowerCase().includes(query);
    const summaryMatch = (safeItem.summary || '').toLowerCase().includes(query);
    const authorMatch = (safeItem.author || '').toLowerCase().includes(query);
    const tagsMatch = (safeItem.tags || []).some(t => String(t || '').toLowerCase().includes(query));
    
    return matchesCategory && (titleMatch || summaryMatch || authorMatch || tagsMatch);
  });

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (newComment.trim()) {
      setComments([newComment.trim(), ...comments]);
      setNewComment('');
    }
  };

  const handleShare = (article: NewsArticle) => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      navigator.share({
        title: article.title,
        text: article.summary,
        url: window.location.href
      }).catch(() => {});
    } else if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(`${article.title}\n\n${article.summary}\n\n${window.location.href}`);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2500);
    }
  };

  const activeArticle = selectedNews ? normalizeNewsArticle(selectedNews) : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Title & Header Banner */}
      <div className="bg-gradient-to-r from-[#1b4332] via-[#012d1d] to-[#1b4332] text-white p-6 sm:p-8 rounded-3xl shadow-lg relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="max-w-2xl space-y-2 relative z-10">
          <span className="text-xs font-bold text-[#fdc796] uppercase tracking-wider flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#c1ecd4]" /> Media Informasi Warga & Redaksi Desa
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white">Portal Berita Desa Tlogowatu</h1>
          <p className="text-sm text-[#c1ecd4] leading-relaxed">
            Kabar terkini seputar panen alpukat mentega, perkembangan peternakan sapi, program BUMDes, serta pengumuman resmi Pemdes Tlogowatu.
          </p>
        </div>

        {/* Action Button to Add News */}
        {onOpenAddNews && (
          <button
            onClick={onOpenAddNews}
            className="bg-[#c1ecd4] text-[#002114] hover:bg-white px-5 py-3 rounded-2xl font-extrabold text-xs transition-all flex items-center justify-center gap-2 shadow-md shrink-0 relative z-10"
          >
            <Plus className="w-4 h-4 text-[#1b4332]" />
            <span>+ Tulis & Input Berita Baru</span>
          </button>
        )}
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-white p-4 rounded-2xl border border-[#c1c8c2] shadow-sm">
        
        {/* Categories */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-[#1b4332] text-white shadow'
                  : 'bg-[#e8eff1] text-[#414844] hover:bg-[#c1ecd4]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search Field */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-[#717973] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari berita, kata kunci..."
            className="w-full pl-9 pr-8 py-2 text-xs rounded-xl bg-[#f4fafd] border border-[#c1c8c2] focus:outline-none focus:border-[#1b4332] text-[#012d1d]"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')} 
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 hover:text-black"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

      </div>

      {/* Articles Grid */}
      {filteredNews.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-[#c1c8c2] space-y-4">
          <AlertCircle className="w-12 h-12 text-gray-300 mx-auto" />
          <p className="text-base font-bold text-[#012d1d]">Tidak ada berita yang sesuai dengan filter atau pencarian.</p>
          <div className="flex justify-center gap-3">
            <button 
              onClick={() => { setSelectedCategory('Semua'); setSearchQuery(''); }} 
              className="text-xs text-[#1b4332] font-bold bg-[#c1ecd4] px-4 py-2 rounded-xl hover:bg-[#1b4332] hover:text-white transition-all"
            >
              Reset Filter & Pencarian
            </button>
            {onOpenAddNews && (
              <button
                onClick={onOpenAddNews}
                className="text-xs font-bold text-white bg-[#1b4332] px-4 py-2 rounded-xl hover:bg-[#012d1d] transition-all flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5 text-[#c1ecd4]" />
                <span>Input Berita Baru</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredNews.map((item) => {
            const article = normalizeNewsArticle(item);
            return (
              <article
                key={article.id}
                onClick={() => onSelectNews(article)}
                className="bg-white rounded-2xl border border-[#c1c8c2] overflow-hidden shadow-sm hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between relative hover:border-[#1b4332]/40"
              >
                <div>
                  <div className="h-48 overflow-hidden relative bg-gray-100">
                    <img
                      src={article.imageUrl}
                      alt={article.imageAlt}
                      onError={(e) => {
                        e.currentTarget.src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=1200';
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-3 left-3 bg-[#7e562e] text-white text-[10px] font-bold px-2.5 py-1 rounded-full uppercase shadow">
                      {article.category}
                    </span>

                    {/* Admin Controls (Edit & Delete) */}
                    {(onEditNews || onDeleteNews) && (
                      <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10">
                        {onEditNews && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onEditNews(article);
                            }}
                            className="p-1.5 bg-white/90 hover:bg-white text-[#012d1d] rounded-lg shadow transition-colors"
                            title="Edit Berita"
                          >
                            <Edit3 className="w-3.5 h-3.5 text-[#1b4332]" />
                          </button>
                        )}
                        {onDeleteNews && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setConfirmModalConfig({
                                isOpen: true,
                                title: 'Hapus Artikel Berita',
                                message: `Apakah Anda yakin ingin menghapus berita "${article.title}"?`,
                                confirmText: 'Ya, Hapus Berita',
                                onConfirm: () => onDeleteNews(article.id)
                              });
                            }}
                            className="p-1.5 bg-red-600/90 hover:bg-red-600 text-white rounded-lg shadow transition-colors"
                            title="Hapus Berita"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="p-5 space-y-3">
                    <div className="flex items-center gap-3 text-[11px] text-[#717973]">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-[#1b4332]" />
                        {article.date}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-[#1b4332]" />
                        {article.readTime}
                      </span>
                    </div>

                    <h3 className="font-bold text-base text-[#012d1d] group-hover:text-[#7e562e] transition-colors leading-snug">
                      {article.title}
                    </h3>

                    <p className="text-xs text-[#414844] line-clamp-3 leading-relaxed">
                      {article.summary}
                    </p>

                    <div className="flex flex-wrap gap-1 pt-1">
                      {article.tags.map(tag => (
                        <span key={tag} className="text-[10px] bg-[#e8eff1] text-[#012d1d] px-2 py-0.5 rounded-md font-medium">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-3 border-t border-[#c1c8c2]/30 flex items-center justify-between text-xs font-bold text-[#1b4332]">
                  <span className="flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-[#7e562e]" />
                    <span className="truncate max-w-[140px] text-[#717973] font-normal">{article.author}</span>
                  </span>
                  <span className="flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    Baca <ChevronRight className="w-4 h-4" />
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Full Article Modal */}
      {activeArticle && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl relative border border-[#c1c8c2] my-auto">
            
            {/* Modal Sticky Header Bar */}
            <div className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-[#c1c8c2] px-6 py-4 flex items-center justify-between">
              <button
                onClick={() => onSelectNews(null)}
                className="text-xs font-bold text-[#012d1d] flex items-center gap-1.5 hover:text-[#7e562e]"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Kembali ke Daftar Berita</span>
              </button>
              
              <div className="flex items-center gap-2">
                {onEditNews && (
                  <button
                    onClick={() => {
                      onEditNews(activeArticle);
                      onSelectNews(null);
                    }}
                    className="p-1.5 text-xs font-bold text-[#1b4332] bg-[#c1ecd4] hover:bg-[#1b4332] hover:text-white rounded-xl px-3 flex items-center gap-1.5 transition-all"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                )}
                {onDeleteNews && (
                  <button
                    onClick={() => {
                      setConfirmModalConfig({
                        isOpen: true,
                        title: 'Hapus Berita Ini',
                        message: `Hapus berita "${activeArticle.title}"?`,
                        confirmText: 'Ya, Hapus',
                        onConfirm: () => {
                          onDeleteNews(activeArticle.id);
                          onSelectNews(null);
                        }
                      });
                    }}
                    className="p-1.5 text-xs font-bold text-red-700 bg-red-100 hover:bg-red-600 hover:text-white rounded-xl px-3 flex items-center gap-1.5 transition-all"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Hapus</span>
                  </button>
                )}
                <button
                  onClick={() => onSelectNews(null)}
                  className="p-1.5 rounded-full hover:bg-gray-100 text-gray-500 ml-1"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="bg-[#7e562e] text-white text-xs font-bold px-3 py-1 rounded-full uppercase">
                    {activeArticle.category}
                  </span>
                  <span className="text-xs text-[#717973] font-semibold">Desa Tlogowatu</span>
                </div>

                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#012d1d] leading-tight">
                  {activeArticle.title}
                </h1>
                
                <div className="flex flex-wrap items-center gap-4 text-xs text-[#717973] border-b border-[#c1c8c2] pb-4">
                  <span className="flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-[#1b4332]" />
                    {activeArticle.author}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-[#1b4332]" />
                    {activeArticle.date}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#1b4332]" />
                    Waktu Baca: {activeArticle.readTime}
                  </span>
                </div>
              </div>

              {/* Main Image */}
              <div className="rounded-2xl overflow-hidden h-72 sm:h-96 w-full shadow-md bg-gray-100">
                <img
                  src={activeArticle.imageUrl}
                  alt={activeArticle.imageAlt}
                  onError={(e) => {
                    e.currentTarget.src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=1200';
                  }}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Summary Lead */}
              <div className="bg-[#e8eff1] p-4 rounded-xl border-l-4 border-[#1b4332] text-sm text-[#012d1d] font-semibold italic leading-relaxed">
                "{activeArticle.summary}"
              </div>

              {/* Content Paragraphs */}
              <div className="space-y-4 text-sm sm:text-base text-[#161d1f] leading-relaxed">
                {activeArticle.content.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>

              {/* Tags & Action Bar */}
              <div className="pt-4 border-t border-[#c1c8c2] flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <Tag className="w-4 h-4 text-[#717973]" />
                  <div className="flex flex-wrap gap-1">
                    {activeArticle.tags.map(tag => (
                      <span key={tag} className="text-xs bg-[#c1ecd4] text-[#002114] px-2.5 py-1 rounded-md font-semibold">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => {
                      if (!hasLiked) {
                        setLikes(likes + 1);
                        setHasLiked(true);
                      }
                    }}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-all ${
                      hasLiked
                        ? 'bg-[#1b4332] text-white border-[#1b4332]'
                        : 'bg-white text-[#414844] border-[#c1c8c2] hover:bg-[#e8eff1]'
                    }`}
                  >
                    <ThumbsUp className="w-4 h-4" />
                    <span>Suka ({likes})</span>
                  </button>

                  <button
                    onClick={() => handleShare(activeArticle)}
                    className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-[#e8eff1] text-[#012d1d] hover:bg-[#c1ecd4] flex items-center gap-1.5 transition-all"
                  >
                    {copiedShare ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-600" />
                        <span className="text-emerald-700">Tersalin!</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="w-4 h-4" />
                        <span>Bagikan</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Comments Section */}
              <div className="pt-6 border-t border-[#c1c8c2] space-y-4">
                <h3 className="text-lg font-bold text-[#012d1d] flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-[#7e562e]" />
                  <span>Komentar & Aspirasi Warga ({comments.length})</span>
                </h3>

                <form onSubmit={handleAddComment} className="space-y-2">
                  <textarea
                    rows={2}
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Tulis tanggapan atau masukan Anda mengenai berita ini..."
                    className="w-full p-3 text-xs rounded-xl bg-[#f4fafd] border border-[#c1c8c2] focus:outline-none focus:border-[#1b4332] text-[#012d1d]"
                  />
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="bg-[#1b4332] text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-[#012d1d] transition-all"
                    >
                      Kirim Tanggapan
                    </button>
                  </div>
                </form>

                <div className="space-y-3">
                  {comments.map((comment, i) => (
                    <div key={i} className="bg-[#f4fafd] p-3 rounded-xl border border-[#c1c8c2]/60 text-xs space-y-1">
                      <div className="font-bold text-[#012d1d] flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-[#7e562e]" />
                        <span>Warga Tlogowatu</span>
                      </div>
                      <p className="text-[#414844]">{comment}</p>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* Custom Confirmation Modal */}
      <ConfirmDialogModal
        isOpen={confirmModalConfig.isOpen}
        title={confirmModalConfig.title}
        message={confirmModalConfig.message}
        confirmText={confirmModalConfig.confirmText}
        onConfirm={confirmModalConfig.onConfirm}
        onClose={() => setConfirmModalConfig(prev => ({ ...prev, isOpen: false }))}
      />

    </div>
  );
};
