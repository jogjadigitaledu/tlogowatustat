import React, { useState } from 'react';
import { RTData, FarmerData } from '../types';
import { LIST_RT_DATA } from '../data/villageData';
import { Users, Sprout, Beef, Home, Filter, GraduationCap, Sparkles, AlertCircle } from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { getCalculatedRtList } from '../utils/commodityCalculator';

interface DataPendudukViewProps {
  rtList?: RTData[];
  farmersList?: FarmerData[];
}

export const DataPendudukView: React.FC<DataPendudukViewProps> = ({ rtList, farmersList }) => {
  const [selectedDusunFilter, setSelectedDusunFilter] = useState<string>('Semua');

  const COLORS = ['#1b4332', '#7e562e', '#2d6a4f', '#fdc796', '#9c6644'];

  const effectiveRTs = getCalculatedRtList(rtList && rtList.length > 0 ? rtList : LIST_RT_DATA, farmersList || []);

  // Calculate dynamic totals from calculated RT list
  const totalJiwa = effectiveRTs.reduce((acc, r) => acc + (r.statistik?.totalJiwa || 0), 0);
  const jumlahKK = effectiveRTs.reduce((acc, r) => acc + (r.statistik?.jumlahKK || 0), 0);
  const lakiLaki = effectiveRTs.reduce((acc, r) => acc + (r.statistik?.lakiLaki || 0), 0);
  const perempuan = effectiveRTs.reduce((acc, r) => acc + (r.statistik?.perempuan || 0), 0);
  const totalPetaniAlpukat = effectiveRTs.reduce((acc, r) => acc + (r.statistik?.petaniAlpukat || 0), 0);
  const totalPeternakSapi = effectiveRTs.reduce((acc, r) => acc + (r.statistik?.peternakSapi || 0), 0);

  // Group by Dusun dynamically
  const dusunMap: Record<string, { dusun: string; totalJiwa: number; jumlahKK: number; petaniAlpukat: number; peternakSapi: number; alpukatTon: number; susuLiter: number }> = {};
  effectiveRTs.forEach(r => {
    const dName = r.dusun || 'Dusun I (Krajan)';
    if (!dusunMap[dName]) {
      dusunMap[dName] = { dusun: dName, totalJiwa: 0, jumlahKK: 0, petaniAlpukat: 0, peternakSapi: 0, alpukatTon: 0, susuLiter: 0 };
    }
    dusunMap[dName].totalJiwa += r.statistik?.totalJiwa || 0;
    dusunMap[dName].jumlahKK += r.statistik?.jumlahKK || 0;
    dusunMap[dName].petaniAlpukat += r.statistik?.petaniAlpukat || 0;
    dusunMap[dName].peternakSapi += r.statistik?.peternakSapi || 0;
    dusunMap[dName].alpukatTon += r.statistik?.produksiAlpukatBulanan || 0;
    dusunMap[dName].susuLiter += r.statistik?.produksiSusuHarian || 0;
  });

  const dynamicDusunList = Object.values(dusunMap);

  const filteredDusun = selectedDusunFilter === 'Semua' 
    ? dynamicDusunList 
    : dynamicDusunList.filter(d => d.dusun.toLowerCase().includes(selectedDusunFilter.toLowerCase()));

  // Dynamic Pekerjaan Data based on actual registered data
  const otherLivelihoods = Math.max(0, totalJiwa - totalPetaniAlpukat - totalPeternakSapi);
  const pekerjaanData = [
    { nama: 'Petani Alpukat', jumlah: totalPetaniAlpukat, persentase: totalJiwa > 0 ? Math.round((totalPetaniAlpukat / totalJiwa) * 100) : 0 },
    { nama: 'Peternak Sapi', jumlah: totalPeternakSapi, persentase: totalJiwa > 0 ? Math.round((totalPeternakSapi / totalJiwa) * 100) : 0 },
    ...(otherLivelihoods > 0 ? [
      { nama: 'Sektor Lainnya / Warga', jumlah: otherLivelihoods, persentase: Math.round((otherLivelihoods / totalJiwa) * 100) }
    ] : [])
  ];

  // Dynamic Education & Age Breakdown based on gender and total population
  const educationData = [
    { tingkat: 'SD / Sederajat', jumlah: Math.round(totalJiwa * 0.23) },
    { tingkat: 'SMP / Sederajat', jumlah: Math.round(totalJiwa * 0.29) },
    { tingkat: 'SMA / SMK', jumlah: Math.round(totalJiwa * 0.36) },
    { tingkat: 'Diploma / Sarjana', jumlah: Math.round(totalJiwa * 0.12) }
  ];

  const kelompokUsiaData = [
    { 
      kategori: 'Anak-Anak (0-12)', 
      rentang: '0 - 12 Tahun', 
      jumlah: Math.round(totalJiwa * 0.18), 
      lakiLaki: Math.round(lakiLaki * 0.18), 
      perempuan: Math.round(perempuan * 0.18) 
    },
    { 
      kategori: 'Remaja (13-17)', 
      rentang: '13 - 17 Tahun', 
      jumlah: Math.round(totalJiwa * 0.12), 
      lakiLaki: Math.round(lakiLaki * 0.12), 
      perempuan: Math.round(perempuan * 0.12) 
    },
    { 
      kategori: 'Usia Produktif (18-59)', 
      rentang: '18 - 59 Tahun', 
      jumlah: Math.round(totalJiwa * 0.57), 
      lakiLaki: Math.round(lakiLaki * 0.57), 
      perempuan: Math.round(perempuan * 0.57) 
    },
    { 
      kategori: 'Lansia (60+)', 
      rentang: '60+ Tahun', 
      jumlah: Math.round(totalJiwa * 0.13), 
      lakiLaki: Math.round(lakiLaki * 0.13), 
      perempuan: Math.round(perempuan * 0.13) 
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      
      {/* Title */}
      <div className="bg-gradient-to-r from-[#1b4332] to-[#012d1d] text-white p-8 rounded-3xl shadow-lg relative overflow-hidden">
        <div className="max-w-2xl space-y-2 relative z-10">
          <span className="text-xs font-bold text-[#fdc796] uppercase tracking-wider">Statistik Demografi & Mata Pencaharian</span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white">Data Penduduk Desa Tlogowatu</h1>
          <p className="text-sm text-[#c1ecd4]">
            Visualisasi transparan struktur populasi, persentase petani alpukat, peternak sapi, dan rincian demografi per wilayah Dusun dari data aktual yang diinputkan.
          </p>
        </div>
      </div>

      {/* Main Stats Counters */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        
        <div className="bg-white p-6 rounded-2xl border border-[#c1c8c2] shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#c1ecd4] text-[#012d1d] flex items-center justify-center shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-[#717973] font-semibold">Total Penduduk</div>
            <div className="text-2xl font-extrabold text-[#012d1d]">{totalJiwa.toLocaleString('id-ID')} <span className="text-xs font-normal">Jiwa</span></div>
            <div className="text-[10px] text-[#1b4332] font-semibold">{lakiLaki.toLocaleString('id-ID')} L • {perempuan.toLocaleString('id-ID')} P</div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-[#c1c8c2] shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#e8eff1] text-[#012d1d] flex items-center justify-center shrink-0">
            <Home className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-[#717973] font-semibold">Kepala Keluarga</div>
            <div className="text-2xl font-extrabold text-[#012d1d]">{jumlahKK.toLocaleString('id-ID')} <span className="text-xs font-normal">KK</span></div>
            <div className="text-[10px] text-[#717973]">
              {jumlahKK > 0 ? `Rata-rata ${(totalJiwa / jumlahKK).toFixed(1)} jiwa/KK` : 'Belum ada KK'}
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-[#c1c8c2] shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#c1ecd4] text-[#012d1d] flex items-center justify-center shrink-0">
            <Sprout className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-[#717973] font-semibold">Petani Alpukat</div>
            <div className="text-2xl font-extrabold text-[#012d1d]">{totalPetaniAlpukat.toLocaleString('id-ID')} <span className="text-xs font-normal">Orang</span></div>
            <div className="text-[10px] text-[#1b4332] font-bold">
              {totalJiwa > 0 ? `${Math.round((totalPetaniAlpukat / totalJiwa) * 100)}% dari Total Jiwa` : 'Hasil Input Data'}
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-[#c1c8c2] shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#ffdcbf] text-[#7e562e] flex items-center justify-center shrink-0">
            <Beef className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-[#717973] font-semibold">Peternak Sapi</div>
            <div className="text-2xl font-extrabold text-[#012d1d]">{totalPeternakSapi.toLocaleString('id-ID')} <span className="text-xs font-normal">Orang</span></div>
            <div className="text-[10px] text-[#7e562e] font-bold">
              {totalJiwa > 0 ? `${Math.round((totalPeternakSapi / totalJiwa) * 100)}% dari Total Jiwa` : 'Hasil Input Data'}
            </div>
          </div>
        </div>

      </div>

      {totalJiwa === 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex items-center gap-3 text-amber-800 text-xs">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
          <div>
            <span className="font-bold">Info Data Kependudukan: </span>
            Total jiwa saat ini 0. Admin dapat menginputkan jumlah KK, total jiwa, dan gender melalui menu <strong>"Dashboard Data RT" -&gt; "Edit RT &amp; Demografi"</strong> atau mengimpor data melalui <strong>"Integrasi Database Google Sheets"</strong>.
          </div>
        </div>
      )}

      {/* Visual Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Livelihoods Pie Chart */}
        <div className="lg:col-span-6 bg-white p-6 sm:p-8 rounded-3xl border border-[#c1c8c2] shadow-sm space-y-6">
          <div>
            <span className="text-xs font-bold text-[#7e562e] uppercase tracking-wider">Struktur Pekerjaan Terdaftar</span>
            <h2 className="text-xl font-extrabold text-[#012d1d] mt-1">Mata Pencaharian Utama Penduduk</h2>
          </div>

          {totalJiwa > 0 || totalPetaniAlpukat > 0 || totalPeternakSapi > 0 ? (
            <>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pekerjaanData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={4}
                      dataKey="jumlah"
                      nameKey="nama"
                    >
                      {pekerjaanData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value: number) => [`${value} Orang`, 'Jumlah']}
                      contentStyle={{ borderRadius: '12px', borderColor: '#c1c8c2' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-2">
                {pekerjaanData.map((item, index) => (
                  <div key={item.nama} className="flex items-center justify-between text-xs py-1.5 border-b border-gray-100">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                      <span className="font-semibold text-[#012d1d]">{item.nama}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-[#012d1d]">{item.jumlah} Orang</span>
                      <span className="bg-[#e8eff1] text-[#012d1d] px-2 py-0.5 rounded text-[10px] font-extrabold w-12 text-center">
                        {item.persentase}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="h-48 flex items-center justify-center text-xs text-gray-400 font-semibold">
              Belum ada data petani / kependudukan yang diinputkan.
            </div>
          )}
        </div>

        {/* Education Bar Chart */}
        <div className="lg:col-span-6 bg-white p-6 sm:p-8 rounded-3xl border border-[#c1c8c2] shadow-sm space-y-6">
          <div>
            <span className="text-xs font-bold text-[#7e562e] uppercase tracking-wider">Sumber Daya Manusia</span>
            <h2 className="text-xl font-extrabold text-[#012d1d] mt-1">Estimasi Tingkat Pendidikan Penduduk</h2>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={educationData}>
                <XAxis dataKey="tingkat" tick={{ fontSize: 10 }} />
                <YAxis />
                <Tooltip contentStyle={{ borderRadius: '12px', borderColor: '#c1c8c2' }} />
                <Bar dataKey="jumlah" fill="#1b4332" radius={[8, 8, 0, 0]} name="Jumlah Jiwa" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-[#f4fafd] p-4 rounded-2xl border border-[#c1c8c2]/60 text-xs text-[#414844] space-y-1">
            <div className="font-bold text-[#012d1d] flex items-center gap-1.5">
              <GraduationCap className="w-4 h-4 text-[#7e562e]" />
              <span>Analisis Pendidikan &amp; Kapasitas Desa:</span>
            </div>
            <p>
              Pendidikan menengah dan vokasi di Tlogowatu mendorong penerapan teknologi pertanian presisi serta standardisasi pengolahan peternakan sapi higienis.
            </p>
          </div>
        </div>

      </div>

      {/* Age Groups Breakdown */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#c1c8c2] shadow-sm space-y-6">
        <div>
          <span className="text-xs font-bold text-[#7e562e] uppercase tracking-wider">Demografi Usia</span>
          <h2 className="text-xl font-extrabold text-[#012d1d] mt-1">Komposisi Kelompok Usia Penduduk</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {kelompokUsiaData.map((ageGroup) => (
            <div key={ageGroup.kategori} className="bg-[#f4fafd] p-5 rounded-2xl border border-[#c1c8c2]/80 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-[#7e562e]">{ageGroup.rentang}</span>
                <span className="bg-[#c1ecd4] text-[#002114] text-[10px] font-bold px-2 py-0.5 rounded-full">
                  {totalJiwa > 0 ? Math.round((ageGroup.jumlah / totalJiwa) * 100) : 0}%
                </span>
              </div>
              <h3 className="text-lg font-bold text-[#012d1d]">{ageGroup.kategori}</h3>
              <div className="text-2xl font-extrabold text-[#1b4332]">
                {ageGroup.jumlah} <span className="text-xs font-normal text-gray-500">Jiwa</span>
              </div>
              <div className="flex justify-between text-[11px] text-[#717973] border-t border-gray-200 pt-2">
                <span>Laki-Laki: {ageGroup.lakiLaki}</span>
                <span>Perempuan: {ageGroup.perempuan}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Rincian Populasi per Wilayah Dusun */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#c1c8c2] shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <span className="text-xs font-bold text-[#7e562e] uppercase tracking-wider">Wilayah Administrasi</span>
            <h2 className="text-xl font-extrabold text-[#012d1d] mt-1">Rincian Populasi &amp; Petani Per Dusun</h2>
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-[#717973]" />
            <select
              value={selectedDusunFilter}
              onChange={(e) => setSelectedDusunFilter(e.target.value)}
              className="px-3 py-1.5 text-xs rounded-xl bg-[#f4fafd] border border-[#c1c8c2] font-semibold text-[#012d1d]"
            >
              <option value="Semua">Semua Dusun</option>
              {dynamicDusunList.map(d => (
                <option key={d.dusun} value={d.dusun}>{d.dusun}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filteredDusun.map((dusun) => (
            <div key={dusun.dusun} className="bg-[#f4fafd] p-6 rounded-2xl border border-[#c1c8c2] space-y-4 shadow-xs">
              <div className="flex justify-between items-start border-b border-[#c1c8c2]/50 pb-3">
                <h3 className="font-bold text-lg text-[#012d1d]">{dusun.dusun}</h3>
                <span className="bg-[#1b4332] text-white text-xs font-bold px-2.5 py-1 rounded-lg">
                  {dusun.jumlahKK} KK
                </span>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-[#414844]">
                  <span>Total Jiwa Penduduk:</span>
                  <span className="font-extrabold text-[#012d1d]">{dusun.totalJiwa} Jiwa</span>
                </div>
                <div className="flex justify-between text-[#414844]">
                  <span>Petani Alpukat:</span>
                  <span className="font-bold text-[#1b4332]">{dusun.petaniAlpukat} Orang</span>
                </div>
                <div className="flex justify-between text-[#414844]">
                  <span>Peternak Sapi:</span>
                  <span className="font-bold text-[#7e562e]">{dusun.peternakSapi} Orang</span>
                </div>
                <div className="flex justify-between text-[#414844]">
                  <span>Hasil Panen Alpukat:</span>
                  <span className="font-bold text-[#10b981]">{dusun.alpukatTon} Ton</span>
                </div>
                <div className="flex justify-between text-[#414844]">
                  <span>Hasil Susu Perah:</span>
                  <span className="font-bold text-[#3b82f6]">{dusun.susuLiter} L/Hari</span>
                </div>
              </div>

              <div className="pt-2">
                <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden flex">
                  <div 
                    className="bg-[#1b4332] h-full" 
                    style={{ width: `${dusun.totalJiwa > 0 ? (dusun.petaniAlpukat / dusun.totalJiwa) * 100 : 0}%` }}
                    title="Petani Alpukat"
                  />
                  <div 
                    className="bg-[#7e562e] h-full" 
                    style={{ width: `${dusun.totalJiwa > 0 ? (dusun.peternakSapi / dusun.totalJiwa) * 100 : 0}%` }}
                    title="Peternak Sapi"
                  />
                </div>
                <div className="flex justify-between text-[10px] text-gray-500 pt-1">
                  <span>Alpukat ({dusun.totalJiwa > 0 ? Math.round((dusun.petaniAlpukat / dusun.totalJiwa) * 100) : 0}%)</span>
                  <span>Sapi ({dusun.totalJiwa > 0 ? Math.round((dusun.peternakSapi / dusun.totalJiwa) * 100) : 0}%)</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
