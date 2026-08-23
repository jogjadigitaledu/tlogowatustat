import React, { useState } from 'react';
import { ActiveTab, NewsArticle, RTData } from '../types';
import { LIST_NEWS, LIST_RT_DATA, LIST_PERANGKAT_DESA } from '../data/villageData';
import { X, Search, ChevronRight, Sprout, Beef, Users, MapPin } from 'lucide-react';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  setActiveTab: (tab: ActiveTab) => void;
  onSelectNews: (news: NewsArticle) => void;
  onSelectRT: (rtId: string) => void;
  rtList?: RTData[];
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  setActiveTab,
  onSelectNews,
  onSelectRT,
  rtList
}) => {
  const [query, setQuery] = useState('');

  if (!isOpen) return null;

  const effectiveRTList = rtList && rtList.length > 0 ? rtList : LIST_RT_DATA;

  const matchedNews = query.trim()
    ? LIST_NEWS.filter(n => n.title.toLowerCase().includes(query.toLowerCase()) || n.summary.toLowerCase().includes(query.toLowerCase()))
    : [];

  const matchedRTs = query.trim()
    ? effectiveRTList.filter(r => r.id.toLowerCase().includes(query.toLowerCase()) || r.dusun.toLowerCase().includes(query.toLowerCase()) || r.komoditasUnggulan.some(k => k.toLowerCase().includes(query.toLowerCase())))
    : [];

  const matchedOfficials = query.trim()
    ? LIST_PERANGKAT_DESA.filter(o => o.nama.toLowerCase().includes(query.toLowerCase()) || o.jabatan.toLowerCase().includes(query.toLowerCase()))
    : [];

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center pt-16 px-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 space-y-4 relative shadow-2xl border border-[#c1c8c2]">
        
        <div className="flex items-center gap-3 border-b border-[#c1c8c2] pb-3">
          <Search className="w-5 h-5 text-[#1b4332]" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ketik kata kunci (misal: Alpukat, Sapi, RT 01, Kades, Musrenbang)..."
            className="w-full text-sm font-semibold text-[#012d1d] focus:outline-none placeholder:text-gray-400"
          />
          <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-100">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {query.trim() === '' ? (
          <div className="py-8 text-center space-y-2 text-xs text-[#717973]">
            <p className="font-semibold text-[#012d1d]">Kata Kunci Populer Warga Tlogowatu:</p>
            <div className="flex flex-wrap justify-center gap-2 pt-1">
              {['Alpukat Mentega', 'Sapi Limousin', 'Susu Murni', 'RT 01', 'RT 04', 'Kades', 'BUMDes'].map(kw => (
                <button
                  key={kw}
                  onClick={() => setQuery(kw)}
                  className="bg-[#f4fafd] border border-[#c1c8c2] text-[#012d1d] px-3 py-1 rounded-xl hover:bg-[#c1ecd4]"
                >
                  {kw}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="max-h-[60vh] overflow-y-auto space-y-4 text-xs">
            
            {/* Matched RTs */}
            {matchedRTs.length > 0 && (
              <div className="space-y-2">
                <span className="font-bold text-[#7e562e] uppercase block">Wilayah RT ({matchedRTs.length}):</span>
                {matchedRTs.map(rt => (
                  <button
                    key={rt.id}
                    onClick={() => {
                      onSelectRT(rt.id);
                      setActiveTab('detail-rt');
                      onClose();
                    }}
                    className="w-full text-left p-3 rounded-xl bg-[#f4fafd] hover:bg-[#c1ecd4] border border-[#c1c8c2] flex justify-between items-center transition-colors"
                  >
                    <div>
                      <div className="font-bold text-[#012d1d] flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#1b4332]" />
                        <span>{rt.id} - {rt.dusun}</span>
                      </div>
                      <div className="text-[11px] text-[#717973] mt-0.5">
                        {rt.statistik.petaniAlpukat} Petani Alpukat • {rt.statistik.populasiSapi} Sapi Ternak
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#1b4332]" />
                  </button>
                ))}
              </div>
            )}

            {/* Matched News */}
            {matchedNews.length > 0 && (
              <div className="space-y-2">
                <span className="font-bold text-[#7e562e] uppercase block">Berita & Pengumuman ({matchedNews.length}):</span>
                {matchedNews.map(news => (
                  <button
                    key={news.id}
                    onClick={() => {
                      onSelectNews(news);
                      setActiveTab('berita');
                      onClose();
                    }}
                    className="w-full text-left p-3 rounded-xl bg-[#f4fafd] hover:bg-[#c1ecd4] border border-[#c1c8c2] flex justify-between items-center transition-colors"
                  >
                    <div>
                      <div className="font-bold text-[#012d1d]">{news.title}</div>
                      <div className="text-[11px] text-[#717973]">{news.date} • {news.category}</div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#1b4332]" />
                  </button>
                ))}
              </div>
            )}

            {/* Matched Officials */}
            {matchedOfficials.length > 0 && (
              <div className="space-y-2">
                <span className="font-bold text-[#7e562e] uppercase block">Perangkat Desa ({matchedOfficials.length}):</span>
                {matchedOfficials.map(off => (
                  <button
                    key={off.id}
                    onClick={() => {
                      setActiveTab('perangkat-desa');
                      onClose();
                    }}
                    className="w-full text-left p-3 rounded-xl bg-[#f4fafd] hover:bg-[#c1ecd4] border border-[#c1c8c2] flex justify-between items-center transition-colors"
                  >
                    <div>
                      <div className="font-bold text-[#012d1d]">{off.nama}</div>
                      <div className="text-[11px] text-[#717973]">{off.jabatan}</div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#1b4332]" />
                  </button>
                ))}
              </div>
            )}

            {matchedRTs.length === 0 && matchedNews.length === 0 && matchedOfficials.length === 0 && (
              <div className="py-8 text-center text-[#717973]">
                Tidak ditemukan hasil untuk "{query}". Cobalah kata kunci lain.
              </div>
            )}

          </div>
        )}

      </div>
    </div>
  );
};
