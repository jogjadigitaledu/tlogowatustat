import React, { useState, useEffect, useRef } from 'react';
import { X, Layout, Image as ImageIcon, Type, ShieldCheck, Sparkles, Check, CheckCircle2, RotateCcw, Upload, Trash2, FileImage, Loader2, UserCheck, PanelBottom, MapPin, Phone, Mail, Clock, Beef, Plus, ArrowUp, ArrowDown, Layers, Eye } from 'lucide-react';
import { WebsiteSettings, PapanSlideItem } from '../types';
import { DEFAULT_WEBSITE_SETTINGS } from '../data/villageData';
import { processAndUploadImage } from '../utils/imageCompressor';
import { ConfirmDialogModal } from './ConfirmDialogModal';

interface EditWebsiteSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  websiteSettings: WebsiteSettings;
  onSaveSettings: (newSettings: WebsiteSettings) => void;
  initialTab?: 'logo' | 'hero-bg' | 'hero-text' | 'sambutan' | 'potensi-sapi' | 'footer';
}

const PRESET_BACKGROUNDS = [
  {
    name: 'Perbukitan & Lahan Subur (Default)',
    url: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&q=80&w=1800'
  },
  {
    name: 'Kebun Alpukat & Pertanian Hijau',
    url: 'https://images.unsplash.com/photo-1595855759920-86582396756a?auto=format&fit=crop&q=80&w=1800'
  },
  {
    name: 'Peternakan Sapi Perah Pedesaan',
    url: 'https://images.unsplash.com/photo-1546445317-29f4545f9d52?auto=format&fit=crop&q=80&w=1800'
  },
  {
    name: 'Pemandangan Lereng Gunung & Desa',
    url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&q=80&w=1800'
  }
];

const PRESET_SAPI_IMAGES = [
  {
    name: 'Sapi Limousin Pedaging Unggul (Default)',
    url: 'https://images.unsplash.com/photo-1570042707223-92f72df9b7e9?auto=format&fit=crop&q=80&w=800'
  },
  {
    name: 'Sapi Simental Bobot Jumbo',
    url: 'https://images.unsplash.com/photo-1546445317-29f4545f9d52?auto=format&fit=crop&q=80&w=800'
  },
  {
    name: 'Kandang Penggemukan Modern & Bersih',
    url: 'https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&q=80&w=800'
  },
  {
    name: 'Peternakan Sapi Padang Rumput Hijau',
    url: 'https://images.unsplash.com/photo-1527153857715-3908f2ae5e81?auto=format&fit=crop&q=80&w=800'
  }
];

export const EditWebsiteSettingsModal: React.FC<EditWebsiteSettingsModalProps> = ({
  isOpen,
  onClose,
  websiteSettings,
  onSaveSettings,
  initialTab = 'logo'
}) => {
  const [activeTab, setActiveTab] = useState<'logo' | 'hero-bg' | 'hero-text' | 'sambutan' | 'potensi-sapi' | 'footer'>(initialTab);

  // Safe string conversion helper to prevent .trim() is not a function errors
  const toCleanString = (val: any): string => {
    if (!val) return '';
    if (typeof val === 'string') return val;
    if (typeof val === 'object' && val.url) return String(val.url);
    return String(val);
  };

  // Local form state
  const [fullBannerLogoUrl, setFullBannerLogoUrl] = useState<string>(toCleanString(websiteSettings.fullBannerLogoUrl));
  const [useFullBannerLogo, setUseFullBannerLogo] = useState<boolean>(websiteSettings.useFullBannerLogo !== false && Boolean(toCleanString(websiteSettings.fullBannerLogoUrl)));
  const [logoUrl, setLogoUrl] = useState<string>(toCleanString(websiteSettings.logoUrl));
  const [logoIconType, setLogoIconType] = useState<WebsiteSettings['logoIconType']>(websiteSettings.logoIconType || 'avocado-cow');
  const [siteTitle, setSiteTitle] = useState(websiteSettings.siteTitle || 'Desa Tlogowatu');
  const [siteSubtitle, setSiteSubtitle] = useState(websiteSettings.siteSubtitle || 'Alpukat & Peternakan Sapi');

  const [heroBackgroundImageUrl, setHeroBackgroundImageUrl] = useState<string>(toCleanString(websiteSettings.heroBackgroundImageUrl));
  const [heroBadgeText, setHeroBadgeText] = useState(websiteSettings.heroBadgeText || '');
  const [heroTitle, setHeroTitle] = useState(websiteSettings.heroTitle || '');
  const [heroSubtitle, setHeroSubtitle] = useState(websiteSettings.heroSubtitle || '');
  const [highlight1, setHighlight1] = useState(websiteSettings.heroHighlights?.highlight1 || '');
  const [highlight2, setHighlight2] = useState(websiteSettings.heroHighlights?.highlight2 || '');
  const [highlight3, setHighlight3] = useState(websiteSettings.heroHighlights?.highlight3 || '');

  // Sambutan Pemimpin Desa State
  const defaultSambutan = DEFAULT_WEBSITE_SETTINGS.sambutan;
  const currentSambutan = websiteSettings.sambutan || defaultSambutan;
  const [sambutanNama, setSambutanNama] = useState(currentSambutan?.namaPemimpin || 'Drs. H. Bambang Sugiarto');
  const [sambutanJabatan, setSambutanJabatan] = useState(currentSambutan?.jabatanPemimpin || 'Kepala Desa Tlogowatu');
  const [sambutanFotoUrl, setSambutanFotoUrl] = useState(toCleanString(currentSambutan?.fotoUrl) || 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=600');
  const [sambutanSubJudul, setSambutanSubJudul] = useState(currentSambutan?.subJudul || 'Sambutan Pemimpin Desa');
  const [sambutanJudul, setSambutanJudul] = useState(currentSambutan?.judulSambutan || '"Gotong Royong Membangun Desa Agrowisata Unggul & Mandiri"');
  const [sambutanIsi, setSambutanIsi] = useState(currentSambutan?.isiSambutan || 'Selamat datang di Portal Digital Desa Tlogowatu. Kami berkomitmen menyajikan transparansi data pertanian dan peternakan per RT, fasilitasi pendataan petani mandiri, serta memperluas pemasaran produk alpukat mentega dan peternakan sapi warga ke kancah nasional.');
  const [sambutanTombol, setSambutanTombol] = useState(currentSambutan?.tombolTeks || 'Lihat Profil Perangkat Desa Lengkap');

  // Footer Settings State
  const defaultFooter = DEFAULT_WEBSITE_SETTINGS.footer;
  const currentFooter = websiteSettings.footer || defaultFooter;
  const [footerDeskripsi, setFooterDeskripsi] = useState(currentFooter?.deskripsi || 'Website Resmi Pemerintah Desa Tlogowatu. Mengedepankan kemajuan agribisnis alpukat mentega super, peternakan sapi unggul, dan transparansi data pertanian RT.');
  const [footerAlamat, setFooterAlamat] = useState(currentFooter?.alamat || 'Jl. Raya Utama No. 45, Desa Tlogowatu, Kec. Kemalang, Kab. Klaten');
  const [footerTelepon, setFooterTelepon] = useState(currentFooter?.telepon || '+62 812-3456-7890');
  const [footerEmail, setFooterEmail] = useState(currentFooter?.email || 'pemdes.tlogowatu@klaten.go.id');
  const [footerJamKerja, setFooterJamKerja] = useState(currentFooter?.jamKerja || 'Senin - Jumat (08.00 - 15.30 WIB)');
  const [footerNewsletterJudul, setFooterNewsletterJudul] = useState(currentFooter?.newsletterJudul || 'Kabar Tlogowatu');
  const [footerNewsletterDeskripsi, setFooterNewsletterDeskripsi] = useState(currentFooter?.newsletterDeskripsi || 'Dapatkan pengumuman harga pasaran alpukat mentega, jadwal vaksinasi sapi, dan agenda desa langsung via WhatsApp/Email.');
  const [footerCopyright, setFooterCopyright] = useState(currentFooter?.copyrightText || '© 2024 Pemerintah Desa Tlogowatu, Kec. Kemalang, Kab. Klaten. Seluruh Hak Cipta Dilindungi.');

  // Potensi Sapi Potong (Limousin & Simental) / Papan Informasi Slide State
  const defaultPotensiSapi = DEFAULT_WEBSITE_SETTINGS.potensiSapi;
  const currentPotensiSapi = websiteSettings.potensiSapi || defaultPotensiSapi;
  const [potensiSapiBadge, setPotensiSapiBadge] = useState(currentPotensiSapi?.badge || 'Penggemukan Sapi Potong');
  const [potensiSapiJudul, setPotensiSapiJudul] = useState(currentPotensiSapi?.judul || 'Sapi Limousin & Simental Unggul');
  const [potensiSapiDeskripsi, setPotensiSapiDeskripsi] = useState(currentPotensiSapi?.deskripsi || 'Pakan fermentasi organik silase yang terintegrasi limbah kebun dan formulasi pakan sehat.');
  const [potensiSapiImageUrl, setPotensiSapiImageUrl] = useState<string>(toCleanString(currentPotensiSapi?.imageUrl) || 'https://images.unsplash.com/photo-1570042707223-92f72df9b7e9?auto=format&fit=crop&q=80&w=800');
  const [potensiSapiTag, setPotensiSapiTag] = useState(currentPotensiSapi?.tagTambahan || 'Bobot 800+ Kg / Ekor • Kualitas Daging Prima');

  // Multi-Slide state
  const [papanSlides, setPapanSlides] = useState<PapanSlideItem[]>(() => {
    if (currentPotensiSapi?.slides && currentPotensiSapi.slides.length > 0) {
      return currentPotensiSapi.slides;
    }
    if (defaultPotensiSapi?.slides && defaultPotensiSapi.slides.length > 0) {
      return defaultPotensiSapi.slides;
    }
    return [
      {
        id: 'slide-1',
        badge: 'Penggemukan Sapi Potong',
        judul: 'Sapi Limousin & Simental Unggul',
        deskripsi: 'Pakan fermentasi organik silase yang terintegrasi limbah kebun dan formulasi pakan sehat.',
        imageUrl: 'https://images.unsplash.com/photo-1570042707223-92f72df9b7e9?auto=format&fit=crop&q=80&w=1200',
        tagTambahan: 'Bobot 800+ Kg / Ekor • Kualitas Daging Prima'
      }
    ];
  });
  const [activeSlideIndex, setActiveSlideIndex] = useState<number>(0);

  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isUploading, setIsUploading] = useState<string | null>(null);
  const [bannerPreviewFailed, setBannerPreviewFailed] = useState<boolean>(false);

  useEffect(() => {
    setBannerPreviewFailed(false);
  }, [fullBannerLogoUrl]);

  // File upload refs & handlers
  const fullBannerLogoFileInputRef = useRef<HTMLInputElement>(null);
  const logoFileInputRef = useRef<HTMLInputElement>(null);
  const heroBgFileInputRef = useRef<HTMLInputElement>(null);
  const sambutanFotoFileInputRef = useRef<HTMLInputElement>(null);
  const sapiImageFileInputRef = useRef<HTMLInputElement>(null);

  const [confirmModalOpen, setConfirmModalOpen] = useState<boolean>(false);

  const handleFullBannerLogoFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsUploading('fullBanner');
      try {
        const result = await processAndUploadImage(file, 1400);
        const cleanUrl = toCleanString(result.url || result);
        setFullBannerLogoUrl(cleanUrl);
        setUseFullBannerLogo(true);
      } catch (err: any) {
        alert('Gagal memproses file logo banner: ' + err.message);
      } finally {
        setIsUploading(null);
        if (e.target) e.target.value = '';
      }
    }
  };

  const handleLogoFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsUploading('logo');
      try {
        const result = await processAndUploadImage(file, 800);
        const cleanUrl = toCleanString(result.url || result);
        setLogoUrl(cleanUrl);
      } catch (err: any) {
        alert('Gagal memproses file logo: ' + err.message);
      } finally {
        setIsUploading(null);
        if (e.target) e.target.value = '';
      }
    }
  };

  const handleHeroBgFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsUploading('heroBg');
      try {
        const result = await processAndUploadImage(file, 1600);
        const cleanUrl = toCleanString(result.url || result);
        setHeroBackgroundImageUrl(cleanUrl);
      } catch (err: any) {
        alert('Gagal memproses gambar background: ' + err.message);
      } finally {
        setIsUploading(null);
        if (e.target) e.target.value = '';
      }
    }
  };

  const handleSambutanFotoFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsUploading('sambutanFoto');
      try {
        const result = await processAndUploadImage(file, 800);
        const cleanUrl = toCleanString(result.url || result);
        setSambutanFotoUrl(cleanUrl);
      } catch (err: any) {
        alert('Gagal memproses foto pemimpin desa: ' + err.message);
      } finally {
        setIsUploading(null);
        if (e.target) e.target.value = '';
      }
    }
  };

  const handleSapiImageFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsUploading('sapiImage');
      try {
        const result = await processAndUploadImage(file, 1000);
        const cleanUrl = toCleanString(result.url || result);
        setPotensiSapiImageUrl(cleanUrl);
      } catch (err: any) {
        alert('Gagal memproses gambar sapi: ' + err.message);
      } finally {
        setIsUploading(null);
        if (e.target) e.target.value = '';
      }
    }
  };

  useEffect(() => {
    if (isOpen) {
      if (initialTab) {
        setActiveTab(initialTab);
      }
      const bannerUrl = toCleanString(websiteSettings.fullBannerLogoUrl);
      setFullBannerLogoUrl(bannerUrl);
      setUseFullBannerLogo(
        websiteSettings.useFullBannerLogo !== undefined
          ? Boolean(websiteSettings.useFullBannerLogo)
          : Boolean(bannerUrl)
      );
      setLogoUrl(toCleanString(websiteSettings.logoUrl));
      setLogoIconType(websiteSettings.logoIconType || 'avocado-cow');
      setSiteTitle(websiteSettings.siteTitle || 'Desa Tlogowatu');
      setSiteSubtitle(websiteSettings.siteSubtitle || 'Alpukat & Peternakan Sapi');

      setHeroBackgroundImageUrl(toCleanString(websiteSettings.heroBackgroundImageUrl));
      setHeroBadgeText(websiteSettings.heroBadgeText || '');
      setHeroTitle(websiteSettings.heroTitle || '');
      setHeroSubtitle(websiteSettings.heroSubtitle || '');
      setHighlight1(websiteSettings.heroHighlights?.highlight1 || '');
      setHighlight2(websiteSettings.heroHighlights?.highlight2 || '');
      setHighlight3(websiteSettings.heroHighlights?.highlight3 || '');

      const s = websiteSettings.sambutan || DEFAULT_WEBSITE_SETTINGS.sambutan;
      setSambutanNama(s?.namaPemimpin || 'Drs. H. Bambang Sugiarto');
      setSambutanJabatan(s?.jabatanPemimpin || 'Kepala Desa Tlogowatu');
      setSambutanFotoUrl(toCleanString(s?.fotoUrl) || 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=600');
      setSambutanSubJudul(s?.subJudul || 'Sambutan Pemimpin Desa');
      setSambutanJudul(s?.judulSambutan || '"Gotong Royong Membangun Desa Agrowisata Unggul & Mandiri"');
      setSambutanIsi(s?.isiSambutan || 'Selamat datang di Portal Digital Desa Tlogowatu. Kami berkomitmen menyajikan transparansi data pertanian dan peternakan per RT, fasilitasi pendataan petani mandiri, serta memperluas pemasaran produk alpukat mentega dan peternakan sapi warga ke kancah nasional.');
      setSambutanTombol(s?.tombolTeks || 'Lihat Profil Perangkat Desa Lengkap');

      const f = websiteSettings.footer || DEFAULT_WEBSITE_SETTINGS.footer;
      setFooterDeskripsi(f?.deskripsi || 'Website Resmi Pemerintah Desa Tlogowatu. Mengedepankan kemajuan agribisnis alpukat mentega super, peternakan sapi unggul, dan transparansi data pertanian RT.');
      setFooterAlamat(f?.alamat || 'Jl. Raya Utama No. 45, Desa Tlogowatu, Kec. Kemalang, Kab. Klaten');
      setFooterTelepon(f?.telepon || '+62 812-3456-7890');
      setFooterEmail(f?.email || 'pemdes.tlogowatu@klaten.go.id');
      setFooterJamKerja(f?.jamKerja || 'Senin - Jumat (08.00 - 15.30 WIB)');
      setFooterNewsletterJudul(f?.newsletterJudul || 'Kabar Tlogowatu');
      setFooterNewsletterDeskripsi(f?.newsletterDeskripsi || 'Dapatkan pengumuman harga pasaran alpukat mentega, jadwal vaksinasi sapi, dan agenda desa langsung via WhatsApp/Email.');
      setFooterCopyright(f?.copyrightText || '© 2024 Pemerintah Desa Tlogowatu, Kec. Kemalang, Kab. Klaten. Seluruh Hak Cipta Dilindungi.');

      const ps = websiteSettings.potensiSapi || DEFAULT_WEBSITE_SETTINGS.potensiSapi;
      setPotensiSapiBadge(ps?.badge || 'Penggemukan Sapi Potong');
      setPotensiSapiJudul(ps?.judul || 'Sapi Limousin & Simental Unggul');
      setPotensiSapiDeskripsi(ps?.deskripsi || 'Pakan fermentasi organik silase yang terintegrasi limbah kebun dan formulasi pakan sehat.');
      setPotensiSapiImageUrl(toCleanString(ps?.imageUrl) || 'https://images.unsplash.com/photo-1570042707223-92f72df9b7e9?auto=format&fit=crop&q=80&w=800');
      setPotensiSapiTag(ps?.tagTambahan || 'Bobot 800+ Kg / Ekor • Kualitas Daging Prima');

      if (ps?.slides && ps.slides.length > 0) {
        setPapanSlides(ps.slides);
      } else if (DEFAULT_WEBSITE_SETTINGS.potensiSapi?.slides && DEFAULT_WEBSITE_SETTINGS.potensiSapi.slides.length > 0) {
        setPapanSlides(DEFAULT_WEBSITE_SETTINGS.potensiSapi.slides);
      } else {
        setPapanSlides([
          {
            id: 'slide-1',
            badge: ps?.badge || 'Penggemukan Sapi Potong',
            judul: ps?.judul || 'Sapi Limousin & Simental Unggul',
            deskripsi: ps?.deskripsi || 'Pakan fermentasi organik silase yang terintegrasi limbah kebun dan formulasi pakan sehat.',
            imageUrl: toCleanString(ps?.imageUrl) || 'https://images.unsplash.com/photo-1570042707223-92f72df9b7e9?auto=format&fit=crop&q=80&w=1200',
            tagTambahan: ps?.tagTambahan || 'Bobot 800+ Kg / Ekor • Kualitas Daging Prima'
          }
        ]);
      }
      setActiveSlideIndex(0);

      setSavedSuccess(false);
    }
  }, [isOpen, websiteSettings, initialTab]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanBannerUrl = toCleanString(fullBannerLogoUrl).trim();
    const cleanLogoUrl = toCleanString(logoUrl).trim();
    const cleanHeroBg = toCleanString(heroBackgroundImageUrl).trim();
    const cleanSambutanFoto = toCleanString(sambutanFotoUrl).trim();
    const cleanSapiImage = toCleanString(potensiSapiImageUrl).trim();

    // Ensure valid slides
    const cleanSlides: PapanSlideItem[] = papanSlides.map((slide, idx) => ({
      id: slide.id || `slide-${idx + 1}-${Date.now()}`,
      badge: (slide.badge || 'Papan Informasi').trim(),
      judul: (slide.judul || 'Judul Informasi Desa').trim(),
      deskripsi: (slide.deskripsi || '').trim(),
      imageUrl: toCleanString(slide.imageUrl).trim() || 'https://images.unsplash.com/photo-1570042707223-92f72df9b7e9?auto=format&fit=crop&q=80&w=1200',
      tagTambahan: (slide.tagTambahan || '').trim()
    }));

    const firstSlide = cleanSlides[0];

    const newSettings: WebsiteSettings = {
      fullBannerLogoUrl: cleanBannerUrl,
      useFullBannerLogo: useFullBannerLogo && Boolean(cleanBannerUrl),
      logoUrl: cleanLogoUrl,
      logoIconType,
      siteTitle: siteTitle.trim() || 'Desa Tlogowatu',
      siteSubtitle: siteSubtitle.trim() || 'Alpukat & Peternakan Sapi',
      heroBackgroundImageUrl: cleanHeroBg || PRESET_BACKGROUNDS[0].url,
      heroBadgeText: heroBadgeText.trim() || 'Desa Mandiri Agribisnis 2024',
      heroTitle: heroTitle.trim() || 'Tlogowatu: Pusat Pertanian Alpukat & Peternakan Sapi Unggul',
      heroSubtitle: heroSubtitle.trim() || 'Mewujudkan kedaulatan pangan desa...',
      heroHighlights: {
        highlight1: highlight1.trim() || '85 Ha Kebun Alpukat',
        highlight2: highlight2.trim() || '1,200 Ekor Sapi Unggul',
        highlight3: highlight3.trim() || 'BUMDes Olahan Susu'
      },
      sambutan: {
        namaPemimpin: sambutanNama.trim() || 'Drs. H. Bambang Sugiarto',
        jabatanPemimpin: sambutanJabatan.trim() || 'Kepala Desa Tlogowatu',
        fotoUrl: cleanSambutanFoto || 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=600',
        subJudul: sambutanSubJudul.trim() || 'Sambutan Pemimpin Desa',
        judulSambutan: sambutanJudul.trim() || '"Gotong Royong Membangun Desa Agrowisata Unggul & Mandiri"',
        isiSambutan: sambutanIsi.trim() || 'Selamat datang di Portal Digital Desa Tlogowatu. Kami berkomitmen menyajikan transparansi data pertanian dan peternakan per RT, fasilitasi pendataan petani mandiri, serta memperluas pemasaran produk alpukat mentega dan peternakan sapi warga ke kancah nasional.',
        tombolTeks: sambutanTombol.trim() || 'Lihat Profil Perangkat Desa Lengkap'
      },
      footer: {
        deskripsi: footerDeskripsi.trim() || 'Website Resmi Pemerintah Desa Tlogowatu. Mengedepankan kemajuan agribisnis alpukat mentega super, peternakan sapi unggul, dan transparansi data pertanian RT.',
        alamat: footerAlamat.trim() || 'Jl. Raya Utama No. 45, Desa Tlogowatu, Kec. Kemalang, Kab. Klaten',
        telepon: footerTelepon.trim() || '+62 812-3456-7890',
        email: footerEmail.trim() || 'pemdes.tlogowatu@klaten.go.id',
        jamKerja: footerJamKerja.trim() || 'Senin - Jumat (08.00 - 15.30 WIB)',
        newsletterJudul: footerNewsletterJudul.trim() || 'Kabar Tlogowatu',
        newsletterDeskripsi: footerNewsletterDeskripsi.trim() || 'Dapatkan pengumuman harga pasaran alpukat mentega, jadwal vaksinasi sapi, dan agenda desa langsung via WhatsApp/Email.',
        copyrightText: footerCopyright.trim() || '© 2024 Pemerintah Desa Tlogowatu, Kec. Kemalang, Kab. Klaten. Seluruh Hak Cipta Dilindungi.'
      },
      potensiSapi: {
        badge: firstSlide?.badge || potensiSapiBadge.trim() || 'Penggemukan Sapi Potong',
        judul: firstSlide?.judul || potensiSapiJudul.trim() || 'Sapi Limousin & Simental Unggul',
        deskripsi: firstSlide?.deskripsi || potensiSapiDeskripsi.trim() || 'Pakan fermentasi organik silase yang terintegrasi limbah kebun dan formulasi pakan sehat.',
        imageUrl: firstSlide?.imageUrl || cleanSapiImage || 'https://images.unsplash.com/photo-1570042707223-92f72df9b7e9?auto=format&fit=crop&q=80&w=800',
        tagTambahan: firstSlide?.tagTambahan || potensiSapiTag.trim() || 'Bobot 800+ Kg / Ekor • Kualitas Daging Prima',
        slides: cleanSlides
      }
    };

    onSaveSettings(newSettings);
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 600);
  };

  const handleResetToDefault = () => {
    setConfirmModalOpen(true);
  };

  const handleConfirmReset = () => {
    onSaveSettings(DEFAULT_WEBSITE_SETTINGS);
    setConfirmModalOpen(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-hidden">
      <div className="bg-white rounded-2xl sm:rounded-3xl max-w-2xl w-full max-h-[94vh] sm:max-h-[90vh] flex flex-col relative shadow-2xl border border-[#c1c8c2] animate-in zoom-in-95 duration-200 overflow-hidden">
        
        {/* Modal Header */}
        <div className="px-4 py-3 sm:px-6 sm:py-3.5 border-b border-[#c1c8c2] bg-[#f8faf9] shrink-0 relative pr-12">
          <button
            onClick={onClose}
            className="absolute top-3 right-3 p-1.5 rounded-full hover:bg-gray-200 text-gray-500 transition-colors"
            title="Tutup Modal"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>

          <div className="space-y-0.5">
            <div className="flex items-center gap-1.5 text-[#7e562e] text-[10px] sm:text-xs font-bold uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5 text-[#1b4332]" />
              <span>Panel Administrator Custom Tampilan</span>
            </div>
            <h2 className="text-base sm:text-xl font-extrabold text-[#012d1d] flex items-center gap-2">
              <Layout className="w-4 h-4 sm:w-5 sm:h-5 text-[#1b4332]" />
              <span>Kelola Tampilan & Informasi Website</span>
            </h2>
            <p className="text-[11px] sm:text-xs text-[#717973] line-clamp-1">
              Ubah identitas visual logo, foto background hero banner, teks sambutan, slide informasi, dan footer.
            </p>
          </div>
        </div>

        {/* Tabs for Organization */}
        <div className="flex border-b border-[#c1c8c2] px-3 sm:px-5 pt-1.5 gap-1 overflow-x-auto shrink-0 bg-white scrollbar-none">
          <button
            type="button"
            onClick={() => setActiveTab('logo')}
            className={`pb-2 px-2.5 text-xs font-bold transition-all flex items-center gap-1.5 border-b-2 whitespace-nowrap ${
              activeTab === 'logo'
                ? 'border-[#1b4332] text-[#012d1d]'
                : 'border-transparent text-[#717973] hover:text-[#012d1d]'
            }`}
          >
            <Type className="w-3.5 h-3.5" />
            <span>1. Logo Website</span>
          </button>
          
          <button
            type="button"
            onClick={() => setActiveTab('hero-bg')}
            className={`pb-2 px-2.5 text-xs font-bold transition-all flex items-center gap-1.5 border-b-2 whitespace-nowrap ${
              activeTab === 'hero-bg'
                ? 'border-[#1b4332] text-[#012d1d]'
                : 'border-transparent text-[#717973] hover:text-[#012d1d]'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>2. Background Hero</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('hero-text')}
            className={`pb-2 px-2.5 text-xs font-bold transition-all flex items-center gap-1.5 border-b-2 whitespace-nowrap ${
              activeTab === 'hero-text'
                ? 'border-[#1b4332] text-[#012d1d]'
                : 'border-transparent text-[#717973] hover:text-[#012d1d]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>3. Teks Banner</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('sambutan')}
            className={`pb-2 px-2.5 text-xs font-bold transition-all flex items-center gap-1.5 border-b-2 whitespace-nowrap ${
              activeTab === 'sambutan'
                ? 'border-[#1b4332] text-[#012d1d]'
                : 'border-transparent text-[#717973] hover:text-[#012d1d]'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5 text-[#7e562e]" />
            <span>4. Sambutan Pemimpin</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('potensi-sapi')}
            className={`pb-2 px-2.5 text-xs font-bold transition-all flex items-center gap-1.5 border-b-2 whitespace-nowrap ${
              activeTab === 'potensi-sapi'
                ? 'border-[#1b4332] text-[#012d1d]'
                : 'border-transparent text-[#717973] hover:text-[#012d1d]'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5 text-[#7e562e]" />
            <span>5. Papan Slide Gambar</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('footer')}
            className={`pb-2 px-2.5 text-xs font-bold transition-all flex items-center gap-1.5 border-b-2 whitespace-nowrap ${
              activeTab === 'footer'
                ? 'border-[#1b4332] text-[#012d1d]'
                : 'border-transparent text-[#717973] hover:text-[#012d1d]'
            }`}
          >
            <PanelBottom className="w-3.5 h-3.5 text-[#1b4332]" />
            <span>6. Info Footer</span>
          </button>
        </div>

        {savedSuccess ? (
          <div className="p-8 m-4 bg-[#c1ecd4] text-[#002114] rounded-2xl text-center space-y-2 animate-in fade-in duration-200">
            <CheckCircle2 className="w-10 h-10 text-[#1b4332] mx-auto" />
            <p className="font-extrabold text-base">Perubahan Berhasil Disimpan!</p>
            <p className="text-xs">Tampilan website telah diperbarui secara langsung.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex-1 flex flex-col min-h-0 overflow-hidden">
            <div className="flex-1 overflow-y-auto p-3.5 sm:p-5 space-y-4">

            {/* TAB 1: LOGO & NAMA WEBSITE */}
            {activeTab === 'logo' && (
              <div className="space-y-5 animate-in fade-in duration-150">

                {/* OPTION 1: FULL BANNER LOGO */}
                <div className="p-4 bg-gradient-to-br from-[#1b4332]/10 via-[#c1ecd4]/20 to-white rounded-2xl border-2 border-[#1b4332]/40 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-[#1b4332]" />
                      <h3 className="font-extrabold text-[#012d1d] text-sm">
                        Upload Logo Banner Website Menyeluruh
                      </h3>
                    </div>
                    {fullBannerLogoUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setFullBannerLogoUrl('');
                          setUseFullBannerLogo(false);
                        }}
                        className="text-[11px] font-bold text-red-600 hover:text-red-800 flex items-center gap-1 bg-white px-2.5 py-1 rounded-lg border border-red-200 shadow-sm"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus Logo Banner</span>
                      </button>
                    )}
                  </div>
                  <p className="text-xs text-[#717973]">
                    Upload gambar logo banner lanskap/horizontal yang sudah berisi gabungan logo/simbol dan tulisan nama desa. Gambar ini akan langsung menggantikan logo kecil dan tulisan teks nama desa di seluruh header & footer.
                  </p>

                  <div className="space-y-2 p-3 bg-white/90 rounded-xl border border-[#1b4332]/30 shadow-sm">
                    <label htmlFor="full-banner-file-input" className="block text-xs font-extrabold text-[#012d1d]">
                      Pilih File Gambar Logo Banner dari Perangkat (Komputer / HP):
                    </label>
                    <input
                      id="full-banner-file-input"
                      type="file"
                      ref={fullBannerLogoFileInputRef}
                      onChange={handleFullBannerLogoFileUpload}
                      accept="image/png, image/jpeg, image/webp, image/svg+xml"
                      disabled={Boolean(isUploading)}
                      className="w-full text-xs text-[#012d1d] file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-extrabold file:bg-[#1b4332] file:text-white hover:file:bg-[#012d1d] file:cursor-pointer cursor-pointer bg-[#f4fafd] p-1.5 rounded-xl border border-[#c1c8c2] transition-colors"
                    />
                    <div className="flex items-center justify-between text-[11px] text-[#717973] font-medium pt-0.5">
                      <span>Format: PNG, JPG, WEBP, SVG (Maks. 8MB)</span>
                      {isUploading === 'fullBanner' && (
                        <span className="text-[#1b4332] font-bold flex items-center gap-1">
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-[#1b4332]" />
                          Memproses & Mengupload Logo...
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1 pt-1">
                    <label className="text-xs font-bold text-[#012d1d]">
                      Atau Link / URL Gambar Banner Logo Menyeluruh:
                    </label>
                    <input
                      type="text"
                      value={fullBannerLogoUrl}
                      onChange={(e) => {
                        setFullBannerLogoUrl(e.target.value);
                        if (e.target.value.trim()) {
                          setUseFullBannerLogo(true);
                        }
                      }}
                      placeholder="https://domain-desa.id/logo-banner-lengkap.png atau data:image/..."
                      className="w-full p-2.5 rounded-xl bg-white border border-[#c1c8c2] focus:outline-none focus:border-[#1b4332] text-xs font-mono text-[#012d1d]"
                    />
                  </div>

                  {/* Checkbox Toggle is ALWAYS visible so user never misses the setting */}
                  <label className="flex items-center gap-2.5 p-3 bg-white/80 rounded-xl border border-[#c1c8c2] cursor-pointer hover:bg-white transition-colors">
                    <input
                      type="checkbox"
                      checked={useFullBannerLogo}
                      onChange={(e) => setUseFullBannerLogo(e.target.checked)}
                      className="w-4 h-4 text-[#1b4332] rounded focus:ring-[#1b4332] cursor-pointer shrink-0"
                    />
                    <div className="flex flex-col">
                      <span className="text-xs font-extrabold text-[#012d1d]">
                        Aktifkan Mode Logo Banner Menyeluruh
                      </span>
                      <span className="text-[10.5px] text-[#717973]">
                        Gunakan gambar logo banner lanskap di atas untuk menggantikan ikon kecil & teks nama desa di header.
                      </span>
                    </div>
                  </label>

                  {useFullBannerLogo && (
                    <div className="p-3 bg-[#012d1d] rounded-xl border border-[#c1ecd4]/40 mt-2">
                      <div className="text-[10px] text-[#c1ecd4] font-bold uppercase tracking-wider mb-1.5 flex items-center justify-between">
                        <span>Pratinjau Logo Banner di Header:</span>
                        <span className="text-[9px] bg-[#c1ecd4] text-[#002114] px-2 py-0.5 rounded-full font-extrabold">
                          {bannerPreviewFailed ? 'Format Tidak Sesuai' : 'Aktif & Siap'}
                        </span>
                      </div>
                      {toCleanString(fullBannerLogoUrl).trim() !== '' ? (
                        <div className="bg-white/10 p-2.5 rounded-lg flex flex-col items-start gap-2">
                          {!bannerPreviewFailed ? (
                            <div className="p-2 bg-white/20 rounded-lg flex items-center justify-center w-full sm:w-auto">
                              <img
                                key={toCleanString(fullBannerLogoUrl)}
                                src={toCleanString(fullBannerLogoUrl)}
                                alt="Banner Logo Preview"
                                className="h-10 sm:h-12 max-w-[280px] sm:max-w-[360px] object-contain drop-shadow-sm"
                                onError={() => setBannerPreviewFailed(true)}
                              />
                            </div>
                          ) : (
                            <div className="p-2 bg-yellow-950/60 border border-yellow-500/40 rounded-lg text-yellow-200 text-xs w-full">
                              ⚠️ Gambar tidak dapat dimuat. Silakan coba upload ulang berkas PNG, JPG, WEBP, atau SVG yang valid.
                            </div>
                          )}
                          <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-white/10 w-full text-[11px]">
                            <span className="text-[#c1ecd4] font-medium truncate max-w-[220px]">
                              ✓ Logo Banner Dimuat
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setFullBannerLogoUrl('');
                                setUseFullBannerLogo(false);
                              }}
                              className="text-red-300 hover:text-red-100 font-bold text-xs underline"
                            >
                              Hapus Banner
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="p-2.5 bg-yellow-950/40 border border-yellow-500/30 rounded-lg text-yellow-200 text-xs">
                          ⚠️ Mode Logo Banner diaktifkan. Silakan klik <b>"Pilih File Gambar Logo Banner..."</b> di atas atau tempel link URL agar logo dapat tampil di header.
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="p-4 bg-[#e8eff1] rounded-2xl border border-[#c1c8c2] space-y-3">
                  <h3 className="font-extrabold text-[#012d1d] text-sm flex items-center gap-2">
                    <Type className="w-4 h-4 text-[#1b4332]" />
                    Atur Nama Website Standar (Jika tidak memakai Logo Banner)
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-[#012d1d]">
                        Judul Utama Website *
                      </label>
                      <input
                        type="text"
                        required
                        value={siteTitle}
                        onChange={(e) => setSiteTitle(e.target.value)}
                        placeholder="Contoh: Desa Tlogowatu"
                        className="w-full p-2.5 rounded-xl bg-white border border-[#c1c8c2] focus:outline-none focus:border-[#1b4332] text-xs font-bold text-[#012d1d]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-[#012d1d]">
                        Sub-Judul / Tagline Samping Logo
                      </label>
                      <input
                        type="text"
                        value={siteSubtitle}
                        onChange={(e) => setSiteSubtitle(e.target.value)}
                        placeholder="Contoh: Alpukat & Peternakan Sapi"
                        className="w-full p-2.5 rounded-xl bg-white border border-[#c1c8c2] focus:outline-none focus:border-[#1b4332] text-xs font-semibold text-[#012d1d]"
                      />
                    </div>
                  </div>
                </div>

                {/* Logo Image / Icon Configuration */}
                <div className="p-4 bg-white rounded-2xl border border-[#c1c8c2] space-y-4">
                  <h3 className="font-extrabold text-[#012d1d] text-sm flex items-center gap-2">
                    <ImageIcon className="w-4 h-4 text-[#1b4332]" />
                    Atur Gambar Logo / Ikon Symbol Website
                  </h3>

                  {/* Upload File Section for Logo */}
                  <div className="p-3.5 bg-[#f4fafd] rounded-2xl border-2 border-dashed border-[#1b4332]/30 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Upload className="w-4 h-4 text-[#1b4332]" />
                        <span className="text-xs font-extrabold text-[#012d1d]">Upload File Logo dari Komputer / HP</span>
                      </div>
                      {logoUrl && (
                        <button
                          type="button"
                          onClick={() => setLogoUrl('')}
                          className="text-[11px] font-bold text-red-600 hover:text-red-800 flex items-center gap-1"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Hapus Logo Custom</span>
                        </button>
                      )}
                    </div>

                    <div className="space-y-2 p-2 bg-white/90 rounded-xl border border-[#1b4332]/20">
                      <label htmlFor="logo-file-input" className="block text-xs font-extrabold text-[#012d1d]">
                        Pilih File Logo dari Komputer / HP:
                      </label>
                      <input
                        id="logo-file-input"
                        type="file"
                        ref={logoFileInputRef}
                        onChange={handleLogoFileUpload}
                        accept="image/png, image/jpeg, image/webp, image/svg+xml"
                        disabled={Boolean(isUploading)}
                        className="w-full text-xs text-[#012d1d] file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-extrabold file:bg-[#1b4332] file:text-white hover:file:bg-[#012d1d] file:cursor-pointer cursor-pointer bg-[#f4fafd] p-1.5 rounded-xl border border-[#c1c8c2] transition-colors"
                      />
                      <div className="flex items-center justify-between text-[11px] text-[#717973] font-medium">
                        <span>Format: PNG, JPG, WEBP, SVG (Maks. 5MB)</span>
                        {isUploading === 'logo' && (
                          <span className="text-[#1b4332] font-bold flex items-center gap-1">
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#1b4332]" />
                            Memproses Logo...
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#012d1d]">
                      Atau Masukkan Link / URL Gambar Custom Logo
                    </label>
                    <input
                      type="url"
                      value={logoUrl}
                      onChange={(e) => setLogoUrl(e.target.value)}
                      placeholder="https://domain-desa.id/logo-resmi.png atau data:image/..."
                      className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2] focus:outline-none focus:border-[#1b4332] text-xs text-[#012d1d]"
                    />
                    <p className="text-[11px] text-[#717973]">
                      *Kosongkan URL jika ingin menggunakan Ikon Simbol Vektor bawaan di bawah ini.
                    </p>
                  </div>

                  <div className="space-y-2 pt-2">
                    <label className="text-xs font-bold text-[#012d1d] block">
                      Pilih Ikon Simbol Logo Preset:
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                      {[
                        { id: 'avocado-cow', label: 'Alpukat & Sapi' },
                        { id: 'sprout', label: 'Tunas Hijau' },
                        { id: 'beef', label: 'Peternakan' },
                        { id: 'building', label: 'Pemdes' },
                        { id: 'shield', label: 'Perisai' },
                      ].map((type) => (
                        <button
                          key={type.id}
                          type="button"
                          onClick={() => setLogoIconType(type.id as any)}
                          className={`p-2.5 rounded-xl border text-xs font-bold transition-all flex flex-col items-center gap-1 ${
                            logoIconType === type.id && !logoUrl
                              ? 'bg-[#1b4332] text-white border-[#1b4332] shadow-sm'
                              : 'bg-[#f4fafd] text-[#012d1d] border-[#c1c8c2] hover:bg-gray-100'
                          }`}
                        >
                          {type.id === 'avocado-cow' && <span className="text-base">🥑</span>}
                          {type.id === 'sprout' && <span className="text-base">🌱</span>}
                          {type.id === 'beef' && <span className="text-base">🐄</span>}
                          {type.id === 'building' && <span className="text-base">🏛️</span>}
                          {type.id === 'shield' && <span className="text-base">🛡️</span>}
                          <span className="text-[10px]">{type.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Live Preview Box */}
                  <div className="pt-3 border-t border-[#c1c8c2]/50">
                    <div className="text-[11px] font-bold text-[#717973] uppercase tracking-wider mb-2">
                      Pratinjau Logo Header:
                    </div>
                    <div className="p-3 bg-[#012d1d] text-white rounded-2xl flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#1b4332] flex items-center justify-center overflow-hidden border border-[#c1ecd4]/30 shrink-0">
                          {logoUrl && logoUrl.trim() !== '' ? (
                            <img src={logoUrl} alt="Preview" className="w-full h-full object-cover" />
                          ) : (
                            <span className="text-lg">
                              {logoIconType === 'avocado-cow' ? '🥑' : logoIconType === 'sprout' ? '🌱' : logoIconType === 'beef' ? '🐄' : logoIconType === 'building' ? '🏛️' : '🛡️'}
                            </span>
                          )}
                        </div>
                        <div>
                          <div className="font-extrabold text-base leading-tight">{siteTitle || 'Desa Tlogowatu'}</div>
                          <div className="text-[10px] text-[#c1ecd4] font-semibold uppercase">{siteSubtitle || 'Alpukat & Peternakan Sapi'}</div>
                        </div>
                      </div>
                      <span className="text-[10px] bg-[#c1ecd4] text-[#002114] px-2 py-0.5 rounded-full font-bold">
                        Header Live
                      </span>
                    </div>
                  </div>

                </div>
              </div>
            )}

            {/* TAB 2: FOTO BACKGROUND BANNER */}
            {activeTab === 'hero-bg' && (
              <div className="space-y-5 animate-in fade-in duration-150">
                <div className="p-4 bg-white rounded-2xl border border-[#c1c8c2] space-y-4">
                  <h3 className="font-extrabold text-[#012d1d] text-sm flex items-center gap-2">
                    <ImageIcon className="w-4 h-4 text-[#1b4332]" />
                    Upload atau Pilih Foto Background Halaman Depan
                  </h3>

                  {/* Upload File Section for Background Banner */}
                  <div className="p-3.5 bg-[#f4fafd] rounded-2xl border-2 border-dashed border-[#1b4332]/30 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Upload className="w-4 h-4 text-[#1b4332]" />
                        <span className="text-xs font-extrabold text-[#012d1d]">Upload Gambar Banner dari Komputer / HP</span>
                      </div>
                      {heroBackgroundImageUrl && (
                        <button
                          type="button"
                          onClick={() => setHeroBackgroundImageUrl(PRESET_BACKGROUNDS[0].url)}
                          className="text-[11px] font-bold text-red-600 hover:text-red-800 flex items-center gap-1"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Reset ke Preset Default</span>
                        </button>
                      )}
                    </div>

                    <div className="space-y-2 p-2 bg-white/90 rounded-xl border border-[#1b4332]/20">
                      <label htmlFor="hero-bg-file-input" className="block text-xs font-extrabold text-[#012d1d]">
                        Pilih File Gambar Background Banner dari Perangkat:
                      </label>
                      <input
                        id="hero-bg-file-input"
                        type="file"
                        ref={heroBgFileInputRef}
                        onChange={handleHeroBgFileUpload}
                        accept="image/png, image/jpeg, image/webp"
                        disabled={Boolean(isUploading)}
                        className="w-full text-xs text-[#012d1d] file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-extrabold file:bg-[#1b4332] file:text-white hover:file:bg-[#012d1d] file:cursor-pointer cursor-pointer bg-[#f4fafd] p-1.5 rounded-xl border border-[#c1c8c2] transition-colors"
                      />
                      <div className="flex items-center justify-between text-[11px] text-[#717973] font-medium">
                        <span>Format: PNG, JPG, WEBP (Maks. 10MB)</span>
                        {isUploading === 'heroBg' && (
                          <span className="text-[#1b4332] font-bold flex items-center gap-1">
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#1b4332]" />
                            Memproses Gambar Banner...
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#012d1d]">
                      Atau Masukkan Link / URL Gambar Background Hero *
                    </label>
                    <input
                      type="text"
                      required
                      value={heroBackgroundImageUrl}
                      onChange={(e) => setHeroBackgroundImageUrl(e.target.value)}
                      placeholder="https://images.unsplash.com/photo-... atau data:image/..."
                      className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2] focus:outline-none focus:border-[#1b4332] text-xs text-[#012d1d] font-mono"
                    />
                  </div>

                  <div className="space-y-2 pt-2">
                    <label className="text-xs font-bold text-[#012d1d] block">
                      Atau Pilih Gambar Preset Pemandangan Desa HD:
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {PRESET_BACKGROUNDS.map((bg, idx) => (
                        <div
                          key={idx}
                          onClick={() => setHeroBackgroundImageUrl(bg.url)}
                          className={`group relative rounded-2xl overflow-hidden cursor-pointer border-2 transition-all ${
                            heroBackgroundImageUrl === bg.url
                              ? 'border-[#1b4332] ring-2 ring-[#c1ecd4]'
                              : 'border-transparent opacity-80 hover:opacity-100'
                          }`}
                        >
                          <img src={bg.url} alt={bg.name} className="w-full h-24 object-cover group-hover:scale-105 transition-transform duration-300" />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-2.5 flex items-end justify-between">
                            <span className="text-[11px] font-bold text-white leading-tight">{bg.name}</span>
                            {heroBackgroundImageUrl === bg.url && (
                              <span className="bg-[#1b4332] text-[#c1ecd4] p-1 rounded-full shrink-0">
                                <Check className="w-3.5 h-3.5" />
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Live Background Preview */}
                  <div className="pt-2">
                    <div className="text-[11px] font-bold text-[#717973] uppercase tracking-wider mb-2">
                      Pratinjau Foto Banner Depan:
                    </div>
                    <div 
                      className="relative h-28 rounded-2xl overflow-hidden bg-cover bg-center border border-[#c1c8c2] flex items-center justify-center p-4 text-center text-white"
                      style={{ backgroundImage: `url('${heroBackgroundImageUrl}')` }}
                    >
                      <div className="absolute inset-0 bg-black/50" />
                      <div className="relative z-10 font-extrabold text-sm max-w-md drop-shadow">
                        "{heroTitle || 'Judul Utama Banner Desa'}"
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            )}

            {/* TAB 3: TEKS HALAMAN DEPAN */}
            {activeTab === 'hero-text' && (
              <div className="space-y-4 animate-in fade-in duration-150">
                <div className="p-4 bg-white rounded-2xl border border-[#c1c8c2] space-y-4">
                  <h3 className="font-extrabold text-[#012d1d] text-sm flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#1b4332]" />
                    Kelola Teks & Tulisan Sambutan Banner Utama
                  </h3>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#012d1d]">
                      Teks Lencana Header (Badge Atas)
                    </label>
                    <input
                      type="text"
                      value={heroBadgeText}
                      onChange={(e) => setHeroBadgeText(e.target.value)}
                      placeholder="Contoh: Desa Mandiri Agribisnis 2024"
                      className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2] focus:outline-none focus:border-[#1b4332] text-xs font-bold text-[#012d1d]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#012d1d]">
                      Judul Utama Halaman Depan (Heading Hero) *
                    </label>
                    <textarea
                      required
                      rows={2}
                      value={heroTitle}
                      onChange={(e) => setHeroTitle(e.target.value)}
                      placeholder="Contoh: Tlogowatu: Pusat Pertanian Alpukat & Peternakan Sapi Unggul"
                      className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2] focus:outline-none focus:border-[#1b4332] text-xs font-bold text-[#012d1d]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#012d1d]">
                      Deskripsi Paragraf Sambutan (Sub-heading) *
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={heroSubtitle}
                      onChange={(e) => setHeroSubtitle(e.target.value)}
                      placeholder="Deskripsi singkat mengenai potensi desa..."
                      className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2] focus:outline-none focus:border-[#1b4332] text-xs text-[#012d1d]"
                    />
                  </div>

                  {/* Highlights Bullet Points */}
                  <div className="pt-2 border-t border-[#c1c8c2]/60 space-y-3">
                    <label className="text-xs font-bold text-[#012d1d] block">
                      3 Poin Ringkasan Highlight di Bawah Banner:
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="space-y-1">
                        <span className="text-[11px] font-bold text-[#7e562e]">Poin Highlight 1</span>
                        <input
                          type="text"
                          value={highlight1}
                          onChange={(e) => setHighlight1(e.target.value)}
                          placeholder="85 Ha Kebun Alpukat"
                          className="w-full p-2 rounded-xl bg-[#f4fafd] border border-[#c1c8c2] text-xs font-semibold text-[#012d1d]"
                        />
                      </div>
                      <div className="space-y-1">
                        <span className="text-[11px] font-bold text-[#7e562e]">Poin Highlight 2</span>
                        <input
                          type="text"
                          value={highlight2}
                          onChange={(e) => setHighlight2(e.target.value)}
                          placeholder="1,200 Ekor Sapi Unggul"
                          className="w-full p-2 rounded-xl bg-[#f4fafd] border border-[#c1c8c2] text-xs font-semibold text-[#012d1d]"
                        />
                      </div>
                      <div className="space-y-1">
                        <span className="text-[11px] font-bold text-[#7e562e]">Poin Highlight 3</span>
                        <input
                          type="text"
                          value={highlight3}
                          onChange={(e) => setHighlight3(e.target.value)}
                          placeholder="BUMDes Olahan Susu"
                          className="w-full p-2 rounded-xl bg-[#f4fafd] border border-[#c1c8c2] text-xs font-semibold text-[#012d1d]"
                        />
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            )}

            {/* TAB 4: SAMBUTAN PEMIMPIN DESA */}
            {activeTab === 'sambutan' && (
              <div className="space-y-5 animate-in fade-in duration-150">
                <div className="p-4 bg-white rounded-2xl border border-[#c1c8c2] space-y-4">
                  <div className="space-y-1">
                    <h3 className="font-extrabold text-[#012d1d] text-sm flex items-center gap-2">
                      <UserCheck className="w-4 h-4 text-[#7e562e]" />
                      <span>Edit Sambutan Pemimpin Desa (Kepala Desa)</span>
                    </h3>
                    <p className="text-xs text-[#717973]">
                      Perbarui foto resmi kepala desa, nama lengkap & gelar, jabatan, judul kutipan, serta naskah sambutan di halaman awal.
                    </p>
                  </div>

                  {/* Foto Pemimpin Desa */}
                  <div className="p-3.5 bg-[#f4fafd] rounded-2xl border border-[#c1c8c2] space-y-3">
                    <label className="text-xs font-bold text-[#012d1d] block">
                      Foto Resmi Pemimpin Desa (Kepala Desa) *
                    </label>
                    <div className="flex flex-col sm:flex-row items-center gap-4">
                      <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-[#c1ecd4] shadow-md shrink-0 bg-white">
                        <img 
                          src={sambutanFotoUrl || 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=600'} 
                          alt="Pratinjau Pemimpin Desa"
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="space-y-2 flex-1 w-full">
                        <div className="flex flex-wrap gap-2">
                          <input
                            type="file"
                            ref={sambutanFotoFileInputRef}
                            onChange={handleSambutanFotoFileUpload}
                            accept="image/*"
                            className="hidden"
                          />
                          <button
                            type="button"
                            onClick={() => sambutanFotoFileInputRef.current?.click()}
                            disabled={isUploading === 'sambutanFoto'}
                            className="bg-[#1b4332] hover:bg-[#012d1d] text-white px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors shadow-sm"
                          >
                            {isUploading === 'sambutanFoto' ? (
                              <>
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                <span>Mengunggah Foto...</span>
                              </>
                            ) : (
                              <>
                                <Upload className="w-3.5 h-3.5 text-[#fdc796]" />
                                <span>Ganti Foto dari Perangkat</span>
                              </>
                            )}
                          </button>
                        </div>
                        <input
                          type="url"
                          value={sambutanFotoUrl}
                          onChange={(e) => setSambutanFotoUrl(e.target.value)}
                          placeholder="Atau link URL foto..."
                          className="w-full p-2 rounded-xl bg-white border border-[#c1c8c2] text-xs text-[#012d1d]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Identitas Pemimpin */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-[#012d1d]">
                        Nama Pemimpin Desa & Gelar *
                      </label>
                      <input
                        type="text"
                        required
                        value={sambutanNama}
                        onChange={(e) => setSambutanNama(e.target.value)}
                        placeholder="Drs. H. Bambang Sugiarto"
                        className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2] text-xs text-[#012d1d]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-[#012d1d]">
                        Jabatan Struktural *
                      </label>
                      <input
                        type="text"
                        required
                        value={sambutanJabatan}
                        onChange={(e) => setSambutanJabatan(e.target.value)}
                        placeholder="Kepala Desa Tlogowatu"
                        className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2] text-xs text-[#012d1d]"
                      />
                    </div>
                  </div>

                  {/* Teks Sambutan */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#012d1d]">
                      Label Kategori / Sub-Judul Sambutan *
                    </label>
                    <input
                      type="text"
                      required
                      value={sambutanSubJudul}
                      onChange={(e) => setSambutanSubJudul(e.target.value)}
                      placeholder="Sambutan Pemimpin Desa"
                      className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2] text-xs text-[#012d1d]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#012d1d]">
                      Judul / Slogan Kutipan Sambutan *
                    </label>
                    <input
                      type="text"
                      required
                      value={sambutanJudul}
                      onChange={(e) => setSambutanJudul(e.target.value)}
                      placeholder='"Gotong Royong Membangun Desa Agrowisata Unggul & Mandiri"'
                      className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2] text-xs text-[#012d1d]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#012d1d]">
                      Isi Naskah Sambutan Lengkap *
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={sambutanIsi}
                      onChange={(e) => setSambutanIsi(e.target.value)}
                      placeholder="Selamat datang di Portal Digital Desa Tlogowatu..."
                      className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2] text-xs text-[#012d1d]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#012d1d]">
                      Teks Tombol Aksi (Tautan ke Perangkat Desa)
                    </label>
                    <input
                      type="text"
                      value={sambutanTombol}
                      onChange={(e) => setSambutanTombol(e.target.value)}
                      placeholder="Lihat Profil Perangkat Desa Lengkap"
                      className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2] text-xs text-[#012d1d]"
                    />
                  </div>

                </div>
              </div>
            )}

            {/* TAB 5: PAPAN INFORMASI SLIDE BERGAMBAR (PURE GAMBAR) */}
            {activeTab === 'potensi-sapi' && (
              <div className="space-y-5 animate-in fade-in duration-150">
                <div className="p-4 bg-white rounded-2xl border border-[#c1c8c2] space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="space-y-1">
                      <h3 className="font-extrabold text-[#012d1d] text-sm flex items-center gap-2">
                        <ImageIcon className="w-4 h-4 text-[#7e562e]" />
                        <span>Kelola Papan Slide Gambar (Bisa Lebih dari 1 Foto)</span>
                      </h3>
                      <p className="text-xs text-[#717973]">
                        Upload foto, poster pengumuman, atau banner kegiatan desa. Papan informasi hanya menampilkan foto bersih secara penuh dan dapat diperbesar saat diklik.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const newId = `slide-${papanSlides.length + 1}-${Date.now()}`;
                        const newSlide: PapanSlideItem = {
                          id: newId,
                          imageUrl: 'https://images.unsplash.com/photo-1546445317-29f4545f9d52?auto=format&fit=crop&q=80&w=1200'
                        };
                        const updated = [...papanSlides, newSlide];
                        setPapanSlides(updated);
                        setActiveSlideIndex(updated.length - 1);
                      }}
                      className="bg-[#1b4332] hover:bg-[#012d1d] text-white px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm shrink-0 self-start sm:self-auto"
                    >
                      <Plus className="w-3.5 h-3.5 text-[#c1ecd4]" />
                      <span>+ Tambah Gambar Baru</span>
                    </button>
                  </div>

                  {/* List Thumbnail & Selector Slide */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-[#012d1d] flex items-center justify-between">
                      <span>Daftar Gambar Slide ({papanSlides.length} Gambar)</span>
                      <span className="text-[11px] font-normal text-[#717973]">Klik gambar untuk mengganti foto</span>
                    </label>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                      {papanSlides.map((slide, idx) => (
                        <div
                          key={slide.id || idx}
                          onClick={() => setActiveSlideIndex(idx)}
                          className={`group p-2 rounded-2xl border text-left cursor-pointer transition-all relative overflow-hidden flex flex-col justify-between ${
                            activeSlideIndex === idx
                              ? 'border-[#1b4332] bg-[#c1ecd4]/25 ring-2 ring-[#1b4332]'
                              : 'border-[#c1c8c2] bg-white hover:border-[#1b4332]/60'
                          }`}
                        >
                          <div className="space-y-1.5">
                            <div className="h-24 w-full rounded-xl overflow-hidden relative bg-gray-800">
                              <img
                                src={slide.imageUrl}
                                alt=""
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                              />
                              <div className="absolute top-1 left-1 bg-black/75 text-white px-2 py-0.5 rounded-md text-[10px] font-mono font-bold">
                                #{idx + 1}
                              </div>
                              {activeSlideIndex === idx && (
                                <div className="absolute top-1 right-1 bg-[#1b4332] text-white p-0.5 rounded-full">
                                  <Check className="w-3 h-3 text-[#c1ecd4]" />
                                </div>
                              )}
                            </div>

                            <p className="text-[11px] font-bold text-[#012d1d] truncate">
                              Gambar #{idx + 1}
                            </p>
                          </div>

                          {/* Action move / delete */}
                          <div className="flex items-center justify-between pt-2 mt-1 border-t border-[#c1c8c2]/50 text-[#012d1d]">
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (idx === 0) return;
                                  const updated = [...papanSlides];
                                  const temp = updated[idx];
                                  updated[idx] = updated[idx - 1];
                                  updated[idx - 1] = temp;
                                  setPapanSlides(updated);
                                  setActiveSlideIndex(idx - 1);
                                }}
                                className="p-1 rounded-lg hover:bg-black/10 disabled:opacity-30"
                                title="Geser ke kiri/atas"
                              >
                                <ArrowUp className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === papanSlides.length - 1}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (idx === papanSlides.length - 1) return;
                                  const updated = [...papanSlides];
                                  const temp = updated[idx];
                                  updated[idx] = updated[idx + 1];
                                  updated[idx + 1] = temp;
                                  setPapanSlides(updated);
                                  setActiveSlideIndex(idx + 1);
                                }}
                                className="p-1 rounded-lg hover:bg-black/10 disabled:opacity-30"
                                title="Geser ke kanan/bawah"
                              >
                                <ArrowDown className="w-3 h-3" />
                              </button>
                            </div>

                            {papanSlides.length > 1 && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const updated = papanSlides.filter((_, i) => i !== idx);
                                  setPapanSlides(updated);
                                  setActiveSlideIndex(Math.max(0, activeSlideIndex - 1));
                                }}
                                className="text-red-600 hover:text-red-800 p-1 rounded-lg hover:bg-red-50"
                                title="Hapus Gambar Ini"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Form Edit Gambar yang Sedang Aktif */}
                  {papanSlides[activeSlideIndex] && (
                    <div className="p-4 bg-[#f4fafd] rounded-2xl border border-[#c1c8c2] space-y-4">
                      <div className="flex items-center justify-between border-b border-[#c1c8c2] pb-2">
                        <div className="flex items-center gap-2">
                          <span className="bg-[#1b4332] text-white px-2 py-0.5 rounded-lg text-xs font-bold font-mono">
                            Gambar #{activeSlideIndex + 1}
                          </span>
                          <span className="text-xs font-bold text-[#012d1d]">
                            Pilih / Ganti Foto Slide Terpilih
                          </span>
                        </div>
                      </div>

                      {/* Live Preview Clean Full Image */}
                      <div className="relative overflow-hidden rounded-2xl h-52 bg-black text-white flex items-center justify-center group shadow-md border border-[#c1c8c2]">
                        <img 
                          src={papanSlides[activeSlideIndex].imageUrl} 
                          alt="" 
                          className="w-full h-full object-cover" 
                        />
                        <div className="absolute bottom-2 left-2 bg-black/70 text-white text-[10px] font-mono px-2 py-0.5 rounded-md backdrop-blur">
                          Pratinjau Foto #{activeSlideIndex + 1}
                        </div>
                      </div>

                      {/* Upload Foto Slide Aktif */}
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            type="file"
                            ref={sapiImageFileInputRef}
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                setIsUploading('sapiImage');
                                try {
                                  const result = await processAndUploadImage(file, 1200);
                                  const cleanUrl = toCleanString(result.url || result);
                                  const updated = [...papanSlides];
                                  updated[activeSlideIndex].imageUrl = cleanUrl;
                                  setPapanSlides(updated);
                                } catch (err: any) {
                                  alert('Gagal memproses gambar: ' + err.message);
                                } finally {
                                  setIsUploading(null);
                                  if (e.target) e.target.value = '';
                                }
                              }
                            }}
                            accept="image/*"
                            className="hidden"
                          />
                          <button
                            type="button"
                            onClick={() => sapiImageFileInputRef.current?.click()}
                            disabled={isUploading === 'sapiImage'}
                            className="bg-[#1b4332] hover:bg-[#012d1d] text-white px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors shadow-sm"
                          >
                            {isUploading === 'sapiImage' ? (
                              <>
                                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#c1ecd4]" />
                                <span>Mengunggah Foto...</span>
                              </>
                            ) : (
                              <>
                                <Upload className="w-3.5 h-3.5 text-[#c1ecd4]" />
                                <span>Upload Foto dari Komputer / HP</span>
                              </>
                            )}
                          </button>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[11px] font-semibold text-[#717973]">
                            Atau Masukkan Tautan / Link URL Foto Langsung:
                          </label>
                          <input
                            type="url"
                            value={papanSlides[activeSlideIndex].imageUrl}
                            onChange={(e) => {
                              const updated = [...papanSlides];
                              updated[activeSlideIndex].imageUrl = e.target.value;
                              setPapanSlides(updated);
                            }}
                            placeholder="https://images.unsplash.com/..."
                            className="w-full p-2.5 rounded-xl bg-white border border-[#c1c8c2] text-xs text-[#012d1d] focus:outline-none focus:border-[#1b4332]"
                          />
                        </div>

                        {/* Preset Pilihan Gambar */}
                        <div className="pt-2">
                          <label className="text-[11px] font-bold text-[#012d1d] block mb-1.5">
                            Atau Pilih Cepat dari Galeri Contoh:
                          </label>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {PRESET_SAPI_IMAGES.map((preset, idx) => (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => {
                                  const updated = [...papanSlides];
                                  updated[activeSlideIndex].imageUrl = preset.url;
                                  setPapanSlides(updated);
                                }}
                                className={`group text-left p-1.5 rounded-xl border transition-all relative overflow-hidden flex flex-col gap-1.5 ${
                                  papanSlides[activeSlideIndex].imageUrl === preset.url
                                    ? 'border-[#1b4332] bg-[#c1ecd4]/30 ring-2 ring-[#1b4332]'
                                    : 'border-[#c1c8c2] bg-white hover:border-[#1b4332]/60'
                                }`}
                              >
                                <div className="h-16 w-full rounded-lg overflow-hidden relative">
                                  <img
                                    src={preset.url}
                                    alt={preset.name}
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                                  />
                                </div>
                                <span className="text-[10px] font-bold text-[#012d1d] line-clamp-2 leading-tight">
                                  {preset.name}
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                    </div>
                  )}

                </div>
              </div>
            )}

            {/* TAB 6: KUSTOMISASI FOOTER */}
            {activeTab === 'footer' && (
              <div className="space-y-5 animate-in fade-in duration-150">
                <div className="p-4 bg-white rounded-2xl border border-[#c1c8c2] space-y-4">
                  <div className="space-y-1">
                    <h3 className="font-extrabold text-[#012d1d] text-sm flex items-center gap-2">
                      <PanelBottom className="w-4 h-4 text-[#1b4332]" />
                      <span>Edit Informasi Footer & Kontak Layanan Desa</span>
                    </h3>
                    <p className="text-xs text-[#717973]">
                      Perbarui deskripsi singkat profil desa, kontak (alamat, no. HP/WA, email, jam kerja), buletin desa, dan hak cipta.
                    </p>
                  </div>

                  {/* Deskripsi Profil Desa */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#012d1d]">
                      Deskripsi Profil Singkat Desa (Kolom 1) *
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={footerDeskripsi}
                      onChange={(e) => setFooterDeskripsi(e.target.value)}
                      placeholder="Website Resmi Pemerintah Desa Tlogowatu..."
                      className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2] text-xs text-[#012d1d]"
                    />
                  </div>

                  {/* Section Kontak Footer */}
                  <div className="pt-2 border-t border-gray-100 space-y-3">
                    <h4 className="text-xs font-extrabold text-[#1b4332] uppercase tracking-wider flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#1b4332]" />
                      <span>Kontak & Operasional Layanan Desa</span>
                    </h4>

                    {/* Alamat */}
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-[#012d1d] flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#717973]" />
                        <span>Alamat Lengkap Kantor Desa *</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={footerAlamat}
                        onChange={(e) => setFooterAlamat(e.target.value)}
                        placeholder="Jl. Raya Utama No. 45, Desa Tlogowatu, Kec. Kemalang, Kab. Klaten"
                        className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2] text-xs text-[#012d1d]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {/* Nomor HP / WhatsApp */}
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-[#012d1d] flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-[#717973]" />
                          <span>Nomor HP / WhatsApp Layanan *</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={footerTelepon}
                          onChange={(e) => setFooterTelepon(e.target.value)}
                          placeholder="+62 812-3456-7890"
                          className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2] text-xs text-[#012d1d]"
                        />
                      </div>

                      {/* Email */}
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-[#012d1d] flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-[#717973]" />
                          <span>Email Resmi Desa *</span>
                        </label>
                        <input
                          type="email"
                          required
                          value={footerEmail}
                          onChange={(e) => setFooterEmail(e.target.value)}
                          placeholder="pemdes.tlogowatu@klaten.go.id"
                          className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2] text-xs text-[#012d1d]"
                        />
                      </div>
                    </div>

                    {/* Jam Operasional */}
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-[#012d1d] flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#717973]" />
                        <span>Jam Operasional / Pelayanan Kantor Desa *</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={footerJamKerja}
                        onChange={(e) => setFooterJamKerja(e.target.value)}
                        placeholder="Senin - Jumat (08.00 - 15.30 WIB)"
                        className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2] text-xs text-[#012d1d]"
                      />
                    </div>
                  </div>

                  {/* Section Buletin & Hak Cipta */}
                  <div className="pt-2 border-t border-gray-100 space-y-3">
                    <h4 className="text-xs font-extrabold text-[#1b4332] uppercase tracking-wider">
                      Kotak Buletin Desa & Hak Cipta
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-[#012d1d]">
                          Judul Kotak Buletin Desa (Kolom 4) *
                        </label>
                        <input
                          type="text"
                          required
                          value={footerNewsletterJudul}
                          onChange={(e) => setFooterNewsletterJudul(e.target.value)}
                          placeholder="Kabar Tlogowatu"
                          className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2] text-xs text-[#012d1d]"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-bold text-[#012d1d]">
                          Teks Hak Cipta / Copyright Bawah *
                        </label>
                        <input
                          type="text"
                          required
                          value={footerCopyright}
                          onChange={(e) => setFooterCopyright(e.target.value)}
                          placeholder="© 2024 Pemerintah Desa Tlogowatu..."
                          className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2] text-xs text-[#012d1d]"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-[#012d1d]">
                        Deskripsi Ajakan Berlangganan Kabar Warga *
                      </label>
                      <textarea
                        required
                        rows={2}
                        value={footerNewsletterDeskripsi}
                        onChange={(e) => setFooterNewsletterDeskripsi(e.target.value)}
                        placeholder="Dapatkan pengumuman harga pasaran alpukat mentega..."
                        className="w-full p-2.5 rounded-xl bg-[#f4fafd] border border-[#c1c8c2] text-xs text-[#012d1d]"
                      />
                    </div>
                  </div>

                </div>
              </div>
            )}

            </div>

            {/* Modal Actions Footer */}
            <div className="p-3 sm:p-4 bg-[#f8faf9] border-t border-[#c1c8c2] shrink-0 flex flex-wrap items-center justify-between gap-2 z-10">
              <button
                type="button"
                onClick={handleResetToDefault}
                className="text-xs font-bold text-red-700 hover:text-red-800 hover:bg-red-50 px-2.5 py-1.5 rounded-xl transition-colors flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Bawaan Pabrik</span>
              </button>

              <div className="flex items-center gap-2 ml-auto">
                <button
                  type="button"
                  onClick={onClose}
                  className="bg-[#e8eff1] text-[#012d1d] px-3.5 py-2 rounded-xl font-bold text-xs hover:bg-gray-200 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="bg-[#1b4332] hover:bg-[#012d1d] text-white px-5 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 shadow transition-all"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#c1ecd4]" />
                  <span>Simpan Perubahan</span>
                </button>
              </div>
            </div>

          </form>
        )}

      </div>

      <ConfirmDialogModal
        isOpen={confirmModalOpen}
        title="Reset Pengaturan Tampilan"
        message="Apakah Anda yakin ingin mengembalikan semua pengaturan tampilan ke versi standar pabrik desa?"
        confirmText="Ya, Reset Tampilan"
        isDanger={true}
        onConfirm={handleConfirmReset}
        onClose={() => setConfirmModalOpen(false)}
      />
    </div>
  );
};
