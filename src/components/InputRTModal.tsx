import React, { useState, useRef } from 'react';
import { RTData } from '../types';
import { X, Building2, CheckCircle2, ShieldCheck, MapPin, Plus, User, Phone, Camera, Upload, Trash2, Loader2, Link as LinkIcon } from 'lucide-react';
import { processAndUploadImage } from '../utils/imageCompressor';

const DEFAULT_KETUA_AVATAR = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=300';

interface InputRTModalProps {
  isOpen: boolean;
  onClose: () => void;
  existingRTList: RTData[];
  onAddRT: (newRT: RTData) => void;
}

export const InputRTModal: React.FC<InputRTModalProps> = ({
  isOpen,
  onClose,
  existingRTList,
  onAddRT
}) => {
  // Suggest next RT number based on existing RT count
  const nextRtNum = existingRTList.length + 1;
  const defaultRtString = nextRtNum < 10 ? `0${nextRtNum}` : `${nextRtNum}`;

  const [rtNumberInput, setRtNumberInput] = useState(defaultRtString);
  const [rwNumber, setRwNumber] = useState<number>(1);
  const [dusun, setDusun] = useState<string>('Dusun Krajan');
  const [customDusun, setCustomDusun] = useState<string>('');

  const [namaKetua, setNamaKetua] = useState('');
  const [teleponKetua, setTeleponKetua] = useState('');
  const [periode, setPeriode] = useState('2024 - 2029');
  const [fotoUrlKetua, setFotoUrlKetua] = useState(DEFAULT_KETUA_AVATAR);

  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const photoFileInputRef = useRef<HTMLInputElement>(null);

  const [jumlahKK, setJumlahKK] = useState<number>(40);
  const [totalJiwa, setTotalJiwa] = useState<number>(130);
  const [petaniAlpukat, setPetaniAlpukat] = useState<number>(20);
  const [peternakSapi, setPeternakSapi] = useState<number>(15);
  const [populasiSapi, setPopulasiSapi] = useState<number>(45);
  const [produksiAlpukatBulanan, setProduksiAlpukatBulanan] = useState<number>(3.5);
  const [produksiSusuHarian, setProduksiSusuHarian] = useState<number>(250);

  const [komoditasInput, setKomoditasInput] = useState('Alpukat Mentega, Sapi Limousin');

  if (!isOpen) return null;

  const getFotoUrlString = (val: any): string => {
    if (!val) return DEFAULT_KETUA_AVATAR;
    if (typeof val === 'string') return val;
    if (typeof val === 'object' && val.url) return String(val.url);
    return DEFAULT_KETUA_AVATAR;
  };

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const formattedRtId = rtNumberInput.trim().toUpperCase().startsWith('RT')
      ? rtNumberInput.trim().toUpperCase()
      : `RT ${rtNumberInput.trim().padStart(2, '0')}`;

    // Check if RT ID already exists
    if (existingRTList.some(r => r.id === formattedRtId)) {
      alert(`Rukun Tetangga dengan ID ${formattedRtId} sudah ada! Silakan gunakan nomor RT lain.`);
      return;
    }

    const finalDusun = dusun === 'Lainnya' ? (customDusun.trim() || 'Dusun Baru') : dusun;

    const parsedRtNumber = parseInt(rtNumberInput.replace(/\D/g, ''), 10) || nextRtNum;

    const komoditasArray = komoditasInput
      .split(',')
      .map(k => k.trim())
      .filter(k => k.length > 0);

    const newRT: RTData = {
      id: formattedRtId,
      rtNumber: parsedRtNumber,
      rwNumber: rwNumber || 1,
      dusun: finalDusun,
      ketuaRT: {
        nama: namaKetua.trim() || 'Pak Ketua RT',
        telepon: teleponKetua.trim() || '0812-3456-7890',
        fotoUrl: getFotoUrlString(fotoUrlKetua).trim() || DEFAULT_KETUA_AVATAR,
        periode: periode.trim() || '2024 - 2029'
      },
      statistik: {
        jumlahKK: jumlahKK || 30,
        totalJiwa: totalJiwa || 100,
        lakiLaki: Math.round((totalJiwa || 100) * 0.51),
        perempuan: Math.round((totalJiwa || 100) * 0.49),
        petaniAlpukat: petaniAlpukat || 10,
        peternakSapi: peternakSapi || 10,
        populasiSapi: populasiSapi || 30,
        luasLahanAlpukat: Math.round((petaniAlpukat || 10) * 0.5 * 10) / 10,
        produksiAlpukatBulanan: produksiAlpukatBulanan || 2,
        produksiSusuHarian: produksiSusuHarian || 150
      },
      komoditasUnggulan: komoditasArray.length > 0 ? komoditasArray : ['Alpukat Mentega Super', 'Sapi Perah Unggul'],
      programKerja: [
        {
          judul: 'Pendataan Potensi Tani Digital RT',
          status: 'Sedang Berjalan',
          deskripsi: 'Sensus digital data kelompok tani dan hewan ternak warga.'
        },
        {
          judul: 'Penghijauan Kebun Alpukat & Pakan Serat',
          status: 'Rencana',
          deskripsi: 'Penanaman bibit alpukat berkualitas dan kebun rumput gajah.'
        }
      ]
    };

    onAddRT(newRT);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-6 relative shadow-2xl border border-[#c1c8c2] animate-in zoom-in-95 duration-200 my-8">
        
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
            <span>Panel Administrasi Desa</span>
          </div>
          <h2 className="text-2xl font-extrabold text-[#012d1d] flex items-center gap-2">
            <Building2 className="w-6 h-6 text-[#1b4332]" />
            Tambah Wilayah RT Baru
          </h2>
          <p className="text-xs text-[#717973]">
            Tambahkan Rukun Tetangga (RT) baru ke dalam sistem pemetaan wilayah dan pendataan agribisnis Desa Tlogowatu.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Wilayah RT & Dusun */}
          <div className="p-4 bg-[#f4fafd] rounded-2xl border border-[#c1c8c2] space-y-4">
            <h3 className="font-extrabold text-[#012d1d] text-xs uppercase tracking-wider flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#1b4332]" />
              1. Identitas Wilayah RT
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-[#012d1d]">
                  Nomor RT *
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3 text-xs font-extrabold text-[#1b4332]">RT</span>
                  <input
                    type="text"
                    required
                    value={rtNumberInput}
                    onChange={(e) => setRtNumberInput(e.target.value)}
                    placeholder="05"
                    className="w-full pl-10 pr-3 py-2 rounded-xl bg-white border border-[#c1c8c2] focus:outline-none focus:border-[#1b4332] text-xs font-extrabold text-[#012d1d]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-[#012d1d]">
                  Nomor RW *
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  max={20}
                  value={rwNumber}
                  onChange={(e) => setRwNumber(parseInt(e.target.value) || 1)}
                  className="w-full p-2 rounded-xl bg-white border border-[#c1c8c2] focus:outline-none focus:border-[#1b4332] text-xs font-extrabold text-[#012d1d]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-[#012d1d]">
                  Wilayah Dusun *
                </label>
                <select
                  value={dusun}
                  onChange={(e) => setDusun(e.target.value)}
                  className="w-full p-2 rounded-xl bg-white border border-[#c1c8c2] focus:outline-none focus:border-[#1b4332] text-xs font-bold text-[#012d1d]"
                >
                  <option value="Dusun Krajan">Dusun Krajan</option>
                  <option value="Dusun Tlogo Hill">Dusun Tlogo Hill</option>
                  <option value="Dusun Watu Indah">Dusun Watu Indah</option>
                  <option value="Lainnya">Dusun Baru (Input Manual)</option>
                </select>
              </div>
            </div>

            {dusun === 'Lainnya' && (
              <div className="space-y-1 pt-1">
                <label className="text-xs font-bold text-[#012d1d]">
                  Nama Dusun Baru *
                </label>
                <input
                  type="text"
                  required
                  value={customDusun}
                  onChange={(e) => setCustomDusun(e.target.value)}
                  placeholder="Contoh: Dusun Makmur Jaya"
                  className="w-full p-2 rounded-xl bg-white border border-[#c1c8c2] focus:outline-none focus:border-[#1b4332] text-xs text-[#012d1d]"
                />
              </div>
            )}
          </div>

          {/* Ketua RT Info & Photo */}
          <div className="p-4 bg-white rounded-2xl border border-[#c1c8c2] space-y-4">
            <h3 className="font-extrabold text-[#012d1d] text-xs uppercase tracking-wider flex items-center gap-1.5">
              <User className="w-4 h-4 text-[#1b4332]" />
              2. Data Pengurus & Foto Profil Ketua RT
            </h3>

            {/* Photo Upload Controls */}
            <div className="flex flex-col sm:flex-row items-center gap-4 bg-[#f4fafd] p-3.5 rounded-xl border border-[#c1c8c2]">
              <div className="relative shrink-0">
                <div className="w-16 h-16 rounded-full overflow-hidden bg-white border-2 border-[#1b4332] shadow flex items-center justify-center">
                  {isUploadingPhoto ? (
                    <Loader2 className="w-5 h-5 text-[#1b4332] animate-spin" />
                  ) : (
                    <img
                      src={fotoUrlKetua || DEFAULT_KETUA_AVATAR}
                      alt="Foto Ketua RT"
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
                  className="absolute bottom-0 right-0 p-1 bg-[#1b4332] text-white rounded-full hover:scale-110 transition-all shadow"
                  title="Pilih Foto"
                >
                  <Camera className="w-3 h-3" />
                </button>
              </div>

              <div className="flex-1 space-y-2 text-center sm:text-left w-full">
                <div className="text-xs font-bold text-[#012d1d]">Foto Profil Ketua RT</div>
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
                    className="px-3 py-1.5 rounded-lg bg-[#1b4332] text-white font-bold text-xs hover:bg-[#012d1d] transition-colors flex items-center gap-1.5 disabled:opacity-50"
                  >
                    {isUploadingPhoto ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    <span>{isUploadingPhoto ? 'Memproses...' : 'Unggah Foto'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowUrlInput(!showUrlInput)}
                    className="px-3 py-1.5 rounded-lg border border-[#c1c8c2] text-[#012d1d] font-bold text-xs hover:bg-gray-100 transition-colors flex items-center gap-1.5"
                  >
                    <LinkIcon className="w-3.5 h-3.5" />
                    <span>{showUrlInput ? 'Sembunyikan URL' : 'URL Link'}</span>
                  </button>

                  {fotoUrlKetua !== DEFAULT_KETUA_AVATAR && (
                    <button
                      type="button"
                      onClick={() => setFotoUrlKetua(DEFAULT_KETUA_AVATAR)}
                      className="px-2 py-1.5 rounded-lg text-red-600 font-semibold text-xs hover:bg-red-50 transition-colors flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Reset</span>
                    </button>
                  )}
                </div>

                {showUrlInput && (
                  <input
                    type="url"
                    value={fotoUrlKetua}
                    onChange={(e) => setFotoUrlKetua(e.target.value)}
                    placeholder="https://example.com/foto.jpg"
                    className="w-full p-2 rounded-lg bg-white border border-[#c1c8c2] text-xs font-mono text-[#012d1d]"
                  />
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1 sm:col-span-1">
                <label className="text-xs font-bold text-[#012d1d]">
                  Nama Ketua RT *
                </label>
                <input
                  type="text"
                  required
                  value={namaKetua}
                  onChange={(e) => setNamaKetua(e.target.value)}
                  placeholder="Pak Bambang Setyono"
                  className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2] focus:outline-none focus:border-[#1b4332] text-xs font-semibold text-[#012d1d]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-[#012d1d]">
                  No. HP / WhatsApp *
                </label>
                <input
                  type="text"
                  required
                  value={teleponKetua}
                  onChange={(e) => setTeleponKetua(e.target.value)}
                  placeholder="0812-3456-7890"
                  className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2] focus:outline-none focus:border-[#1b4332] text-xs text-[#012d1d]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-[#012d1d]">
                  Masa Periode Jabatan
                </label>
                <input
                  type="text"
                  value={periode}
                  onChange={(e) => setPeriode(e.target.value)}
                  placeholder="2024 - 2029"
                  className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2] focus:outline-none focus:border-[#1b4332] text-xs text-[#012d1d]"
                />
              </div>
            </div>
          </div>

          {/* Estimasi Demografi & Komoditas awal */}
          <div className="p-4 bg-[#f4fafd] rounded-2xl border border-[#c1c8c2] space-y-4">
            <h3 className="font-extrabold text-[#012d1d] text-xs uppercase tracking-wider flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-[#1b4332]" />
              3. Estimasi Awal Kependudukan & Agribisnis RT
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[#012d1d]">
                  Jumlah KK
                </label>
                <input
                  type="number"
                  min={1}
                  value={jumlahKK}
                  onChange={(e) => setJumlahKK(parseInt(e.target.value) || 0)}
                  className="w-full p-2 rounded-xl bg-white border border-[#c1c8c2] text-xs text-[#012d1d]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[#012d1d]">
                  Total Jiwa
                </label>
                <input
                  type="number"
                  min={1}
                  value={totalJiwa}
                  onChange={(e) => setTotalJiwa(parseInt(e.target.value) || 0)}
                  className="w-full p-2 rounded-xl bg-white border border-[#c1c8c2] text-xs text-[#012d1d]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[#012d1d]">
                  Petani Alpukat
                </label>
                <input
                  type="number"
                  min={0}
                  value={petaniAlpukat}
                  onChange={(e) => setPetaniAlpukat(parseInt(e.target.value) || 0)}
                  className="w-full p-2 rounded-xl bg-white border border-[#c1c8c2] text-xs text-[#012d1d]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[#012d1d]">
                  Peternak Sapi
                </label>
                <input
                  type="number"
                  min={0}
                  value={peternakSapi}
                  onChange={(e) => setPeternakSapi(parseInt(e.target.value) || 0)}
                  className="w-full p-2 rounded-xl bg-white border border-[#c1c8c2] text-xs text-[#012d1d]"
                />
              </div>
            </div>

            <div className="space-y-1 pt-1">
              <label className="text-xs font-bold text-[#012d1d]">
                Komoditas Unggulan RT (Dipisahkan Koma)
              </label>
              <input
                type="text"
                value={komoditasInput}
                onChange={(e) => setKomoditasInput(e.target.value)}
                placeholder="Alpukat Mentega, Sapi Limousin, Susu Murni"
                className="w-full p-2 rounded-xl bg-white border border-[#c1c8c2] text-xs text-[#012d1d]"
              />
            </div>
          </div>

          {/* Modal Actions */}
          <div className="pt-3 border-t border-[#c1c8c2] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="bg-[#e8eff1] text-[#012d1d] px-4 py-2.5 rounded-xl font-bold text-xs hover:bg-gray-200 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              className="bg-[#1b4332] hover:bg-[#012d1d] text-white px-6 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 shadow transition-all"
            >
              <CheckCircle2 className="w-4 h-4 text-[#c1ecd4]" />
              <span>Simpan & Tambahkan RT Baru</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
