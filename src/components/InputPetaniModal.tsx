import React, { useState, useEffect, useRef } from 'react';
import * as XLSX from 'xlsx';
import { FarmerData, RTData } from '../types';
import { LIST_RT_DATA } from '../data/villageData';
import {
  X, UserPlus, CheckCircle2, Sprout, Beef, ShieldCheck,
  FileSpreadsheet, Upload, Download, FileText, AlertCircle, Trash2, ArrowRight
} from 'lucide-react';

interface InputPetaniModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultRtId?: string;
  onAddFarmer: (newFarmer: FarmerData) => void;
  onImportFarmers?: (newFarmers: FarmerData[]) => void;
  initialMode?: 'manual' | 'upload';
  rtList?: RTData[];
}

export const InputPetaniModal: React.FC<InputPetaniModalProps> = ({
  isOpen,
  onClose,
  defaultRtId = 'RT 01',
  onAddFarmer,
  onImportFarmers,
  initialMode = 'manual',
  rtList
}) => {
  const effectiveRTList = rtList && rtList.length > 0 ? rtList : LIST_RT_DATA;
  // Modal Mode: 'manual' (single form) vs 'upload' (Excel / CSV batch)
  const [activeTabMode, setActiveTabMode] = useState<'manual' | 'upload'>(initialMode);

  // Choice of Sector / Category for Manual Form & Upload: 'alpukat' or 'sapi'
  const [selectedType, setSelectedType] = useState<'alpukat' | 'sapi'>('alpukat');

  // Common Manual Form Header State
  const [rtId, setRtId] = useState(defaultRtId);
  const [namaKrt, setNamaKrt] = useState('');
  const [telepon, setTelepon] = useState('');
  const [nik, setNik] = useState('');
  const [statusKemitraan, setStatusKemitraan] = useState<FarmerData['statusKemitraan']>('Kelompok Tani Mekar Sari');

  // Fields for Petani Alpukat Manual
  const [jumlahPohon, setJumlahPohon] = useState<number | ''>('');
  const [tahunPertamaMenanam, setTahunPertamaMenanam] = useState<number | ''>(2020);
  const [varietas, setVarietas] = useState<'Unggul' | 'Lokal'>('Unggul');
  const [varietasNamaDetail, setVarietasNamaDetail] = useState('Alpukat Mentega');
  const [faseTanaman, setFaseTanaman] = useState('Produksi (Tanaman Menghasilkan)');
  const [rataRataProduksiPerPohon, setRataRataProduksiPerPohon] = useState<number | ''>('');
  const [jumlahPanen, setJumlahPanen] = useState<number | ''>(1);
  const [volumeDijual, setVolumeDijual] = useState<number | ''>('');
  const [hargaJualRataRata, setHargaJualRataRata] = useState<number | ''>('');

  // Fields for Peternak Sapi Manual
  const [jantan, setJantan] = useState<number | ''>(2);
  const [betina, setBetina] = useState<number | ''>(6);
  const [anakSapi, setAnakSapi] = useState<number | ''>(3);
  const [jenisSapi, setJenisSapi] = useState('Sapi Perah (Holstein Friesian)');
  const [jenisPakan, setJenisPakan] = useState('Hijauan Rumput Gajah & Konsentrat');
  const [konsentratPerEkor, setKonsentratPerEkor] = useState<number | ''>(5);
  const [rumputPerEkor, setRumputPerEkor] = useState<number | ''>(25);
  const [pakanLainnyaPerEkor, setPakanLainnyaPerEkor] = useState<number | ''>(2);
  const [kelahiran, setKelahiran] = useState<number | ''>(2);
  const [kematian, setKematian] = useState<number | ''>(0);

  // States for Excel / CSV Upload
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const [parsedPreviewFarmers, setParsedPreviewFarmers] = useState<FarmerData[]>([]);
  const [uploadError, setUploadError] = useState<string>('');
  const [isDragging, setIsDragging] = useState<boolean>(false);

  // State after submission
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [submittedCount, setSubmittedCount] = useState<number>(1);

  // Synchronize modal state whenever modal opens or defaultRtId/initialMode changes
  useEffect(() => {
    if (isOpen) {
      setRtId(defaultRtId);
      setActiveTabMode(initialMode);
      setSubmitted(false);
      setUploadedFileName('');
      setParsedPreviewFarmers([]);
      setUploadError('');
      setIsDragging(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  }, [isOpen, defaultRtId, initialMode]);

  if (!isOpen) return null;

  // --- Manual Submission ---
  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const rtInfo = effectiveRTList.find(r => r.id === rtId) || effectiveRTList[0];

    let newFarmer: FarmerData;

    if (selectedType === 'alpukat') {
      const totalPohonNum = Number(jumlahPohon) || 0;
      const prodPerPohonNum = Number(rataRataProduksiPerPohon) || 0;
      const panenKaliNum = Number(jumlahPanen) || 1;
      let volDijualNum = Number(volumeDijual) || 0;
      
      if (volDijualNum <= 0 && totalPohonNum > 0 && prodPerPohonNum > 0) {
        volDijualNum = totalPohonNum * prodPerPohonNum * panenKaliNum;
      }

      const hargaNum = Number(hargaJualRataRata) || 0;

      newFarmer = {
        id: `f-${Date.now()}`,
        rtId,
        tipe: 'alpukat',
        namaKrt: namaKrt.trim(),
        nama: namaKrt.trim(),
        nik: nik.trim() || '331001' + Math.floor(1000000000 + Math.random() * 9000000000),
        telepon: telepon.trim() || '081234567890',
        kategori: 'Petani Alpukat',
        varietasDetail: `${varietasNamaDetail} (${varietas})`,
        jumlahPohon: totalPohonNum,
        tahunPertamaMenanam: Number(tahunPertamaMenanam) || 2020,
        varietas,
        faseTanaman,
        rataRataProduksiPerPohon: prodPerPohonNum,
        jumlahPanen: panenKaliNum,
        volumeDijual: volDijualNum,
        hargaJualRataRata: hargaNum,
        luasLahanHa: totalPohonNum > 0 ? parseFloat((totalPohonNum / 80).toFixed(1)) : 0,
        estimasiProduksi: volDijualNum > 0
          ? (hargaNum > 0 ? `${volDijualNum.toLocaleString('id-ID')} Kg Dijual @ Rp ${hargaNum.toLocaleString('id-ID')}/Kg` : `${volDijualNum.toLocaleString('id-ID')} Kg Dijual`)
          : '-',
        alamatDusun: `${rtInfo.dusun}, ${rtId}`,
        statusKemitraan,
        tanggalInput: new Date().toISOString().split('T')[0]
      };
    } else {
      const jantanNum = Number(jantan) || 0;
      const betinaNum = Number(betina) || 0;
      const anakNum = Number(anakSapi) || 0;
      const totalSapi = jantanNum + betinaNum + anakNum;

      newFarmer = {
        id: `f-${Date.now()}`,
        rtId,
        tipe: 'sapi',
        namaKrt: namaKrt.trim(),
        nama: namaKrt.trim(),
        nik: nik.trim() || '331001' + Math.floor(1000000000 + Math.random() * 9000000000),
        telepon: telepon.trim() || '081234567890',
        kategori: 'Peternak Sapi',
        varietasDetail: jenisSapi,
        jantan: jantanNum,
        betina: betinaNum,
        anakSapi: anakNum,
        populasiSapiEkor: totalSapi,
        jenisSapi,
        jenisPakan,
        konsentratPerEkor: Number(konsentratPerEkor) || 0,
        rumputPerEkor: Number(rumputPerEkor) || 0,
        pakanLainnyaPerEkor: Number(pakanLainnyaPerEkor) || 0,
        kelahiran: Number(kelahiran) || 0,
        kematian: Number(kematian) || 0,
        estimasiProduksi: `${totalSapi} Ekor (${jantanNum} Jantan, ${betinaNum} Betina, ${anakNum} Anak)`,
        alamatDusun: `${rtInfo.dusun}, ${rtId}`,
        statusKemitraan,
        tanggalInput: new Date().toISOString().split('T')[0]
      };
    }

    onAddFarmer(newFarmer);
    setSubmittedCount(1);
    setSubmitted(true);
  };

  // --- Excel / CSV File Parsing Helper with Smart Header Scoring & Auto-Type Detection ---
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
        
        // Extract 2D array representation first to accurately discover the header row index
        const data2D: any[][] = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });

        if (!data2D || data2D.length === 0) {
          setUploadError('File kosong atau format data tidak terdeteksi.');
          return;
        }

        const headerKeywords = [
          'nama', 'krt', 'nik', 'telepon', 'hp', 'wa', 'varietas', 'pohon', 
          'sapi', 'jantan', 'betina', 'pedet', 'anak', 'populasi', 'rt', 
          'wilayah', 'dusun', 'pakan', 'panen', 'harga', 'kemitraan', 'status', 'luas', 'fase'
        ];

        let bestHeaderIdx = 0;
        let maxScore = 0;

        // Scan the top 15 rows to find the row with the most matching column headers
        for (let r = 0; r < Math.min(data2D.length, 15); r++) {
          const rowArr = data2D[r];
          if (Array.isArray(rowArr)) {
            let currentScore = 0;
            rowArr.forEach(cell => {
              const cellStr = String(cell || '').toLowerCase().trim();
              if (cellStr && headerKeywords.some(kw => cellStr.includes(kw))) {
                currentScore++;
              }
            });

            if (currentScore > maxScore) {
              maxScore = currentScore;
              bestHeaderIdx = r;
            }
          }
        }

        // Parse JSON starting from the scored header row index
        const rawJson: Record<string, any>[] = XLSX.utils.sheet_to_json(worksheet, { range: bestHeaderIdx, defval: '' });

        if (!rawJson || rawJson.length === 0) {
          setUploadError('Data pada file tidak terdeteksi setelah baris judul.');
          return;
        }

        const activeRtFallback = rtId || defaultRtId;
        const parsedList: FarmerData[] = [];

        rawJson.forEach((row, idx) => {
          const parsed = parseRowAuto(row, idx, activeRtFallback, selectedType);
          if (parsed) {
            parsedList.push(parsed);
          }
        });

        if (parsedList.length === 0) {
          setUploadError(`Tidak ada data yang valid ditemukan pada file. Pastikan terdapat kolom "Nama KRT" atau "Nama".`);
        } else {
          setParsedPreviewFarmers(parsedList);
        }
      } catch (err: any) {
        console.error('Error parsing file:', err);
        setUploadError('Format file tidak dapat diproses. Pastikan menggunakan format file Excel (.xlsx) atau CSV (.csv).');
      }
    };

    reader.onerror = () => {
      setUploadError('Terjadi kesalahan saat membaca file dari komputer Anda.');
    };

    reader.readAsArrayBuffer(file);
  };

  // Helper function to query case-insensitive row values with 2-pass matching
  const getRowValue = (row: Record<string, any>, ...keys: string[]) => {
    if (!row) return '';
    const rowKeys = Object.keys(row);

    // Pass 1: Exact match (case insensitive, trimmed)
    for (const k of keys) {
      const kNorm = k.trim().toLowerCase();
      for (const rKey of rowKeys) {
        if (rKey.trim().toLowerCase() === kNorm) {
          return row[rKey];
        }
      }
    }

    // Pass 2: Partial match (contains keyword)
    for (const k of keys) {
      const kNorm = k.trim().toLowerCase();
      if (!kNorm) continue;
      for (const rKey of rowKeys) {
        const rNorm = rKey.trim().toLowerCase();
        if (!rNorm || rNorm.startsWith('__empty')) continue;
        if (rNorm.includes(kNorm) || kNorm.includes(rNorm)) {
          return row[rKey];
        }
      }
    }

    return '';
  };

  // Helper to parse numeric values from Excel cells cleanly
  const parseOptionalNumber = (val: any): number | undefined => {
    if (val === '' || val === null || val === undefined) return undefined;
    const str = String(val).trim();
    if (str === '') return undefined;
    const num = Number(str.replace(',', '.'));
    return isNaN(num) ? undefined : num;
  };

  // Standardize RT ID to canonical format (e.g. "RT 01", "RT 02", etc.)
  const normalizeRtId = (val: any, fallbackRt: string): string => {
    if (val === undefined || val === null || val === '') return fallbackRt;
    const str = String(val).trim();
    if (!str) return fallbackRt;

    // Search for digits in the RT string (e.g. "RT 2", "2", "02", "RT.2", "RT 02")
    const digitsMatch = str.match(/\d+/);
    if (digitsMatch) {
      const num = parseInt(digitsMatch[0], 10);
      if (!isNaN(num) && num > 0 && num <= 99) {
        return `RT ${num < 10 ? '0' + num : num}`;
      }
    }

    return fallbackRt;
  };

  // Smart Auto-Parser that inspects row content to choose Sapi vs Alpukat
  const parseRowAuto = (row: Record<string, any>, index: number, fallbackRt: string, defaultType: 'alpukat' | 'sapi'): FarmerData | null => {
    const rowStr = JSON.stringify(row).toLowerCase();
    
    // Check if row explicitly belongs to Sapi/Livestock
    const isSapi = rowStr.includes('sapi') || 
      rowStr.includes('jantan') || 
      rowStr.includes('betina') || 
      rowStr.includes('pedet') || 
      rowStr.includes('populasi') || 
      rowStr.includes('peternak') || 
      rowStr.includes('pakan') || 
      rowStr.includes('konsentrat') || 
      rowStr.includes('rumput') ||
      (defaultType === 'sapi' && !rowStr.includes('pohon') && !rowStr.includes('alpukat'));

    if (isSapi) {
      const resSapi = parseSapiRow(row, index, fallbackRt);
      if (resSapi) return resSapi;
      return parseAlpukatRow(row, index, fallbackRt);
    } else {
      const resAlpukat = parseAlpukatRow(row, index, fallbackRt);
      if (resAlpukat) return resAlpukat;
      return parseSapiRow(row, index, fallbackRt);
    }
  };

  // Parser specific to Petani Alpukat
  const parseAlpukatRow = (row: Record<string, any>, index: number, fallbackRt: string): FarmerData | null => {
    const nama = String(getRowValue(row, 'Nama KRT', 'Nama', 'Nama Kepala Rumah Tangga', 'Nama Lengkap', 'Nama Petani', 'Nama Peternak', 'KRT', 'Petani')).trim();
    if (!nama) return null;

    const rawRt = getRowValue(row, 'Wilayah RT', 'RT', 'rtId', 'Wilayah', 'RT / Dusun', 'Lokasi RT', 'Dusun', 'No RT');
    const rtIdFound = normalizeRtId(rawRt, fallbackRt);

    const nik = String(getRowValue(row, 'NIK', 'No NIK', 'Nomor NIK', 'NIK KRT')).trim();
    const telepon = String(getRowValue(row, 'No Telepon/WA', 'Telepon', 'No HP', 'WhatsApp', 'Kontak', 'No WA', 'HP')).trim();

    const varietasDetail = String(getRowValue(row, 'Jenis Varietas Detail', 'Jenis Varietas', 'Varietas Detail', 'Nama Varietas', 'Varietas', 'Komoditas', 'Jenis Alpukat')).trim();
    const rawVarietas = String(getRowValue(row, 'Varietas (Unggul/Lokal)', 'Varietas', 'Jenis', 'Kategori Varietas')).trim();
    let varietasType: 'Unggul' | 'Lokal' | undefined = undefined;
    if (rawVarietas) {
      varietasType = rawVarietas.toLowerCase().includes('lokal') ? 'Lokal' : 'Unggul';
    }

    const jumlahPohon = parseOptionalNumber(getRowValue(row, 'Jumlah Pohon', 'Pohon', 'Populasi Pohon', 'Jumlah Pohon (btg)', 'Jml Pohon', 'Total Pohon'));
    const tahunPertamaMenanam = parseOptionalNumber(getRowValue(row, 'Tahun Pertama Menanam', 'Tahun Menanam', 'Tahun Tanam', 'Tahun'));
    const faseTanaman = String(getRowValue(row, 'Fase Tanaman', 'Fase', 'Status Tanaman')).trim();
    const rataRataProduksiPerPohon = parseOptionalNumber(getRowValue(row, 'Rata-Rata Produksi (kg/pohon)', 'Produksi Per Pohon', 'Rata Rata Produksi', 'Produksi (kg/pohon)'));
    const jumlahPanen = parseOptionalNumber(getRowValue(row, 'Jumlah Panen (kali/thn)', 'Jumlah Panen', 'Kali Panen', 'Panen/Tahun'));
    const rawVolume = parseOptionalNumber(getRowValue(row, 'Volume Dijual (kg)', 'Volume Dijual', 'Volume Panen', 'Volume (kg)', 'Total Hasil (kg)'));
    const volumeDijual = rawVolume !== undefined ? rawVolume : (
      (jumlahPohon !== undefined && rataRataProduksiPerPohon !== undefined) ? (jumlahPohon * rataRataProduksiPerPohon) : undefined
    );
    const hargaJualRataRata = parseOptionalNumber(getRowValue(row, 'Harga Jual (Rp/kg)', 'Harga Jual', 'Harga', 'Harga/kg'));

    const rawKemitraan = String(getRowValue(row, 'Status Kemitraan', 'Kemitraan', 'Status', 'Kelompok Tani')).trim();
    let statusKemitraan: FarmerData['statusKemitraan'] = 'Kelompok Tani Mekar Sari';
    if (rawKemitraan) {
      if (rawKemitraan.toLowerCase().includes('bumdes')) {
        statusKemitraan = 'BUMDes Tlogo Makmur';
      } else if (rawKemitraan.toLowerCase().includes('mandiri')) {
        statusKemitraan = 'Mandiri';
      }
    }

    const rtInfo = effectiveRTList.find(r => r.id === rtIdFound) || effectiveRTList[0];

    const luasLahanHa = jumlahPohon !== undefined ? parseFloat((jumlahPohon / 80).toFixed(1)) : undefined;

    let estimasiProduksi = '-';
    if (volumeDijual !== undefined && hargaJualRataRata !== undefined) {
      estimasiProduksi = `${volumeDijual.toLocaleString('id-ID')} Kg Dijual @ Rp ${hargaJualRataRata.toLocaleString('id-ID')}/Kg`;
    } else if (volumeDijual !== undefined) {
      estimasiProduksi = `${volumeDijual.toLocaleString('id-ID')} Kg`;
    } else if (hargaJualRataRata !== undefined) {
      estimasiProduksi = `@ Rp ${hargaJualRataRata.toLocaleString('id-ID')}/Kg`;
    }

    return {
      id: `f-alpukat-excel-${Date.now()}-${index}-${Math.random().toString(36).substring(2, 6)}`,
      rtId: rtIdFound,
      tipe: 'alpukat',
      namaKrt: nama,
      nama,
      nik: nik || undefined,
      telepon: telepon || undefined,
      kategori: 'Petani Alpukat',
      varietasDetail: varietasDetail ? (varietasType ? `${varietasDetail} (${varietasType})` : varietasDetail) : (varietasType ? `Alpukat (${varietasType})` : '-'),
      jumlahPohon,
      tahunPertamaMenanam,
      varietas: varietasType,
      faseTanaman: faseTanaman || undefined,
      rataRataProduksiPerPohon,
      jumlahPanen,
      volumeDijual,
      hargaJualRataRata,
      luasLahanHa,
      estimasiProduksi,
      alamatDusun: `${rtInfo.dusun}, ${rtIdFound}`,
      statusKemitraan,
      tanggalInput: new Date().toISOString().split('T')[0]
    };
  };

  // Parser specific to Peternak Sapi
  const parseSapiRow = (row: Record<string, any>, index: number, fallbackRt: string): FarmerData | null => {
    const nama = String(getRowValue(row, 'Nama KRT', 'Nama', 'Nama Kepala Rumah Tangga', 'Nama Lengkap', 'Nama Peternak', 'KRT', 'Peternak')).trim();
    if (!nama) return null;

    const rawRt = getRowValue(row, 'Wilayah RT', 'RT', 'rtId', 'Wilayah', 'RT / Dusun', 'Lokasi RT', 'Dusun', 'No RT');
    const rtIdFound = normalizeRtId(rawRt, fallbackRt);

    const nik = String(getRowValue(row, 'NIK', 'No NIK', 'Nomor NIK', 'NIK KRT')).trim();
    const telepon = String(getRowValue(row, 'No Telepon/WA', 'Telepon', 'No HP', 'WhatsApp', 'Kontak', 'No WA', 'HP')).trim();

    const jenisSapi = String(getRowValue(row, 'Jenis Sapi', 'Ras Sapi', 'Jenis Ternak', 'Sapi')).trim();
    const jantan = parseOptionalNumber(getRowValue(row, 'Jumlah Jantan (ekor)', 'Jumlah Jantan', 'Jantan', 'Sapi Jantan', 'Jml Jantan'));
    const betina = parseOptionalNumber(getRowValue(row, 'Jumlah Betina (ekor)', 'Jumlah Betina', 'Betina', 'Sapi Betina', 'Jml Betina'));
    const anakSapi = parseOptionalNumber(getRowValue(row, 'Jumlah Anak Sapi/Pedet (ekor)', 'Jumlah Anak Sapi', 'Anak Sapi', 'Pedet', 'Anak', 'Jml Pedet'));
    
    const rawPopulasi = parseOptionalNumber(getRowValue(row, 'Total Populasi Sapi', 'Populasi Sapi', 'Populasi', 'Jumlah Sapi', 'Total Sapi'));
    const populasiSapiEkor = rawPopulasi !== undefined ? rawPopulasi : (
      (jantan !== undefined || betina !== undefined || anakSapi !== undefined)
        ? ((jantan || 0) + (betina || 0) + (anakSapi || 0))
        : undefined
    );

    const jenisPakan = String(getRowValue(row, 'Jenis Pakan Utama', 'Jenis Pakan', 'Pakan', 'Pakan Utama')).trim();
    const konsentratPerEkor = parseOptionalNumber(getRowValue(row, 'Konsentrat (kg/ekor/hari)', 'Konsentrat', 'Konsentrat (kg)'));
    const rumputPerEkor = parseOptionalNumber(getRowValue(row, 'Rumput (kg/ekor/hari)', 'Rumput', 'Rumput (kg)', 'Hijauan'));
    const pakanLainnyaPerEkor = parseOptionalNumber(getRowValue(row, 'Pakan Lainnya (kg/ekor/hari)', 'Pakan Lainnya', 'Pakan Lain'));
    const kelahiran = parseOptionalNumber(getRowValue(row, 'Kelahiran (ekor/thn)', 'Kelahiran', 'Angka Kelahiran'));
    const kematian = parseOptionalNumber(getRowValue(row, 'Kematian (ekor/thn)', 'Kematian', 'Angka Kematian'));

    const rawKemitraan = String(getRowValue(row, 'Status Kemitraan', 'Kemitraan', 'Status')).trim();
    let statusKemitraan: FarmerData['statusKemitraan'] = 'BUMDes Tlogo Makmur';
    if (rawKemitraan) {
      if (rawKemitraan.toLowerCase().includes('mekar')) {
        statusKemitraan = 'Kelompok Tani Mekar Sari';
      } else if (rawKemitraan.toLowerCase().includes('mandiri')) {
        statusKemitraan = 'Mandiri';
      }
    }

    const rtInfo = effectiveRTList.find(r => r.id === rtIdFound) || effectiveRTList[0];

    let estimasiProduksi = '-';
    if (populasiSapiEkor !== undefined || jantan !== undefined || betina !== undefined || anakSapi !== undefined) {
      const popTotal = populasiSapiEkor !== undefined ? populasiSapiEkor : ((jantan || 0) + (betina || 0) + (anakSapi || 0));
      const parts = [];
      if (jantan !== undefined) parts.push(`${jantan} Jantan`);
      if (betina !== undefined) parts.push(`${betina} Betina`);
      if (anakSapi !== undefined) parts.push(`${anakSapi} Pedet`);
      estimasiProduksi = `${popTotal} Ekor${parts.length > 0 ? ' (' + parts.join(', ') + ')' : ''}`;
    }

    return {
      id: `f-sapi-excel-${Date.now()}-${index}-${Math.random().toString(36).substring(2, 6)}`,
      rtId: rtIdFound,
      tipe: 'sapi',
      namaKrt: nama,
      nama,
      nik: nik || undefined,
      telepon: telepon || undefined,
      kategori: 'Peternak Sapi',
      varietasDetail: jenisSapi || '-',
      jantan,
      betina,
      anakSapi,
      populasiSapiEkor,
      jenisSapi: jenisSapi || undefined,
      jenisPakan: jenisPakan || undefined,
      konsentratPerEkor,
      rumputPerEkor,
      pakanLainnyaPerEkor,
      kelahiran,
      kematian,
      estimasiProduksi,
      alamatDusun: `${rtInfo.dusun}, ${rtIdFound}`,
      statusKemitraan,
      tanggalInput: new Date().toISOString().split('T')[0]
    };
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

  // --- Confirm Import Parsed Excel Data ---
  const handleConfirmBatchImport = () => {
    if (parsedPreviewFarmers.length === 0) return;

    if (onImportFarmers) {
      onImportFarmers(parsedPreviewFarmers);
    } else {
      parsedPreviewFarmers.forEach(f => onAddFarmer(f));
    }

    setSubmittedCount(parsedPreviewFarmers.length);
    setSubmitted(true);
  };

  const handleRemovePreviewRow = (id: string) => {
    setParsedPreviewFarmers(prev => prev.filter(f => f.id !== id));
  };

  // --- Download Dedicated Templates ---
  const handleDownloadDedicatedTemplate = (format: 'xlsx' | 'csv') => {
    if (selectedType === 'alpukat') {
      const sampleAlpukat = [
        {
          "Wilayah RT": "RT 01",
          "Nama KRT": "Sukamto Budi",
          "NIK": "3310011204650001",
          "No Telepon/WA": "081390811101",
          "Jenis Varietas Detail": "Alpukat Mentega Miki",
          "Varietas (Unggul/Lokal)": "Unggul",
          "Jumlah Pohon": 65,
          "Tahun Pertama Menanam": 2019,
          "Fase Tanaman": "Produksi (Tanaman Menghasilkan)",
          "Rata-Rata Produksi (kg/pohon)": 35,
          "Jumlah Panen (kali/thn)": 2,
          "Volume Dijual (kg)": 2200,
          "Harga Jual (Rp/kg)": 25000,
          "Status Kemitraan": "Kelompok Tani Mekar Sari"
        },
        {
          "Wilayah RT": "RT 02",
          "Nama KRT": "Gimanto",
          "NIK": "3310011111780005",
          "No Telepon/WA": "082133008811",
          "Jenis Varietas Detail": "Alpukat Pluwang",
          "Varietas (Unggul/Lokal)": "Unggul",
          "Jumlah Pohon": 110,
          "Tahun Pertama Menanam": 2018,
          "Fase Tanaman": "Produksi (Tanaman Menghasilkan)",
          "Rata-Rata Produksi (kg/pohon)": 40,
          "Jumlah Panen (kali/thn)": 2,
          "Volume Dijual (kg)": 4200,
          "Harga Jual (Rp/kg)": 26000,
          "Status Kemitraan": "Kelompok Tani Mekar Sari"
        },
        {
          "Wilayah RT": "RT 03",
          "Nama KRT": "Martono",
          "NIK": "3310010905820002",
          "No Telepon/WA": "085722449900",
          "Jenis Varietas Detail": "Alpukat Lokal Watu",
          "Varietas (Unggul/Lokal)": "Lokal",
          "Jumlah Pohon": 40,
          "Tahun Pertama Menanam": 2021,
          "Fase Tanaman": "Produksi (Tanaman Menghasilkan)",
          "Rata-Rata Produksi (kg/pohon)": 25,
          "Jumlah Panen (kali/thn)": 1,
          "Volume Dijual (kg)": 950,
          "Harga Jual (Rp/kg)": 22000,
          "Status Kemitraan": "BUMDes Tlogo Makmur"
        }
      ];

      const worksheet = XLSX.utils.json_to_sheet(sampleAlpukat);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Template Petani Alpukat");

      if (format === 'xlsx') {
        XLSX.writeFile(workbook, "Template_Petani_Alpukat_Tlogowatu.xlsx");
      } else {
        XLSX.writeFile(workbook, "Template_Petani_Alpukat_Tlogowatu.csv", { bookType: 'csv' });
      }
    } else {
      const sampleSapi = [
        {
          "Wilayah RT": "RT 01",
          "Nama KRT": "Kuswanto",
          "NIK": "3310012508720003",
          "No Telepon/WA": "081277112299",
          "Jenis Sapi": "Sapi Perah (Holstein Friesian)",
          "Jumlah Jantan (ekor)": 2,
          "Jumlah Betina (ekor)": 8,
          "Jumlah Anak Sapi/Pedet (ekor)": 4,
          "Jenis Pakan Utama": "Hijauan Rumput Gajah & Konsentrat",
          "Konsentrat (kg/ekor/hari)": 5,
          "Rumput (kg/ekor/hari)": 25,
          "Pakan Lainnya (kg/ekor/hari)": 2,
          "Kelahiran (ekor/thn)": 3,
          "Kematian (ekor/thn)": 0,
          "Status Kemitraan": "BUMDes Tlogo Makmur"
        },
        {
          "Wilayah RT": "RT 02",
          "Nama KRT": "Wagiman",
          "NIK": "3310011503700004",
          "No Telepon/WA": "081322334455",
          "Jenis Sapi": "Sapi Potong Limousin",
          "Jumlah Jantan (ekor)": 3,
          "Jumlah Betina (ekor)": 5,
          "Jumlah Anak Sapi/Pedet (ekor)": 2,
          "Jenis Pakan Utama": "Hijauan & Ampas Tahu",
          "Konsentrat (kg/ekor/hari)": 4,
          "Rumput (kg/ekor/hari)": 30,
          "Pakan Lainnya (kg/ekor/hari)": 3,
          "Kelahiran (ekor/thn)": 2,
          "Kematian (ekor/thn)": 0,
          "Status Kemitraan": "Kelompok Tani Mekar Sari"
        },
        {
          "Wilayah RT": "RT 04",
          "Nama KRT": "Sastro Dimejo",
          "NIK": "3310010411680008",
          "No Telepon/WA": "082155667788",
          "Jenis Sapi": "Sapi Potong Simental",
          "Jumlah Jantan (ekor)": 1,
          "Jumlah Betina (ekor)": 4,
          "Jumlah Anak Sapi/Pedet (ekor)": 1,
          "Jenis Pakan Utama": "Rumput Gajah & Konsentrat",
          "Konsentrat (kg/ekor/hari)": 6,
          "Rumput (kg/ekor/hari)": 28,
          "Pakan Lainnya (kg/ekor/hari)": 1,
          "Kelahiran (ekor/thn)": 1,
          "Kematian (ekor/thn)": 0,
          "Status Kemitraan": "Mandiri"
        }
      ];

      const worksheet = XLSX.utils.json_to_sheet(sampleSapi);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Template Peternak Sapi");

      if (format === 'xlsx') {
        XLSX.writeFile(workbook, "Template_Peternak_Sapi_Tlogowatu.xlsx");
      } else {
        XLSX.writeFile(workbook, "Template_Peternak_Sapi_Tlogowatu.csv", { bookType: 'csv' });
      }
    }
  };

  const handleReset = () => {
    setSubmitted(false);
    setSubmittedCount(1);
    setNamaKrt('');
    setTelepon('');
    setNik('');
    setRtId(defaultRtId);
    setStatusKemitraan('Kelompok Tani Mekar Sari');

    // Reset Alpukat
    setJumlahPohon('');
    setTahunPertamaMenanam(2020);
    setVarietas('Unggul');
    setVarietasNamaDetail('Alpukat Mentega');
    setFaseTanaman('Produksi (Tanaman Menghasilkan)');
    setRataRataProduksiPerPohon('');
    setJumlahPanen(1);
    setVolumeDijual('');
    setHargaJualRataRata('');

    // Reset Sapi
    setJantan(2);
    setBetina(6);
    setAnakSapi(3);
    setJenisSapi('Sapi Perah (Holstein Friesian)');
    setJenisPakan('Hijauan Rumput Gajah & Konsentrat');
    setKonsentratPerEkor(5);
    setRumputPerEkor(25);
    setPakanLainnyaPerEkor(2);
    setKelahiran(2);
    setKematian(0);

    // Reset Upload
    setUploadedFileName('');
    setParsedPreviewFarmers([]);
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
            <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto shadow-md ${
              selectedType === 'alpukat' ? 'bg-[#c1ecd4] text-[#002114]' : 'bg-[#ffdcbf] text-[#2d1600]'
            }`}>
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <h2 className="text-2xl font-extrabold text-[#012d1d]">
              {submittedCount > 1
                ? `Berhasil Mengimpor ${submittedCount} Data ${selectedType === 'alpukat' ? 'Petani Alpukat' : 'Peternak Sapi'}!`
                : `Data ${selectedType === 'alpukat' ? 'Petani Alpukat' : 'Peternak Sapi'} Berhasil Tersimpan!`
              }
            </h2>

            <p className="text-xs text-[#414844] max-w-md mx-auto leading-relaxed">
              {submittedCount > 1 ? (
                <>
                  Sebanyak <span className="font-bold text-[#012d1d]">{submittedCount} entri data {selectedType === 'alpukat' ? 'Petani Alpukat' : 'Peternak Sapi'}</span> dari file Excel/CSV telah berhasil disinkronkan ke basis data agribisnis Desa Tlogowatu.
                </>
              ) : (
                <>
                  Data Kepala Rumah Tangga <span className="font-bold text-[#012d1d]">{namaKrt}</span> di wilayah <span className="font-bold text-[#1b4332]">{rtId}</span> telah tersimpan di sistem Desa Tlogowatu.
                </>
              )}
            </p>

            <div className="pt-4 flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={handleReset}
                className="bg-[#1b4332] text-white px-5 py-2.5 rounded-xl text-xs font-bold hover:bg-[#012d1d] transition-colors flex items-center justify-center gap-1.5"
              >
                <UserPlus className="w-4 h-4 text-[#c1ecd4]" />
                <span>+ Input / Upload Data Lagi</span>
              </button>

              <button
                onClick={() => { handleReset(); onClose(); }}
                className="bg-[#e8eff1] text-[#012d1d] px-5 py-2.5 rounded-xl text-xs font-bold hover:bg-[#c1ecd4] transition-colors"
              >
                Kembali ke Dashboard RT
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Modal Header */}
            <div className="space-y-2 border-b border-[#c1c8c2] pb-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#7e562e] uppercase tracking-wider flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4 text-[#1b4332]" /> System Input Data Agribisnis Desa Tlogowatu
                </span>
              </div>
              <h2 className="text-2xl font-extrabold text-[#012d1d]">Input & Import Data Kategori Agribisnis</h2>
              <p className="text-xs text-[#717973]">
                Pilih metode input: Formulir manual per KRT atau import massal sekaligus via Excel / CSV khusus tiap kategori.
              </p>

              {/* Mode Selector Tabs */}
              <div className="grid grid-cols-2 gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTabMode('manual');
                    setUploadError('');
                    setParsedPreviewFarmers([]);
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
                    setParsedPreviewFarmers([]);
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

            {/* SECTOR CATEGORY SELECTOR CARDS - DEDICATED FOR BOTH MANUAL & UPLOAD */}
            <div className="space-y-2">
              <label className="text-xs font-extrabold text-[#012d1d] uppercase tracking-wider block">
                Pilih Kategori Sektor Agribisnis *
              </label>
              <div className="grid grid-cols-2 gap-3">

                {/* Petani Alpukat Selector */}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedType('alpukat');
                    setUploadError('');
                    setParsedPreviewFarmers([]);
                    setUploadedFileName('');
                    if (fileInputRef.current) fileInputRef.current.value = '';
                  }}
                  className={`p-3.5 rounded-2xl border-2 text-left transition-all flex flex-col justify-between space-y-1 ${
                    selectedType === 'alpukat'
                      ? 'bg-[#1b4332] text-white border-[#1b4332] shadow-md ring-2 ring-[#c1ecd4]'
                      : 'bg-[#f4fafd] text-[#012d1d] border-[#c1c8c2] hover:bg-[#e8eff1]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <Sprout className={`w-5 h-5 ${selectedType === 'alpukat' ? 'text-[#c1ecd4]' : 'text-[#1b4332]'}`} />
                    {selectedType === 'alpukat' && (
                      <span className="text-[10px] bg-[#c1ecd4] text-[#002114] px-2 py-0.5 rounded-full font-extrabold uppercase">
                        Aktif
                      </span>
                    )}
                  </div>
                  <div>
                    <h3 className="font-extrabold text-xs">Sektor Petani Alpukat</h3>
                    <p className={`text-[10px] ${selectedType === 'alpukat' ? 'text-[#c1ecd4]/90' : 'text-[#717973]'}`}>
                      Format Lahan, Pohon, Varietas, Panen & Harga Jual
                    </p>
                  </div>
                </button>

                {/* Peternak Sapi Selector */}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedType('sapi');
                    setUploadError('');
                    setParsedPreviewFarmers([]);
                    setUploadedFileName('');
                    if (fileInputRef.current) fileInputRef.current.value = '';
                  }}
                  className={`p-3.5 rounded-2xl border-2 text-left transition-all flex flex-col justify-between space-y-1 ${
                    selectedType === 'sapi'
                      ? 'bg-[#7e562e] text-white border-[#7e562e] shadow-md ring-2 ring-[#fdc796]'
                      : 'bg-[#f4fafd] text-[#012d1d] border-[#c1c8c2] hover:bg-[#e8eff1]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <Beef className={`w-5 h-5 ${selectedType === 'sapi' ? 'text-[#fdc796]' : 'text-[#7e562e]'}`} />
                    {selectedType === 'sapi' && (
                      <span className="text-[10px] bg-[#fdc796] text-[#2d1600] px-2 py-0.5 rounded-full font-extrabold uppercase">
                        Aktif
                      </span>
                    )}
                  </div>
                  <div>
                    <h3 className="font-extrabold text-xs">Sektor Peternak Sapi</h3>
                    <p className={`text-[10px] ${selectedType === 'sapi' ? 'text-[#fdc796]/90' : 'text-[#717973]'}`}>
                      Format Populasi Jantan/Betina/Pedet, Jenis Sapi & Pakan
                    </p>
                  </div>
                </button>

              </div>
            </div>

            {/* TAB 1: FORM INPUT MANUAL */}
            {activeTabMode === 'manual' && (
              <form onSubmit={handleManualSubmit} className="space-y-4 text-xs pt-1">
                
                {/* Identitas KRT */}
                <div className="bg-[#f4fafd] p-4 rounded-2xl border border-[#c1c8c2] space-y-3">
                  <div className="text-xs font-bold text-[#1b4332] uppercase tracking-wider flex items-center gap-1">
                    <UserPlus className="w-4 h-4" /> Informasi Identitas & Wilayah RT
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    
                    <div className="space-y-1 sm:col-span-2">
                      <label className="font-bold text-[#012d1d] block">
                        Nama Kepala Rumah Tangga (KRT) *
                      </label>
                      <input
                        type="text"
                        required
                        value={namaKrt}
                        onChange={(e) => setNamaKrt(e.target.value)}
                        placeholder="Masukkan nama lengkap KRT"
                        className="w-full p-2.5 rounded-xl bg-white border border-[#c1c8c2] focus:outline-none focus:border-[#1b4332] text-sm text-[#012d1d] font-semibold"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-[#012d1d] block">Pilih Wilayah RT *</label>
                      <select
                        value={rtId}
                        onChange={(e) => setRtId(e.target.value)}
                        className="w-full p-2.5 rounded-xl bg-white border border-[#c1c8c2] font-semibold text-[#012d1d]"
                      >
                        {effectiveRTList.map(rt => (
                          <option key={rt.id} value={rt.id}>{rt.id} - {rt.dusun}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-[#012d1d] block">Nomor Telepon / WhatsApp</label>
                      <input
                        type="tel"
                        value={telepon}
                        onChange={(e) => setTelepon(e.target.value)}
                        placeholder="081234567890"
                        className="w-full p-2.5 rounded-xl bg-white border border-[#c1c8c2] focus:outline-none focus:border-[#1b4332]"
                      />
                    </div>

                  </div>
                </div>

                {/* Alpukat manual fields */}
                {selectedType === 'alpukat' && (
                  <div className="space-y-3 border-t border-[#c1c8c2] pt-3">
                    <div className="flex items-center gap-2 text-xs font-extrabold text-[#1b4332]">
                      <Sprout className="w-4 h-4 text-[#1b4332]" />
                      <span>Detail Tanaman Alpukat</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="font-bold text-[#012d1d] block">Jumlah Pohon *</label>
                        <input
                          type="number"
                          required
                          min="1"
                          value={jumlahPohon}
                          onChange={(e) => setJumlahPohon(e.target.value === '' ? '' : parseInt(e.target.value))}
                          className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2] font-bold text-[#012d1d]"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="font-bold text-[#012d1d] block">Tahun Pertama Menanam *</label>
                        <input
                          type="number"
                          required
                          min="1980"
                          max="2026"
                          value={tahunPertamaMenanam}
                          onChange={(e) => setTahunPertamaMenanam(e.target.value === '' ? '' : parseInt(e.target.value))}
                          className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2] font-bold text-[#012d1d]"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="font-bold text-[#012d1d] block">Varietas (Lokal / Unggul) *</label>
                        <div className="grid grid-cols-2 gap-2">
                          {(['Unggul', 'Lokal'] as const).map(v => (
                            <button
                              key={v}
                              type="button"
                              onClick={() => setVarietas(v)}
                              className={`p-2 rounded-xl font-bold border text-center ${
                                varietas === v ? 'bg-[#1b4332] text-white border-[#1b4332]' : 'bg-[#f4fafd] border-[#c1c8c2]'
                              }`}
                            >
                              {v}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="font-bold text-[#012d1d] block">Nama Klon / Jenis Varietas</label>
                        <input
                          type="text"
                          value={varietasNamaDetail}
                          onChange={(e) => setVarietasNamaDetail(e.target.value)}
                          placeholder="Alpukat Mentega Miki"
                          className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2]"
                        />
                      </div>

                      <div className="space-y-1 sm:col-span-2">
                        <label className="font-bold text-[#012d1d] block">Fase Tanaman *</label>
                        <select
                          value={faseTanaman}
                          onChange={(e) => setFaseTanaman(e.target.value)}
                          className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2] font-semibold text-[#012d1d]"
                        >
                          <option value="Belum Menghasilkan (TBM - Usia < 3 Tahun)">Belum Menghasilkan (TBM - Usia &lt; 3 Tahun)</option>
                          <option value="Produksi (Tanaman Menghasilkan)">Produksi (Tanaman Menghasilkan)</option>
                          <option value="Tanaman Tua / Peremajaan (Replanting)">Tanaman Tua / Peremajaan (Replanting)</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="font-bold text-[#012d1d] block">Produksi Per Pohon (kg/pohon) *</label>
                        <input
                          type="number"
                          required
                          min="0"
                          step="0.5"
                          value={rataRataProduksiPerPohon}
                          onChange={(e) => setRataRataProduksiPerPohon(e.target.value === '' ? '' : parseFloat(e.target.value))}
                          className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2] font-bold"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="font-bold text-[#012d1d] block">Volume Dijual (Kg) *</label>
                        <input
                          type="number"
                          required
                          min="0"
                          value={volumeDijual}
                          onChange={(e) => setVolumeDijual(e.target.value === '' ? '' : parseInt(e.target.value))}
                          className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2] font-bold"
                        />
                      </div>

                      <div className="space-y-1 sm:col-span-2">
                        <label className="font-bold text-[#012d1d] block">Harga Jual Rata-Rata (Rp/Kg) *</label>
                        <input
                          type="number"
                          required
                          min="0"
                          step="500"
                          value={hargaJualRataRata}
                          onChange={(e) => setHargaJualRataRata(e.target.value === '' ? '' : parseInt(e.target.value))}
                          className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2] font-bold text-[#1b4332]"
                        />
                      </div>

                    </div>
                  </div>
                )}

                {/* Sapi manual fields */}
                {selectedType === 'sapi' && (
                  <div className="space-y-3 border-t border-[#c1c8c2] pt-3">
                    <div className="flex items-center gap-2 text-xs font-extrabold text-[#7e562e]">
                      <Beef className="w-4 h-4 text-[#7e562e]" />
                      <span>Detail Ternak Sapi</span>
                    </div>

                    <div className="bg-[#ffdcbf]/30 p-3 rounded-xl border border-[#fdc796] space-y-2">
                      <label className="font-extrabold text-[#2d1600] block text-xs">
                        Populasi Ternak (Ekor):
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <label className="text-[10px] font-bold block">Jantan</label>
                          <input
                            type="number"
                            required
                            min="0"
                            value={jantan}
                            onChange={(e) => setJantan(e.target.value === '' ? '' : parseInt(e.target.value))}
                            className="w-full p-1.5 rounded-lg bg-white border border-[#c1c8c2] text-center font-bold"
                          />
                        </div>

                        <div>
                          <label className="text-[10px] font-bold block">Betina</label>
                          <input
                            type="number"
                            required
                            min="0"
                            value={betina}
                            onChange={(e) => setBetina(e.target.value === '' ? '' : parseInt(e.target.value))}
                            className="w-full p-1.5 rounded-lg bg-white border border-[#c1c8c2] text-center font-bold"
                          />
                        </div>

                        <div>
                          <label className="text-[10px] font-bold block">Pedet (Anak)</label>
                          <input
                            type="number"
                            required
                            min="0"
                            value={anakSapi}
                            onChange={(e) => setAnakSapi(e.target.value === '' ? '' : parseInt(e.target.value))}
                            className="w-full p-1.5 rounded-lg bg-white border border-[#c1c8c2] text-center font-bold"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="font-bold text-[#012d1d] block">Jenis Sapi *</label>
                        <select
                          value={jenisSapi}
                          onChange={(e) => setJenisSapi(e.target.value)}
                          className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2] font-semibold text-[#012d1d]"
                        >
                          <option value="Sapi Perah (Holstein Friesian / FH)">Sapi Perah (Holstein Friesian / FH)</option>
                          <option value="Sapi Potong Limousin">Sapi Potong Limousin</option>
                          <option value="Sapi Potong Simental">Sapi Potong Simental</option>
                          <option value="Sapi PO / Jawa Kebumen">Sapi PO / Jawa Kebumen</option>
                          <option value="Sapi Cross / Campuran">Sapi Cross / Campuran</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="font-bold text-[#012d1d] block">Jenis Pakan Utama *</label>
                        <input
                          type="text"
                          required
                          value={jenisPakan}
                          onChange={(e) => setJenisPakan(e.target.value)}
                          placeholder="Rumput Gajah & Konsentrat"
                          className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2]"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="font-bold text-[#012d1d] block">Konsentrat (kg/ekor/hari) *</label>
                        <input
                          type="number"
                          required
                          min="0"
                          step="0.5"
                          value={konsentratPerEkor}
                          onChange={(e) => setKonsentratPerEkor(e.target.value === '' ? '' : parseFloat(e.target.value))}
                          className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2] font-bold"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="font-bold text-[#012d1d] block">Rumput (kg/ekor/hari) *</label>
                        <input
                          type="number"
                          required
                          min="0"
                          step="1"
                          value={rumputPerEkor}
                          onChange={(e) => setRumputPerEkor(e.target.value === '' ? '' : parseFloat(e.target.value))}
                          className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2] font-bold"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Status Kemitraan */}
                <div className="space-y-1 border-t border-[#c1c8c2] pt-3">
                  <label className="font-bold text-[#012d1d] block">Status Kemitraan *</label>
                  <select
                    value={statusKemitraan}
                    onChange={(e) => setStatusKemitraan(e.target.value as FarmerData['statusKemitraan'])}
                    className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2] font-semibold text-[#012d1d]"
                  >
                    <option value="Kelompok Tani Mekar Sari">Kelompok Tani Mekar Sari</option>
                    <option value="BUMDes Tlogo Makmur">BUMDes Tlogo Makmur</option>
                    <option value="Mandiri">Mandiri / Perorangan</option>
                  </select>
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
                    className={`px-6 py-2.5 rounded-xl font-bold text-white flex items-center gap-1.5 shadow transition-all ${
                      selectedType === 'alpukat'
                        ? 'bg-[#1b4332] hover:bg-[#012d1d]'
                        : 'bg-[#7e562e] hover:bg-[#5c3e21]'
                    }`}
                  >
                    <UserPlus className="w-4 h-4 text-white" />
                    <span>Simpan Data {selectedType === 'alpukat' ? 'Petani Alpukat' : 'Peternak Sapi'}</span>
                  </button>
                </div>

              </form>
            )}

            {/* TAB 2: UPLOAD FILE EXCEL / CSV DEDICATED PER CATEGORY */}
            {activeTabMode === 'upload' && (
              <div className="space-y-5 text-xs pt-1">
                
                {/* Dedicated Category Banner & Download Template Box */}
                <div className={`p-4 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 transition-colors ${
                  selectedType === 'alpukat'
                    ? 'bg-[#c1ecd4]/20 border-[#1b4332]'
                    : 'bg-[#ffdcbf]/30 border-[#7e562e]'
                }`}>
                  <div className="space-y-1">
                    <div className="font-extrabold text-[#012d1d] flex items-center gap-1.5 text-sm">
                      <FileSpreadsheet className={`w-4 h-4 ${selectedType === 'alpukat' ? 'text-[#1b4332]' : 'text-[#7e562e]'}`} />
                      <span>
                        Unduh Template Excel / CSV Khusus Khusus {selectedType === 'alpukat' ? 'Petani Alpukat' : 'Peternak Sapi'}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#414844]">
                      {selectedType === 'alpukat'
                        ? 'Format kolom: Wilayah RT, Nama KRT, NIK, Telepon, Jenis Varietas, Pohon, Tahun Tanam, Fase, Produksi, Volume, Harga & Kemitraan.'
                        : 'Format kolom: Wilayah RT, Nama KRT, NIK, Telepon, Jenis Sapi, Jantan, Betina, Pedet, Jenis Pakan, Konsentrat, Rumput, Kelahiran & Kemitraan.'
                      }
                    </p>
                  </div>

                  <div className="flex gap-2 w-full sm:w-auto shrink-0">
                    <button
                      type="button"
                      onClick={() => handleDownloadDedicatedTemplate('xlsx')}
                      className={`flex-1 sm:flex-initial text-white px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow ${
                        selectedType === 'alpukat'
                          ? 'bg-[#1b4332] hover:bg-[#012d1d]'
                          : 'bg-[#7e562e] hover:bg-[#5c3e21]'
                      }`}
                    >
                      <Download className="w-4 h-4 text-white" />
                      <span>Download Excel (.xlsx)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDownloadDedicatedTemplate('csv')}
                      className="flex-1 sm:flex-initial bg-white text-[#012d1d] px-3.5 py-2.5 rounded-xl text-xs font-bold hover:bg-[#c1ecd4] transition-colors flex items-center justify-center gap-1.5 border border-[#c1c8c2] shadow-sm"
                    >
                      <FileText className="w-4 h-4 text-[#1b4332]" />
                      <span>CSV (.csv)</span>
                    </button>
                  </div>
                </div>

                {/* Drag and drop upload zone */}
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-2xl p-6 sm:p-8 text-center cursor-pointer transition-all flex flex-col items-center justify-center space-y-3 ${
                    isDragging
                      ? 'border-[#1b4332] bg-[#c1ecd4]/30 scale-[0.99]'
                      : uploadedFileName
                      ? selectedType === 'alpukat' ? 'border-[#1b4332] bg-[#c1ecd4]/15' : 'border-[#7e562e] bg-[#ffdcbf]/20'
                      : 'border-[#c1c8c2] bg-[#f8faf8] hover:bg-[#f4fafd] hover:border-[#1b4332]'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".xlsx, .xls, .csv"
                    onChange={handleFileChange}
                    className="hidden"
                  />

                  <div className={`w-14 h-14 rounded-full flex items-center justify-center shadow-inner ${
                    selectedType === 'alpukat' ? 'bg-[#c1ecd4] text-[#002114]' : 'bg-[#ffdcbf] text-[#2d1600]'
                  }`}>
                    <Upload className="w-7 h-7" />
                  </div>

                  {uploadedFileName ? (
                    <div className="space-y-1">
                      <p className="font-extrabold text-sm text-[#012d1d] flex items-center justify-center gap-1.5">
                        <FileSpreadsheet className="w-4 h-4 text-[#1b4332]" />
                        <span>{uploadedFileName}</span>
                      </p>
                      <p className="text-[11px] text-[#1b4332] font-bold">
                        Klik atau seret file lain jika ingin mengganti
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <p className="font-extrabold text-sm text-[#012d1d]">
                        Unggah File Excel / CSV Data {selectedType === 'alpukat' ? 'Petani Alpukat' : 'Peternak Sapi'}
                      </p>
                      <p className="text-xs text-[#717973]">
                        Tarik file ke sini atau <span className="text-[#1b4332] underline font-bold">Pilih File (.xlsx / .csv)</span>
                      </p>
                    </div>
                  )}
                </div>

                {/* Error Banner */}
                {uploadError && (
                  <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
                    <span>{uploadError}</span>
                  </div>
                )}

                {/* PREVIEW TABLE OF PARSED DATA */}
                {parsedPreviewFarmers.length > 0 && (
                  <div className="space-y-3 border-t border-[#c1c8c2] pt-4 animate-in fade-in duration-200">
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-extrabold ${
                          selectedType === 'alpukat' ? 'bg-[#c1ecd4] text-[#002114]' : 'bg-[#ffdcbf] text-[#2d1600]'
                        }`}>
                          {parsedPreviewFarmers.length} Record Terdeteksi
                        </span>
                        <h4 className="font-extrabold text-sm text-[#012d1d]">
                          Pratinjau Hasil Impor ({selectedType === 'alpukat' ? 'Petani Alpukat' : 'Peternak Sapi'})
                        </h4>
                      </div>

                      <button
                        type="button"
                        onClick={() => setParsedPreviewFarmers([])}
                        className="text-red-600 text-xs font-bold hover:underline"
                      >
                        Bersihkan
                      </button>
                    </div>

                    <div className="overflow-x-auto border border-[#c1c8c2] rounded-2xl max-h-60 overflow-y-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-[#f4fafd] text-[#012d1d] font-extrabold uppercase text-[10px] sticky top-0 border-b border-[#c1c8c2]">
                          <tr>
                            <th className="p-2.5">Nama KRT & NIK</th>
                            <th className="p-2.5">Wilayah RT</th>
                            {selectedType === 'alpukat' ? (
                              <>
                                <th className="p-2.5">Varietas & Fase</th>
                                <th className="p-2.5">Populasi Pohon</th>
                                <th className="p-2.5">Estimasi Produksi & Harga</th>
                              </>
                            ) : (
                              <>
                                <th className="p-2.5">Jenis Sapi</th>
                                <th className="p-2.5">Jantan / Betina / Pedet</th>
                                <th className="p-2.5">Detail Pakan</th>
                              </>
                            )}
                            <th className="p-2.5">Status Kemitraan</th>
                            <th className="p-2.5 text-center">Batal</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#c1c8c2]/50">
                          {parsedPreviewFarmers.map((f) => (
                            <tr key={f.id} className="hover:bg-gray-50">
                              <td className="p-2.5 font-bold text-[#012d1d]">
                                <div>{f.namaKrt}</div>
                                <div className="text-[10px] text-[#717973] font-mono font-normal">NIK: {f.nik || '-'}</div>
                              </td>

                              <td className="p-2.5">
                                <select
                                  value={f.rtId}
                                  onChange={(e) => {
                                    const newRt = e.target.value;
                                    const rtInfo = effectiveRTList.find(r => r.id === newRt) || effectiveRTList[0];
                                    setParsedPreviewFarmers(prev => prev.map(item => item.id === f.id ? { ...item, rtId: newRt, alamatDusun: `${rtInfo.dusun}, ${newRt}` } : item));
                                  }}
                                  className="bg-white border border-[#c1c8c2] text-[#1b4332] font-extrabold text-xs px-2 py-1 rounded-lg focus:ring-2 focus:ring-[#1b4332] cursor-pointer"
                                >
                                  {effectiveRTList.map(rt => (
                                    <option key={rt.id} value={rt.id}>{rt.id}</option>
                                  ))}
                                </select>
                              </td>

                              {selectedType === 'alpukat' ? (
                                <>
                                  <td className="p-2.5">
                                    <div className="font-bold text-[#012d1d]">{f.varietasDetail || '-'}</div>
                                    <div className="text-[10px] text-[#717973]">{f.faseTanaman || '-'}</div>
                                  </td>

                                  <td className="p-2.5 font-bold text-[#1b4332]">
                                    {f.jumlahPohon !== undefined ? `${f.jumlahPohon} Pohon ${f.tahunPertamaMenanam ? '(Tanam: ' + f.tahunPertamaMenanam + ')' : ''}` : '-'}
                                  </td>

                                  <td className="p-2.5 font-semibold text-[#012d1d]">
                                    <div>{f.volumeDijual !== undefined ? `${f.volumeDijual.toLocaleString('id-ID')} Kg` : '-'}</div>
                                    <div className="text-[10px] text-emerald-800 font-bold">
                                      {f.hargaJualRataRata !== undefined ? `Rp ${f.hargaJualRataRata.toLocaleString('id-ID')}/Kg` : '-'}
                                    </div>
                                  </td>
                                </>
                              ) : (
                                <>
                                  <td className="p-2.5 font-bold text-[#7e562e]">
                                    {f.jenisSapi || '-'}
                                  </td>

                                  <td className="p-2.5 font-bold text-[#012d1d]">
                                    <div>Total: {f.populasiSapiEkor !== undefined ? `${f.populasiSapiEkor} Ekor` : '-'}</div>
                                    <div className="text-[10px] text-[#717973] font-normal">
                                      {(f.jantan !== undefined || f.betina !== undefined || f.anakSapi !== undefined)
                                        ? `${f.jantan ?? '-'} J • ${f.betina ?? '-'} B • ${f.anakSapi ?? '-'} Pedet`
                                        : '-'}
                                    </div>
                                  </td>

                                  <td className="p-2.5 text-[11px]">
                                    <div className="font-semibold text-[#012d1d]">{f.jenisPakan || '-'}</div>
                                    <div className="text-[10px] text-[#717973]">
                                      {(f.konsentratPerEkor !== undefined || f.rumputPerEkor !== undefined)
                                        ? `Konsentrat: ${f.konsentratPerEkor ?? '-'}kg • Rumput: ${f.rumputPerEkor ?? '-'}kg`
                                        : '-'}
                                    </div>
                                  </td>
                                </>
                              )}

                              <td className="p-2.5">
                                <span className="bg-[#f4fafd] border border-[#c1c8c2] px-2 py-0.5 rounded text-[10px] font-bold text-[#012d1d]">
                                  {f.statusKemitraan}
                                </span>
                              </td>

                              <td className="p-2.5 text-center">
                                <button
                                  type="button"
                                  onClick={() => handleRemovePreviewRow(f.id)}
                                  className="text-red-500 hover:text-red-700 p-1"
                                  title="Hapus Baris Ini"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="pt-2 flex justify-end gap-3">
                      <button
                        type="button"
                        onClick={onClose}
                        className="bg-[#e8eff1] text-[#012d1d] px-4 py-2.5 rounded-xl font-bold hover:bg-gray-200 transition-colors"
                      >
                        Batal
                      </button>
                      <button
                        type="button"
                        onClick={handleConfirmBatchImport}
                        className={`px-6 py-2.5 rounded-xl font-extrabold text-white flex items-center gap-2 shadow-md transition-all ${
                          selectedType === 'alpukat'
                            ? 'bg-[#1b4332] hover:bg-[#012d1d]'
                            : 'bg-[#7e562e] hover:bg-[#5c3e21]'
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4 text-white" />
                        <span>Impor Masuk {parsedPreviewFarmers.length} Data {selectedType === 'alpukat' ? 'Petani Alpukat' : 'Peternak Sapi'} Sekarang</span>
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
