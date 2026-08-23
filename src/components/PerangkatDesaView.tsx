import React, { useState } from 'react';
import { PerangkatDesa } from '../types';
import { LIST_PERANGKAT_DESA } from '../data/villageData';
import {
  User, Phone, Mail, CheckCircle2, ChevronRight, X, Briefcase, Award,
  UserPlus, FileSpreadsheet, Search, Trash2, ShieldCheck, Users, Edit3
} from 'lucide-react';
import { ConfirmDialogModal } from './ConfirmDialogModal';

interface PerangkatDesaViewProps {
  officialsList?: PerangkatDesa[];
  onOpenInputModal?: (mode?: 'manual' | 'upload') => void;
  onDeleteOfficial?: (id: string) => void;
  onEditOfficial?: (official: PerangkatDesa) => void;
}

export const PerangkatDesaView: React.FC<PerangkatDesaViewProps> = ({
  officialsList = LIST_PERANGKAT_DESA,
  onOpenInputModal,
  onDeleteOfficial,
  onEditOfficial
}) => {
  const [selectedOfficial, setSelectedOfficial] = useState<PerangkatDesa | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [searchQuery, setSearchQuery] = useState<string>('');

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

  const categories = ['Semua', 'Kepala Desa', 'Sekretariat', 'Pelaksana Teknis', 'Kepala Dusun'];

  const filteredOfficials = officialsList.filter(item => {
    const matchesCategory = selectedCategory === 'Semua' || item.kategori === selectedCategory;
    const matchesSearch = searchQuery.trim() === '' ||
      item.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.jabatan.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.nip && item.nip.includes(searchQuery));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Title & Action Banner */}
      <div className="bg-gradient-to-r from-[#1b4332] via-[#012d1d] to-[#1b4332] text-white p-6 sm:p-8 rounded-3xl shadow-lg relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="max-w-2xl space-y-2 relative z-10">
          <span className="text-xs font-bold text-[#fdc796] uppercase tracking-wider flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#c1ecd4]" />
            Struktur Organisasi & Pelayan Masyarakat
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white">Perangkat Desa Tlogowatu</h1>
          <p className="text-sm text-[#c1ecd4] leading-relaxed">
            Profil pimpinan dan aparatur Pemerintah Desa Tlogowatu yang siap memberikan pelayanan publik prima, transparan, dan responsif bagi seluruh warga.
          </p>
        </div>

        {/* Action Buttons for Adding & Importing Perangkat Desa */}
        {onOpenInputModal && (
          <div className="flex flex-col sm:flex-row gap-2.5 w-full md:w-auto relative z-10 shrink-0">
            <button
              onClick={() => onOpenInputModal('manual')}
              className="bg-[#c1ecd4] text-[#002114] hover:bg-white px-4 py-3 rounded-2xl font-extrabold text-xs transition-all flex items-center justify-center gap-2 shadow-md"
            >
              <UserPlus className="w-4 h-4 text-[#1b4332]" />
              <span>+ Input Perangkat Manual</span>
            </button>

            <button
              onClick={() => onOpenInputModal('upload')}
              className="bg-[#7e562e] text-white hover:bg-[#fdc796] hover:text-[#2d1600] px-4 py-3 rounded-2xl font-extrabold text-xs transition-all flex items-center justify-center gap-2 shadow-md"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Import Excel / CSV</span>
            </button>
          </div>
        )}
      </div>

      {/* Search Bar & Category Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-[#c1c8c2] shadow-sm">
        
        {/* Category Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {categories.map((cat) => {
            const count = cat === 'Semua' 
              ? officialsList.length 
              : officialsList.filter(o => o.kategori === cat).length;

            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                  selectedCategory === cat
                    ? 'bg-[#1b4332] text-white shadow'
                    : 'bg-[#f4fafd] text-[#414844] border border-[#c1c8c2] hover:bg-[#e8eff1]'
                }`}
              >
                <span>{cat}</span>
                <span className={`px-1.5 py-0.2 text-[10px] rounded-full font-mono ${
                  selectedCategory === cat ? 'bg-[#c1ecd4] text-[#002114]' : 'bg-[#e8eff1] text-[#717973]'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-64 shrink-0">
          <Search className="w-4 h-4 text-[#717973] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama, jabatan, NIP..."
            className="w-full pl-9 pr-3 py-2 bg-[#f4fafd] border border-[#c1c8c2] rounded-xl text-xs focus:outline-none focus:border-[#1b4332] text-[#012d1d]"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

      </div>

      {/* Hierarchy Highlight: Kepala Desa & Sekdes (When 'Semua' category and no search) */}
      {selectedCategory === 'Semua' && !searchQuery && (
        <div className="bg-gradient-to-br from-[#f4fafd] to-[#e8eff1] p-6 sm:p-8 rounded-3xl border border-[#c1c8c2] space-y-6">
          <div className="text-center space-y-1">
            <span className="text-xs font-bold text-[#7e562e] uppercase tracking-wider">Pimpinan Utama</span>
            <h2 className="text-2xl font-extrabold text-[#012d1d]">Struktur Pimpinan Desa</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {officialsList.slice(0, 2).map((official) => (
              <div 
                key={official.id}
                onClick={() => setSelectedOfficial(official)}
                className="bg-white p-6 rounded-2xl border border-[#c1c8c2] shadow-sm hover:shadow-md transition-all cursor-pointer group flex flex-col sm:flex-row gap-5 items-center relative"
              >
                {onEditOfficial && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onEditOfficial(official);
                    }}
                    className="absolute top-3 right-3 p-2 bg-[#f4fafd] hover:bg-[#1b4332] text-[#1b4332] hover:text-white rounded-xl transition-all shadow-sm border border-[#c1c8c2]"
                    title="Edit Perangkat Desa"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                )}
                <div className="w-24 h-24 rounded-2xl overflow-hidden bg-[#e8eff1] shrink-0 border-2 border-[#1b4332]">
                  <img src={official.fotoUrl} alt={official.nama} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                </div>
                <div className="space-y-1 text-center sm:text-left flex-1 pr-6">
                  <span className="bg-[#c1ecd4] text-[#002114] text-[10px] font-bold px-2.5 py-0.5 rounded-full inline-block">
                    {official.jabatan}
                  </span>
                  <h3 className="font-extrabold text-base text-[#012d1d] group-hover:text-[#7e562e] transition-colors">
                    {official.nama}
                  </h3>
                  {official.nip && <p className="text-[11px] text-[#717973]">NIP: {official.nip}</p>}
                  <p className="text-xs text-[#414844] line-clamp-2 pt-1">{official.profil}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Grid Perangkat Desa */}
      {filteredOfficials.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#c1c8c2] p-12 text-center space-y-3">
          <Users className="w-12 h-12 text-[#c1c8c2] mx-auto" />
          <h3 className="text-lg font-bold text-[#012d1d]">Tidak Ada Data Perangkat Desa</h3>
          <p className="text-xs text-[#717973]">
            Tidak ditemukan aparatur yang sesuai dengan kata kunci pencarian atau kategori ini.
          </p>
          {onOpenInputModal && (
            <button
              onClick={() => onOpenInputModal('manual')}
              className="mt-2 bg-[#1b4332] text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-[#012d1d]"
            >
              + Tambah Perangkat Desa Baru
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredOfficials.map((official) => (
            <div
              key={official.id}
              onClick={() => setSelectedOfficial(official)}
              className="bg-white rounded-2xl border border-[#c1c8c2] overflow-hidden shadow-sm hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between relative"
            >
              <div>
                <div className="h-56 overflow-hidden relative bg-[#e8eff1]">
                  <img
                    src={official.fotoUrl}
                    alt={official.nama}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  
                  {/* Category Tag & Action Buttons */}
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                    <span className="bg-[#7e562e] text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase shadow">
                      {official.kategori}
                    </span>

                    <div className="flex items-center gap-1.5">
                      {/* Edit Button */}
                      {onEditOfficial && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onEditOfficial(official);
                          }}
                          className="p-1.5 bg-[#1b4332]/90 hover:bg-[#012d1d] text-white rounded-lg transition-colors shadow"
                          title="Edit Perangkat Desa"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                      )}

                      {/* Delete button if custom / provided */}
                      {onDeleteOfficial && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setConfirmModalConfig({
                              isOpen: true,
                              title: 'Hapus Perangkat Desa',
                              message: `Apakah Anda yakin ingin menghapus data perangkat "${official.nama}" (${official.jabatan})?`,
                              confirmText: 'Ya, Hapus Perangkat',
                              onConfirm: () => onDeleteOfficial(official.id)
                            });
                          }}
                          className="p-1.5 bg-red-600/80 hover:bg-red-600 text-white rounded-lg transition-colors shadow"
                          title="Hapus Perangkat Desa"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="absolute bottom-3 left-3 right-3 text-white space-y-0.5">
                    <h3 className="font-bold text-base leading-snug">{official.nama}</h3>
                    <p className="text-xs text-[#c1ecd4] font-medium">{official.jabatan}</p>
                  </div>
                </div>

                <div className="p-5 space-y-3 text-xs">
                  {official.nip && (
                    <div className="text-[11px] text-[#717973] font-mono">
                      NIP: {official.nip}
                    </div>
                  )}
                  <p className="text-[#414844] line-clamp-3 leading-relaxed">
                    {official.profil}
                  </p>

                  <div className="space-y-1.5 pt-2 border-t border-[#c1c8c2]/50">
                    <span className="text-[11px] font-bold text-[#012d1d] block">Tugas Utama:</span>
                    {official.tugasUtama.slice(0, 2).map((tugas, idx) => (
                      <div key={idx} className="flex items-start gap-1.5 text-[11px] text-[#414844]">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#1b4332] shrink-0 mt-0.5" />
                        <span className="line-clamp-1">{tugas}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="px-5 pb-5 pt-3 border-t border-[#c1c8c2]/30 flex items-center justify-between text-xs font-bold text-[#1b4332]">
                <span className="flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-[#7e562e]" />
                  <span className="font-normal text-[#717973]">{official.kontak}</span>
                </span>
                <span className="flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                  Detail <ChevronRight className="w-4 h-4" />
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Detail Perangkat Desa */}
      {selectedOfficial && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 space-y-6 relative shadow-2xl border border-[#c1c8c2]">
            
            <button
              onClick={() => setSelectedOfficial(null)}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 text-gray-500"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex flex-col sm:flex-row gap-5 items-center sm:items-start text-center sm:text-left">
              <div className="w-28 h-28 rounded-2xl overflow-hidden bg-[#e8eff1] shrink-0 border-2 border-[#1b4332] shadow">
                <img src={selectedOfficial.fotoUrl} alt={selectedOfficial.nama} className="w-full h-full object-cover" />
              </div>

              <div className="space-y-1">
                <span className="bg-[#c1ecd4] text-[#002114] text-xs font-bold px-3 py-1 rounded-full uppercase inline-block">
                  {selectedOfficial.jabatan}
                </span>
                <h2 className="text-2xl font-extrabold text-[#012d1d]">{selectedOfficial.nama}</h2>
                {selectedOfficial.nip && <p className="text-xs text-[#717973]">NIP: {selectedOfficial.nip}</p>}
                <div className="pt-1 flex flex-wrap gap-2 justify-center sm:justify-start text-xs font-semibold text-[#1b4332]">
                  <a 
                    href={`https://wa.me/${String(selectedOfficial.kontak || '').replace(/[^0-9]/g, '')}`} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="bg-[#1b4332] text-white px-3 py-1 rounded-lg flex items-center gap-1 hover:bg-[#012d1d]"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Hubungi WA</span>
                  </a>
                  {selectedOfficial.email && (
                    <a 
                      href={`mailto:${selectedOfficial.email}`}
                      className="bg-[#e8eff1] text-[#012d1d] px-3 py-1 rounded-lg flex items-center gap-1 hover:bg-[#c1ecd4]"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Email</span>
                    </a>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-3 text-xs sm:text-sm text-[#414844] pt-2 border-t border-[#c1c8c2]">
              <h3 className="font-bold text-[#012d1d] text-base flex items-center gap-2">
                <User className="w-4 h-4 text-[#7e562e]" />
                <span>Profil Singkat:</span>
              </h3>
              <p className="leading-relaxed bg-[#f4fafd] p-4 rounded-xl border border-[#c1c8c2]/60">
                {selectedOfficial.profil}
              </p>
            </div>

            <div className="space-y-2 text-xs sm:text-sm text-[#414844]">
              <h3 className="font-bold text-[#012d1d] text-base flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-[#7e562e]" />
                <span>Tugas Utama & Tanggung Jawab:</span>
              </h3>
              <div className="space-y-2">
                {selectedOfficial.tugasUtama.map((tugas, i) => (
                  <div key={i} className="flex items-start gap-2 bg-[#e8eff1]/60 p-3 rounded-xl border border-[#c1c8c2]/40">
                    <CheckCircle2 className="w-4 h-4 text-[#1b4332] shrink-0 mt-0.5" />
                    <span className="text-[#012d1d] font-medium">{tugas}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
              {onEditOfficial && (
                <button
                  type="button"
                  onClick={() => {
                    const officialToEdit = selectedOfficial;
                    setSelectedOfficial(null);
                    onEditOfficial(officialToEdit);
                  }}
                  className="flex-1 bg-[#c1ecd4] text-[#002114] hover:bg-white py-3 rounded-xl font-extrabold text-xs transition-all flex items-center justify-center gap-2 border border-[#1b4332]"
                >
                  <Edit3 className="w-4 h-4 text-[#1b4332]" />
                  <span>Edit Data & Foto Perangkat</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelectedOfficial(null)}
                className="flex-1 bg-[#1b4332] text-white py-3 rounded-xl font-bold text-xs hover:bg-[#012d1d] transition-colors"
              >
                Tutup Profil
              </button>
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

