export type ActiveTab = 
  | 'beranda'
  | 'berita'
  | 'data-penduduk'
  | 'perangkat-desa'
  | 'detail-rt'
  | 'hubungi';

export interface VillageContactInfo {
  nama: string;
  kecamatan: string;
  kabupaten: string;
  provinsi: string;
  kodePos: string;
  tagline: string;
  deskripsi: string;
  alamat: string;
  email: string;
  telepon: string;
  whatsapp: string;
  jamKerja: string;
  koordinat: string;
  sosmed: {
    facebook: string;
    instagram: string;
    youtube: string;
  };
}

export interface NewsArticle {
  id: string;
  title: string;
  slug: string;
  category: 'Pertanian' | 'Peternakan' | 'Ekonomi' | 'Kegiatan' | 'Pengumuman';
  date: string;
  author: string;
  summary: string;
  content: string[];
  imageUrl: string;
  imageAlt: string;
  tags: string[];
  readTime: string;
}

export interface FarmerData {
  id: string;
  rtId: string; // e.g. "RT 01"
  tipe: 'alpukat' | 'sapi';
  namaKrt: string; // Nama Kepala Rumah Tangga
  nama: string; // for compatibility (same as namaKrt)
  nik?: string;
  telepon: string;
  kategori: 'Petani Alpukat' | 'Peternak Sapi' | 'Petani & Peternak';
  varietasDetail: string; // e.g. "Alpukat Mentega (Unggul)" or "Sapi Perah FH"
  
  // Isian Petani Alpukat
  jumlahPohon?: number; // Angka
  tahunPertamaMenanam?: number; // Tahun pertama menanam alpukat
  varietas?: 'Unggul' | 'Lokal' | string; // Varietas (Lokal/Unggul)
  faseTanaman?: string; // Fase tanaman (Vegetatif/Produksi/Replanting)
  rataRataProduksiPerPohon?: number; // kg/pohon
  jumlahPanen?: number; // kali panen / kg
  volumeDijual?: number; // kg
  hargaJualRataRata?: number; // Rp/kg

  // Isian Peternak Sapi
  jantan?: number; // Ekor
  betina?: number; // Ekor
  anakSapi?: number; // Ekor
  jenisSapi?: string; // Jenis Sapi
  jenisPakan?: string; // Jenis Pakan
  konsentratPerEkor?: number; // kg/ekor/hari
  rumputPerEkor?: number; // kg/ekor/hari
  pakanLainnyaPerEkor?: number; // kg/ekor/hari
  kelahiran?: number; // ekor
  kematian?: number; // ekor

  // General & Legacy compatibility fields
  luasLahanHa?: number;
  populasiSapiEkor?: number;
  estimasiProduksi: string;
  alamatDusun: string;
  statusKemitraan: 'BUMDes Tlogo Makmur' | 'Kelompok Tani Mekar Sari' | 'Mandiri';
  tanggalInput: string;
}

export interface RTData {
  id: string; // e.g. "RT 01"
  rtNumber: number;
  rwNumber: number;
  dusun: string; // "Dusun Krajan", "Dusun Tlogo Hill", "Dusun Watu Indah"
  ketuaRT: {
    nama: string;
    telepon: string;
    fotoUrl: string;
    periode: string;
  };
  statistik: {
    jumlahKK: number;
    totalJiwa: number;
    lakiLaki: number;
    perempuan: number;
    petaniAlpukat: number;
    peternakSapi: number;
    populasiSapi: number; // ekor
    luasLahanAlpukat: number; // hektar
    produksiAlpukatBulanan: number; // ton
    produksiSusuHarian: number; // liter
  };
  komoditasUnggulan: string[];
  programKerja: {
    judul: string;
    status: 'Sedang Berjalan' | 'Rencana' | 'Selesai';
    deskripsi: string;
  }[];
}

export interface PerangkatDesa {
  id: string;
  nama: string;
  jabatan: string;
  nip?: string;
  fotoUrl: string;
  kontak: string;
  email?: string;
  profil: string;
  tugasUtama: string[];
  kategori: 'Kepala Desa' | 'Sekretariat' | 'Pelaksana Teknis' | 'Kepala Dusun';
}

export interface DemografiData {
  totalJiwa: number;
  totalKK: number;
  lakiLaki: number;
  perempuan: number;
  pekerjaan: {
    nama: string;
    jumlah: number;
    persentase: number;
    icon: string;
  }[];
  kelompokUsia: {
    kategori: string;
    rentang: string;
    jumlah: number;
    lakiLaki: number;
    perempuan: number;
  }[];
  pendidikan: {
    tingkat: string;
    jumlah: number;
  }[];
  perDusun: {
    dusun: string;
    totalJiwa: number;
    jumlahKK: number;
    petaniAlpukat: number;
    peternakSapi: number;
  }[];
}

export interface WebsiteSettings {
  fullBannerLogoUrl?: string;
  useFullBannerLogo?: boolean;
  logoUrl?: string;
  logoIconType: 'avocado-cow' | 'sprout' | 'beef' | 'building' | 'shield';
  siteTitle: string;
  siteSubtitle: string;
  
  heroBackgroundImageUrl: string;
  heroBadgeText: string;
  heroTitle: string;
  heroSubtitle: string;
  heroHighlights: {
    highlight1: string;
    highlight2: string;
    highlight3: string;
  };

  // Sambutan Pemimpin Desa (Kepala Desa)
  sambutan?: {
    namaPemimpin: string;
    jabatanPemimpin: string;
    fotoUrl: string;
    subJudul: string;
    judulSambutan: string;
    isiSambutan: string;
    tombolTeks?: string;
  };

  // Kustomisasi Footer
  footer?: {
    deskripsi?: string;
    alamat?: string;
    telepon?: string;
    email?: string;
    jamKerja?: string;
    newsletterJudul?: string;
    newsletterDeskripsi?: string;
    copyrightText?: string;
  };

  // Informasi Penggemukan Sapi Potong (Limousin & Simental) / Papan Informasi Slide
  potensiSapi?: {
    badge?: string;
    judul?: string;
    deskripsi?: string;
    imageUrl?: string;
    tagTambahan?: string;
    // Multi-image slides support
    slides?: Array<{
      id: string;
      imageUrl: string;
      judul?: string;
      deskripsi?: string;
      badge?: string;
      tagTambahan?: string;
    }>;
  };
}

export interface PapanSlideItem {
  id: string;
  imageUrl: string;
  judul?: string;
  deskripsi?: string;
  badge?: string;
  tagTambahan?: string;
}

