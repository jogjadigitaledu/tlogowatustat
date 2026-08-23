import React from 'react';
import { ActiveTab, NewsArticle, WebsiteSettings, RTData, FarmerData } from '../types';
import { DEFAULT_WEBSITE_SETTINGS, LIST_RT_DATA } from '../data/villageData';
import { Sprout, Beef, Users, ArrowRight, Award, CheckCircle2, ChevronRight, UserPlus, BarChart3, Settings, ShieldCheck, Milk, TrendingUp, Sparkles, Newspaper, Plus } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { calculateVillageTotals } from '../utils/commodityCalculator';
import { sortNewsByLatest } from '../utils/newsUtils';
import { PapanInformasiSlide } from './PapanInformasiSlide';

interface BerandaViewProps {
  setActiveTab: (tab: ActiveTab) => void;
  onSelectNews: (news: NewsArticle) => void;
  onOpenInputPetani?: () => void;
  websiteSettings?: WebsiteSettings;
  isAdminLoggedIn?: boolean;
  onOpenEditWebsiteSettings?: (tab?: 'logo' | 'hero-bg' | 'hero-text' | 'sambutan' | 'potensi-sapi' | 'footer') => void;
  onOpenAddNews?: () => void;
  rtList?: RTData[];
  farmersList?: FarmerData[];
  newsList?: NewsArticle[];
}

export const BerandaView: React.FC<BerandaViewProps> = ({
  setActiveTab,
  onSelectNews,
  onOpenInputPetani,
  websiteSettings,
  isAdminLoggedIn = false,
  onOpenEditWebsiteSettings,
  onOpenAddNews,
  rtList,
  farmersList,
  newsList = []
}) => {
  const settings = websiteSettings || DEFAULT_WEBSITE_SETTINGS;
  const effectiveRTList = rtList && rtList.length > 0 ? rtList : LIST_RT_DATA;
  const villageTotals = calculateVillageTotals(effectiveRTList, farmersList || []);
  const latestNews = sortNewsByLatest(newsList).slice(0, 3);

  // Prepare chart data per RT for village overview
  const rtCommodityChartData = villageTotals.calculatedRTs.map(rt => ({
    rtId: rt.id,
    alpukatTon: rt.statistik?.produksiAlpukatBulanan || 0,
    susuLiter: rt.statistik?.produksiSusuHarian || 0,
    populasiSapi: rt.statistik?.populasiSapi || 0,
    petaniCount: rt.statistik?.petaniAlpukat || 0
  }));

  return (
    <div className="space-y-16 pb-16">
      
      {/* Hero Section */}
      <section className="relative min-h-[620px] lg:min-h-[680px] w-full overflow-hidden bg-gray-900 text-white flex items-center">
        {/* Full Image Banner with 100% Clarity */}
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-100 scale-100 transition-all duration-1000 ease-out"
          style={{ backgroundImage: `url('${settings.heroBackgroundImageUrl}')` }}
        />
        
        {/* Minimal soft neutral scrim for text readability */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/45 via-50% to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-80" />

        {/* Quick Admin Settings Trigger overlay on Hero banner */}
        {onOpenEditWebsiteSettings && (
          <div className="absolute top-4 sm:top-6 right-4 sm:right-6 z-20">
            <button
              onClick={() => onOpenEditWebsiteSettings('hero-bg')}
              className="bg-black/70 hover:bg-black/90 text-[#c1ecd4] hover:text-white border border-white/30 backdrop-blur-md px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs font-extrabold flex items-center gap-2 shadow-2xl transition-all hover:scale-105"
              title="Kelola Logo, Banner, Sambutan & Footer Website"
            >
              <Settings className="w-4 h-4 text-[#fdc796]" />
              <span>Edit Banner & Website</span>
            </button>
          </div>
        )}

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full">
          <div className="max-w-2xl space-y-6">
            
            <div className="inline-flex items-center gap-2 bg-[#fdc796] text-[#2d1600] px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider shadow-sm">
              <Award className="w-4 h-4 text-[#7e562e]" />
              <span>{settings.heroBadgeText}</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-tight tracking-tight drop-shadow-md">
              {settings.heroTitle}
            </h1>

            <p className="text-lg sm:text-xl text-[#c1ecd4] font-medium leading-relaxed drop-shadow-sm">
              {settings.heroSubtitle}
            </p>

            <div className="flex flex-wrap gap-4 pt-2">
              <button
                onClick={() => setActiveTab('detail-rt')}
                className="bg-[#c1ecd4] text-[#002114] px-7 py-3.5 rounded-xl font-bold text-base flex items-center gap-2 hover:bg-white hover:scale-105 transition-all shadow-xl"
              >
                <BarChart3 className="w-5 h-5" />
                <span>Dashboard & Chart Data RT</span>
                <ArrowRight className="w-5 h-5" />
              </button>

              {onOpenInputPetani && (
                <button
                  onClick={onOpenInputPetani}
                  className="bg-black/30 backdrop-blur-md border border-white/30 text-white px-7 py-3.5 rounded-xl font-bold text-base hover:bg-white/20 transition-all flex items-center gap-2 shadow-lg"
                >
                  <UserPlus className="w-5 h-5 text-[#fdc796]" />
                  <span>Input Data Petani RT</span>
                </button>
              )}
            </div>

            {/* Sub Highlights (Derived directly or customizable) */}
            <div className="pt-6 grid grid-cols-2 sm:grid-cols-3 gap-4 border-t border-white/20 text-xs sm:text-sm font-semibold text-[#c1ecd4]">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#fdc796]" />
                <span>{villageTotals.totalLuasLahanAlpukat > 0 ? `${villageTotals.totalLuasLahanAlpukat} Ha Lahan Alpukat` : (settings.heroHighlights?.highlight1 || 'Sentra Kebun Alpukat')}</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#fdc796]" />
                <span>{villageTotals.totalPopulasiSapi > 0 ? `${villageTotals.totalPopulasiSapi.toLocaleString('id-ID')} Ekor Sapi` : (settings.heroHighlights?.highlight2 || 'Peternakan Sapi')}</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#fdc796]" />
                <span>{settings.heroHighlights?.highlight3 || 'BUMDes Olahan Susu'}</span>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Statistics Overview (100% Dynamic calculations from Database) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 sm:gap-6">
          
          <div className="bg-white p-5 rounded-2xl border border-[#c1c8c2] shadow-sm hover:shadow-md transition-all text-center group">
            <div className="w-12 h-12 bg-[#c1ecd4] text-[#012d1d] rounded-2xl flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
              <Sprout className="w-6 h-6" />
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#012d1d] mb-1">{villageTotals.totalPetaniAlpukat}</div>
            <div className="text-xs font-semibold text-[#414844]">Petani Alpukat</div>
            <div className="text-[10px] text-[#1b4332] font-bold mt-1">{villageTotals.totalLuasLahanAlpukat} Ha Lahan</div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#c1c8c2] shadow-sm hover:shadow-md transition-all text-center group">
            <div className="w-12 h-12 bg-[#ffdcbf] text-[#7e562e] rounded-2xl flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
              <Beef className="w-6 h-6" />
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#7e562e] mb-1">{villageTotals.totalPeternakSapi}</div>
            <div className="text-xs font-semibold text-[#414844]">Peternak Sapi</div>
            <div className="text-[10px] text-[#7e562e] font-bold mt-1">{villageTotals.totalPopulasiSapi} Ekor Sapi</div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#c1c8c2] shadow-sm hover:shadow-md transition-all text-center group">
            <div className="w-12 h-12 bg-[#c1ecd4] text-[#012d1d] rounded-2xl flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#012d1d] mb-1">
              {villageTotals.totalAlpukatTonBulan < 1 && villageTotals.totalAlpukatTonBulan > 0 ? (
                <>{Math.round(villageTotals.totalAlpukatTonBulan * 1000).toLocaleString('id-ID')} <span className="text-xs font-normal">Kg</span></>
              ) : (
                <>{villageTotals.totalAlpukatTonBulan} <span className="text-xs font-normal">Ton</span></>
              )}
            </div>
            <div className="text-xs font-semibold text-[#414844]">Panen Alpukat Desa</div>
            <div className="text-[10px] text-gray-500 mt-1">Total Panen Seluruh RT</div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#c1c8c2] shadow-sm hover:shadow-md transition-all text-center group">
            <div className="w-12 h-12 bg-[#ffdcbf] text-[#7e562e] rounded-2xl flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
              <Milk className="w-6 h-6" />
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#7e562e] mb-1">{villageTotals.totalSusuLiterHari.toLocaleString('id-ID')} <span className="text-xs font-normal">L</span></div>
            <div className="text-xs font-semibold text-[#414844]">Panen Susu Desa</div>
            <div className="text-[10px] text-gray-500 mt-1">Hasil Perah / Hari</div>
          </div>

          <div className="col-span-2 md:col-span-1 bg-white p-5 rounded-2xl border border-[#c1c8c2] shadow-sm hover:shadow-md transition-all text-center group">
            <div className="w-12 h-12 bg-[#e6e3d0] text-[#3d3c2f] rounded-2xl flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
              <Users className="w-6 h-6" />
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#012d1d] mb-1">{villageTotals.totalJiwa.toLocaleString('id-ID')}</div>
            <div className="text-xs font-semibold text-[#414844]">Total Warga ({effectiveRTList.length} RT)</div>
            <div className="text-[10px] text-gray-500 mt-1">{villageTotals.totalKK} KK Terdaftar</div>
          </div>

        </div>

        {/* Visual Chart Section in Beranda */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#c1c8c2] shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 border-b border-[#c1c8c2] pb-4">
            <div>
              <span className="text-xs font-bold text-[#7e562e] uppercase tracking-wider flex items-center gap-1">
                <BarChart3 className="w-4 h-4 text-[#1b4332]" /> Visual Statistik Komoditas Desa
              </span>
              <h3 className="text-xl sm:text-2xl font-extrabold text-[#012d1d]">Perbandingan Panen Alpukat & Susu Per RT</h3>
            </div>
            <button
              onClick={() => setActiveTab('detail-rt')}
              className="text-xs font-bold text-[#1b4332] bg-[#c1ecd4] hover:bg-[#1b4332] hover:text-white px-4 py-2 rounded-xl transition-all flex items-center gap-1 self-start sm:self-auto"
            >
              <span>Detail Dashboard Per RT</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={rtCommodityChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="rtId" tick={{ fontSize: 11, fill: '#012d1d', fontWeight: 'bold' }} />
                <YAxis tick={{ fontSize: 10, fill: '#717973' }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#012d1d', color: '#ffffff', borderRadius: '12px', fontSize: '12px', border: 'none' }}
                  formatter={(value: any, name: any) => {
                    if (name === 'Alpukat (Ton/Bln)') return [`${value} Ton`, name];
                    if (name === 'Susu Perah (Liter/Hari)') return [`${value} Liter`, name];
                    if (name === 'Populasi Sapi (Ekor)') return [`${value} Ekor`, name];
                    return [value, name];
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                <Bar dataKey="alpukatTon" name="Alpukat (Ton/Bln)" fill="#10b981" radius={[6, 6, 0, 0]} />
                <Bar dataKey="susuLiter" name="Susu Perah (Liter/Hari)" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                <Bar dataKey="populasiSapi" name="Populasi Sapi (Ekor)" fill="#7e562e" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Bento Grid Potensi Unggulan */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
          <div>
            <span className="text-xs font-bold text-[#7e562e] uppercase tracking-wider">Komoditas & Sektor</span>
            <h2 className="text-3xl font-extrabold text-[#012d1d] mt-1">Potensi Unggulan Tlogowatu</h2>
          </div>
          <button 
            onClick={() => setActiveTab('detail-rt')}
            className="text-[#1b4332] font-bold text-sm flex items-center gap-1 hover:text-[#012d1d] group"
          >
            <span>Buka Dashboard Analisis RT</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          
          {/* Main Feature: Alpukat Mentega Super */}
          <div className="md:col-span-8 relative overflow-hidden rounded-3xl min-h-[380px] bg-[#1b4332] text-white flex flex-col justify-end p-8 group shadow-lg">
            <div 
              className="absolute inset-0 bg-cover bg-center group-hover:scale-105 transition-transform duration-700 opacity-60"
              style={{ backgroundImage: `url('https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&q=80&w=1200')` }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#012d1d] via-[#012d1d]/40 to-transparent" />
            
            <div className="relative z-10 space-y-3">
              <span className="bg-[#c1ecd4] text-[#002114] px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider inline-block">
                Hortikultura Utama
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-white">
                Alpukat Mentega Super Tlogowatu
              </h3>
              <p className="text-sm text-[#c1ecd4] max-w-lg leading-relaxed">
                Dikenal dengan daging buah yang tebal tanpa serat, tekstur creamy lembut, dan rasa gurih alami di lereng Klaten.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-3 text-xs font-semibold">
                <span className="bg-black/40 backdrop-blur px-3 py-1.5 rounded-full border border-white/20">
                  {villageTotals.totalPetaniAlpukat} Petani Terdaftar
                </span>
                <span className="bg-black/40 backdrop-blur px-3 py-1.5 rounded-full border border-white/20">
                  {villageTotals.totalLuasLahanAlpukat} Ha Lahan Terdata
                </span>
              </div>
            </div>
          </div>

          {/* Side Feature: Peternakan Susu Murni */}
          <div className="md:col-span-4 bg-gradient-to-br from-[#7e562e] to-[#2d1600] text-white p-8 rounded-3xl flex flex-col justify-between shadow-lg">
            <div className="space-y-4">
              <span className="bg-[#ffdcbf] text-[#2d1600] px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider inline-block">
                Peternakan Perah
              </span>
              <h3 className="text-2xl font-extrabold text-white">
                Produksi Susu Murni & Keju BUMDes
              </h3>
              <p className="text-sm text-[#ffdcbf]/90 leading-relaxed">
                Pengelolaan ternak sapi perah higienis oleh warga desa dengan fasilitasi BUMDes dan pendataan akurat per RT.
              </p>
            </div>

            <div className="pt-6 border-t border-white/20 flex flex-col gap-3">
              <div className="flex items-center justify-between text-xs text-[#ffdcbf]">
                <span>Peternak Terdata:</span>
                <span className="font-bold text-white">{villageTotals.totalPeternakSapi} Peternak ({villageTotals.totalPopulasiSapi} Ekor)</span>
              </div>
              <button 
                onClick={() => setActiveTab('detail-rt')}
                className="w-full bg-[#fdc796] text-[#2d1600] py-2.5 rounded-xl font-bold text-xs hover:bg-white transition-colors flex items-center justify-center gap-1"
              >
                <span>Cek Data Peternak RT</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Bottom Feature: Papan Informasi Slide Bergambar (Bisa lebih dari 1 gambar & pop up besar) */}
          <div className="md:col-span-5 h-full">
            <PapanInformasiSlide
              potensiSapi={settings.potensiSapi}
              onOpenEditWebsiteSettings={onOpenEditWebsiteSettings}
            />
          </div>

          {/* Bottom Feature: Dashboard RT Callout */}
          <div className="md:col-span-7 bg-white border border-[#c1c8c2] rounded-3xl p-8 flex flex-col sm:flex-row gap-6 items-center shadow-sm">
            <div className="flex-1 space-y-3">
              <span className="text-xs font-bold text-[#7e562e] uppercase tracking-wider">Visualisasi & Input Data</span>
              <h3 className="text-2xl font-bold text-[#012d1d]">Dashboard Analisis & Chart RT</h3>
              <p className="text-sm text-[#414844] leading-relaxed">
                Akses grafik visual komoditas, proyeksi, serta formulir input data petani/peternak di tiap RT ({effectiveRTList[0]?.id || 'RT 01'} s/d {effectiveRTList[effectiveRTList.length - 1]?.id || 'RT 10'}).
              </p>
              <button 
                onClick={() => setActiveTab('detail-rt')}
                className="inline-flex items-center gap-2 text-[#012d1d] font-bold text-sm bg-[#c1ecd4] px-5 py-2.5 rounded-xl hover:bg-[#1b4332] hover:text-white transition-all"
              >
                <BarChart3 className="w-4 h-4" />
                <span>Buka Dashboard RT</span>
              </button>
            </div>

            <div className="w-full sm:w-48 h-36 bg-[#e8eff1] rounded-2xl border border-[#c1c8c2] relative overflow-hidden flex items-center justify-center shrink-0 p-4">
              <div className="text-center space-y-1">
                <BarChart3 className="w-8 h-8 text-[#1b4332] mx-auto" />
                <span className="text-[11px] font-bold text-[#012d1d] block">Interactive Charts</span>
                <span className="text-[9px] text-[#717973] block">Grafik Komoditas & Produksi</span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Sambutan Kepala Desa */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-[#1b4332] to-[#012d1d] rounded-3xl p-8 sm:p-12 text-white shadow-xl relative overflow-hidden group">
          {onOpenEditWebsiteSettings && (
            <button
              onClick={() => onOpenEditWebsiteSettings('sambutan')}
              className="absolute top-4 right-4 z-20 bg-white/20 hover:bg-white text-white hover:text-[#012d1d] text-xs font-bold px-3.5 py-1.5 rounded-xl flex items-center gap-1.5 transition-all backdrop-blur-md border border-white/30 shadow-lg hover:scale-105"
              title="Edit Sambutan Pemimpin Desa"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Edit Sambutan Desa</span>
            </button>
          )}

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            
            <div className="md:col-span-4 text-center">
              <div className="w-40 h-40 sm:w-48 sm:h-48 rounded-full overflow-hidden border-4 border-[#c1ecd4] mx-auto shadow-xl bg-[#e8eff1]">
                <img 
                  src={settings.sambutan?.fotoUrl || "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=600"} 
                  alt={`${settings.sambutan?.namaPemimpin || 'Kepala Desa'} - ${settings.sambutan?.jabatanPemimpin || 'Pemerintah Desa'}`}
                  className="w-full h-full object-cover"
                />
              </div>
              <h4 className="mt-4 text-lg font-bold text-white">
                {settings.sambutan?.namaPemimpin || "Drs. H. Bambang Sugiarto"}
              </h4>
              <p className="text-xs text-[#c1ecd4]">
                {settings.sambutan?.jabatanPemimpin || "Kepala Desa Tlogowatu"}
              </p>
            </div>

            <div className="md:col-span-8 space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-[#fdc796]">
                {settings.sambutan?.subJudul || "Sambutan Pemimpin Desa"}
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
                {settings.sambutan?.judulSambutan || '"Gotong Royong Membangun Desa Agrowisata Unggul & Mandiri"'}
              </h3>
              <p className="text-sm text-[#c1ecd4] leading-relaxed italic">
                "{settings.sambutan?.isiSambutan || "Selamat datang di Portal Digital Desa Tlogowatu. Kami berkomitmen menyajikan transparansi data pertanian dan peternakan per RT, fasilitasi pendataan petani mandiri, serta memperluas pemasaran produk alpukat mentega dan peternakan sapi warga ke kancah nasional."}"
              </p>
              <div className="pt-2">
                <button
                  onClick={() => setActiveTab('perangkat-desa')}
                  className="bg-[#7e562e] hover:bg-[#a8a695] text-white px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-colors"
                >
                  <span>{settings.sambutan?.tombolTeks || "Lihat Profil Perangkat Desa Lengkap"}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Featured News Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-[#7e562e] uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#1b4332]" /> Kabar & Informasi Terkini
            </span>
            <h2 className="text-3xl font-extrabold text-[#012d1d] mt-1">Portal Berita Tlogowatu</h2>
            <p className="text-xs text-[#717973] mt-0.5">Berita terbaru kegiatan warga, panen komoditas, inovasi BUMDes, dan pengumuman resmi.</p>
          </div>
          <div className="flex items-center gap-2.5">
            {isAdminLoggedIn && onOpenAddNews && (
              <button
                onClick={onOpenAddNews}
                className="bg-[#c1ecd4] text-[#012d1d] hover:bg-[#1b4332] hover:text-white px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tulis Berita</span>
              </button>
            )}
            <button 
              onClick={() => setActiveTab('berita')}
              className="bg-[#1b4332] text-white hover:bg-[#012d1d] px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all shadow-sm"
            >
              <span>Lihat Semua Berita</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {latestNews && latestNews.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {latestNews.map((item) => (
              <article 
                key={item.id}
                onClick={() => onSelectNews(item)}
                className="bg-white rounded-2xl border border-[#c1c8c2] overflow-hidden shadow-sm hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between hover:border-[#1b4332]/40"
              >
                <div>
                  <div className="h-48 overflow-hidden relative bg-gray-100">
                    <img 
                      src={item.imageUrl || 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=1200'} 
                      alt={item.imageAlt || item.title}
                      onError={(e) => {
                        e.currentTarget.src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=1200';
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      <span className="bg-[#7e562e] text-white text-[10px] font-bold px-2.5 py-1 rounded-full uppercase shadow-sm">
                        {item.category || 'Pertanian'}
                      </span>
                    </div>
                  </div>
                  <div className="p-5 space-y-2">
                    <div className="text-[11px] text-[#717973] font-medium flex items-center gap-2">
                      <span>{item.date || 'Terbaru'}</span>
                      {item.readTime && <span>• {item.readTime}</span>}
                      {item.author && <span className="truncate max-w-[120px]">• {item.author}</span>}
                    </div>
                    <h3 className="font-bold text-base text-[#012d1d] line-clamp-2 group-hover:text-[#7e562e] transition-colors leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#414844] line-clamp-2 leading-relaxed">
                      {item.summary || (Array.isArray(item.content) && item.content[0]) || ''}
                    </p>
                  </div>
                </div>
                <div className="px-5 pb-5 pt-0 text-xs font-bold text-[#1b4332] flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                  <span>Baca Selengkapnya</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="bg-white p-8 rounded-2xl border border-[#c1c8c2] text-center space-y-3">
            <Newspaper className="w-10 h-10 text-gray-300 mx-auto" />
            <p className="text-sm font-semibold text-[#717973]">Belum ada berita kegiatan yang diinputkan.</p>
            {isAdminLoggedIn && onOpenAddNews && (
              <button
                onClick={onOpenAddNews}
                className="text-xs font-bold text-[#1b4332] bg-[#c1ecd4] hover:bg-[#1b4332] hover:text-white px-4 py-2 rounded-xl transition-all inline-flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tulis Berita Baru Sekarang</span>
              </button>
            )}
          </div>
        )}
      </section>

    </div>
  );
};
