import React, { useState, useEffect, useRef } from 'react';
import { PerangkatDesa } from '../types';
import {
  X, ShieldCheck, UserCheck, Upload, Loader2, Camera, Link as LinkIcon,
  Trash2, Plus, Save, Briefcase, Mail, Phone, User
} from 'lucide-react';
import { processAndUploadImage } from '../utils/imageCompressor';

interface EditPerangkatDesaModalProps {
  isOpen: boolean;
  onClose: () => void;
  official: PerangkatDesa | null;
  onSaveOfficial: (updatedOfficial: PerangkatDesa) => void;
}

const DEFAULT_AVATARS: Record<PerangkatDesa['kategori'], string> = {
  'Kepala Desa': 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=400',
  'Sekretariat': 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400',
  'Pelaksana Teknis': 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=400',
  'Kepala Dusun': 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400'
};

export const EditPerangkatDesaModal: React.FC<EditPerangkatDesaModalProps> = ({
  isOpen,
  onClose,
  official,
  onSaveOfficial
}) => {
  const [nama, setNama] = useState('');
  const [jabatan, setJabatan] = useState('');
  const [kategori, setKategori] = useState<PerangkatDesa['kategori']>('Sekretariat');
  const [nip, setNip] = useState('');
  const [kontak, setKontak] = useState('');
  const [email, setEmail] = useState('');
  const [fotoUrl, setFotoUrl] = useState('');
  const [profil, setProfil] = useState('');
  const [tugasUtamaRaw, setTugasUtamaRaw] = useState('');

  const [isUploadingFoto, setIsUploadingFoto] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const fotoFileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (official) {
      setNama(official.nama || '');
      setJabatan(official.jabatan || '');
      setKategori(official.kategori || 'Sekretariat');
      setNip(official.nip || '');
      setKontak(official.kontak || '');
      setEmail(official.email || '');
      setFotoUrl(official.fotoUrl || '');
      setProfil(official.profil || '');
      setTugasUtamaRaw(
        Array.isArray(official.tugasUtama) ? official.tugasUtama.join('\n') : ''
      );
      setShowUrlInput(false);
    }
  }, [official, isOpen]);

  if (!isOpen || !official) return null;

  const handleFotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsUploadingFoto(true);
      try {
        const result = await processAndUploadImage(file, 800);
        setFotoUrl(result.url);
      } catch (err: any) {
        alert('Gagal mengunggah foto perangkat desa: ' + err.message);
      } finally {
        setIsUploadingFoto(false);
        if (e.target) e.target.value = '';
      }
    }
  };

  const handleResetFotoToDefault = () => {
    const defaultAvatar = DEFAULT_AVATARS[kategori] || DEFAULT_AVATARS['Sekretariat'];
    setFotoUrl(defaultAvatar);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const tugasList = tugasUtamaRaw
      .split('\n')
      .map(line => line.replace(/^[-*•]\s*/, '').trim())
      .filter(line => line.length > 0);

    const defaultTugas = tugasList.length > 0 ? tugasList : [
      `Melaksanakan tugas pelayanan publik bidang ${jabatan}`,
      `Membantu Kepala Desa dalam mengoordinasikan program kerja desa`,
      `Penyusunan laporan administrasi dan pertanggungjawaban kegiatan`
    ];

    const currentAvatar = fotoUrl.trim() || DEFAULT_AVATARS[kategori] || DEFAULT_AVATARS['Sekretariat'];

    const updatedOfficial: PerangkatDesa = {
      ...official,
      nama: nama.trim(),
      jabatan: jabatan.trim(),
      kategori,
      nip: nip.trim() || undefined,
      kontak: kontak.trim() || '+62 812-3456-7890',
      email: email.trim() || undefined,
      fotoUrl: currentAvatar,
      profil: profil.trim() || `Aparatur Pemerintah Desa Tlogowatu yang menjabat sebagai ${jabatan}.`,
      tugasUtama: defaultTugas
    };

    onSaveOfficial(updatedOfficial);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-6 relative shadow-2xl border border-[#c1c8c2] max-h-[92vh] overflow-y-auto animate-in zoom-in-95 duration-200">
        
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 text-gray-500 transition-colors"
          title="Tutup"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="space-y-1.5 border-b border-[#c1c8c2] pb-4 pr-8">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#7e562e] uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4 text-[#1b4332]" />
            <span>Edit Data Aparatur Pemerintah Desa</span>
          </div>
          <h2 className="text-2xl font-extrabold text-[#012d1d] flex items-center gap-2">
            <UserCheck className="w-6 h-6 text-[#1b4332]" />
            <span>Edit Perangkat: {official.nama}</span>
          </h2>
          <p className="text-xs text-[#717973]">
            Perbarui informasi profil, foto resmi, jabatan, kontak, serta rincian tugas utama aparatur desa.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 text-xs">
          
          {/* Section 1: Ganti Foto Profil */}
          <div className="p-4 bg-[#f4fafd] rounded-2xl border border-[#c1c8c2] space-y-3">
            <div className="text-xs font-extrabold text-[#1b4332] uppercase tracking-wider flex items-center gap-1.5">
              <Camera className="w-4 h-4 text-[#1b4332]" />
              <span>Foto Profil & Pas Foto Aparatur</span>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-4 bg-white p-3.5 rounded-xl border border-[#c1c8c2]">
              {/* Photo Preview */}
              <div className="relative shrink-0 group">
                <div className="w-24 h-24 rounded-2xl overflow-hidden bg-gray-100 border-2 border-[#1b4332] shadow-md flex items-center justify-center">
                  {isUploadingFoto ? (
                    <Loader2 className="w-7 h-7 text-[#1b4332] animate-spin" />
                  ) : (
                    <img
                      src={fotoUrl || DEFAULT_AVATARS[kategori]}
                      alt={nama || 'Foto Perangkat Desa'}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = DEFAULT_AVATARS[kategori];
                      }}
                    />
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => fotoFileInputRef.current?.click()}
                  className="absolute bottom-1 right-1 p-1.5 bg-[#1b4332] text-white rounded-xl hover:bg-[#012d1d] hover:scale-105 transition-all shadow"
                  title="Ganti Foto"
                >
                  <Camera className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Photo Controls */}
              <div className="flex-1 space-y-2 text-center sm:text-left w-full">
                <div className="text-xs font-extrabold text-[#012d1d]">
                  Foto Resmi {jabatan || 'Aparatur Desa'}
                </div>
                <p className="text-[11px] text-[#717973]">
                  Pilih foto resmi dari HP/Laptop (otomatis dikompres & disimpan), atau masukkan URL foto.
                </p>

                <input
                  type="file"
                  ref={fotoFileInputRef}
                  onChange={handleFotoUpload}
                  accept="image/*"
                  className="hidden"
                />

                <div className="flex flex-wrap items-center gap-2 justify-center sm:justify-start">
                  <button
                    type="button"
                    onClick={() => fotoFileInputRef.current?.click()}
                    disabled={isUploadingFoto}
                    className="px-3 py-1.5 rounded-xl bg-[#1b4332] text-white font-bold text-xs hover:bg-[#012d1d] transition-colors flex items-center gap-1.5 shadow-sm disabled:opacity-50"
                  >
                    {isUploadingFoto ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[#c1ecd4]" />
                    ) : (
                      <Upload className="w-3.5 h-3.5 text-[#c1ecd4]" />
                    )}
                    <span>{isUploadingFoto ? 'Mengunggah...' : 'Upload Foto Baru'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowUrlInput(!showUrlInput)}
                    className="px-3 py-1.5 rounded-xl border border-[#c1c8c2] text-[#012d1d] font-bold text-xs hover:bg-[#e8eff1] transition-colors flex items-center gap-1.5"
                  >
                    <LinkIcon className="w-3.5 h-3.5" />
                    <span>{showUrlInput ? 'Tutup URL' : 'Gunakan URL Foto'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleResetFotoToDefault}
                    className="px-2.5 py-1.5 rounded-xl border border-red-200 text-red-600 font-semibold text-xs hover:bg-red-50 transition-colors flex items-center gap-1"
                    title="Gunakan avatar standar"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Reset Avatar</span>
                  </button>
                </div>

                {showUrlInput && (
                  <div className="pt-1">
                    <input
                      type="url"
                      value={fotoUrl}
                      onChange={(e) => setFotoUrl(e.target.value)}
                      placeholder="https://images.unsplash.com/... atau link Google Drive"
                      className="w-full p-2 rounded-xl bg-white border border-[#c1c8c2] text-xs font-mono text-[#012d1d] focus:outline-none focus:border-[#1b4332]"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Section 2: Data Identitas & Kontak */}
          <div className="p-4 bg-[#f4fafd] rounded-2xl border border-[#c1c8c2] space-y-3">
            <div className="text-xs font-extrabold text-[#1b4332] uppercase tracking-wider flex items-center gap-1.5">
              <User className="w-4 h-4 text-[#1b4332]" />
              <span>Identitas & Jabatan</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1 sm:col-span-2">
                <label className="font-bold text-[#012d1d] block">
                  Nama Lengkap & Gelar *
                </label>
                <input
                  type="text"
                  required
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  placeholder="Contoh: Drs. H. Bambang Sugiarto, S.AP"
                  className="w-full p-2.5 rounded-xl bg-white border border-[#c1c8c2] focus:outline-none focus:border-[#1b4332] text-sm text-[#012d1d] font-bold"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#012d1d] block">Jabatan Perangkat Desa *</label>
                <input
                  type="text"
                  required
                  value={jabatan}
                  onChange={(e) => setJabatan(e.target.value)}
                  placeholder="Contoh: Sekretaris Desa / Kepala Dusun"
                  className="w-full p-2.5 rounded-xl bg-white border border-[#c1c8c2] font-semibold text-[#012d1d]"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#012d1d] block">Kategori Struktur *</label>
                <select
                  value={kategori}
                  onChange={(e) => setKategori(e.target.value as PerangkatDesa['kategori'])}
                  className="w-full p-2.5 rounded-xl bg-white border border-[#c1c8c2] font-semibold text-[#012d1d]"
                >
                  <option value="Kepala Desa">Kepala Desa</option>
                  <option value="Sekretariat">Sekretariat (Sekdes & Kaur)</option>
                  <option value="Pelaksana Teknis">Pelaksana Teknis (Kasi)</option>
                  <option value="Kepala Dusun">Kepala Dusun (Kadus)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#012d1d] block">NIP / NIPD (Opsional)</label>
                <input
                  type="text"
                  value={nip}
                  onChange={(e) => setNip(e.target.value)}
                  placeholder="19880420 201402 1 003"
                  className="w-full p-2.5 rounded-xl bg-white border border-[#c1c8c2]"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#012d1d] block">Nomor Telepon / WhatsApp *</label>
                <input
                  type="tel"
                  required
                  value={kontak}
                  onChange={(e) => setKontak(e.target.value)}
                  placeholder="+62 812-3456-7890"
                  className="w-full p-2.5 rounded-xl bg-white border border-[#c1c8c2]"
                />
              </div>

              <div className="space-y-1 sm:col-span-2">
                <label className="font-bold text-[#012d1d] block">Alamat Email Resmi</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="pemdes.tlogowatu@klaten.go.id"
                  className="w-full p-2.5 rounded-xl bg-white border border-[#c1c8c2]"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Profil & Tugas Utama */}
          <div className="space-y-3 border-t border-[#c1c8c2] pt-3">
            <div className="space-y-1">
              <label className="font-bold text-[#012d1d] block">
                Profil Singkat & Riwayat *
              </label>
              <textarea
                required
                rows={3}
                value={profil}
                onChange={(e) => setProfil(e.target.value)}
                placeholder="Jelaskan peran, latar belakang, atau fokus pengabdian aparatur ini di Desa Tlogowatu..."
                className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2] text-xs text-[#012d1d] focus:outline-none focus:border-[#1b4332]"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-[#012d1d] block">
                Tugas Utama & Tanggung Jawab (1 tugas per baris) *
              </label>
              <textarea
                required
                rows={3}
                value={tugasUtamaRaw}
                onChange={(e) => setTugasUtamaRaw(e.target.value)}
                placeholder="Contoh:&#10;- Menyelenggarakan pelayanan administrasi umum desa&#10;- Mengoordinasikan pendataan kelompok tani & ternak&#10;- Menyusun laporan realisasi program kerja"
                className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2] text-xs text-[#012d1d] focus:outline-none focus:border-[#1b4332]"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-3 flex justify-end gap-3 border-t border-[#c1c8c2]">
            <button
              type="button"
              onClick={onClose}
              className="bg-[#e8eff1] text-[#012d1d] px-5 py-2.5 rounded-xl font-bold hover:bg-gray-200 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              className="bg-[#1b4332] hover:bg-[#012d1d] px-6 py-2.5 rounded-xl font-extrabold text-white flex items-center gap-2 shadow-lg transition-all"
            >
              <Save className="w-4 h-4 text-[#c1ecd4]" />
              <span>Simpan Perubahan</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
