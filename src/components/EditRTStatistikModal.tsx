import React, { useState, useEffect, useRef } from 'react';
import { RTData } from '../types';
import { X, Building2, ShieldCheck, Save, Users, User, Camera, Upload, Trash2, Loader2, Link as LinkIcon } from 'lucide-react';
import { processAndUploadImage } from '../utils/imageCompressor';

const DEFAULT_KETUA_AVATAR = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=300';

interface EditRTStatistikModalProps {
  isOpen: boolean;
  onClose: () => void;
  rtData: RTData;
  onSaveRT: (updatedRT: RTData) => void;
}

export const EditRTStatistikModal: React.FC<EditRTStatistikModalProps> = ({
  isOpen,
  onClose,
  rtData,
  onSaveRT,
}) => {
  const [jumlahKK, setJumlahKK] = useState<number>(rtData.statistik.jumlahKK || 40);
  const [totalJiwa, setTotalJiwa] = useState<number>(rtData.statistik.totalJiwa || 130);
  const [lakiLaki, setLakiLaki] = useState<number>(rtData.statistik.lakiLaki || 65);
  const [perempuan, setPerempuan] = useState<number>(rtData.statistik.perempuan || 65);

  const [namaKetua, setNamaKetua] = useState(rtData.ketuaRT.nama || '');
  const [teleponKetua, setTeleponKetua] = useState(rtData.ketuaRT.telepon || '');
  const [periodeKetua, setPeriodeKetua] = useState(rtData.ketuaRT.periode || '');
  const getFotoUrlString = (val: any): string => {
    if (!val) return DEFAULT_KETUA_AVATAR;
    if (typeof val === 'string') return val;
    if (typeof val === 'object' && val.url) return String(val.url);
    return DEFAULT_KETUA_AVATAR;
  };

  const [fotoUrlKetua, setFotoUrlKetua] = useState<string>(
    getFotoUrlString(rtData.ketuaRT.fotoUrl)
  );

  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const photoFileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (rtData) {
      setJumlahKK(rtData.statistik.jumlahKK || 40);
      setTotalJiwa(rtData.statistik.totalJiwa || 130);
      setLakiLaki(rtData.statistik.lakiLaki || Math.round((rtData.statistik.totalJiwa || 130) * 0.51));
      setPerempuan(rtData.statistik.perempuan || Math.round((rtData.statistik.totalJiwa || 130) * 0.49));
      setNamaKetua(rtData.ketuaRT.nama || '');
      setTeleponKetua(rtData.ketuaRT.telepon || '');
      setPeriodeKetua(rtData.ketuaRT.periode || '2024 - 2029');
      setFotoUrlKetua(getFotoUrlString(rtData.ketuaRT.fotoUrl));
    }
  }, [rtData]);

  if (!isOpen) return null;

  const handlePhotoFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        setIsUploadingPhoto(true);
        const result = await processAndUploadImage(file, 600);
        setFotoUrlKetua(result.url);
      } catch (err) {
        alert('Gagal mengunggah foto profil. Silakan coba lagi.');
      } finally {
        setIsUploadingPhoto(false);
      }
    }
  };

  const handleTotalJiwaChange = (newTotal: number) => {
    setTotalJiwa(newTotal);
    // Auto balance gender estimate if user changes total
    const half = Math.floor(newTotal / 2);
    setLakiLaki(newTotal - half);
    setPerempuan(half);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const updatedRT: RTData = {
      ...rtData,
      ketuaRT: {
        ...rtData.ketuaRT,
        nama: namaKetua.trim() || rtData.ketuaRT.nama,
        telepon: teleponKetua.trim() || rtData.ketuaRT.telepon,
        periode: periodeKetua.trim() || rtData.ketuaRT.periode,
        fotoUrl: getFotoUrlString(fotoUrlKetua).trim() || DEFAULT_KETUA_AVATAR,
      },
      statistik: {
        ...rtData.statistik,
        jumlahKK: Number(jumlahKK) || 1,
        totalJiwa: Number(totalJiwa) || 1,
        lakiLaki: Number(lakiLaki) || 0,
        perempuan: Number(perempuan) || 0,
      }
    };

    onSaveRT(updatedRT);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 space-y-6 relative shadow-2xl border border-[#c1c8c2] my-8 animate-in zoom-in-95 duration-200">
        
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 text-gray-500 transition-colors"
          title="Tutup Modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="space-y-1 pr-8">
          <div className="flex items-center gap-2 text-[#7e562e] text-xs font-bold uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4 text-[#1b4332]" />
            <span>Pengaturan Wilayah RT</span>
          </div>
          <h2 className="text-2xl font-extrabold text-[#012d1d] flex items-center gap-2">
            <Building2 className="w-6 h-6 text-[#1b4332]" />
            Update Demografi & Data {rtData.id}
          </h2>
          <p className="text-xs text-[#717973]">
            Perbarui data total jiwa, KK, jenis kelamin, serta profil ketua RT {rtData.id} ({rtData.dusun}).
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          
          {/* Section 1: Demografi Penduduk */}
          <div className="p-4 bg-[#f4fafd] rounded-2xl border border-[#c1c8c2] space-y-3">
            <h3 className="font-extrabold text-[#012d1d] text-xs uppercase tracking-wider flex items-center gap-1.5">
              <Users className="w-4 h-4 text-[#1b4332]" />
              1. Data Kependudukan & Demografi Real {rtData.id}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-[#012d1d]">
                  Total Jiwa (Penduduk) *
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={totalJiwa}
                  onChange={(e) => handleTotalJiwaChange(parseInt(e.target.value) || 0)}
                  className="w-full p-2.5 rounded-xl bg-white border border-[#c1c8c2] focus:outline-none focus:border-[#1b4332] text-sm font-extrabold text-[#012d1d]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-[#012d1d]">
                  Jumlah Kepala Keluarga (KK) *
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={jumlahKK}
                  onChange={(e) => setJumlahKK(parseInt(e.target.value) || 0)}
                  className="w-full p-2.5 rounded-xl bg-white border border-[#c1c8c2] focus:outline-none focus:border-[#1b4332] text-sm font-extrabold text-[#012d1d]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-[#012d1d]">
                  Penduduk Laki-Laki
                </label>
                <input
                  type="number"
                  min={0}
                  value={lakiLaki}
                  onChange={(e) => setLakiLaki(parseInt(e.target.value) || 0)}
                  className="w-full p-2 rounded-xl bg-white border border-[#c1c8c2] focus:outline-none focus:border-[#1b4332] text-xs font-bold text-[#012d1d]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-[#012d1d]">
                  Penduduk Perempuan
                </label>
                <input
                  type="number"
                  min={0}
                  value={perempuan}
                  onChange={(e) => setPerempuan(parseInt(e.target.value) || 0)}
                  className="w-full p-2 rounded-xl bg-white border border-[#c1c8c2] focus:outline-none focus:border-[#1b4332] text-xs font-bold text-[#012d1d]"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Ketua RT Profile & Photo */}
          <div className="p-4 bg-[#fefae0]/50 rounded-2xl border border-[#fdc796] space-y-4">
            <h3 className="font-extrabold text-[#7e562e] text-xs uppercase tracking-wider flex items-center gap-1.5">
              <User className="w-4 h-4 text-[#7e562e]" />
              2. Profil & Foto Profil Ketua {rtData.id}
            </h3>

            {/* Photo Avatar & Upload Controls */}
            <div className="flex flex-col sm:flex-row items-center gap-4 bg-white p-3.5 rounded-xl border border-[#fdc796]/60">
              {/* Photo Avatar Preview */}
              <div className="relative shrink-0 group">
                <div className="w-20 h-20 rounded-full overflow-hidden bg-gray-100 border-2 border-[#1b4332] shadow-md flex items-center justify-center">
                  {isUploadingPhoto ? (
                    <Loader2 className="w-6 h-6 text-[#1b4332] animate-spin" />
                  ) : (
                    <img
                      src={fotoUrlKetua || DEFAULT_KETUA_AVATAR}
                      alt={namaKetua || 'Foto Ketua RT'}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = DEFAULT_KETUA_AVATAR;
                      }}
                    />
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => photoFileInputRef.current?.click()}
                  className="absolute bottom-0 right-0 p-1.5 bg-[#1b4332] text-white rounded-full hover:bg-[#012d1d] hover:scale-110 transition-all shadow-md"
                  title="Ubah Foto"
                >
                  <Camera className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Upload Controls */}
              <div className="flex-1 space-y-2 text-center sm:text-left w-full">
                <div className="text-xs font-extrabold text-[#012d1d]">
                  Foto Profil Resmi Ketua RT
                </div>
                <p className="text-[11px] text-gray-500">
                  Unggah foto resmi atau dari galeri HP/Laptop. Rekomendasi rasio 1:1 (persegi).
                </p>

                <input
                  type="file"
                  ref={photoFileInputRef}
                  onChange={handlePhotoFileUpload}
                  accept="image/*"
                  className="hidden"
                />

                <div className="flex flex-wrap items-center gap-2 justify-center sm:justify-start">
                  <button
                    type="button"
                    onClick={() => photoFileInputRef.current?.click()}
                    disabled={isUploadingPhoto}
                    className="px-3 py-1.5 rounded-lg bg-[#1b4332] text-white font-bold text-xs hover:bg-[#012d1d] transition-colors flex items-center gap-1.5 shadow-sm disabled:opacity-50"
                  >
                    {isUploadingPhoto ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    <span>{isUploadingPhoto ? 'Memproses...' : 'Unggah Foto Baru'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowUrlInput(!showUrlInput)}
                    className="px-3 py-1.5 rounded-lg border border-[#c1c8c2] text-[#012d1d] font-bold text-xs hover:bg-gray-100 transition-colors flex items-center gap-1.5"
                  >
                    <LinkIcon className="w-3.5 h-3.5" />
                    <span>{showUrlInput ? 'Tutup URL' : 'Gunakan URL'}</span>
                  </button>

                  {fotoUrlKetua !== DEFAULT_KETUA_AVATAR && (
                    <button
                      type="button"
                      onClick={() => setFotoUrlKetua(DEFAULT_KETUA_AVATAR)}
                      className="px-2.5 py-1.5 rounded-lg border border-red-200 text-red-600 font-semibold text-xs hover:bg-red-50 transition-colors flex items-center gap-1"
                      title="Kembalikan foto ke standar"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Reset</span>
                    </button>
                  )}
                </div>

                {showUrlInput && (
                  <div className="pt-1">
                    <input
                      type="url"
                      value={fotoUrlKetua}
                      onChange={(e) => setFotoUrlKetua(e.target.value)}
                      placeholder="https://example.com/foto-ketua.jpg"
                      className="w-full p-2 rounded-lg bg-white border border-[#c1c8c2] text-xs font-mono text-[#012d1d] focus:outline-none focus:border-[#1b4332]"
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-bold text-[#012d1d]">
                  Nama Lengkap Ketua RT *
                </label>
                <input
                  type="text"
                  required
                  value={namaKetua}
                  onChange={(e) => setNamaKetua(e.target.value)}
                  className="w-full p-2 rounded-xl bg-white border border-[#c1c8c2] focus:outline-none focus:border-[#1b4332] text-xs font-bold text-[#012d1d]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-[#012d1d]">
                  No. HP / WhatsApp
                </label>
                <input
                  type="text"
                  value={teleponKetua}
                  onChange={(e) => setTeleponKetua(e.target.value)}
                  placeholder="081234567890"
                  className="w-full p-2 rounded-xl bg-white border border-[#c1c8c2] focus:outline-none focus:border-[#1b4332] text-xs font-bold text-[#012d1d]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-[#012d1d]">
                  Masa Jabatan / Periode
                </label>
                <input
                  type="text"
                  value={periodeKetua}
                  onChange={(e) => setPeriodeKetua(e.target.value)}
                  placeholder="2024 - 2029"
                  className="w-full p-2 rounded-xl bg-white border border-[#c1c8c2] focus:outline-none focus:border-[#1b4332] text-xs font-bold text-[#012d1d]"
                />
              </div>
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-[#c1c8c2] text-[#012d1d] font-bold text-xs hover:bg-gray-100 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-[#1b4332] text-white font-extrabold text-xs hover:bg-[#012d1d] transition-all flex items-center gap-2 shadow-lg"
            >
              <Save className="w-4 h-4" />
              <span>Simpan Perubahan RT</span>
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
