import React, { useState, useEffect, useRef } from 'react';
import { ActiveTab, NewsArticle, FarmerData, PerangkatDesa, VillageContactInfo, WebsiteSettings, RTData } from './types';
import { LIST_RT_DATA, INITIAL_FARMERS, LIST_PERANGKAT_DESA, LIST_NEWS, VILLAGE_INFO, DEFAULT_WEBSITE_SETTINGS } from './data/villageData';
import { autoSyncToGoogleSheets, fetchFromGoogleSheets, fetchServerDatabase, saveServerDatabase } from './data/syncService';
import { normalizeRTData } from './utils/commodityCalculator';
import { sortNewsByLatest, normalizeNewsArticle } from './utils/newsUtils';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { BerandaView } from './components/BerandaView';
import { PortalBeritaView } from './components/PortalBeritaView';
import { DataPendudukView } from './components/DataPendudukView';
import { PerangkatDesaView } from './components/PerangkatDesaView';
import { DetailDataRTView } from './components/DetailDataRTView';
import { HubungiView } from './components/HubungiView';
import { SearchModal } from './components/SearchModal';
import { InputPetaniModal } from './components/InputPetaniModal';
import { InputPerangkatDesaModal } from './components/InputPerangkatDesaModal';
import { EditPerangkatDesaModal } from './components/EditPerangkatDesaModal';
import { InputBeritaModal } from './components/InputBeritaModal';
import { EditContactModal } from './components/EditContactModal';
import { EditWebsiteSettingsModal } from './components/EditWebsiteSettingsModal';
import { InputRTModal } from './components/InputRTModal';
import { GoogleSheetsDriveModal } from './components/GoogleSheetsDriveModal';
import { AdminLoginModal } from './components/AdminLoginModal';
import { FloatingSupport } from './components/FloatingSupport';
import { ShieldCheck, Lock, LogOut, Settings, Plus, Building2, CheckCircle2, Database } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('beranda');
  const [selectedNews, setSelectedNews] = useState<NewsArticle | null>(null);

  // Helper to load localStorage safely
  const getStoredData = <T,>(key: string, fallback: T): T => {
    try {
      const stored = localStorage.getItem(key);
      if (stored) return JSON.parse(stored);
    } catch (e) {
      console.error(`Error parsing ${key} from localStorage`, e);
    }
    return fallback;
  };

  // Sanitized getters to purge legacy dummy data from localStorage
  const getStoredFarmers = (): FarmerData[] => {
    try {
      const stored = localStorage.getItem('TLOGOWATU_FARMERS');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          // Purge legacy hardcoded dummy IDs (e.g. f-101, f-102)
          return parsed.filter(f => f && f.id && !f.id.match(/^f-\d+$/));
        }
      }
    } catch (e) {
      console.error('Error parsing TLOGOWATU_FARMERS', e);
    }
    return INITIAL_FARMERS;
  };

  const getStoredRTs = (): RTData[] => {
    try {
      const stored = localStorage.getItem('TLOGOWATU_RT_LIST');
      if (stored) {
        const parsed: any[] = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // If stored contains old hardcoded dummy statistics, reset to clean zeroed template
          const hasOldDummy = parsed.some(r => r.id === 'RT 01' && r.statistik?.totalJiwa === 435);
          if (hasOldDummy) {
            return LIST_RT_DATA;
          }
          return parsed.map(r => normalizeRTData(r));
        }
      }
    } catch (e) {
      console.error('Error parsing TLOGOWATU_RT_LIST', e);
    }
    return LIST_RT_DATA;
  };

  // State for RT Management
  const [rtList, setRtList] = useState<RTData[]>(getStoredRTs);
  const [inputRTModalOpen, setInputRTModalOpen] = useState<boolean>(false);
  const [selectedRTId, setSelectedRTId] = useState<string>(rtList[0]?.id || LIST_RT_DATA[0].id);

  const [searchModalOpen, setSearchModalOpen] = useState<boolean>(false);

  // State for Website Settings / Branding & Hero Customization
  const [websiteSettings, setWebsiteSettings] = useState<WebsiteSettings>(() => getStoredData('TLOGOWATU_SETTINGS', DEFAULT_WEBSITE_SETTINGS));
  const [editWebsiteSettingsModalOpen, setEditWebsiteSettingsModalOpen] = useState<boolean>(false);
  const [editWebsiteSettingsInitialTab, setEditWebsiteSettingsInitialTab] = useState<'logo' | 'hero-bg' | 'hero-text' | 'sambutan' | 'potensi-sapi' | 'footer'>('logo');

  // State for Google Sheets & Google Drive Integration Modal
  const [googleSheetsDriveModalOpen, setGoogleSheetsDriveModalOpen] = useState<boolean>(false);

  // State for Toast Notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // State for Admin Login & Access Control
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(false);
  const [adminLoginModalOpen, setAdminLoginModalOpen] = useState<boolean>(false);
  const [requiredActionName, setRequiredActionName] = useState<string | null>(null);
  const pendingActionRef = useRef<(() => void) | null>(null);

  // Helper to guard actions behind Admin Login
  const requireAdminAuth = (actionCallback: () => void, actionName: string) => {
    if (isAdminLoggedIn) {
      actionCallback();
    } else {
      pendingActionRef.current = actionCallback;
      setRequiredActionName(actionName);
      setAdminLoginModalOpen(true);
    }
  };

  const handleAdminLoginSuccess = () => {
    setIsAdminLoggedIn(true);
    setAdminLoginModalOpen(false);
    if (pendingActionRef.current) {
      const cb = pendingActionRef.current;
      pendingActionRef.current = null;
      cb();
    }
  };

  const handleAdminLogout = () => {
    setIsAdminLoggedIn(false);
    pendingActionRef.current = null;
  };
  
  // State for Farmer Data Input & Management (100% genuine admin inputs)
  const [farmersList, setFarmersList] = useState<FarmerData[]>(getStoredFarmers);
  const [inputPetaniModalOpen, setInputPetaniModalOpen] = useState<boolean>(false);
  const [inputPetaniDefaultRtId, setInputPetaniDefaultRtId] = useState<string>(selectedRTId);
  const [inputPetaniInitialMode, setInputPetaniInitialMode] = useState<'manual' | 'upload'>('manual');

  // State for Village Officials (Perangkat Desa) Input & Management
  const [officialsList, setOfficialsList] = useState<PerangkatDesa[]>(() => getStoredData('TLOGOWATU_OFFICIALS', LIST_PERANGKAT_DESA));
  const [inputPerangkatModalOpen, setInputPerangkatModalOpen] = useState<boolean>(false);
  const [inputPerangkatInitialMode, setInputPerangkatInitialMode] = useState<'manual' | 'upload'>('manual');
  const [editPerangkatModalOpen, setEditPerangkatModalOpen] = useState<boolean>(false);
  const [editingOfficial, setEditingOfficial] = useState<PerangkatDesa | null>(null);

  const getStoredNews = (): NewsArticle[] => {
    try {
      const stored = localStorage.getItem('TLOGOWATU_NEWS');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return sortNewsByLatest(parsed.map((item, idx) => normalizeNewsArticle(item, idx)));
        }
      }
    } catch (e) {
      console.error('Error parsing TLOGOWATU_NEWS', e);
    }
    return sortNewsByLatest(LIST_NEWS);
  };

  // State for News Articles Management
  const [newsList, setNewsList] = useState<NewsArticle[]>(getStoredNews);
  const [inputNewsModalOpen, setInputNewsModalOpen] = useState<boolean>(false);
  const [editingNews, setEditingNews] = useState<NewsArticle | null>(null);

  // State for Contact Information Management (Hubungi)
  const [contactInfo, setContactInfo] = useState<VillageContactInfo>(() => getStoredData('TLOGOWATU_CONTACT', {
    ...VILLAGE_INFO,
    whatsapp: '+62 812-3456-7890',
    sosmed: {
      facebook: 'facebook.com/PemdesTlogowatu',
      instagram: 'instagram.com/desatlogowatu',
      youtube: 'youtube.com/@TlogowatuTV'
    }
  }));
  const [editContactModalOpen, setEditContactModalOpen] = useState<boolean>(false);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('TLOGOWATU_FARMERS', JSON.stringify(farmersList));
  }, [farmersList]);

  useEffect(() => {
    localStorage.setItem('TLOGOWATU_RT_LIST', JSON.stringify(rtList));
  }, [rtList]);

  useEffect(() => {
    try {
      localStorage.setItem('TLOGOWATU_SETTINGS', JSON.stringify(websiteSettings));
    } catch (err) {
      console.warn('Gagal menyimpan TLOGOWATU_SETTINGS ke localStorage:', err);
    }
  }, [websiteSettings]);

  useEffect(() => {
    try {
      localStorage.setItem('TLOGOWATU_NEWS', JSON.stringify(newsList));
    } catch (err) {
      console.warn('Gagal menyimpan TLOGOWATU_NEWS ke localStorage:', err);
    }
  }, [newsList]);

  useEffect(() => {
    try {
      localStorage.setItem('TLOGOWATU_OFFICIALS', JSON.stringify(officialsList));
    } catch (err) {
      console.warn('Gagal menyimpan TLOGOWATU_OFFICIALS ke localStorage:', err);
    }
  }, [officialsList]);

  useEffect(() => {
    try {
      localStorage.setItem('TLOGOWATU_CONTACT', JSON.stringify(contactInfo));
    } catch (err) {
      console.warn('Gagal menyimpan TLOGOWATU_CONTACT ke localStorage:', err);
    }
  }, [contactInfo]);

  // Initial pull from Server Database and Google Sheets
  useEffect(() => {
    // 1. Fetch persistent server database first (shares all changes across dev, preview, and published URL)
    fetchServerDatabase().then(serverRes => {
      let activeAppScriptUrl = localStorage.getItem('TLOGOWATU_APPSCRIPT_URL') || '';

      if (serverRes.success && serverRes.data) {
        const d = serverRes.data;
        if (d.farmersList && Array.isArray(d.farmersList) && d.farmersList.length > 0) {
          setFarmersList(d.farmersList);
        }
        if (d.rtList && Array.isArray(d.rtList) && d.rtList.length > 0) {
          setRtList(d.rtList.map(r => normalizeRTData(r)));
        }
        if (d.officialsList && Array.isArray(d.officialsList) && d.officialsList.length > 0) {
          setOfficialsList(d.officialsList);
        }
        if (d.newsList && Array.isArray(d.newsList) && d.newsList.length > 0) {
          setNewsList(sortNewsByLatest(d.newsList.map((n, idx) => normalizeNewsArticle(n, idx))));
        }
        if (d.contactInfo && typeof d.contactInfo === 'object') {
          setContactInfo(prev => ({ ...prev, ...d.contactInfo }));
        }
        if (d.websiteSettings && Object.keys(d.websiteSettings).length > 0) {
          setWebsiteSettings(prev => ({ ...prev, ...d.websiteSettings }));
        }
        if (d.appScriptUrl) {
          activeAppScriptUrl = d.appScriptUrl;
          localStorage.setItem('TLOGOWATU_APPSCRIPT_URL', d.appScriptUrl);
        }
      }

      // 2. Fetch latest live updates from Google Sheets via backend proxy
      fetchFromGoogleSheets(activeAppScriptUrl).then(res => {
        if (res.success && res.data) {
          if (res.data.petani && res.data.petani.length > 0) setFarmersList(res.data.petani);
          if (res.data.rtData && res.data.rtData.length > 0) setRtList(res.data.rtData.map(r => normalizeRTData(r)));
          if (res.data.perangkat && res.data.perangkat.length > 0) setOfficialsList(res.data.perangkat);
          if (res.data.settings && Object.keys(res.data.settings).length > 0) {
            setWebsiteSettings(prev => {
              const s = res.data.settings;
              const merged: WebsiteSettings = { ...prev };
              if (s.fullBannerLogoUrl !== undefined && s.fullBannerLogoUrl !== '') {
                merged.fullBannerLogoUrl = s.fullBannerLogoUrl;
              }
              if (s.useFullBannerLogo !== undefined) {
                merged.useFullBannerLogo = s.useFullBannerLogo === true || String(s.useFullBannerLogo) === 'true';
              }
              if (s.logoUrl !== undefined && s.logoUrl !== '') merged.logoUrl = s.logoUrl;
              if (s.logoIconType) merged.logoIconType = s.logoIconType;
              if (s.siteTitle) merged.siteTitle = s.siteTitle;
              if (s.siteSubtitle) merged.siteSubtitle = s.siteSubtitle;
              if (s.heroBackgroundImageUrl) merged.heroBackgroundImageUrl = s.heroBackgroundImageUrl;
              if (s.heroBadgeText) merged.heroBadgeText = s.heroBadgeText;
              if (s.heroTitle) merged.heroTitle = s.heroTitle;
              if (s.heroSubtitle) merged.heroSubtitle = s.heroSubtitle;
              if (s.heroHighlights) merged.heroHighlights = s.heroHighlights;
              if (s.sambutan) {
                merged.sambutan = typeof s.sambutan === 'string' ? JSON.parse(s.sambutan) : s.sambutan;
              }
              if (s.footer) {
                merged.footer = typeof s.footer === 'string' ? JSON.parse(s.footer) : s.footer;
              }
              if (s.potensiSapi) {
                merged.potensiSapi = typeof s.potensiSapi === 'string' ? JSON.parse(s.potensiSapi) : s.potensiSapi;
              }
              return merged;
            });
          }
          if (res.data.berita && Array.isArray(res.data.berita) && res.data.berita.length > 0) {
            setNewsList(sortNewsByLatest(res.data.berita.map((n, idx) => normalizeNewsArticle(n, idx))));
          }
        }
      });
    });
  }, []);

  // Trigger sync to Server DB & Google Sheets
  const triggerAutoSync = (
    updatedFarmers = farmersList,
    updatedRts = rtList,
    updatedSettings = websiteSettings,
    updatedNews = newsList,
    updatedOfficials = officialsList,
    updatedContact = contactInfo
  ) => {
    // Save to Server Database first
    saveServerDatabase({
      farmersList: updatedFarmers,
      rtList: updatedRts,
      websiteSettings: updatedSettings,
      newsList: updatedNews,
      officialsList: updatedOfficials,
      contactInfo: updatedContact
    }).catch(() => {});

    // Sync to Google Sheets
    autoSyncToGoogleSheets({
      farmersList: updatedFarmers,
      rtList: updatedRts,
      websiteSettings: updatedSettings,
      newsList: updatedNews,
      officialsList: updatedOfficials,
      contactInfo: updatedContact
    }).then(res => {
      if (res.success) {
        setToastMessage('Data berhasil disimpan & disinkronkan ke Database Server & Google Sheets!');
      } else {
        setToastMessage('Data berhasil disimpan di Database Server!');
      }
      setTimeout(() => setToastMessage(null), 4000);
    });
  };

  const handleSelectNews = (news: NewsArticle | null) => {
    setSelectedNews(news);
    if (news && activeTab !== 'berita') {
      setActiveTab('berita');
    }
  };

  const handleSelectRT = (rtId: string) => {
    setSelectedRTId(rtId);
  };

  // Handlers wrapped with Admin Auth
  const handleOpenInputPetani = (rtId?: string, mode: 'manual' | 'upload' = 'manual') => {
    requireAdminAuth(() => {
      setInputPetaniDefaultRtId(rtId || selectedRTId || rtList[0]?.id || LIST_RT_DATA[0].id);
      setInputPetaniInitialMode(mode);
      setInputPetaniModalOpen(true);
    }, 'Input Data Petani RT');
  };

  const handleAddFarmer = (newFarmer: FarmerData) => {
    const updated = [newFarmer, ...farmersList];
    setFarmersList(updated);
    triggerAutoSync(updated);
  };

  const handleImportFarmers = (newFarmers: FarmerData[]) => {
    const updated = [...newFarmers, ...farmersList];
    setFarmersList(updated);
    triggerAutoSync(updated);
  };

  const handleDeleteFarmer = (farmerId: string) => {
    requireAdminAuth(() => {
      setFarmersList(prev => {
        const farmerObj = prev.find(f => String(f.id) === String(farmerId));
        const updated = prev.filter(f => String(f.id) !== String(farmerId));
        triggerAutoSync(updated);
        setToastMessage(
          farmerObj
            ? `Data petani ${farmerObj.namaKrt || farmerObj.nama} berhasil dihapus.`
            : 'Data petani berhasil dihapus.'
        );
        setTimeout(() => setToastMessage(null), 3000);
        return updated;
      });
    }, 'Hapus Data Petani');
  };

  const handleDeleteFarmers = (farmerIds: string[]) => {
    requireAdminAuth(() => {
      const idsToDelete = farmerIds.map(String);
      setFarmersList(prev => {
        const updated = prev.filter(f => !idsToDelete.includes(String(f.id)));
        triggerAutoSync(updated);
        setToastMessage(`${idsToDelete.length} data petani berhasil dihapus.`);
        setTimeout(() => setToastMessage(null), 3000);
        return updated;
      });
    }, 'Hapus Multiple Data Petani');
  };

  // Handlers for Perangkat Desa Input & Management
  const handleOpenInputPerangkat = (mode: 'manual' | 'upload' = 'manual') => {
    requireAdminAuth(() => {
      setInputPerangkatInitialMode(mode);
      setInputPerangkatModalOpen(true);
    }, 'Input Perangkat Desa');
  };

  const handleOpenEditOfficial = (official: PerangkatDesa) => {
    requireAdminAuth(() => {
      setEditingOfficial(official);
      setEditPerangkatModalOpen(true);
    }, `Edit Data Perangkat: ${official.nama}`);
  };

  const handleAddOfficial = (newOfficial: PerangkatDesa) => {
    const updated = [newOfficial, ...officialsList];
    setOfficialsList(updated);
    setToastMessage(`Perangkat desa "${newOfficial.nama}" berhasil ditambahkan!`);
    setTimeout(() => setToastMessage(null), 3000);
    triggerAutoSync(farmersList, rtList, websiteSettings, newsList, updated, contactInfo);
  };

  const handleUpdateOfficial = (updatedOfficial: PerangkatDesa) => {
    const updated = officialsList.map(o => o.id === updatedOfficial.id ? updatedOfficial : o);
    setOfficialsList(updated);
    setToastMessage(`Data perangkat desa "${updatedOfficial.nama}" berhasil diperbarui!`);
    setTimeout(() => setToastMessage(null), 3000);
    triggerAutoSync(farmersList, rtList, websiteSettings, newsList, updated, contactInfo);
  };

  const handleImportOfficials = (newOfficials: PerangkatDesa[]) => {
    const updated = [...newOfficials, ...officialsList];
    setOfficialsList(updated);
    setToastMessage(`${newOfficials.length} data perangkat desa berhasil diimpor!`);
    setTimeout(() => setToastMessage(null), 3000);
    triggerAutoSync(farmersList, rtList, websiteSettings, newsList, updated, contactInfo);
  };

  const handleDeleteOfficial = (officialId: string) => {
    requireAdminAuth(() => {
      const updated = officialsList.filter(o => o.id !== officialId);
      setOfficialsList(updated);
      setToastMessage('Data perangkat desa berhasil dihapus!');
      setTimeout(() => setToastMessage(null), 3000);
      triggerAutoSync(farmersList, rtList, websiteSettings, newsList, updated, contactInfo);
    }, 'Hapus Perangkat Desa');
  };

  // Handlers for News Management
  const handleOpenAddNews = () => {
    requireAdminAuth(() => {
      setEditingNews(null);
      setInputNewsModalOpen(true);
    }, 'Tulis & Input Berita Baru');
  };

  const handleOpenEditNews = (news: NewsArticle) => {
    requireAdminAuth(() => {
      setEditingNews(news);
      setInputNewsModalOpen(true);
    }, 'Edit Berita');
  };

  const handleSaveNews = (savedArticle: NewsArticle) => {
    const normalized = normalizeNewsArticle(savedArticle);
    let updated: NewsArticle[] = [];
    const exists = newsList.some(item => item.id === normalized.id);
    if (exists) {
      updated = newsList.map(item => item.id === normalized.id ? normalized : item);
    } else {
      updated = [normalized, ...newsList];
    }
    const sorted = sortNewsByLatest(updated);
    setNewsList(sorted);
    setToastMessage(`Berita "${normalized.title}" berhasil disimpan & diterbitkan!`);
    setTimeout(() => setToastMessage(null), 3000);
    triggerAutoSync(farmersList, rtList, websiteSettings, sorted, officialsList, contactInfo);
  };

  const handleDeleteNews = (newsId: string) => {
    requireAdminAuth(() => {
      const updated = newsList.filter(n => n.id !== newsId);
      setNewsList(updated);
      if (selectedNews && selectedNews.id === newsId) {
        setSelectedNews(null);
      }
      triggerAutoSync(farmersList, rtList, websiteSettings, updated, officialsList, contactInfo);
    }, 'Hapus Berita');
  };

  // Handlers for RT Management
  const handleOpenAddRT = () => {
    requireAdminAuth(() => {
      setInputRTModalOpen(true);
    }, 'Tambah Rukun Tetangga (RT) Baru');
  };

  const handleAddRT = (newRT: RTData) => {
    const updated = [...rtList, newRT];
    setRtList(updated);
    setSelectedRTId(newRT.id);
    triggerAutoSync(farmersList, updated, websiteSettings, newsList, officialsList, contactInfo);
  };

  const handleUpdateRT = (updatedRT: RTData) => {
    const updated = rtList.map(r => r.id === updatedRT.id ? updatedRT : r);
    setRtList(updated);
    setToastMessage(`Data demografi ${updatedRT.id} berhasil diperbarui!`);
    setTimeout(() => setToastMessage(null), 3000);
    triggerAutoSync(farmersList, updated, websiteSettings, newsList, officialsList, contactInfo);
  };

  const handleDeleteRT = (rtId: string) => {
    requireAdminAuth(() => {
      const updated = rtList.filter(r => r.id !== rtId);
      setRtList(updated);
      if (selectedRTId === rtId && updated.length > 0) {
        setSelectedRTId(updated[0].id);
      }
      triggerAutoSync(farmersList, updated, websiteSettings, newsList, officialsList, contactInfo);
    }, 'Hapus Wilayah RT');
  };

  // Handlers for Website Settings / Branding & Hero Customization
  const handleOpenEditWebsiteSettings = (tab: 'logo' | 'hero-bg' | 'hero-text' | 'sambutan' | 'potensi-sapi' | 'footer' = 'logo') => {
    requireAdminAuth(() => {
      setEditWebsiteSettingsInitialTab(tab);
      setEditWebsiteSettingsModalOpen(true);
    }, 'Pengaturan Tampilan Logo & Banner Website');
  };

  const handleSaveWebsiteSettings = (newSettings: WebsiteSettings) => {
    setWebsiteSettings(newSettings);
    let updatedContact = contactInfo;
    if (newSettings.footer?.alamat || newSettings.footer?.telepon || newSettings.footer?.email || newSettings.footer?.jamKerja) {
      updatedContact = {
        ...contactInfo,
        alamat: newSettings.footer.alamat || contactInfo.alamat,
        telepon: newSettings.footer.telepon || contactInfo.telepon,
        whatsapp: newSettings.footer.telepon || contactInfo.whatsapp,
        email: newSettings.footer.email || contactInfo.email,
        jamKerja: newSettings.footer.jamKerja || contactInfo.jamKerja
      };
      setContactInfo(updatedContact);
    }
    triggerAutoSync(farmersList, rtList, newSettings, newsList, officialsList, updatedContact);
  };

  // Handlers for Contact Management
  const handleOpenEditContact = () => {
    requireAdminAuth(() => {
      setEditContactModalOpen(true);
    }, 'Edit Informasi Kontak Desa');
  };

  const handleSaveContactInfo = (updatedInfo: VillageContactInfo) => {
    setContactInfo(updatedInfo);
    triggerAutoSync(farmersList, rtList, websiteSettings, newsList, officialsList, updatedInfo);
    setToastMessage('Informasi kontak berhasil diperbarui!');
    setTimeout(() => setToastMessage(null), 3000);
  };

  return (
    <div className="min-h-screen bg-[#f4fafd] text-[#161d1f] font-sans flex flex-col justify-between selection:bg-[#c1ecd4] selection:text-[#002114] relative">
      
      {/* Floating Toast Sync Indicator */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#002114] text-white px-5 py-3 rounded-2xl shadow-2xl border border-[#c1ecd4]/40 flex items-center gap-3 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div className="p-1.5 bg-[#1b4332] rounded-xl shrink-0">
            <CheckCircle2 className="w-5 h-5 text-[#c1ecd4]" />
          </div>
          <div className="text-xs font-bold text-emerald-100 pr-2">
            {toastMessage}
          </div>
        </div>
      )}

      {/* Admin Status Banner when logged in */}
      {isAdminLoggedIn && (
        <div className="bg-[#1b4332] text-[#c1ecd4] text-xs font-bold px-4 py-2 flex items-center justify-between border-b border-[#c1ecd4]/20 shadow-inner">
          <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
            <span className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#fdc796]" />
              <span>Mode Administrator Aktif — Anda memiliki hak akses penuh untuk mengedit & menambah data desa.</span>
            </span>
            <div className="flex items-center gap-3">
              <button
                onClick={handleOpenEditWebsiteSettings}
                className="bg-[#c1ecd4] hover:bg-white text-[#002114] px-3 py-1 rounded-lg text-[11px] font-extrabold transition-colors flex items-center gap-1 shadow-sm"
              >
                <Settings className="w-3.5 h-3.5 text-[#1b4332]" />
                <span>Pengaturan Logo & Banner</span>
              </button>
              <button
                onClick={handleAdminLogout}
                className="bg-[#012d1d] hover:bg-red-700 text-white px-3 py-1 rounded-lg text-[11px] font-extrabold transition-colors flex items-center gap-1"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout Admin</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Navigation Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenSearch={() => setSearchModalOpen(true)}
        selectedRT={selectedRTId}
        onOpenInputPetani={() => handleOpenInputPetani(selectedRTId)}
        isAdminLoggedIn={isAdminLoggedIn}
        onOpenAdminLogin={() => {
          setRequiredActionName(null);
          setAdminLoginModalOpen(true);
        }}
        onAdminLogout={handleAdminLogout}
        websiteSettings={websiteSettings}
        onOpenEditWebsiteSettings={handleOpenEditWebsiteSettings}
        onOpenGoogleSheetsDrive={() => setGoogleSheetsDriveModalOpen(true)}
      />

      {/* Main Content Area based on Active Tab */}
      <main className="flex-grow">
        {activeTab === 'beranda' && (
          <BerandaView
            setActiveTab={setActiveTab}
            onSelectNews={handleSelectNews}
            onOpenInputPetani={() => handleOpenInputPetani(selectedRTId)}
            websiteSettings={websiteSettings}
            isAdminLoggedIn={isAdminLoggedIn}
            onOpenEditWebsiteSettings={handleOpenEditWebsiteSettings}
            onOpenAddNews={handleOpenAddNews}
            rtList={rtList}
            farmersList={farmersList}
            newsList={newsList}
          />
        )}

        {activeTab === 'berita' && (
          <PortalBeritaView
            newsList={newsList}
            selectedNews={selectedNews}
            onSelectNews={handleSelectNews}
            onOpenAddNews={handleOpenAddNews}
            onEditNews={handleOpenEditNews}
            onDeleteNews={handleDeleteNews}
          />
        )}

        {activeTab === 'data-penduduk' && (
          <DataPendudukView rtList={rtList} farmersList={farmersList} />
        )}

        {activeTab === 'perangkat-desa' && (
          <PerangkatDesaView
            officialsList={officialsList}
            onOpenInputModal={handleOpenInputPerangkat}
            onDeleteOfficial={handleDeleteOfficial}
            onEditOfficial={handleOpenEditOfficial}
          />
        )}

        {activeTab === 'detail-rt' && (
          <DetailDataRTView
            selectedRTId={selectedRTId}
            onSelectRTId={setSelectedRTId}
            farmersList={farmersList}
            onOpenInputPetani={handleOpenInputPetani}
            onDeleteFarmer={handleDeleteFarmer}
            onDeleteFarmers={handleDeleteFarmers}
            isAdminLoggedIn={isAdminLoggedIn}
            rtList={rtList}
            onOpenAddRT={handleOpenAddRT}
            onDeleteRT={handleDeleteRT}
            onUpdateRT={handleUpdateRT}
          />
        )}

        {activeTab === 'hubungi' && (
          <HubungiView
            contactInfo={contactInfo}
            onOpenEditContact={handleOpenEditContact}
          />
        )}
      </main>

      {/* Footer */}
      <Footer
        setActiveTab={setActiveTab}
        onSelectRT={handleSelectRT}
        contactInfo={contactInfo}
        websiteSettings={websiteSettings}
        rtList={rtList}
        isAdminLoggedIn={isAdminLoggedIn}
        onOpenEditWebsiteSettings={handleOpenEditWebsiteSettings}
      />

      {/* Modals & Floating Tools */}
      <InputRTModal
        isOpen={inputRTModalOpen}
        onClose={() => setInputRTModalOpen(false)}
        existingRTList={rtList}
        onAddRT={handleAddRT}
      />

      <EditWebsiteSettingsModal
        isOpen={editWebsiteSettingsModalOpen}
        onClose={() => setEditWebsiteSettingsModalOpen(false)}
        websiteSettings={websiteSettings}
        onSaveSettings={handleSaveWebsiteSettings}
        initialTab={editWebsiteSettingsInitialTab}
      />

      <GoogleSheetsDriveModal
        isOpen={googleSheetsDriveModalOpen}
        onClose={() => setGoogleSheetsDriveModalOpen(false)}
        farmerList={farmersList}
        setFarmerList={setFarmersList}
        rtDataList={rtList}
        setRtDataList={setRtList}
        websiteSettings={websiteSettings}
        setWebsiteSettings={setWebsiteSettings}
        newsList={newsList}
        setNewsList={setNewsList}
        officialsList={officialsList}
        setOfficialsList={setOfficialsList}
      />

      <AdminLoginModal
        isOpen={adminLoginModalOpen}
        onClose={() => setAdminLoginModalOpen(false)}
        onLoginSuccess={handleAdminLoginSuccess}
        requiredActionName={requiredActionName}
      />
      <InputPetaniModal
        isOpen={inputPetaniModalOpen}
        onClose={() => setInputPetaniModalOpen(false)}
        defaultRtId={inputPetaniDefaultRtId}
        onAddFarmer={handleAddFarmer}
        onImportFarmers={handleImportFarmers}
        initialMode={inputPetaniInitialMode}
        rtList={rtList}
      />

      <InputPerangkatDesaModal
        isOpen={inputPerangkatModalOpen}
        onClose={() => setInputPerangkatModalOpen(false)}
        onAddPerangkatDesa={handleAddOfficial}
        onImportPerangkatDesa={handleImportOfficials}
        initialMode={inputPerangkatInitialMode}
      />

      <EditPerangkatDesaModal
        isOpen={editPerangkatModalOpen}
        onClose={() => {
          setEditPerangkatModalOpen(false);
          setEditingOfficial(null);
        }}
        official={editingOfficial}
        onSaveOfficial={handleUpdateOfficial}
      />

      <InputBeritaModal
        isOpen={inputNewsModalOpen}
        onClose={() => setInputNewsModalOpen(false)}
        onSaveNews={handleSaveNews}
        initialNewsArticle={editingNews}
      />

      <EditContactModal
        isOpen={editContactModalOpen}
        onClose={() => setEditContactModalOpen(false)}
        contactInfo={contactInfo}
        onSaveContactInfo={handleSaveContactInfo}
      />

      <SearchModal
        isOpen={searchModalOpen}
        onClose={() => setSearchModalOpen(false)}
        setActiveTab={setActiveTab}
        onSelectNews={(news) => {
          setSelectedNews(news);
          setActiveTab('berita');
        }}
        onSelectRT={(rtId) => {
          setSelectedRTId(rtId);
          setActiveTab('detail-rt');
        }}
        rtList={rtList}
      />

      <FloatingSupport 
        contactInfo={contactInfo}
        onOpenEditWebsiteSettings={() => handleOpenEditWebsiteSettings('logo')}
        onOpenGoogleSheetsDrive={() => setGoogleSheetsDriveModalOpen(true)}
      />

    </div>
  );
}
