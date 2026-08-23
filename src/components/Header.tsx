import React, { useState } from 'react';
import { ActiveTab, WebsiteSettings } from '../types';
import { Logo } from './Logo';
import { Search, Menu, X, ChevronRight, UserPlus, ShieldCheck, Lock, LogOut, Settings, FileSpreadsheet, Database } from 'lucide-react';

interface HeaderProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  onOpenSearch: () => void;
  selectedRT?: string;
  onOpenInputPetani?: () => void;
  isAdminLoggedIn?: boolean;
  onOpenAdminLogin?: () => void;
  onAdminLogout?: () => void;
  websiteSettings?: WebsiteSettings;
  onOpenEditWebsiteSettings?: () => void;
  onOpenGoogleSheetsDrive?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  onOpenSearch,
  selectedRT,
  onOpenInputPetani,
  isAdminLoggedIn = false,
  onOpenAdminLogin,
  onAdminLogout,
  websiteSettings,
  onOpenEditWebsiteSettings,
  onOpenGoogleSheetsDrive
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { id: ActiveTab | 'input-petani'; label: string; isAction?: boolean; badge?: string }[] = [
    { id: 'beranda', label: 'Beranda' },
    { id: 'detail-rt', label: 'Dashboard & Chart Data RT', badge: selectedRT || undefined },
    { id: 'input-petani', label: 'Input Data Petani RT', isAction: true },
    { id: 'perangkat-desa', label: 'Perangkat Desa' },
    { id: 'berita', label: 'Berita' },
    { id: 'hubungi', label: 'Hubungi' },
    { id: 'data-penduduk', label: 'Data Penduduk' }
  ];

  const handleNavClick = (item: typeof navItems[0]) => {
    if (item.isAction) {
      if (onOpenInputPetani) onOpenInputPetani();
    } else {
      setActiveTab(item.id as ActiveTab);
    }
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-[#f4fafd]/90 backdrop-blur-md border-b border-[#c1c8c2]/50 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        
        {/* Brand Logo */}
        <button 
          onClick={() => { setActiveTab('beranda'); setMobileMenuOpen(false); }}
          className="text-left focus:outline-none group shrink-0"
        >
          <Logo settings={websiteSettings} />
        </button>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-1">
          {navItems.map((item) => {
            const isActive = !item.isAction && activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item)}
                className={`relative px-2 py-1.5 xl:px-2.5 xl:py-2 rounded-xl font-bold text-xs xl:text-sm transition-all duration-200 flex items-center gap-1.5 whitespace-nowrap ${
                  item.isAction
                    ? 'text-[#1b4332] bg-[#c1ecd4] hover:bg-[#012d1d] hover:text-white shadow-sm'
                    : isActive
                      ? 'text-[#012d1d] bg-[#c1ecd4]/60 shadow-sm'
                      : 'text-[#414844] hover:text-[#012d1d] hover:bg-[#e8eff1]'
                }`}
              >
                {item.isAction && <UserPlus className="w-3.5 h-3.5 text-[#1b4332]" />}
                {item.label}
                {item.badge && (
                  <span className="px-1.5 py-0.2 text-[10px] bg-[#7e562e] text-white rounded-full font-bold">
                    {item.badge}
                  </span>
                )}
                {isActive && (
                  <span className="absolute bottom-0 left-2 right-2 h-0.5 bg-[#012d1d] rounded-full" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Action Buttons */}
        <div className="hidden lg:flex items-center gap-2 xl:gap-3">
          {onOpenEditWebsiteSettings && (
            <button
              onClick={() => onOpenEditWebsiteSettings()}
              className="bg-[#c1ecd4] hover:bg-white text-[#002114] px-3 py-1.5 rounded-xl border border-[#1b4332]/30 shadow-sm transition-all text-xs font-bold flex items-center gap-1.5 hover:scale-105"
              title="Kelola Logo, Banner, Sambutan & Footer Website"
            >
              <Settings className="w-3.5 h-3.5 text-[#1b4332]" />
              <span>Pengaturan Website</span>
            </button>
          )}

          {onOpenGoogleSheetsDrive && (
            <button
              onClick={onOpenGoogleSheetsDrive}
              className="bg-[#1b4332] hover:bg-[#012d1d] text-white px-3 py-1.5 rounded-xl border border-[#c1ecd4]/40 shadow transition-all text-xs font-bold flex items-center gap-1.5"
              title="Database Google Sheets & Google Drive Storage"
            >
              <FileSpreadsheet className="w-4 h-4 text-[#fdc796]" />
              <span className="hidden xl:inline">Database Sheets & Drive</span>
            </button>
          )}

          <button
            onClick={onOpenSearch}
            className="p-2.5 text-[#414844] hover:text-[#012d1d] hover:bg-[#e8eff1] rounded-xl transition-colors flex items-center gap-2 text-sm font-semibold border border-[#c1c8c2]/40"
            title="Cari Berita & Data Desa"
          >
            <Search className="w-4 h-4 text-[#012d1d]" />
            <span className="hidden xl:inline text-xs text-[#717973]">Cari Data Desa...</span>
          </button>

          {isAdminLoggedIn ? (
            <div className="flex items-center gap-2 bg-[#1b4332] text-white px-3 py-1.5 rounded-xl border border-[#c1ecd4]/30 shadow-sm">
              <span className="flex items-center gap-1.5 text-xs font-extrabold text-[#c1ecd4]">
                <ShieldCheck className="w-4 h-4 text-[#fdc796]" />
                <span className="hidden xl:inline">Admin Pemdes</span>
              </span>
              <button
                onClick={onAdminLogout}
                className="bg-[#012d1d] hover:bg-red-700 text-white p-1.5 rounded-lg transition-colors text-xs font-bold flex items-center gap-1"
                title="Keluar Akun Admin"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="text-[11px]">Logout</span>
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAdminLogin}
              className="bg-[#1b4332] hover:bg-[#012d1d] text-white px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center gap-1.5 shadow"
            >
              <Lock className="w-3.5 h-3.5 text-[#fdc796]" />
              <span>Login Admin</span>
            </button>
          )}
        </div>

        {/* Mobile / Tablet Hamburger Button */}
        <div className="flex lg:hidden items-center gap-2">
          {isAdminLoggedIn ? (
            <button
              onClick={onAdminLogout}
              className="px-2.5 py-1.5 bg-[#1b4332] text-[#c1ecd4] rounded-lg text-xs font-bold flex items-center gap-1"
              title="Logout Admin"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#fdc796]" />
              <span>Logout</span>
            </button>
          ) : (
            <button
              onClick={onOpenAdminLogin}
              className="px-2.5 py-1.5 bg-[#1b4332] text-white rounded-lg text-xs font-bold flex items-center gap-1 shadow"
            >
              <Lock className="w-3.5 h-3.5 text-[#fdc796]" />
              <span>Login</span>
            </button>
          )}

          <button
            onClick={onOpenSearch}
            className="p-2 text-[#414844] hover:bg-[#e8eff1] rounded-lg"
            title="Cari Data Desa"
          >
            <Search className="w-5 h-5 text-[#012d1d]" />
          </button>
          
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-[#012d1d] hover:bg-[#e8eff1] rounded-lg transition-colors"
            aria-label="Toggle Navigation"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#f4fafd] border-b border-[#c1c8c2] px-4 pt-3 pb-6 space-y-2 shadow-xl animate-in slide-in-from-top duration-200">
          
          {/* Admin status in mobile menu */}
          <div className="p-3 bg-[#e8eff1] rounded-2xl border border-[#c1c8c2] space-y-2 mb-3">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="flex items-center gap-1.5 text-[#012d1d]">
                {isAdminLoggedIn ? (
                  <>
                    <ShieldCheck className="w-4 h-4 text-[#1b4332]" />
                    <span>Status: <strong className="text-[#1b4332]">Admin Pemdes (Aktif)</strong></span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4 text-[#7e562e]" />
                    <span>Status: Mode Pengunjung (Read-Only)</span>
                  </>
                )}
              </span>

              {isAdminLoggedIn ? (
                <button
                  onClick={() => {
                    if (onAdminLogout) onAdminLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="bg-red-600 text-white px-2.5 py-1 rounded-lg text-[11px] font-bold"
                >
                  Logout
                </button>
              ) : (
                <button
                  onClick={() => {
                    if (onOpenAdminLogin) onOpenAdminLogin();
                    setMobileMenuOpen(false);
                  }}
                  className="bg-[#1b4332] text-white px-2.5 py-1 rounded-lg text-[11px] font-bold"
                >
                  Login Admin
                </button>
              )}
            </div>

            {onOpenEditWebsiteSettings && (
              <button
                onClick={() => {
                  onOpenEditWebsiteSettings();
                  setMobileMenuOpen(false);
                }}
                className="w-full bg-[#1b4332] text-[#c1ecd4] hover:text-white py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors shadow-sm"
              >
                <Settings className="w-4 h-4 text-[#fdc796]" />
                <span>Pengaturan Tampilan & Informasi Website</span>
              </button>
            )}

            {onOpenGoogleSheetsDrive && (
              <button
                onClick={() => {
                  onOpenGoogleSheetsDrive();
                  setMobileMenuOpen(false);
                }}
                className="w-full bg-[#002114] text-white hover:bg-[#1b4332] py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors border border-[#c1ecd4]/30"
              >
                <FileSpreadsheet className="w-4 h-4 text-[#fdc796]" />
                <span>Database Google Sheets & Google Drive Storage</span>
              </button>
            )}
          </div>

          <div className="text-xs font-bold uppercase tracking-wider text-[#7e562e] px-3 pt-1">
            Menu Utama Desa
          </div>
          
          {navItems.map((item) => {
            const isActive = !item.isAction && activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item)}
                className={`w-full text-left px-4 py-3 rounded-xl font-bold text-sm flex items-center justify-between transition-colors ${
                  item.isAction
                    ? 'bg-[#c1ecd4] text-[#002114] shadow-sm'
                    : isActive
                      ? 'bg-[#1b4332] text-white shadow-sm'
                      : 'text-[#414844] hover:bg-[#e8eff1]'
                }`}
              >
                <div className="flex items-center gap-2">
                  {item.isAction && <UserPlus className="w-4 h-4 text-[#1b4332]" />}
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="px-2 py-0.5 text-xs bg-[#7e562e] text-white rounded-full font-semibold">
                      {item.badge}
                    </span>
                  )}
                </div>
                <ChevronRight className={`w-4 h-4 ${isActive ? 'text-[#c1ecd4]' : 'text-[#717973]'}`} />
              </button>
            );
          })}

          {onOpenInputPetani && (
            <div className="pt-3 border-t border-[#c1c8c2]/50">
              <button
                onClick={() => {
                  onOpenInputPetani();
                  setMobileMenuOpen(false);
                }}
                className="w-full bg-[#1b4332] text-white py-3 rounded-xl font-bold text-sm shadow flex items-center justify-center gap-2"
              >
                <UserPlus className="w-4 h-4 text-[#c1ecd4]" />
                <span>+ Input Data Petani / Peternak Baru</span>
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
