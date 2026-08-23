import React, { useState, useEffect, useRef } from 'react';
import { RTData, FarmerData } from '../types';
import { LIST_RT_DATA } from '../data/villageData';
import { Sprout, Beef, Users, Phone, MapPin, Award, Calendar, Milk, ShieldCheck, UserPlus, Search, Trash2, Filter, BarChart3, PieChart as PieChartIcon, TrendingUp, FileSpreadsheet, Lock, Plus, Edit3, CheckSquare, Square, Check, Camera } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, AreaChart, Area, Legend } from 'recharts';
import { EditRTStatistikModal } from './EditRTStatistikModal';
import { calculateRTStats, normalizeRTData } from '../utils/commodityCalculator';
import { ConfirmDialogModal } from './ConfirmDialogModal';

interface DetailDataRTViewProps {
  selectedRTId: string;
  onSelectRTId: (rtId: string) => void;
  farmersList: FarmerData[];
  onOpenInputPetani: (defaultRtId?: string, initialMode?: 'manual' | 'upload') => void;
  onDeleteFarmer: (farmerId: string) => void;
  onDeleteFarmers?: (farmerIds: string[]) => void;
  isAdminLoggedIn?: boolean;
  rtList?: RTData[];
  onOpenAddRT?: () => void;
  onDeleteRT?: (rtId: string) => void;
  onUpdateRT?: (updatedRT: RTData) => void;
}

export const DetailDataRTView: React.FC<DetailDataRTViewProps> = ({
  selectedRTId,
  onSelectRTId,
  farmersList,
  onOpenInputPetani,
  onDeleteFarmer,
  onDeleteFarmers,
  isAdminLoggedIn = false,
  rtList,
  onOpenAddRT,
  onDeleteRT,
  onUpdateRT
}) => {
  const [farmerFilter, setFarmerFilter] = useState<'Semua' | 'Petani Alpukat' | 'Peternak Sapi' | 'Petani & Peternak'>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [isEditRTModalOpen, setIsEditRTModalOpen] = useState(false);
  const [selectedFarmerIds, setSelectedFarmerIds] = useState<string[]>([]);
  const selectAllCheckboxRef = useRef<HTMLInputElement>(null);

  // State for Custom Confirmation Modal (iframe-safe)
  const [confirmModalConfig, setConfirmModalConfig] = useState<{
    isOpen: boolean;
    title?: string;
    message: string;
    confirmText?: string;
    isDanger?: boolean;
    onConfirm: () => void;
  }>({
    isOpen: false,
    message: '',
    onConfirm: () => {}
  });

  const effectiveRTList = rtList && rtList.length > 0 ? rtList : LIST_RT_DATA;
  const currentRT: RTData = normalizeRTData(effectiveRTList.find(r => r.id === selectedRTId) || effectiveRTList[0]);
  const programKerjaList = Array.isArray(currentRT.programKerja) ? currentRT.programKerja : [];

  // Filter farmers for current RT (with flexible matching for "RT 02", "RT 2", "02", etc.)
  const rtFarmers = farmersList.filter(f => {
    if (!f) return false;
    const fRt = String(f.rtId || '').trim().toLowerCase();
    const targetRt = String(currentRT.id || '').trim().toLowerCase();
    if (fRt === targetRt) return true;

    const fNum = fRt.replace(/[^0-9]/g, '');
    const tNum = targetRt.replace(/[^0-9]/g, '');
    return fNum !== '' && tNum !== '' && fNum === tNum;
  });

  const filteredFarmers = rtFarmers.filter(farmer => {
    const matchesCategory = farmerFilter === 'Semua' || farmer.kategori === farmerFilter;
    const matchesQuery = searchQuery === '' || 
      String(farmer.nama || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      String(farmer.namaKrt || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      String(farmer.varietasDetail || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      String(farmer.statusKemitraan || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesQuery;
  });

  // Clean up selected IDs if filters or farmer list changes
  useEffect(() => {
    const currentValidIds = new Set(filteredFarmers.map(f => f.id));
    setSelectedFarmerIds(prev => prev.filter(id => currentValidIds.has(id)));
  }, [selectedRTId, farmerFilter, searchQuery, farmersList]);

  const isAllSelected = filteredFarmers.length > 0 && filteredFarmers.every(f => selectedFarmerIds.includes(f.id));
  const isSomeSelected = filteredFarmers.some(f => selectedFarmerIds.includes(f.id)) && !isAllSelected;

  useEffect(() => {
    if (selectAllCheckboxRef.current) {
      selectAllCheckboxRef.current.indeterminate = isSomeSelected;
    }
  }, [isSomeSelected]);

  const handleToggleSelectAll = () => {
    if (isAllSelected) {
      const filteredSet = new Set(filteredFarmers.map(f => f.id));
      setSelectedFarmerIds(prev => prev.filter(id => !filteredSet.has(id)));
    } else {
      const filteredSet = new Set(filteredFarmers.map(f => f.id));
      setSelectedFarmerIds(prev => Array.from(new Set([...prev, ...filteredSet])));
    }
  };

  const handleToggleSelectOne = (id: string) => {
    setSelectedFarmerIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleDeleteSelected = () => {
    if (selectedFarmerIds.length === 0) return;
    
    setConfirmModalConfig({
      isOpen: true,
      title: 'Hapus Multiple Data Petani',
      message: `Apakah Anda yakin ingin menghapus ${selectedFarmerIds.length} data petani yang dicentang di ${currentRT.id}?`,
      confirmText: `Ya, Hapus (${selectedFarmerIds.length}) Data`,
      isDanger: true,
      onConfirm: () => {
        if (onDeleteFarmers) {
          onDeleteFarmers(selectedFarmerIds);
        } else {
          selectedFarmerIds.forEach(id => onDeleteFarmer(id));
        }
        setSelectedFarmerIds([]);
      }
    });
  };

  // Calculate REAL dynamic statistics directly from inputted farmer records and RT base data
  const rtStats = calculateRTStats(currentRT, farmersList);
  const displayPetaniAlpukat = rtStats.petaniAlpukat;
  const displayPeternakSapi = rtStats.peternakSapi;
  const displayPopulasiSapi = rtStats.populasiSapi;
  const displayLuasLahanAlpukat = rtStats.luasLahanAlpukat;
  const displayProduksiAlpukatBulanan = rtStats.produksiAlpukatBulanan;
  const displayProduksiSusuHarian = rtStats.produksiSusuHarian;

  // Chart 1 Data: Comparison Bar Chart for RT
  const commodityComparisonData = [
    { name: 'Petani Alpukat', jumlah: displayPetaniAlpukat, color: '#1b4332' },
    { name: 'Peternak Sapi', jumlah: displayPeternakSapi, color: '#7e562e' },
    { name: 'Populasi Sapi (Ekor)', jumlah: displayPopulasiSapi, color: '#9c6644' },
    { name: 'Panen Alpukat', jumlah: displayProduksiAlpukatBulanan, color: '#10b981' },
    { name: 'Susu Perah (Harian/10L)', jumlah: Math.round(displayProduksiSusuHarian / 10), color: '#3b82f6' }
  ];

  // Chart 2 Data: Monthly Output Projection Area Chart (calculated dynamically based on harvest seasonality)
  const monthlyProjectionData = [
    { bulan: 'Jan', alpukatTon: Math.round(displayProduksiAlpukatBulanan * 0.7 * 10) / 10, susuLiter: Math.round(displayProduksiSusuHarian * 0.9) },
    { bulan: 'Feb', alpukatTon: Math.round(displayProduksiAlpukatBulanan * 0.8 * 10) / 10, susuLiter: Math.round(displayProduksiSusuHarian * 0.95) },
    { bulan: 'Mar', alpukatTon: Math.round(displayProduksiAlpukatBulanan * 1.0 * 10) / 10, susuLiter: Math.round(displayProduksiSusuHarian * 1.0) },
    { bulan: 'Apr', alpukatTon: Math.round(displayProduksiAlpukatBulanan * 1.2 * 10) / 10, susuLiter: Math.round(displayProduksiSusuHarian * 1.05) },
    { bulan: 'Mei', alpukatTon: Math.round(displayProduksiAlpukatBulanan * 1.5 * 10) / 10, susuLiter: Math.round(displayProduksiSusuHarian * 1.1) },
    { bulan: 'Jun', alpukatTon: Math.round(displayProduksiAlpukatBulanan * 1.4 * 10) / 10, susuLiter: Math.round(displayProduksiSusuHarian * 1.15) },
    { bulan: 'Jul', alpukatTon: Math.round(displayProduksiAlpukatBulanan * 1.3 * 10) / 10, susuLiter: Math.round(displayProduksiSusuHarian * 1.1) },
    { bulan: 'Agu', alpukatTon: Math.round(displayProduksiAlpukatBulanan * 1.1 * 10) / 10, susuLiter: Math.round(displayProduksiSusuHarian * 1.05) },
    { bulan: 'Sep', alpukatTon: Math.round(displayProduksiAlpukatBulanan * 1.2 * 10) / 10, susuLiter: Math.round(displayProduksiSusuHarian * 1.0) },
    { bulan: 'Okt', alpukatTon: Math.round(displayProduksiAlpukatBulanan * 1.3 * 10) / 10, susuLiter: Math.round(displayProduksiSusuHarian * 0.98) },
    { bulan: 'Nov', alpukatTon: Math.round(displayProduksiAlpukatBulanan * 1.1 * 10) / 10, susuLiter: Math.round(displayProduksiSusuHarian * 0.95) },
    { bulan: 'Des', alpukatTon: Math.round(displayProduksiAlpukatBulanan * 0.9 * 10) / 10, susuLiter: Math.round(displayProduksiSusuHarian * 0.92) }
  ];

  // Chart 3 Data: Donut Chart for Livelihood Category Ratio
  const categoryRatioData = [
    { name: 'Petani Alpukat', value: displayPetaniAlpukat, color: '#1b4332' },
    { name: 'Peternak Sapi', value: displayPeternakSapi, color: '#7e562e' }
  ].filter(item => item.value > 0);

  // Chart 4 Data: Partnership Distribution strictly from actual farmer records
  const kemitraanMap: Record<string, number> = {};
  rtFarmers.forEach(f => {
    const k = f.statusKemitraan || 'Mandiri';
    kemitraanMap[k] = (kemitraanMap[k] || 0) + 1;
  });
  const partnershipData = Object.entries(kemitraanMap).map(([name, jumlah]) => ({
    name,
    jumlah
  }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Fast Selector RT Bar */}
      <div className="bg-white p-4 rounded-2xl border border-[#c1c8c2] shadow-sm space-y-3">
        <div className="flex justify-between items-center text-xs font-bold text-[#717973]">
          <span className="uppercase tracking-wider flex items-center gap-1">
            <BarChart3 className="w-4 h-4 text-[#1b4332]" /> Pilih Wilayah Rukun Tetangga (RT):
          </span>
          <span className="text-[#012d1d]">Menampilkan Dashboard {currentRT.id} - {currentRT.dusun}</span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {effectiveRTList.map((rt) => {
            const isSelected = rt.id === currentRT.id;
            return (
              <button
                key={rt.id}
                onClick={() => onSelectRTId(rt.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-[#1b4332] text-white shadow'
                    : 'bg-[#f4fafd] text-[#012d1d] hover:bg-[#c1ecd4] border border-[#c1c8c2]'
                }`}
              >
                <span>{rt.id}</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded ${isSelected ? 'bg-[#7e562e] text-white' : 'bg-[#e8eff1] text-gray-600'}`}>
                  {rt.dusun.split(' ')[0]}
                </span>
              </button>
            );
          })}

          {onOpenAddRT && (
            <button
              onClick={onOpenAddRT}
              className="px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1 bg-[#c1ecd4] hover:bg-white text-[#002114] border border-[#1b4332]/30 shadow-sm shrink-0"
              title="Tambah Rukun Tetangga (RT) Baru"
            >
              <Plus className="w-3.5 h-3.5 text-[#1b4332]" />
              <span>+ Tambah RT Baru</span>
            </button>
          )}
        </div>
      </div>

      {/* RT Hero Header Banner */}
      <div className="bg-gradient-to-r from-[#1b4332] via-[#012d1d] to-[#2d1600] text-white p-6 sm:p-10 rounded-3xl shadow-lg relative overflow-hidden">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative z-10">
          
          <div className="space-y-3 max-w-xl">
            <div className="inline-flex items-center gap-2 bg-[#c1ecd4] text-[#002114] px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
              <MapPin className="w-3.5 h-3.5" />
              <span>{currentRT.dusun} • RW {currentRT.rwNumber}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold text-white leading-tight">
              Dashboard Analisis {currentRT.id}
            </h1>

            <p className="text-sm text-[#c1ecd4]">
              Visualisasi grafik populasi tani, estimasi panen bulanan, serta akses formulir input data petani mandiri di wilayah {currentRT.id}.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                onClick={() => onOpenInputPetani(currentRT.id)}
                className="bg-[#fdc796] text-[#2d1600] px-5 py-2.5 rounded-xl font-bold text-xs hover:bg-white transition-all flex items-center gap-2 shadow"
              >
                <UserPlus className="w-4 h-4 text-[#7e562e]" />
                <span>+ Input Data Petani Baru di {currentRT.id}</span>
              </button>

              <button
                onClick={() => setIsEditRTModalOpen(true)}
                className="bg-white/20 hover:bg-white text-white hover:text-[#012d1d] px-4 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center gap-1.5 shadow border border-white/30"
                title={`Edit Demografi & Total Jiwa ${currentRT.id}`}
              >
                <Edit3 className="w-4 h-4" />
                <span>Edit Demografi & Data RT</span>
              </button>

              {onDeleteRT && isAdminLoggedIn && (
                <button
                  type="button"
                  onClick={() => {
                    if (effectiveRTList.length <= 1) {
                      setConfirmModalConfig({
                        isOpen: true,
                        title: 'Tidak Dapat Menghapus RT',
                        message: 'Sistem membutuhkan minimal 1 Rukun Tetangga (RT). Anda tidak dapat menghapus RT terakhir.',
                        confirmText: 'Mengerti',
                        isDanger: false,
                        onConfirm: () => {}
                      });
                      return;
                    }
                    setConfirmModalConfig({
                      isOpen: true,
                      title: `Hapus Wilayah ${currentRT.id}`,
                      message: `Apakah Anda yakin ingin menghapus ${currentRT.id} (${currentRT.dusun})? Seluruh data RT ini akan dihapus dari daftar.`,
                      confirmText: `Ya, Hapus ${currentRT.id}`,
                      isDanger: true,
                      onConfirm: () => onDeleteRT(currentRT.id)
                    });
                  }}
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center gap-1.5 shadow border border-red-400/40"
                  title={`Hapus Wilayah ${currentRT.id}`}
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Hapus {currentRT.id}</span>
                </button>
              )}
            </div>
          </div>

          {/* Ketua RT Contact Card */}
          <div className="bg-white/10 backdrop-blur-md p-5 rounded-2xl border border-white/20 text-white flex items-center gap-4 shrink-0 max-w-sm w-full relative group">
            <div className="relative shrink-0">
              <div className="w-16 h-16 rounded-full overflow-hidden bg-[#e8eff1] border-2 border-[#fdc796] shadow-md">
                <img
                  src={
                    typeof currentRT.ketuaRT.fotoUrl === 'string'
                      ? currentRT.ketuaRT.fotoUrl
                      : (currentRT.ketuaRT.fotoUrl as any)?.url ||
                        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=300'
                  }
                  alt={currentRT.ketuaRT.nama}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=300';
                  }}
                />
              </div>
              <button
                type="button"
                onClick={() => setIsEditRTModalOpen(true)}
                className="absolute -bottom-1 -right-1 bg-[#fdc796] text-[#2d1600] p-1.5 rounded-full hover:bg-white hover:scale-110 transition-all shadow-md"
                title="Ubah Foto Profil Ketua RT"
              >
                <Camera className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-1 text-xs flex-1">
              <div className="flex items-center justify-between gap-1">
                <span className="text-[10px] text-[#fdc796] font-bold uppercase block">Ketua RT {currentRT.rtNumber}:</span>
                <button
                  type="button"
                  onClick={() => setIsEditRTModalOpen(true)}
                  className="text-[10px] text-[#c1ecd4] hover:text-white underline font-semibold flex items-center gap-1 transition-colors"
                  title="Ubah data & foto profil Ketua RT"
                >
                  <Camera className="w-3 h-3" />
                  <span>Ubah Foto</span>
                </button>
              </div>
              <h3 className="font-extrabold text-base text-white">{currentRT.ketuaRT.nama}</h3>
              <p className="text-[#c1ecd4]">Periode: {currentRT.ketuaRT.periode}</p>
              <a
                href={`https://wa.me/${String(currentRT.ketuaRT.telepon || '').replace(/[^0-9]/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 bg-[#fdc796] text-[#2d1600] px-3 py-1 rounded-lg font-bold text-[11px] hover:bg-white transition-colors mt-1 shadow-sm"
              >
                <Phone className="w-3 h-3" />
                <span>Hubungi WA ({String(currentRT.ketuaRT.telepon || '')})</span>
              </a>
            </div>
          </div>

        </div>
      </div>

      {/* Population & Agricultural Metrics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        
        <div className="bg-white p-5 rounded-2xl border border-[#c1c8c2] shadow-sm space-y-1">
          <div className="text-[11px] text-[#717973] font-semibold flex items-center gap-1">
            <Users className="w-3.5 h-3.5 text-[#012d1d]" /> Total Jiwa
          </div>
          <div className="text-2xl font-extrabold text-[#012d1d]">{currentRT.statistik.totalJiwa}</div>
          <div className="text-[10px] text-gray-500">{currentRT.statistik.jumlahKK} KK / Rumah</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#c1c8c2] shadow-sm space-y-1">
          <div className="text-[11px] text-[#717973] font-semibold flex items-center gap-1">
            <Sprout className="w-3.5 h-3.5 text-[#1b4332]" /> Petani Alpukat
          </div>
          <div className="text-2xl font-extrabold text-[#1b4332]">{displayPetaniAlpukat}</div>
          <div className="text-[10px] text-[#1b4332] font-semibold">{displayLuasLahanAlpukat} Ha Lahan Kebun</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#c1c8c2] shadow-sm space-y-1">
          <div className="text-[11px] text-[#717973] font-semibold flex items-center gap-1">
            <Beef className="w-3.5 h-3.5 text-[#7e562e]" /> Peternak Sapi
          </div>
          <div className="text-2xl font-extrabold text-[#7e562e]">{displayPeternakSapi}</div>
          <div className="text-[10px] text-[#7e562e] font-semibold">{displayPopulasiSapi} Ekor Sapi</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#c1c8c2] shadow-sm space-y-1">
          <div className="text-[11px] text-[#717973] font-semibold flex items-center gap-1">
            <Sprout className="w-3.5 h-3.5 text-[#1b4332]" /> Panen Alpukat
          </div>
          <div className="text-2xl font-extrabold text-[#012d1d]">
            {displayProduksiAlpukatBulanan.toLocaleString('id-ID')} <span className="text-xs font-normal">Hasil Panen</span>
          </div>
          <div className="text-[10px] text-gray-500">Total jumlahPanen {currentRT.id}</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#c1c8c2] shadow-sm space-y-1">
          <div className="text-[11px] text-[#717973] font-semibold flex items-center gap-1">
            <Milk className="w-3.5 h-3.5 text-[#7e562e]" /> Panen Susu
          </div>
          <div className="text-2xl font-extrabold text-[#012d1d]">{displayProduksiSusuHarian} <span className="text-xs font-normal">Liter</span></div>
          <div className="text-[10px] text-gray-500">Hasil Perah / Hari</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#c1c8c2] shadow-sm space-y-1">
          <div className="text-[11px] text-[#717973] font-semibold flex items-center gap-1">
            <Award className="w-3.5 h-3.5 text-[#7e562e]" /> Data Petani Input
          </div>
          <div className="text-2xl font-extrabold text-[#7e562e]">{rtFarmers.length} <span className="text-xs font-normal">Warga</span></div>
          <div className="text-[10px] text-gray-500">Terdaftar Terverifikasi</div>
        </div>

      </div>

      {/* SECTION CHARTS FOR THIS SPECIFIC RT (REQ 4) */}
      <div className="space-y-4">
        <div className="flex justify-between items-center border-b border-[#c1c8c2] pb-3">
          <div>
            <span className="text-xs font-bold text-[#7e562e] uppercase tracking-wider flex items-center gap-1">
              <TrendingUp className="w-4 h-4 text-[#1b4332]" /> Visualisasi Grafik Analisis Dashboard
            </span>
            <h2 className="text-2xl font-extrabold text-[#012d1d]">Statistik & Chart Komoditas {currentRT.id}</h2>
          </div>
          <span className="text-xs text-[#717973] font-semibold">Data Update Real-time</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Chart 1: Bar Chart Comparison */}
          <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-[#c1c8c2] shadow-sm space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-[#012d1d] flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-[#1b4332]" />
                <span>Ringkasan Komoditas & Populasi Tani ({currentRT.id})</span>
              </h3>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={commodityComparisonData}>
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                  <YAxis />
                  <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
                  <Bar dataKey="jumlah" radius={[8, 8, 0, 0]}>
                    {commodityComparisonData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="text-[11px] text-[#717973] italic">
              * Grafik menampilkan jumlah petani terdata, populasi ternak sapi, serta estimasi volume panen bulanan di wilayah {currentRT.id}.
            </p>
          </div>

          {/* Chart 2: Donut Chart - Sector Ratio */}
          <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-[#c1c8c2] shadow-sm space-y-4 flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#012d1d] flex items-center gap-2">
                <PieChartIcon className="w-4 h-4 text-[#7e562e]" />
                <span>Persentase Mata Pencaharian Usaha ({currentRT.id})</span>
              </h3>

              <div className="h-52 w-full mt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryRatioData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={75}
                      paddingAngle={4}
                      label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                    >
                      {categoryRatioData.map((entry, index) => (
                        <Cell key={`pie-cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center text-[10px] pt-2 border-t border-[#c1c8c2]/50">
              {categoryRatioData.map(c => (
                <div key={c.name} className="space-y-0.5">
                  <span className="font-bold block" style={{ color: c.color }}>{c.name}</span>
                  <span className="text-[#414844] font-semibold">{c.value} Orang</span>
                </div>
              ))}
            </div>
          </div>

          {/* Chart 3: Monthly Projection Area Chart */}
          <div className="lg:col-span-12 bg-white p-6 rounded-3xl border border-[#c1c8c2] shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2">
              <h3 className="text-sm font-bold text-[#012d1d] flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#10b981]" />
                <span>Proyeksi Tren Produksi Panen Alpukat & Susu Perah Bulanan ({currentRT.id})</span>
              </h3>
              <div className="flex items-center gap-4 text-xs font-semibold text-[#717973]">
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-[#10b981]" /> Alpukat (Ton)
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-[#3b82f6]" /> Susu (Liter/10)
                </span>
              </div>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyProjectionData}>
                  <XAxis dataKey="bulan" tick={{ fontSize: 11 }} />
                  <YAxis />
                  <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
                  <Area type="monotone" dataKey="alpukatTon" name="Panen Alpukat (Ton)" stroke="#10b981" fill="#10b981" fillOpacity={0.25} />
                  <Area type="monotone" dataKey="susuLiter" name="Susu Murni (Liter/10)" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.15} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>
      </div>

      {/* SECTION FARMER DATA INPUT & TABLE MANAGEMENT (REQ 3) */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#c1c8c2] shadow-sm space-y-6">
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[#c1c8c2] pb-4">
          <div>
            <span className="text-xs font-bold text-[#7e562e] uppercase tracking-wider flex items-center gap-1">
              <ShieldCheck className="w-4 h-4" /> Akses Pendataan Warga Tani RT
            </span>
            <h2 className="text-2xl font-extrabold text-[#012d1d] mt-0.5">Daftar Petani & Peternak Terdaftar ({currentRT.id})</h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => onOpenInputPetani(currentRT.id, 'manual')}
              className="bg-[#1b4332] text-white px-4 py-2.5 rounded-xl font-bold text-xs hover:bg-[#012d1d] flex items-center gap-2 shadow transition-all shrink-0"
            >
              <UserPlus className="w-4 h-4 text-[#c1ecd4]" />
              <span>+ Input Form Manual</span>
            </button>

            <button
              onClick={() => onOpenInputPetani(currentRT.id, 'upload')}
              className="bg-[#7e562e] text-white px-4 py-2.5 rounded-xl font-bold text-xs hover:bg-[#5c3e21] flex items-center gap-2 shadow transition-all shrink-0"
            >
              <FileSpreadsheet className="w-4 h-4 text-[#fdc796]" />
              <span>Upload Excel / CSV</span>
            </button>
          </div>
        </div>

        {/* Batch Selection Action Bar */}
        {selectedFarmerIds.length > 0 && (
          <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3 animate-in fade-in duration-200 shadow-sm">
            <div className="flex items-center gap-2">
              <span className="bg-red-600 text-white font-extrabold text-xs px-3 py-1 rounded-full flex items-center gap-1.5 shadow-sm">
                <CheckSquare className="w-3.5 h-3.5" />
                {selectedFarmerIds.length} Data Petani Terpilih
              </span>
              <span className="text-xs text-red-900 font-semibold hidden sm:inline">
                Siap untuk dihapus secara bersamaan (pilihan aktif di {currentRT.id})
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedFarmerIds([])}
                className="text-[#717973] hover:text-[#012d1d] font-extrabold text-xs px-3 py-1.5 rounded-xl hover:bg-gray-200/60 transition-colors"
              >
                Batal Pilih
              </button>

              <button
                type="button"
                onClick={handleDeleteSelected}
                className="bg-red-600 hover:bg-red-700 active:scale-95 text-white font-extrabold text-xs px-4 py-2 rounded-xl transition-all shadow flex items-center gap-1.5"
              >
                <Trash2 className="w-4 h-4" />
                <span>Hapus ({selectedFarmerIds.length}) Data Dicentang</span>
              </button>
            </div>
          </div>
        )}

        {/* Filter Controls & Search */}
        <div className="flex flex-col sm:flex-row justify-between gap-3">
          
          {/* Category Tabs */}
          <div className="flex items-center gap-1 bg-[#f4fafd] p-1 rounded-xl border border-[#c1c8c2] overflow-x-auto text-xs font-bold">
            {(['Semua', 'Petani Alpukat', 'Peternak Sapi', 'Petani & Peternak'] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setFarmerFilter(cat)}
                className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all ${
                  farmerFilter === cat
                    ? 'bg-[#1b4332] text-white shadow-sm'
                    : 'text-[#414844] hover:bg-[#e8eff1]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#717973] absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama, varietas, kemitraan..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-[#f4fafd] border border-[#c1c8c2] focus:outline-none focus:border-[#1b4332] text-[#012d1d]"
            />
          </div>

        </div>

        {/* Farmers Table */}
        <div className="overflow-x-auto rounded-2xl border border-[#c1c8c2]">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f4fafd] text-[#012d1d] font-extrabold uppercase tracking-wider text-[10px] border-b border-[#c1c8c2]">
              <tr>
                <th className="p-3 w-10 text-center">
                  <input
                    type="checkbox"
                    checked={isAllSelected}
                    ref={selectAllCheckboxRef}
                    onChange={handleToggleSelectAll}
                    className="w-4 h-4 rounded text-[#1b4332] focus:ring-[#1b4332] cursor-pointer accent-[#1b4332]"
                    title={isAllSelected ? "Batal pilih semua" : "Pilih semua data petani"}
                  />
                </th>
                <th className="p-3">Nama KRT & Kontak</th>
                <th className="p-3">Kategori Sektor</th>
                <th className="p-3">Spesifikasi Komoditas & Varietas</th>
                <th className="p-3">Rincian Populasi / Pohon</th>
                <th className="p-3">Detail Produksi & Pakan</th>
                <th className="p-3">Status Kemitraan</th>
                <th className="p-3 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#c1c8c2]/60">
              {filteredFarmers.length > 0 ? (
                filteredFarmers.map((farmer) => {
                  const isAlpukat = farmer.tipe === 'alpukat' || farmer.kategori === 'Petani Alpukat';
                  const isSapi = farmer.tipe === 'sapi' || farmer.kategori === 'Peternak Sapi';
                  const isSelected = selectedFarmerIds.includes(farmer.id);

                  return (
                    <tr
                      key={farmer.id}
                      className={`transition-colors ${
                        isSelected
                          ? 'bg-amber-50/80 hover:bg-amber-100/80 border-l-4 border-l-amber-600'
                          : 'hover:bg-[#f4fafd]'
                      }`}
                    >
                      {/* Checkbox Select */}
                      <td className="p-3 text-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleSelectOne(farmer.id)}
                          className="w-4 h-4 rounded text-[#1b4332] focus:ring-[#1b4332] cursor-pointer accent-[#1b4332]"
                          title={isSelected ? "Batal pilih" : "Pilih data petani"}
                        />
                      </td>

                      {/* Nama KRT & Kontak */}
                      <td className="p-3 font-bold text-[#012d1d]">
                        <div className="text-sm font-extrabold">{farmer.namaKrt || farmer.nama}</div>
                        <div className="text-[10px] text-[#717973] font-mono font-normal">NIK: {farmer.nik || '-'}</div>
                        {farmer.telepon ? (
                          <a
                            href={`https://wa.me/${String(farmer.telepon).replace(/[^0-9]/g, '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[#1b4332] text-[11px] font-bold hover:underline mt-0.5"
                          >
                            <Phone className="w-3 h-3 text-[#1b4332]" />
                            <span>{farmer.telepon}</span>
                          </a>
                        ) : (
                          <div className="text-[11px] text-[#717973] mt-0.5">-</div>
                        )}
                      </td>

                      {/* Kategori Sektor */}
                      <td className="p-3">
                        <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-extrabold ${
                          isAlpukat ? 'bg-[#c1ecd4] text-[#002114]' :
                          isSapi ? 'bg-[#ffdcbf] text-[#2d1600]' : 'bg-[#e8eff1] text-[#012d1d]'
                        }`}>
                          {farmer.kategori}
                        </span>
                        <div className="text-[10px] text-[#717973] font-semibold mt-1">
                          Input: {farmer.tanggalInput || '2024-07-01'}
                        </div>
                      </td>

                      {/* Spesifikasi Komoditas & Varietas */}
                      <td className="p-3">
                        <div className="font-extrabold text-[#012d1d]">
                          {farmer.varietasDetail || farmer.jenisSapi || '-'}
                        </div>
                        {isAlpukat && farmer.varietas && (
                          <div className="text-[10px] text-[#1b4332] font-bold">
                            Varietas: <span className="underline">{farmer.varietas}</span>
                            {farmer.tahunPertamaMenanam && ` • Menanam: ${farmer.tahunPertamaMenanam}`}
                          </div>
                        )}
                        {isAlpukat && farmer.faseTanaman && (
                          <div className="text-[10px] text-[#717973]">
                            Fase: {farmer.faseTanaman}
                          </div>
                        )}
                        {isSapi && farmer.jenisSapi && (
                          <div className="text-[10px] text-[#7e562e] font-bold">
                            Jenis: {farmer.jenisSapi}
                          </div>
                        )}
                      </td>

                      {/* Rincian Populasi / Pohon */}
                      <td className="p-3 font-semibold text-[#012d1d]">
                        {isAlpukat && (
                          farmer.jumlahPohon !== undefined ? (
                            <div className="space-y-0.5">
                              <div className="font-bold text-[#1b4332]">{farmer.jumlahPohon} Pohon Alpukat</div>
                              {farmer.luasLahanHa ? <div className="text-[10px] text-[#717973]">Luas Lahan: {farmer.luasLahanHa} Ha</div> : null}
                            </div>
                          ) : '-'
                        )}

                        {isSapi && (
                          (farmer.populasiSapiEkor !== undefined || farmer.jantan !== undefined || farmer.betina !== undefined || farmer.anakSapi !== undefined) ? (
                            <div className="space-y-0.5 text-[11px]">
                              <div className="font-bold text-[#7e562e]">
                                Total: {farmer.populasiSapiEkor !== undefined ? farmer.populasiSapiEkor : ((farmer.jantan||0) + (farmer.betina||0) + (farmer.anakSapi||0))} Ekor Sapi
                              </div>
                              <div className="text-[10px] text-[#414844]">
                                Jantan: {farmer.jantan ?? '-'} • Betina: {farmer.betina ?? '-'} • Pedet: {farmer.anakSapi ?? '-'}
                              </div>
                              {(farmer.kelahiran !== undefined || farmer.kematian !== undefined) && (
                                <div className="text-[10px] text-emerald-700 font-semibold">
                                  Lahir: {farmer.kelahiran ?? '-'} ekor • Mati: {farmer.kematian ?? '-'} ekor
                                </div>
                              )}
                            </div>
                          ) : '-'
                        )}

                        {!isAlpukat && !isSapi && '-'}
                      </td>

                      {/* Detail Produksi & Pakan */}
                      <td className="p-3">
                        {isAlpukat && (
                          (farmer.volumeDijual !== undefined || farmer.rataRataProduksiPerPohon !== undefined || farmer.hargaJualRataRata !== undefined || (farmer.estimasiProduksi && farmer.estimasiProduksi !== '-')) ? (
                            <div className="space-y-0.5 text-[11px]">
                              <div className="font-bold text-[#1b4332]">
                                {farmer.volumeDijual !== undefined ? `${farmer.volumeDijual.toLocaleString('id-ID')} Kg Dijual` : (farmer.estimasiProduksi || '-')}
                              </div>
                              {farmer.rataRataProduksiPerPohon !== undefined && (
                                <div className="text-[10px] text-[#414844]">
                                  Rata-rata: {farmer.rataRataProduksiPerPohon} Kg/pohon • {farmer.jumlahPanen || 1}x panen/thn
                                </div>
                              )}
                              {farmer.hargaJualRataRata !== undefined && (
                                <div className="text-[10px] text-emerald-800 font-bold">
                                  Harga: Rp {farmer.hargaJualRataRata.toLocaleString('id-ID')} / Kg
                                </div>
                              )}
                            </div>
                          ) : '-'
                        )}

                        {isSapi && (
                          (farmer.jenisPakan || farmer.konsentratPerEkor !== undefined || farmer.rumputPerEkor !== undefined || farmer.pakanLainnyaPerEkor !== undefined) ? (
                            <div className="space-y-0.5 text-[11px]">
                              {farmer.jenisPakan && (
                                <div className="font-bold text-[#7e562e]">
                                  Pakan: {farmer.jenisPakan}
                                </div>
                              )}
                              {(farmer.konsentratPerEkor !== undefined || farmer.rumputPerEkor !== undefined) && (
                                <div className="text-[10px] text-[#414844]">
                                  Konsentrat: {farmer.konsentratPerEkor ?? '-'} kg/ekor • Rumput: {farmer.rumputPerEkor ?? '-'} kg/ekor
                                </div>
                              )}
                              {farmer.pakanLainnyaPerEkor !== undefined && (
                                <div className="text-[10px] text-[#717973]">
                                  Pakan Lain: {farmer.pakanLainnyaPerEkor} kg/ekor
                                </div>
                              )}
                            </div>
                          ) : '-'
                        )}
                      </td>

                      {/* Status Kemitraan */}
                      <td className="p-3">
                        <span className="bg-[#f4fafd] border border-[#c1c8c2] px-2.5 py-1 rounded-xl text-[10px] font-bold text-[#012d1d] block text-center">
                          {farmer.statusKemitraan}
                        </span>
                      </td>

                      {/* Aksi */}
                      <td className="p-3 text-center">
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmModalConfig({
                              isOpen: true,
                              title: 'Hapus Data Petani',
                              message: `Apakah Anda yakin ingin menghapus data petani ${farmer.namaKrt || farmer.nama} (${farmer.rtId})?`,
                              confirmText: 'Ya, Hapus Petani',
                              isDanger: true,
                              onConfirm: () => onDeleteFarmer(farmer.id)
                            });
                          }}
                          className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                          title="Hapus Data Petani"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-[#717973] space-y-2">
                    <p className="font-semibold text-sm text-[#012d1d]">Belum ada data terdaftar di {currentRT.id} sesuai kriteria pencarian.</p>
                    <p className="text-xs">Klik tombol di bawah untuk menambahkan data petani baru di RT ini.</p>
                    <div className="mt-2 flex items-center justify-center gap-2">
                      <button
                        onClick={() => onOpenInputPetani(currentRT.id, 'manual')}
                        className="inline-flex items-center gap-1.5 bg-[#1b4332] text-white px-4 py-2 rounded-xl font-bold text-xs hover:bg-[#012d1d]"
                      >
                        <UserPlus className="w-3.5 h-3.5 text-[#c1ecd4]" />
                        <span>Input Form Manual</span>
                      </button>

                      <button
                        onClick={() => onOpenInputPetani(currentRT.id, 'upload')}
                        className="inline-flex items-center gap-1.5 bg-[#7e562e] text-white px-4 py-2 rounded-xl font-bold text-xs hover:bg-[#5c3e21]"
                      >
                        <FileSpreadsheet className="w-3.5 h-3.5 text-[#fdc796]" />
                        <span>Upload File Excel / CSV</span>
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>

      {/* Program Kerja Grid */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#c1c8c2] shadow-sm space-y-4">
        <div className="flex justify-between items-center border-b border-[#c1c8c2] pb-3">
          <h3 className="text-lg font-bold text-[#012d1d] flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[#1b4332]" />
            <span>Program Kerja Fisik & Pembangunan di {currentRT.id}</span>
          </h3>
          <span className="text-xs text-[#717973] font-semibold">{programKerjaList.length} Kegiatan Aktif</span>
        </div>

        {programKerjaList.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {programKerjaList.map((program, idx) => (
              <div key={idx} className="bg-[#f4fafd] p-4 rounded-2xl border border-[#c1c8c2]/80 space-y-2">
                <div className="flex justify-between items-start gap-2">
                  <h4 className="font-bold text-sm text-[#012d1d]">{program?.judul || 'Program Kerja'}</h4>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold shrink-0 ${
                    program?.status === 'Sedang Berjalan' ? 'bg-[#c1ecd4] text-[#002114]' :
                    program?.status === 'Selesai' ? 'bg-blue-100 text-blue-900' : 'bg-amber-100 text-amber-900'
                  }`}>
                    {program?.status || 'Sedang Berjalan'}
                  </span>
                </div>
                <p className="text-xs text-[#414844] leading-relaxed">{program?.deskripsi || '-'}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-xs text-[#717973] p-5 text-center bg-[#f4fafd] rounded-2xl border border-[#c1c8c2]/50">
            Belum ada agenda program kerja fisik yang dicatat untuk wilayah {currentRT.id}.
          </div>
        )}
      </div>

      {/* Edit RT Statistik Modal */}
      {isEditRTModalOpen && (
        <EditRTStatistikModal
          isOpen={isEditRTModalOpen}
          onClose={() => setIsEditRTModalOpen(false)}
          rtData={currentRT}
          onSaveRT={(updatedRT) => {
            if (onUpdateRT) {
              onUpdateRT(updatedRT);
            }
          }}
        />
      )}

      {/* Custom Confirmation Modal (iframe-safe) */}
      <ConfirmDialogModal
        isOpen={confirmModalConfig.isOpen}
        title={confirmModalConfig.title}
        message={confirmModalConfig.message}
        confirmText={confirmModalConfig.confirmText}
        isDanger={confirmModalConfig.isDanger}
        onConfirm={confirmModalConfig.onConfirm}
        onClose={() => setConfirmModalConfig(prev => ({ ...prev, isOpen: false }))}
      />

    </div>
  );
};
