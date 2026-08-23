import React, { useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import { PerangkatDesa } from '../types';
import {
  X, UserPlus, CheckCircle2, ShieldCheck, FileSpreadsheet,
  Upload, Download, FileText, AlertCircle, Trash2, ArrowRight, UserCheck, Loader2, FileImage
} from 'lucide-react';
import { processAndUploadImage } from '../utils/imageCompressor';

interface InputPerangkatDesaModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddPerangkatDesa: (newOfficial: PerangkatDesa) => void;
  onImportPerangkatDesa?: (newOfficials: PerangkatDesa[]) => void;
  initialMode?: 'manual' | 'upload';
}

export const InputPerangkatDesaModal: React.FC<InputPerangkatDesaModalProps> = ({
  isOpen,
  onClose,
  onAddPerangkatDesa,
  onImportPerangkatDesa,
  initialMode = 'manual'
}) => {
  // Modal Mode: 'manual' (single form) vs 'upload' (Excel / CSV batch)
  const [activeTabMode, setActiveTabMode] = useState<'manual' | 'upload'>(initialMode);

  // Form State Manual Input
  const [nama, setNama] = useState('');
  const [jabatan, setJabatan] = useState('');
  const [kategori, setKategori] = useState<PerangkatDesa['kategori']>('Sekretariat');
  const [nip, setNip] = useState('');
  const [kontak, setKontak] = useState('');
  const [email, setEmail] = useState('');
  const [fotoUrl, setFotoUrl] = useState('');
  const [isUploadingFoto, setIsUploadingFoto] = useState(false);
  const fotoFileInputRef = useRef<HTMLInputElement>(null);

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
  const [profil, setProfil] = useState('');
  const [tugasUtamaRaw, setTugasUtamaRaw] = useState('');

  // States for Excel / CSV Upload
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const [parsedPreviewOfficials, setParsedPreviewOfficials] = useState<PerangkatDesa[]>([]);
  const [uploadError, setUploadError] = useState<string>('');
  const [isDragging, setIsDragging] = useState<boolean>(false);

  // Submission result state
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [submittedCount, setSubmittedCount] = useState<number>(1);

  if (!isOpen) return null;

  // Manual Submission Handler
  const handleManualSubmit = (e: React.FormEvent) => {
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

    const defaultAvatars: Record<PerangkatDesa['kategori'], string> = {
      'Kepala Desa': 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=400',
      'Sekretariat': 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400',
      'Pelaksana Teknis': 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=400',
      'Kepala Dusun': 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400'
    };

    const finalFoto = fotoUrl.trim() || defaultAvatars[kategori];

    const newOfficial: PerangkatDesa = {
      id: `pd-${Date.now()}`,
      nama: nama.trim(),
      jabatan: jabatan.trim(),
      kategori,
      nip: nip.trim() || undefined,
      kontak: kontak.trim() || '+62 812-3456-7890',
      email: email.trim() || `${jabatan.toLowerCase().replace(/[^a-z0-9]/g, '')}@klaten.go.id`,
      fotoUrl: finalFoto,
      profil: profil.trim() || `Aparatur Pemerintah Desa Tlogowatu yang menjabat sebagai ${jabatan}, bertugas memberikan pelayanan terbaik kepada warga desa.`,
      tugasUtama: defaultTugas
    };

    onAddPerangkatDesa(newOfficial);
    setSubmittedCount(1);
    setSubmitted(true);
  };

  // Helper for case-insensitive Excel row value lookup
  const getRowValue = (row: Record<string, any>, ...keys: string[]) => {
    for (const k of keys) {
      for (const rowKey of Object.keys(row)) {
        if (rowKey.trim().toLowerCase() === k.trim().toLowerCase()) {
          return row[rowKey];
        }
      }
    }
    return '';
  };

  // Parser for Excel/CSV rows
  const parseOfficialRow = (row: Record<string, any>, index: number): PerangkatDesa | null => {
    const nama = String(getRowValue(row, 'Nama', 'Nama Lengkap', 'Nama Perangkat Desa', 'Nama Aparatur')).trim();
    const jabatan = String(getRowValue(row, 'Jabatan', 'Posisi', 'Jabatan Perangkat')).trim();

    if (!nama || !jabatan) return null;

    let kategoriRaw = String(getRowValue(row, 'Kategori', 'Kategori Jabatan', 'Kelompok')).trim().toLowerCase();
    let kategori: PerangkatDesa['kategori'] = 'Sekretariat';

    if (kategoriRaw.includes('kepala desa') || kategoriRaw.includes('kades')) {
      kategori = 'Kepala Desa';
    } else if (kategoriRaw.includes('dusun') || kategoriRaw.includes('kadus')) {
      kategori = 'Kepala Dusun';
    } else if (kategoriRaw.includes('teknis') || kategoriRaw.includes('kasi')) {
      kategori = 'Pelaksana Teknis';
    } else if (kategoriRaw.includes('sekretariat') || kategoriRaw.includes('kaur') || kategoriRaw.includes('sekdes')) {
      kategori = 'Sekretariat';
    }

    const nip = String(getRowValue(row, 'NIP', 'NIPD', 'Nomor Induk')).trim() || undefined;
    const kontak = String(getRowValue(row, 'Kontak', 'No Telepon', 'Telepon', 'WhatsApp', 'No HP')).trim() || '+62 812-3456-7890';
    const email = String(getRowValue(row, 'Email', 'Alamat Email')).trim() || `${jabatan.toLowerCase().replace(/[^a-z0-9]/g, '')}@klaten.go.id`;
    
    const fotoUrlRaw = String(getRowValue(row, 'Foto URL', 'Foto', 'URL Foto', 'Link Foto')).trim();
    const defaultAvatars: Record<PerangkatDesa['kategori'], string> = {
      'Kepala Desa': 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=400',
      'Sekretariat': 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400',
      'Pelaksana Teknis': 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=400',
      'Kepala Dusun': 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400'
    };
    const fotoUrl = fotoUrlRaw || defaultAvatars[kategori];

    const profil = String(getRowValue(row, 'Profil', 'Deskripsi', 'Profil Singkat', 'Biografi')).trim() || 
      `Aparatur Pemerintah Desa Tlogowatu yang mengabdi sebagai ${jabatan}, berkomitmen meningkatkan efektivitas pelayanan publik.`;

    const tugasRaw = String(getRowValue(row, 'Tugas Utama', 'Tugas', 'Tanggung Jawab')).trim();
    let tugasUtama: string[] = [];
    if (tugasRaw) {
      tugasUtama = tugasRaw
        .split(/[;|,\n]+/)
        .map(t => t.trim())
        .filter(t => t.length > 0);
    }
    if (tugasUtama.length === 0) {
      tugasUtama = [
        `Melaksanakan tugas pokok dan fungsi ${jabatan}`,
        `Memberikan pelayanan publik transparan kepada warga Desa Tlogowatu`,
        `Koordinasi program kerja pembangunan desa`
      ];
    }

    return {
      id: `pd-excel-${Date.now()}-${index}`,
      nama,
      jabatan,
      kategori,
      nip,
      kontak,
      email,
      fotoUrl,
      profil,
      tugasUtama
    };
  };

  // Excel / CSV File reader
  const parseFileAndSetPreview = (file: File) => {
    setUploadError('');
    setUploadedFileName(file.name);

    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const buffer = e.target?.result;
        if (!buffer) {
          setUploadError('Gagal membaca isi file. Pastikan file tidak terkunci.');
          return;
        }

        const workbook = XLSX.read(buffer, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        if (!firstSheetName) {
          setUploadError('File Excel tidak memiliki sheet/worksheet.');
          return;
        }

        const worksheet = workbook.Sheets[firstSheetName];
        const rawJson: Record<string, any>[] = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

        if (!rawJson || rawJson.length === 0) {
          setUploadError('File kosong atau format data tidak terdeteksi.');
          return;
        }

        const parsedList: PerangkatDesa[] = [];

        rawJson.forEach((row, idx) => {
          const parsed = parseOfficialRow(row, idx);
          if (parsed) {
            parsedList.push(parsed);
          }
        });

        if (parsedList.length === 0) {
          setUploadError('Tidak ada data Perangkat Desa yang valid. Pastikan kolom "Nama" dan "Jabatan" terisi.');
        } else {
          setParsedPreviewOfficials(parsedList);
        }
      } catch (err: any) {
        console.error('Error parsing file:', err);
        setUploadError('Format file tidak dapat diproses. Pastikan menggunakan format Excel (.xlsx) atau CSV (.csv).');
      }
    };

    reader.onerror = () => {
      setUploadError('Terjadi kesalahan saat membaca file dari komputer Anda.');
    };

    reader.readAsArrayBuffer(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      parseFileAndSetPreview(e.target.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      parseFileAndSetPreview(e.dataTransfer.files[0]);
    }
  };

  // Confirm Import Parsed Batch Data
  const handleConfirmBatchImport = () => {
    if (parsedPreviewOfficials.length === 0) return;

    if (onImportPerangkatDesa) {
      onImportPerangkatDesa(parsedPreviewOfficials);
    } else {
      parsedPreviewOfficials.forEach(off => onAddPerangkatDesa(off));
    }

    setSubmittedCount(parsedPreviewOfficials.length);
    setSubmitted(true);
  };

  const handleRemovePreviewRow = (id: string) => {
    setParsedPreviewOfficials(prev => prev.filter(o => o.id !== id));
  };

  // Download Excel / CSV Dedicated Template
  const handleDownloadTemplate = (format: 'xlsx' | 'csv') => {
    const sampleOfficials = [
      {
        "Nama": "Ahmad Rofiq, S.T",
        "Jabatan": "Kepala Dusun I (Kadus Krajan)",
        "Kategori": "Kepala Dusun",
        "NIP": "19930812 201903 1 005",
        "Kontak": "+62 813-2211-4455",
        "Email": "kadus1.tlogowatu@klaten.go.id",
        "Foto URL": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400",
        "Profil": "Memimpin administrasi pemerintahan Dusun Krajan serta membina ketertiban dan pemberdayaan petani alpukat di wilayah RT 01 - RT 03.",
        "Tugas Utama": "Pengayoman warga Dusun Krajan; Pendataan kelompok tani & ternak; Pembinaan Posyandu dan Karang Taruna"
      },
      {
        "Nama": "Nurus Safitri, S.IP",
        "Jabatan": "Kepala Urusan Umum & Tata Usaha",
        "Kategori": "Sekretariat",
        "NIP": "19950410 202001 2 009",
        "Kontak": "+62 821-3344-8899",
        "Email": "umum.tlogowatu@klaten.go.id",
        "Foto URL": "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400",
        "Profil": "Mengelola ketatausahaan, kearsipan surat-menyurat, inventaris aset desa, serta fasilitas ruang rapat Balai Desa Tlogowatu.",
        "Tugas Utama": "Pengelolaan arsip persuratan digital; Penataan inventaris barang milik desa; Pelayanan administrasi surat pengantar warga"
      },
      {
        "Nama": "Budi Santoso, S.P",
        "Jabatan": "Kepala Seksi Kesejahteraan",
        "Kategori": "Pelaksana Teknis",
        "NIP": "19891102 201502 1 003",
        "Kontak": "+62 857-9988-1122",
        "Email": "kesra.tlogowatu@klaten.go.id",
        "Foto URL": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=400",
        "Profil": "Mengoordinasikan pembangunan sarana pertanian, bantuan bibit alpukat unggul, pakan ternak, dan jaminan sosial bagi warga gurem.",
        "Tugas Utama": "Penyaluran bantuan program pertanian & peternakan; Pelaksanaan pembangunan jaringan irigasi desa; Pengelolaan program bantuan sosial"
      }
    ];

    const worksheet = XLSX.utils.json_to_sheet(sampleOfficials);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Template Perangkat Desa");

    if (format === 'xlsx') {
      XLSX.writeFile(workbook, "Template_Data_Perangkat_Desa_Tlogowatu.xlsx");
    } else {
      XLSX.writeFile(workbook, "Template_Data_Perangkat_Desa_Tlogowatu.csv", { bookType: 'csv' });
    }
  };

  const handleReset = () => {
    setSubmitted(false);
    setSubmittedCount(1);
    setNama('');
    setJabatan('');
    setKategori('Sekretariat');
    setNip('');
    setKontak('');
    setEmail('');
    setFotoUrl('');
    setProfil('');
    setTugasUtamaRaw('');

    // Reset Upload
    setUploadedFileName('');
    setParsedPreviewOfficials([]);
    setUploadError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-3xl w-full p-6 sm:p-8 space-y-6 relative shadow-2xl border border-[#c1c8c2] max-h-[92vh] overflow-y-auto">

        <button
          onClick={() => { handleReset(); onClose(); }}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 text-gray-500 transition-colors"
          title="Tutup Modal"
        >
          <X className="w-5 h-5" />
        </button>

        {submitted ? (
          <div className="text-center py-8 space-y-4 animate-in zoom-in-95 duration-200">
            <div className="w-20 h-20 rounded-full bg-[#c1ecd4] text-[#002114] flex items-center justify-center mx-auto shadow-md">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <h2 className="text-2xl font-extrabold text-[#012d1d]">
              {submittedCount > 1
                ? `Berhasil Mengimpor ${submittedCount} Data Perangkat Desa!`
                : `Data Perangkat Desa Berhasil Tersimpan!`
              }
            </h2>

            <p className="text-xs text-[#414844] max-w-md mx-auto leading-relaxed">
              {submittedCount > 1 ? (
                <>
                  Sebanyak <span className="font-bold text-[#012d1d]">{submittedCount} aparatur perangkat desa</span> dari file Excel/CSV telah berhasil ditambahkan ke daftar struktur organisasi Desa Tlogowatu.
                </>
              ) : (
                <>
                  Data aparatur <span className="font-bold text-[#012d1d]">{nama}</span> sebagai <span className="font-bold text-[#1b4332]">{jabatan}</span> telah tersimpan di sistem Desa Tlogowatu.
                </>
              )}
            </p>

            <div className="pt-4 flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={handleReset}
                className="bg-[#1b4332] text-white px-5 py-2.5 rounded-xl text-xs font-bold hover:bg-[#012d1d] transition-colors flex items-center justify-center gap-1.5"
              >
                <UserPlus className="w-4 h-4 text-[#c1ecd4]" />
                <span>+ Input / Upload Data Perangkat Lagi</span>
              </button>

              <button
                onClick={() => { handleReset(); onClose(); }}
                className="bg-[#e8eff1] text-[#012d1d] px-5 py-2.5 rounded-xl text-xs font-bold hover:bg-[#c1ecd4] transition-colors"
              >
                Kembali ke Halaman Perangkat Desa
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Modal Header */}
            <div className="space-y-2 border-b border-[#c1c8c2] pb-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#7e562e] uppercase tracking-wider flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4 text-[#1b4332]" /> Modul Tata Kelola Aparatur Desa
                </span>
              </div>
              <h2 className="text-2xl font-extrabold text-[#012d1d]">Input & Import Data Perangkat Desa</h2>
              <p className="text-xs text-[#717973]">
                Pilih metode input: Formulir manual per aparatur atau import massal sekaligus via file Excel (.xlsx) / CSV (.csv).
              </p>

              {/* Mode Selector Tabs */}
              <div className="grid grid-cols-2 gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTabMode('manual');
                    setUploadError('');
                    setParsedPreviewOfficials([]);
                  }}
                  className={`py-2.5 px-4 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition-all ${
                    activeTabMode === 'manual'
                      ? 'bg-[#1b4332] text-white shadow-md'
                      : 'bg-[#e8eff1] text-[#012d1d] hover:bg-[#c1ecd4]/50'
                  }`}
                >
                  <UserPlus className="w-4 h-4" />
                  <span>1. Form Input Manual</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveTabMode('upload');
                    setUploadError('');
                    setParsedPreviewOfficials([]);
                  }}
                  className={`py-2.5 px-4 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition-all ${
                    activeTabMode === 'upload'
                      ? 'bg-[#7e562e] text-white shadow-md'
                      : 'bg-[#e8eff1] text-[#012d1d] hover:bg-[#fdc796]/50'
                  }`}
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>2. Upload File Excel / CSV</span>
                </button>
              </div>
            </div>

            {/* TAB 1: FORM INPUT MANUAL */}
            {activeTabMode === 'manual' && (
              <form onSubmit={handleManualSubmit} className="space-y-4 text-xs pt-1">
                
                <div className="bg-[#f4fafd] p-4 rounded-2xl border border-[#c1c8c2] space-y-3">
                  <div className="text-xs font-bold text-[#1b4332] uppercase tracking-wider flex items-center gap-1">
                    <UserCheck className="w-4 h-4" /> Identitas Aparatur Perangkat Desa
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
                        className="w-full p-2.5 rounded-xl bg-white border border-[#c1c8c2] focus:outline-none focus:border-[#1b4332] text-sm text-[#012d1d] font-semibold"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-[#012d1d] block">Jabatan Perangkat Desa *</label>
                      <input
                        type="text"
                        required
                        value={jabatan}
                        onChange={(e) => setJabatan(e.target.value)}
                        placeholder="Contoh: Kepala Dusun Krajan / Kaur Umum"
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
                      <label className="font-bold text-[#012d1d] block">Email Resmi (Opsional)</label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="pemdes.tlogowatu@klaten.go.id"
                        className="w-full p-2.5 rounded-xl bg-white border border-[#c1c8c2]"
                      />
                    </div>

                    <div className="space-y-1 sm:col-span-2">
                      <div className="flex items-center justify-between">
                        <label className="font-bold text-[#012d1d] block">Pas Foto / Foto Resmi Aparatur (Opsional)</label>
                        <span className="text-[10px] text-[#717973]">Simpan ke Google Drive / Tempel Link</span>
                      </div>

                      <div className="flex items-center gap-2 pb-1">
                        <input
                          type="file"
                          ref={fotoFileInputRef}
                          onChange={handleFotoUpload}
                          accept="image/*"
                          className="hidden"
                        />
                        <button
                          type="button"
                          disabled={isUploadingFoto}
                          onClick={() => fotoFileInputRef.current?.click()}
                          className="bg-[#1b4332] hover:bg-[#012d1d] disabled:opacity-50 text-white px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm"
                        >
                          {isUploadingFoto ? (
                            <Loader2 className="w-3.5 h-3.5 text-[#c1ecd4] animate-spin" />
                          ) : (
                            <Upload className="w-3.5 h-3.5 text-[#c1ecd4]" />
                          )}
                          <span>{isUploadingFoto ? 'Mengunggah ke Drive...' : 'Upload Foto ke Google Drive'}</span>
                        </button>
                      </div>

                      <input
                        type="url"
                        value={fotoUrl}
                        onChange={(e) => setFotoUrl(e.target.value)}
                        placeholder="https://images.unsplash.com/... atau link Google Drive (Biarkan kosong untuk foto standar)"
                        className="w-full p-2.5 rounded-xl bg-white border border-[#c1c8c2] text-xs font-mono"
                      />
                    </div>

                  </div>
                </div>

                {/* Profil & Tugas Utama */}
                <div className="space-y-3 border-t border-[#c1c8c2] pt-3">
                  <div className="space-y-1">
                    <label className="font-bold text-[#012d1d] block">
                      Profil Singkat & Riwayat Singkat *
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={profil}
                      onChange={(e) => setProfil(e.target.value)}
                      placeholder="Jelaskan peran, latar belakang, atau fokus pengabdian aparatur ini di Desa Tlogowatu..."
                      className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2] text-xs text-[#012d1d]"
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
                      className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2] text-xs text-[#012d1d]"
                    />
                  </div>
                </div>

                {/* Action Buttons */}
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
                    <UserPlus className="w-4 h-4 text-[#c1ecd4]" />
                    <span>Simpan Perangkat Desa</span>
                  </button>
                </div>

              </form>
            )}

            {/* TAB 2: UPLOAD FILE EXCEL / CSV */}
            {activeTabMode === 'upload' && (
              <div className="space-y-5 text-xs pt-1">
                
                {/* Download Template Banner */}
                <div className="p-4 rounded-2xl border bg-[#c1ecd4]/20 border-[#1b4332] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="font-extrabold text-[#012d1d] flex items-center gap-1.5 text-sm">
                      <FileSpreadsheet className="w-4 h-4 text-[#1b4332]" />
                      <span>Unduh Template Format Data Perangkat Desa</span>
                    </div>
                    <p className="text-[11px] text-[#414844] max-w-lg leading-relaxed">
                      Gunakan format standar berikut dengan kolom: <span className="font-semibold">Nama, Jabatan, Kategori, NIP, Kontak, Email, Profil, Tugas Utama</span>.
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleDownloadTemplate('xlsx')}
                      className="bg-[#1b4332] text-white px-3 py-2 rounded-xl font-bold text-[11px] hover:bg-[#012d1d] flex items-center gap-1.5 shadow-sm"
                    >
                      <Download className="w-3.5 h-3.5 text-[#c1ecd4]" />
                      <span>Template .XLSX</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownloadTemplate('csv')}
                      className="bg-white text-[#012d1d] border border-[#1b4332] px-3 py-2 rounded-xl font-bold text-[11px] hover:bg-[#e8eff1] flex items-center gap-1.5"
                    >
                      <FileText className="w-3.5 h-3.5 text-[#1b4332]" />
                      <span>Template .CSV</span>
                    </button>
                  </div>
                </div>

                {/* Upload Drag and Drop Area */}
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
                    isDragging
                      ? 'border-[#1b4332] bg-[#c1ecd4]/30 scale-[1.01]'
                      : 'border-[#c1c8c2] bg-[#f4fafd] hover:bg-[#e8eff1]'
                  }`}
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept=".xlsx, .xls, .csv"
                    className="hidden"
                  />

                  <div className="w-12 h-12 rounded-full bg-[#1b4332]/10 text-[#1b4332] flex items-center justify-center mx-auto mb-2">
                    <Upload className="w-6 h-6" />
                  </div>

                  <h4 className="font-extrabold text-[#012d1d] text-sm">
                    {uploadedFileName ? `File Terpilih: ${uploadedFileName}` : 'Klik atau Drag & Drop File Excel/CSV di sini'}
                  </h4>
                  <p className="text-[11px] text-[#717973] mt-1">
                    Mendukung format .XLSX, .XLS, dan .CSV
                  </p>
                </div>

                {/* Upload Error Alert */}
                {uploadError && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 flex items-start gap-2 text-xs">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{uploadError}</span>
                  </div>
                )}

                {/* Preview Parsed Data */}
                {parsedPreviewOfficials.length > 0 && (
                  <div className="space-y-3 border-t border-[#c1c8c2] pt-4">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-[#012d1d] text-xs uppercase tracking-wider flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-[#1b4332]" />
                        Hasil Pratinjau ({parsedPreviewOfficials.length} Data Terbaca)
                      </span>
                      <span className="text-[11px] text-[#717973]">
                        Periksa kembali data sebelum melakukan impor.
                      </span>
                    </div>

                    <div className="max-h-60 overflow-y-auto border border-[#c1c8c2] rounded-2xl divide-y divide-[#c1c8c2]">
                      {parsedPreviewOfficials.map((off, index) => (
                        <div key={off.id} className="p-3 bg-white hover:bg-[#f4fafd] flex items-center justify-between gap-3 text-xs">
                          <div className="flex items-center gap-3 overflow-hidden">
                            <span className="w-6 h-6 rounded-full bg-[#e8eff1] text-[#012d1d] text-[10px] font-bold flex items-center justify-center shrink-0">
                              {index + 1}
                            </span>
                            <div className="truncate">
                              <div className="font-bold text-[#012d1d] truncate">{off.nama}</div>
                              <div className="text-[11px] text-[#1b4332] font-medium truncate">
                                {off.jabatan} • <span className="text-[#7e562e]">{off.kategori}</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-[10px] bg-[#e8eff1] text-[#012d1d] px-2 py-0.5 rounded font-mono">
                              {off.kontak}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleRemovePreviewRow(off.id)}
                              className="text-red-500 hover:text-red-700 p-1 hover:bg-red-50 rounded"
                              title="Hapus Baris"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="pt-2 flex justify-end gap-3">
                      <button
                        type="button"
                        onClick={handleReset}
                        className="bg-[#e8eff1] text-[#012d1d] px-4 py-2.5 rounded-xl font-bold hover:bg-gray-200"
                      >
                        Batal
                      </button>
                      <button
                        type="button"
                        onClick={handleConfirmBatchImport}
                        className="bg-[#1b4332] hover:bg-[#012d1d] text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow"
                      >
                        <ArrowRight className="w-4 h-4 text-[#c1ecd4]" />
                        <span>Impor {parsedPreviewOfficials.length} Data Perangkat Desa</span>
                      </button>
                    </div>
                  </div>
                )}

              </div>
            )}

          </>
        )}

      </div>
    </div>
  );
};
