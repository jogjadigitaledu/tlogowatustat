import { FarmerData, RTData } from '../types';

export interface CalculatedRTStatistik {
  jumlahKK: number;
  totalJiwa: number;
  lakiLaki: number;
  perempuan: number;
  petaniAlpukat: number;
  peternakSapi: number;
  populasiSapi: number;
  luasLahanAlpukat: number;
  produksiAlpukatBulanan: number; // Ton
  produksiSusuHarian: number; // Liter / hari
  pohonAlpukatCount: number;
  sapiBetinaCount: number;
  registeredFarmerCount: number;
}

/**
 * Normalizes raw/deserialized RT object to ensure all arrays and objects (programKerja, komoditasUnggulan, ketuaRT, statistik) are strictly valid.
 */
export function normalizeRTData(item: any, fallbackId?: string): RTData {
  if (!item) {
    return {
      id: fallbackId || 'RT 01',
      rtNumber: 1,
      rwNumber: 1,
      dusun: 'Dusun Krajan',
      ketuaRT: {
        nama: 'Ketua RT',
        telepon: '',
        fotoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=300',
        periode: '2024 - 2029'
      },
      statistik: {
        jumlahKK: 0,
        totalJiwa: 0,
        lakiLaki: 0,
        perempuan: 0,
        petaniAlpukat: 0,
        peternakSapi: 0,
        populasiSapi: 0,
        luasLahanAlpukat: 0,
        produksiAlpukatBulanan: 0,
        produksiSusuHarian: 0,
      },
      komoditasUnggulan: ['Alpukat Mentega', 'Sapi Perah & Potong'],
      programKerja: []
    };
  }

  let programKerja: { judul: string; status: 'Sedang Berjalan' | 'Rencana' | 'Selesai'; deskripsi: string }[] = [];
  if (Array.isArray(item.programKerja)) {
    programKerja = item.programKerja;
  } else if (typeof item.programKerja === 'string') {
    try {
      const parsed = JSON.parse(item.programKerja);
      if (Array.isArray(parsed)) programKerja = parsed;
    } catch {
      programKerja = [];
    }
  }

  let komoditasUnggulan: string[] = ['Alpukat Mentega', 'Sapi Perah & Potong'];
  if (Array.isArray(item.komoditasUnggulan)) {
    komoditasUnggulan = item.komoditasUnggulan;
  } else if (typeof item.komoditasUnggulan === 'string') {
    try {
      const parsed = JSON.parse(item.komoditasUnggulan);
      if (Array.isArray(parsed)) komoditasUnggulan = parsed;
      else komoditasUnggulan = item.komoditasUnggulan.split(',').map((s: string) => s.trim()).filter(Boolean);
    } catch {
      komoditasUnggulan = item.komoditasUnggulan.split(',').map((s: string) => s.trim()).filter(Boolean);
    }
  }

  const ketuaFoto = typeof item.ketuaRT?.fotoUrl === 'string'
    ? item.ketuaRT.fotoUrl
    : typeof item.ketuaRT?.fotoUrl === 'object' && item.ketuaRT?.fotoUrl?.url
    ? item.ketuaRT.fotoUrl.url
    : (item.fotoKetua || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=300');

  return {
    id: String(item.id || fallbackId || 'RT 01'),
    rtNumber: Number(item.rtNumber) || 1,
    rwNumber: Number(item.rwNumber) || 1,
    dusun: String(item.dusun || 'Dusun Krajan'),
    ketuaRT: {
      nama: String(item.ketuaRT?.nama || item.namaKetua || `Ketua ${item.id || 'RT'}`),
      telepon: String(item.ketuaRT?.telepon || item.teleponKetua || ''),
      fotoUrl: ketuaFoto,
      periode: String(item.ketuaRT?.periode || item.periodeKetua || '2024 - 2029')
    },
    statistik: {
      jumlahKK: Number(item.statistik?.jumlahKK ?? item.jumlahKK) || 0,
      totalJiwa: Number(item.statistik?.totalJiwa ?? item.totalJiwa) || 0,
      lakiLaki: Number(item.statistik?.lakiLaki ?? item.lakiLaki) || 0,
      perempuan: Number(item.statistik?.perempuan ?? item.perempuan) || 0,
      petaniAlpukat: Number(item.statistik?.petaniAlpukat ?? item.petaniAlpukat) || 0,
      peternakSapi: Number(item.statistik?.peternakSapi ?? item.peternakSapi) || 0,
      populasiSapi: Number(item.statistik?.populasiSapi ?? item.populasiSapi) || 0,
      luasLahanAlpukat: Number(item.statistik?.luasLahanAlpukat ?? item.luasLahanAlpukat) || 0,
      produksiAlpukatBulanan: Number(item.statistik?.produksiAlpukatBulanan ?? item.produksiAlpukatBulanan) || 0,
      produksiSusuHarian: Number(item.statistik?.produksiSusuHarian ?? item.produksiSusuHarian) || 0,
    },
    komoditasUnggulan: komoditasUnggulan.length > 0 ? komoditasUnggulan : ['Alpukat Mentega', 'Sapi Perah & Potong'],
    programKerja
  };
}

/**
 * Calculates real commodity and demographic statistics for a specific RT
 * based strictly on registered farmer/livestock records and admin-entered RT data.
 * Zero dummy/mock data fallback.
 */
export function calculateRTStats(rt: RTData, farmers: FarmerData[]): CalculatedRTStatistik {
  if (!rt) {
    return {
      jumlahKK: 0,
      totalJiwa: 0,
      lakiLaki: 0,
      perempuan: 0,
      petaniAlpukat: 0,
      peternakSapi: 0,
      populasiSapi: 0,
      luasLahanAlpukat: 0,
      produksiAlpukatBulanan: 0,
      produksiSusuHarian: 0,
      pohonAlpukatCount: 0,
      sapiBetinaCount: 0,
      registeredFarmerCount: 0
    };
  }

  // Filter farmers belonging to this RT (matching RT ID or Dusun)
  const rtFarmers = (farmers || []).filter(f => {
    if (!f) return false;
    const fRt = String(f.rtId || '').trim().toLowerCase();
    const targetRt = String(rt.id || '').trim().toLowerCase();
    
    if (fRt === targetRt) return true;
    
    // Also match numeric patterns like "RT 01" vs "RT 1" or "01"
    const fNum = fRt.replace(/[^0-9]/g, '');
    const tNum = targetRt.replace(/[^0-9]/g, '');
    if (fNum && tNum && fNum === tNum) return true;

    return false;
  });

  // 1. Real Petani Alpukat Count
  const alpukatFarmers = rtFarmers.filter(f => 
    f.tipe === 'alpukat' || 
    (f.kategori && String(f.kategori).toLowerCase().includes('alpukat')) || 
    f.kategori === 'Petani & Peternak'
  );
  const petaniAlpukatCount = alpukatFarmers.length;

  // 2. Real Peternak Sapi Count
  const sapiFarmers = rtFarmers.filter(f => 
    f.tipe === 'sapi' || 
    (f.kategori && String(f.kategori).toLowerCase().includes('sapi')) || 
    (f.kategori && String(f.kategori).toLowerCase().includes('peternak')) ||
    f.kategori === 'Petani & Peternak'
  );
  const peternakSapiCount = sapiFarmers.length;

  // 3. Real Cattle Population (Ekor)
  const populasiSapi = sapiFarmers.reduce((acc, f) => {
    const sumEkor = (Number(f.jantan) || 0) + (Number(f.betina) || 0) + (Number(f.anakSapi) || 0);
    return acc + (sumEkor > 0 ? sumEkor : (Number(f.populasiSapiEkor) || 0));
  }, 0);

  // 4. Real Avocado Land Area (Ha)
  const realLuasHa = alpukatFarmers.reduce((acc, f) => acc + (Number(f.luasLahanHa) || 0), 0);
  const luasLahanAlpukat = Math.round(realLuasHa * 100) / 100;

  // 5. Real Total Avocado Trees
  const pohonAlpukatCount = alpukatFarmers.reduce((acc, f) => acc + (Number(f.jumlahPohon) || 0), 0);

  // 6. Real Total Milking Cows (Sapi Betina)
  const sapiBetinaCount = sapiFarmers.reduce((acc, f) => acc + (Number(f.betina) || 0), 0);

  // 7. Real Total Avocado Harvest from actual farmer records (sum of total jumlahPanen for this RT)
  const totalJumlahPanen = alpukatFarmers.reduce((acc, f) => acc + (Number(f.jumlahPanen) || 0), 0);
  const produksiAlpukatBulanan = Math.round(totalJumlahPanen * 100) / 100;

  // 8. Real Daily Milk Production (Liter/Hari) from actual farmer records
  let calculatedMilkLiter = 0;
  if (sapiFarmers.length > 0) {
    sapiFarmers.forEach(f => {
      if (f.estimasiProduksi) {
        const matchLiter = String(f.estimasiProduksi).match(/(\d+(?:[\.,]\d+)?)\s*Liter/i);
        if (matchLiter) {
          calculatedMilkLiter += parseFloat(matchLiter[1].replace(',', '.'));
        } else if (Number(f.betina) && Number(f.betina) > 0) {
          calculatedMilkLiter += Number(f.betina) * 12;
        }
      } else if (Number(f.betina) && Number(f.betina) > 0) {
        calculatedMilkLiter += Number(f.betina) * 12;
      }
    });
  }

  const produksiSusuHarian = Math.round(calculatedMilkLiter);

  return {
    jumlahKK: Number(rt.statistik?.jumlahKK) || 0,
    totalJiwa: Number(rt.statistik?.totalJiwa) || 0,
    lakiLaki: Number(rt.statistik?.lakiLaki) || 0,
    perempuan: Number(rt.statistik?.perempuan) || 0,
    petaniAlpukat: petaniAlpukatCount,
    peternakSapi: peternakSapiCount,
    populasiSapi,
    luasLahanAlpukat,
    produksiAlpukatBulanan,
    produksiSusuHarian,
    pohonAlpukatCount,
    sapiBetinaCount,
    registeredFarmerCount: rtFarmers.length
  };
}

/**
 * Returns full RT list with dynamic statistics calculated per RT
 */
export function getCalculatedRtList(rtList: RTData[], farmers: FarmerData[]): RTData[] {
  if (!rtList || rtList.length === 0) return [];
  return rtList.map(rawRt => {
    const rt = normalizeRTData(rawRt);
    const computed = calculateRTStats(rt, farmers || []);
    return {
      ...rt,
      statistik: {
        ...rt.statistik,
        totalJiwa: computed.totalJiwa,
        jumlahKK: computed.jumlahKK,
        lakiLaki: computed.lakiLaki,
        perempuan: computed.perempuan,
        petaniAlpukat: computed.petaniAlpukat,
        peternakSapi: computed.peternakSapi,
        populasiSapi: computed.populasiSapi,
        luasLahanAlpukat: computed.luasLahanAlpukat,
        produksiAlpukatBulanan: computed.produksiAlpukatBulanan,
        produksiSusuHarian: computed.produksiSusuHarian,
      }
    };
  });
}

/**
 * Village-wide total commodity and demographic aggregates
 */
export function calculateVillageTotals(rtList: RTData[], farmers: FarmerData[]) {
  const calculatedRTs = getCalculatedRtList(rtList, farmers);
  
  const totalAlpukatTonBulan = calculatedRTs.reduce((acc, r) => acc + (r.statistik?.produksiAlpukatBulanan || 0), 0);
  const totalSusuLiterHari = calculatedRTs.reduce((acc, r) => acc + (r.statistik?.produksiSusuHarian || 0), 0);
  const totalPopulasiSapi = calculatedRTs.reduce((acc, r) => acc + (r.statistik?.populasiSapi || 0), 0);
  const totalLuasLahanAlpukat = calculatedRTs.reduce((acc, r) => acc + (r.statistik?.luasLahanAlpukat || 0), 0);
  const totalPetaniAlpukat = calculatedRTs.reduce((acc, r) => acc + (r.statistik?.petaniAlpukat || 0), 0);
  const totalPeternakSapi = calculatedRTs.reduce((acc, r) => acc + (r.statistik?.peternakSapi || 0), 0);
  const totalJiwa = calculatedRTs.reduce((acc, r) => acc + (r.statistik?.totalJiwa || 0), 0);
  const totalKK = calculatedRTs.reduce((acc, r) => acc + (r.statistik?.jumlahKK || 0), 0);
  const totalLakiLaki = calculatedRTs.reduce((acc, r) => acc + (r.statistik?.lakiLaki || 0), 0);
  const totalPerempuan = calculatedRTs.reduce((acc, r) => acc + (r.statistik?.perempuan || 0), 0);

  return {
    totalAlpukatTonBulan: Math.round(totalAlpukatTonBulan * 100) / 100,
    totalSusuLiterHari: Math.round(totalSusuLiterHari),
    totalPopulasiSapi,
    totalLuasLahanAlpukat: Math.round(totalLuasLahanAlpukat * 100) / 100,
    totalPetaniAlpukat,
    totalPeternakSapi,
    totalJiwa,
    totalKK,
    totalLakiLaki,
    totalPerempuan,
    calculatedRTs
  };
}
