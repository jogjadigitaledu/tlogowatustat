import { NewsArticle, RTData, PerangkatDesa, DemografiData, FarmerData, WebsiteSettings } from '../types';

export const DEFAULT_WEBSITE_SETTINGS: WebsiteSettings = {
  fullBannerLogoUrl: '',
  useFullBannerLogo: false,
  logoUrl: '',
  logoIconType: 'avocado-cow',
  siteTitle: 'Desa Tlogowatu',
  siteSubtitle: 'Alpukat & Peternakan Sapi',
  
  heroBackgroundImageUrl: 'https://lh3.googleusercontent.com/d/1vJLc_Ta9RJJZIcMfuNBSKHOn_cuVHYJB',
  heroBadgeText: 'Desa Mandiri Agribisnis 2024',
  heroTitle: 'Tlogowatu: Pusat Pertanian Alpukat & Peternakan Sapi Unggul',
  heroSubtitle: 'Mewujudkan kedaulatan pangan desa melalui inovasi agrikultur berkelanjutan, pendataan digital petani per RT, dan pemberdayaan peternak sapi lokal.',
  heroHighlights: {
    highlight1: '85 Ha Kebun Alpukat',
    highlight2: '1,200 Ekor Sapi Unggul',
    highlight3: 'BUMDes Olahan Susu'
  },
  sambutan: {
    namaPemimpin: 'Drs. H. Bambang Sugiarto',
    jabatanPemimpin: 'Kepala Desa Tlogowatu',
    fotoUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=600',
    subJudul: 'Sambutan Pemimpin Desa',
    judulSambutan: '"Gotong Royong Membangun Desa Agrowisata Unggul & Mandiri"',
    isiSambutan: 'Selamat datang di Portal Digital Desa Tlogowatu. Kami berkomitmen menyajikan transparansi data pertanian dan peternakan per RT, fasilitasi pendataan petani mandiri, serta memperluas pemasaran produk alpukat mentega dan peternakan sapi warga ke kancah nasional.',
    tombolTeks: 'Lihat Profil Perangkat Desa Lengkap'
  },
  footer: {
    deskripsi: 'Website Resmi Pemerintah Desa Tlogowatu. Mengedepankan kemajuan agribisnis alpukat mentega super, peternakan sapi unggul, dan transparansi data pertanian RT.',
    alamat: 'Jl. Raya Utama No. 45, Desa Tlogowatu, Kec. Kemalang, Kab. Klaten',
    telepon: '+62 812-3456-7890',
    email: 'pemdes.tlogowatu@klaten.go.id',
    jamKerja: 'Senin - Jumat (08.00 - 15.30 WIB)',
    newsletterJudul: 'Kabar Tlogowatu',
    newsletterDeskripsi: 'Dapatkan pengumuman harga pasaran alpukat mentega, jadwal vaksinasi sapi, dan agenda desa langsung via WhatsApp/Email.',
    copyrightText: '© 2024 Pemerintah Desa Tlogowatu, Kec. Kemalang, Kab. Klaten. Seluruh Hak Cipta Dilindungi.'
  },
  potensiSapi: {
    badge: 'Penggemukan Sapi Potong',
    judul: 'Sapi Limousin & Simental Unggul',
    deskripsi: 'Pakan fermentasi organik silase yang terintegrasi limbah kebun dan formulasi pakan sehat.',
    imageUrl: 'https://images.unsplash.com/photo-1570042707223-92f72df9b7e9?auto=format&fit=crop&q=80&w=800',
    tagTambahan: 'Bobot 800+ Kg / Ekor • Kualitas Daging Prima',
    slides: [
      {
        id: 'slide-1',
        badge: 'Penggemukan Sapi Potong',
        judul: 'Sapi Limousin & Simental Unggul',
        deskripsi: 'Pakan fermentasi organik silase yang terintegrasi limbah kebun dan formulasi pakan sehat.',
        imageUrl: 'https://images.unsplash.com/photo-1570042707223-92f72df9b7e9?auto=format&fit=crop&q=80&w=1200',
        tagTambahan: 'Bobot 800+ Kg / Ekor • Kualitas Daging Prima'
      },
      {
        id: 'slide-2',
        badge: 'Kandang Modern & Sehat',
        judul: 'Manajemen Pakan & Sanitasi Terpadu',
        deskripsi: 'Sistem pembersihan berkala dan penampungan limbah kotoran menjadi pupuk organik biogas ramah lingkungan.',
        imageUrl: 'https://images.unsplash.com/photo-1546445317-29f4545f9d52?auto=format&fit=crop&q=80&w=1200',
        tagTambahan: 'Sanitasi Harian • Vaksinasi Terjadwal'
      },
      {
        id: 'slide-3',
        badge: 'Kemitraan Peternak Desa',
        judul: 'Pusat Pasokan Daging Sapi Klaten',
        deskripsi: 'Kemitraan kelompok ternak RT untuk memenuhi kebutuhan hewan kurban dan konsumsi pasar daging berkualitas.',
        imageUrl: 'https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&q=80&w=1200',
        tagTambahan: 'Distribusi Terjamin • Sertifikasi Sehat'
      }
    ]
  }
};

export const VILLAGE_INFO = {
  nama: 'Desa Tlogowatu',
  kecamatan: 'Kemalang',
  kabupaten: 'Klaten',
  provinsi: 'Jawa Tengah',
  kodePos: '57484',
  tagline: 'Pusat Pertanian Alpukat & Peternakan Sapi Unggul',
  deskripsi: 'Desa Tlogowatu terletak di lereng gunung berketinggian 650 MDPL dengan hawa sejuk, tanah vulkanis subur, dan tradisi gotong royong tinggi. Terkenal dengan komoditas Alpukat Mentega Super dan Peternakan Sapi Perah & Potong.',
  alamat: 'Jl. Raya Utama No. 45, Desa Tlogowatu, Kec. Kemalang, Kab. Klaten',
  email: 'pemdes.tlogowatu@klaten.go.id',
  telepon: '+62 812-3456-7890',
  jamKerja: 'Senin - Jumat (08.00 - 15.30 WIB)',
  koordinat: '-7.5832, 110.5124'
};

export const LIST_NEWS: NewsArticle[] = [
  {
    id: 'news-20260814-1',
    title: 'Panen Raya Alpukat Mentega Tlogowatu Sukses Tembus Pasar Nasional & Swalayan Modern',
    slug: 'panen-raya-alpukat-mentega-tlogowatu-tembus-pasar-nasional',
    category: 'Pertanian',
    date: '14 Agustus 2026',
    author: 'Kelompok Tani Mekar Sari & Humas Pemdes',
    readTime: '3 menit',
    summary: 'Hasil panen alpukat varietas Mentega Super dan Miki dari kebun warga di RT 01 hingga RT 10 mencatatkan kenaikan kualitas dan permintaan tinggi dari pasar kota besar.',
    content: [
      'Pemerintah Desa Tlogowatu bersama Kelompok Tani Mekar Sari menggelar syukuran panen raya alpukat mentega super. Panen musim ini mencatatkan kualitas buah prima dengan rata-rata bobot 600–900 gram per buah, daging tebal berwarna kuning mentega, bertekstur pulen, dan minim serat.',
      'Kepala Desa Tlogowatu menyampaikan apresiasi mendalam kepada seluruh petani atas dedikasi dan kedisiplinan dalam menerapkan teknik budidaya organik serta pemupukan berimbang. Permintaan pasar dari jaringan swalayan modern di Yogyakarta, Solo, dan Jakarta terus meningkat dengan harga jual di tingkat petani yang sangat menguntungkan.',
      'Melalui integrasi pendataan digital per RT, Pemdes berkomitmen terus memfasilitasi sertifikasi bibit unggul, penanganan pasca-panen higienis, dan perluasan kemitraan distribusi langsung tanpa perantara tengkulak.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1586771107445-d3ca888129ff?auto=format&fit=crop&q=80&w=1200',
    imageAlt: 'Panen Alpukat Mentega Tlogowatu',
    tags: ['Alpukat Mentega', 'Panen Raya', 'Hortikultura', 'Pertanian']
  },
  {
    id: 'news-20260812-2',
    title: 'Inovasi BUMDes Maju Sejahtera: Olahan Keju Mozzarella & Susu Pasteurisasi Sapi Perah Higienis',
    slug: 'inovasi-bumdes-keju-mozzarella-susu-sapi-perah',
    category: 'Ekonomi',
    date: '12 Agustus 2026',
    author: 'Pengurus BUMDes Maju Sejahtera',
    readTime: '4 menit',
    summary: 'Memaksimalkan produksi susu sapi perah lokal yang melimpah, BUMDes meluncurkan produk turunan keju mozzarella alami dan susu pasteurisasi kemasan ramah lingkungan.',
    content: [
      'BUMDes Maju Sejahtera Desa Tlogowatu kembali menghadirkan terobosan ekonomi desa melalui unit pengolahan hasil peternakan sapi perah. Dengan menyerap hasil perahan harian peternak lokal secara konsisten, BUMDes kini memproduksi keju mozzarella artisanal dengan standar higienis tinggi.',
      'Produk olahan ini langsung menarik minat para pelaku usaha kuliner, restoran pizza, dan kafe di wilayah Jawa Tengah dan sekitarnya. Selain memperpanjang masa simpan susu murni, nilai tambah dari produk olahan keju dan susu pasteurisasi mampu meningkatkan pendapatan para peternak hingga 35%.',
      'Ke depan, BUMDes merencanakan pembangunan etalase oleh-oleh desa sekaligus pusat edukasi agrowisata peternakan terpadu bagi pelajar dan wisatawan.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1527153857715-3908f2bae5e8?auto=format&fit=crop&q=80&w=1200',
    imageAlt: 'Produksi Keju BUMDes Tlogowatu',
    tags: ['BUMDes', 'Sapi Perah', 'Keju Mozzarella', 'Ekonomi Desa']
  },
  {
    id: 'news-20260809-3',
    title: 'Penyaluran 500 Bibit Alpukat Miki Gratis & Pelatihan Pemangkasan Ranting Petani RT',
    slug: 'penyaluran-bibit-alpukat-miki-gratis-pelatihan-petani',
    category: 'Pertanian',
    date: '9 Agustus 2026',
    author: 'Dinas Pertanian & Pemdes Tlogowatu',
    readTime: '3 menit',
    summary: 'Program penguatan ketahanan pangan dan perluasan kebun hortikultura membagikan bibit alpukat bersertifikat serta bimbingan teknis budidaya.',
    content: [
      'Dalam rangka memperluas luasan kebun produktif dan regenerasi pohon, Pemerintah Desa Tlogowatu menyalurkan 500 bibit alpukat varietas Miki unggul kepada para petani yang telah terdaftar di database RT.',
      'Kegiatan penyaluran disertai dengan bimbingan teknis intensif mengenai teknik pemangkasan ranting (pruning), teknik sambung pucuk (grafting), serta pengelolaan sistem irigasi tetes hemat air untuk mengoptimalkan pembungaan dan pembuahan tanaman di musim kemarau.',
      'Para ketua RT dan perwakilan kelompok tani hadir aktif memastikan penyaluran tepat sasaran kepada para petani penggarap.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&q=80&w=1200',
    imageAlt: 'Penyaluran Bibit Alpukat Tlogowatu',
    tags: ['Bibit Alpukat', 'Pelatihan Tani', 'Regenerasi Tanaman']
  },
  {
    id: 'news-20260805-4',
    title: 'Jadwal Vaksinasi & Pemeriksaan Kesehatan Ternak Sapi Terpadu di Tiap RT',
    slug: 'jadwal-vaksinasi-pemeriksaan-kesehatan-ternak-sapi',
    category: 'Pengumuman',
    date: '5 Agustus 2026',
    author: 'Tim Medis Veteriner Pemdes Tlogowatu',
    readTime: '2 menit',
    summary: 'Layanan terpadu pemeriksaan kesehatan berkala, pemberian vitamin, dan vaksinasi populasi sapi perah dan sapi potong Limousin/Simental warga desa.',
    content: [
      'Pemerintah Desa Tlogowatu mengumumkan pelaksanaan agenda bulanan pemeriksaan kesehatan hewan ternak sapi gratis di seluruh wilayah RT. Tim medis veteriner akan mendatangi kandang kelompok dan kandang mandiri warga sesuai jadwal terlampir.',
      'Pelayanan mencakup pemeriksaan kebuntingan, pemberian suplemen vitamin dan mineral untuk kualitas susu perah, serta vaksinasi pencegahan penyakit mulut dan kuku (PMK).',
      'Peternak diimbau untuk berkoordinasi dengan Ketua RT masing-masing guna kelancaran pendataan dan antrean pemeriksaan ternak.'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1570042707223-92f72df9b7e9?auto=format&fit=crop&q=80&w=1200',
    imageAlt: 'Pemeriksaan Kesehatan Ternak Sapi',
    tags: ['Peternakan', 'Vaksinasi Sapi', 'Kesehatan Hewan', 'Pengumuman']
  }
];

export const DEMOGRAFI_DATA: DemografiData = {
  totalJiwa: 0,
  totalKK: 0,
  lakiLaki: 0,
  perempuan: 0,
  pekerjaan: [],
  kelompokUsia: [],
  pendidikan: [],
  perDusun: []
};

export const LIST_RT_DATA: RTData[] = [
  {
    id: 'RT 01',
    rtNumber: 1,
    rwNumber: 1,
    dusun: 'Dusun I (Krajan)',
    ketuaRT: {
      nama: 'Ketua RT 01',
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
      produksiSusuHarian: 0
    },
    komoditasUnggulan: ['Alpukat Mentega', 'Sapi Perah & Potong'],
    programKerja: []
  },
  {
    id: 'RT 02',
    rtNumber: 2,
    rwNumber: 1,
    dusun: 'Dusun I (Krajan)',
    ketuaRT: {
      nama: 'Ketua RT 02',
      telepon: '',
      fotoUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=300',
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
      produksiSusuHarian: 0
    },
    komoditasUnggulan: ['Alpukat Mentega', 'Sapi Perah & Potong'],
    programKerja: []
  },
  {
    id: 'RT 03',
    rtNumber: 3,
    rwNumber: 1,
    dusun: 'Dusun I (Krajan)',
    ketuaRT: {
      nama: 'Ketua RT 03',
      telepon: '',
      fotoUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=300',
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
      produksiSusuHarian: 0
    },
    komoditasUnggulan: ['Alpukat Mentega', 'Sapi Perah & Potong'],
    programKerja: []
  },
  {
    id: 'RT 04',
    rtNumber: 4,
    rwNumber: 2,
    dusun: 'Dusun II (Tlogo Hill)',
    ketuaRT: {
      nama: 'Ketua RT 04',
      telepon: '',
      fotoUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=300',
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
      produksiSusuHarian: 0
    },
    komoditasUnggulan: ['Alpukat Mentega', 'Sapi Perah & Potong'],
    programKerja: []
  },
  {
    id: 'RT 05',
    rtNumber: 5,
    rwNumber: 2,
    dusun: 'Dusun II (Tlogo Hill)',
    ketuaRT: {
      nama: 'Ketua RT 05',
      telepon: '',
      fotoUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=300',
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
      produksiSusuHarian: 0
    },
    komoditasUnggulan: ['Alpukat Mentega', 'Sapi Perah & Potong'],
    programKerja: []
  },
  {
    id: 'RT 06',
    rtNumber: 6,
    rwNumber: 2,
    dusun: 'Dusun II (Tlogo Hill)',
    ketuaRT: {
      nama: 'Ketua RT 06',
      telepon: '',
      fotoUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=300',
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
      produksiSusuHarian: 0
    },
    komoditasUnggulan: ['Alpukat Mentega', 'Sapi Perah & Potong'],
    programKerja: []
  },
  {
    id: 'RT 07',
    rtNumber: 7,
    rwNumber: 3,
    dusun: 'Dusun III (Watu Indah)',
    ketuaRT: {
      nama: 'Ketua RT 07',
      telepon: '',
      fotoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300',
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
      produksiSusuHarian: 0
    },
    komoditasUnggulan: ['Alpukat Mentega', 'Sapi Perah & Potong'],
    programKerja: []
  },
  {
    id: 'RT 08',
    rtNumber: 8,
    rwNumber: 3,
    dusun: 'Dusun III (Watu Indah)',
    ketuaRT: {
      nama: 'Ketua RT 08',
      telepon: '',
      fotoUrl: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&q=80&w=300',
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
      produksiSusuHarian: 0
    },
    komoditasUnggulan: ['Alpukat Mentega', 'Sapi Perah & Potong'],
    programKerja: []
  },
  {
    id: 'RT 09',
    rtNumber: 9,
    rwNumber: 3,
    dusun: 'Dusun III (Watu Indah)',
    ketuaRT: {
      nama: 'Ketua RT 09',
      telepon: '',
      fotoUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=300',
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
      produksiSusuHarian: 0
    },
    komoditasUnggulan: ['Alpukat Mentega', 'Sapi Perah & Potong'],
    programKerja: []
  },
  {
    id: 'RT 10',
    rtNumber: 10,
    rwNumber: 3,
    dusun: 'Dusun III (Watu Indah)',
    ketuaRT: {
      nama: 'Ketua RT 10',
      telepon: '',
      fotoUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=300',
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
      produksiSusuHarian: 0
    },
    komoditasUnggulan: ['Alpukat Mentega', 'Sapi Perah & Potong'],
    programKerja: []
  }
];

export const LIST_PERANGKAT_DESA: PerangkatDesa[] = [
  {
    id: 'kades',
    nama: 'Drs. H. Bambang Sugiarto',
    jabatan: 'Kepala Desa Tlogowatu',
    nip: '',
    fotoUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=400',
    kontak: '+62 812-3456-7890',
    email: 'kades.tlogowatu@klaten.go.id',
    kategori: 'Kepala Desa',
    profil: 'Memimpin penyelenggaraan pemerintahan desa, pembinaan kemasyarakatan, serta pemberdayaan potensi hortikultura dan peternakan.',
    tugasUtama: [
      'Memimpin penyelenggaraan Pemerintahan Desa Tlogowatu.',
      'Membina ketenteraman dan ketertiban masyarakat.',
      'Mengembangkan potensi sumber daya desa (Alpukat & Peternakan Sapi).'
    ]
  }
];

/**
 * 100% pure initial farmers list: empty array so all stats reflect pure admin inputs and database contents.
 */
export const INITIAL_FARMERS: FarmerData[] = [];
