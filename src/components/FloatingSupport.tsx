import React, { useState } from 'react';
import { MessageCircle, Phone, X, Settings, FileSpreadsheet } from 'lucide-react';
import { VILLAGE_INFO } from '../data/villageData';
import { VillageContactInfo } from '../types';

interface FloatingSupportProps {
  contactInfo?: VillageContactInfo;
  onOpenEditWebsiteSettings?: () => void;
  onOpenGoogleSheetsDrive?: () => void;
}

export const FloatingSupport: React.FC<FloatingSupportProps> = ({ 
  contactInfo,
  onOpenEditWebsiteSettings,
  onOpenGoogleSheetsDrive
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const info = contactInfo || VILLAGE_INFO;
  const waNumber = String(info.whatsapp || info.telepon || '').replace(/[^0-9]/g, '');

  return (
    <div className="fixed bottom-6 right-6 z-40">
      
      {/* Expanded Support Window */}
      {isOpen && (
        <div className="mb-4 w-80 bg-white rounded-3xl p-5 shadow-2xl border border-[#c1c8c2] space-y-4 animate-in slide-in-from-bottom duration-200">
          <div className="flex justify-between items-center border-b border-[#c1c8c2] pb-3">
            <div>
              <h3 className="font-bold text-sm text-[#012d1d]">Layanan & Bantuan Portal Desa</h3>
              <p className="text-[10px] text-[#717973]">Pemerintah Desa Tlogowatu</p>
            </div>
            <button onClick={() => setIsOpen(false)} className="p-1 text-gray-400 hover:text-black">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-2">
            {onOpenEditWebsiteSettings && (
              <button
                onClick={() => {
                  onOpenEditWebsiteSettings();
                  setIsOpen(false);
                }}
                className="w-full bg-[#c1ecd4] hover:bg-white text-[#002114] py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 border border-[#1b4332]/30 shadow-sm transition-all"
              >
                <Settings className="w-4 h-4 text-[#1b4332]" />
                <span>Pengaturan Tampilan & Logo Website</span>
              </button>
            )}

            {onOpenGoogleSheetsDrive && (
              <button
                onClick={() => {
                  onOpenGoogleSheetsDrive();
                  setIsOpen(false);
                }}
                className="w-full bg-[#1b4332] hover:bg-[#012d1d] text-white py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow transition-all"
              >
                <FileSpreadsheet className="w-4 h-4 text-[#fdc796]" />
                <span>Database Sheets & Drive Sync</span>
              </button>
            )}

            <a
              href={`https://wa.me/${waNumber}?text=Halo%20Admin%20Desa%20Tlogowatu,%20saya%20ingin%20bertanya%20informasi%20layanan%20desa.`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full bg-[#25D366] text-white py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 hover:opacity-90 shadow"
            >
              <MessageCircle className="w-4 h-4 text-white" />
              <span>Chat WhatsApp Admin Desa</span>
            </a>

            <a
              href={`tel:${info.telepon}`}
              className="w-full bg-[#e8eff1] text-[#012d1d] py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 hover:bg-[#c1ecd4]"
            >
              <Phone className="w-4 h-4 text-[#7e562e]" />
              <span>Telepon Langsung Kantor</span>
            </a>
          </div>
        </div>
      )}

      {/* FAB Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 bg-[#7e562e] hover:bg-[#012d1d] text-white rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 hover:scale-110 border-2 border-white"
        title="Bantuan & Pengaturan Desa"
      >
        {isOpen ? <X className="w-6 h-6" /> : <MessageCircle className="w-6 h-6" />}
      </button>

    </div>
  );
};
