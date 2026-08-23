import React from 'react';
import { ActiveTab, VillageContactInfo, WebsiteSettings, RTData } from '../types';
import { Logo } from './Logo';
import { VILLAGE_INFO, LIST_RT_DATA } from '../data/villageData';
import { Mail, Phone, MapPin, Clock, ArrowRight, ShieldCheck, Heart } from 'lucide-react';

interface FooterProps {
  setActiveTab: (tab: ActiveTab) => void;
  onSelectRT?: (rtId: string) => void;
  contactInfo?: VillageContactInfo;
  websiteSettings?: WebsiteSettings;
  rtList?: RTData[];
  isAdminLoggedIn?: boolean;
  onOpenEditWebsiteSettings?: (tab?: 'logo' | 'hero-bg' | 'hero-text' | 'sambutan' | 'footer') => void;
}

export const Footer: React.FC<FooterProps> = ({ 
  setActiveTab, 
  onSelectRT, 
  contactInfo, 
  websiteSettings, 
  rtList,
  isAdminLoggedIn = false,
  onOpenEditWebsiteSettings
}) => {
  const info = contactInfo || VILLAGE_INFO;
  const effectiveRTList = rtList && rtList.length > 0 ? rtList : LIST_RT_DATA;
  const footerData = websiteSettings?.footer;

  return (
    <footer className="bg-[#012d1d] text-white border-t border-[#1b4332] pt-16 pb-8 relative group">
      {onOpenEditWebsiteSettings && (
        <button
          onClick={() => onOpenEditWebsiteSettings('footer')}
          className="absolute top-4 right-4 z-20 bg-white/20 hover:bg-white text-white hover:text-[#012d1d] text-xs font-bold px-3.5 py-1.5 rounded-xl flex items-center gap-1.5 transition-all backdrop-blur-md border border-white/30 shadow-lg hover:scale-105"
          title="Edit Informasi Footer Halaman Awal"
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Edit Footer Desa</span>
        </button>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          
          {/* Brand & Address */}
          <div className="space-y-4">
            <Logo lightMode={true} settings={websiteSettings} />
            <p className="text-sm text-[#c1ecd4]/80 leading-relaxed pt-2">
              {footerData?.deskripsi || 'Website Resmi Pemerintah Desa Tlogowatu. Mengedepankan kemajuan agribisnis alpukat mentega super, peternakan sapi unggul, dan transparansi data pertanian RT.'}
            </p>
            <div className="space-y-2 text-xs text-[#c1ecd4]/90 pt-2">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#fdc796] shrink-0 mt-0.5" />
                <span>{footerData?.alamat || info.alamat}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#fdc796] shrink-0" />
                <span>{footerData?.telepon || info.telepon}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#fdc796] shrink-0" />
                <span>{footerData?.email || info.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#fdc796] shrink-0" />
                <span>{footerData?.jamKerja || info.jamKerja}</span>
              </div>
            </div>
          </div>

          {/* Navigasi Utama */}
          <div className="space-y-3">
            <h3 className="text-base font-bold text-[#fdc796] border-b border-[#1b4332] pb-2">
              Menu Navigasi Portal
            </h3>
            <ul className="space-y-2 text-sm text-[#c1ecd4]/80">
              <li>
                <button onClick={() => setActiveTab('beranda')} className="hover:text-white transition-colors">
                  Beranda Utama Desa
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('berita')} className="hover:text-white transition-colors">
                  Portal Kabar & Berita Desa
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('data-penduduk')} className="hover:text-white transition-colors">
                  Statistik Demografi Penduduk
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('perangkat-desa')} className="hover:text-white transition-colors">
                  Struktur Perangkat Desa
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('detail-rt')} className="hover:text-white transition-colors">
                  Dashboard & Input Data RT
                </button>
              </li>
            </ul>
          </div>

          {/* Akses Cepat RT */}
          <div className="space-y-3">
            <h3 className="text-base font-bold text-[#fdc796] border-b border-[#1b4332] pb-2">
              Dashboard RT Desa
            </h3>
            <div className="grid grid-cols-2 gap-2 text-xs text-[#c1ecd4]/80">
              {effectiveRTList.map(rt => (
                <button
                  key={rt.id}
                  onClick={() => {
                    if (onSelectRT) onSelectRT(rt.id);
                    setActiveTab('detail-rt');
                  }}
                  className="bg-[#1b4332]/60 hover:bg-[#1b4332] p-2 rounded-xl text-left border border-[#c1ecd4]/20 transition-all hover:text-white"
                >
                  <div className="font-bold text-white">{rt.id}</div>
                  <div className="text-[10px] text-[#c1ecd4]/70">{rt.dusun.split(' ')[0]}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Langganan Kabar Tlogowatu */}
          <div className="space-y-3 bg-[#1b4332]/60 p-5 rounded-2xl border border-[#c1ecd4]/20">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#fdc796]" />
              {footerData?.newsletterJudul || 'Kabar Tlogowatu'}
            </h3>
            <p className="text-xs text-[#c1ecd4]/80 leading-relaxed">
              {footerData?.newsletterDeskripsi || 'Dapatkan pengumuman harga pasaran alpukat mentega, jadwal vaksinasi sapi, dan agenda desa langsung via WhatsApp/Email.'}
            </p>
            <form onSubmit={(e) => { e.preventDefault(); alert('Terima kasih telah mendaftar Buletin Desa Tlogowatu!'); }} className="space-y-2 pt-1">
              <input 
                type="text" 
                placeholder="Nomor WA / Email Anda" 
                className="w-full px-3 py-2 text-xs rounded-xl bg-[#012d1d] text-white border border-[#c1ecd4]/30 focus:outline-none focus:border-[#fdc796]"
                required
              />
              <button 
                type="submit"
                className="w-full bg-[#7e562e] hover:bg-[#a8a695] text-white font-bold py-2 rounded-xl text-xs flex items-center justify-center gap-1 transition-colors"
              >
                <span>Langganan Informasi</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-[#1b4332] flex flex-col md:flex-row items-center justify-between text-xs text-[#c1ecd4]/60 gap-4">
          <p>{footerData?.copyrightText || '© 2024 Pemerintah Desa Tlogowatu, Kec. Kemalang, Kab. Klaten. Seluruh Hak Cipta Dilindungi.'}</p>
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-1">
              Dibuat dengan <Heart className="w-3.5 h-3.5 text-red-400 fill-red-400 inline" /> untuk Warga Tlogowatu
            </span>
          </div>
        </div>

      </div>
    </footer>
  );
};
