import React, { useState, useEffect } from 'react';
import { WebsiteSettings } from '../types';
import { Sprout, Beef, Building2, Shield } from 'lucide-react';

interface LogoProps {
  className?: string;
  showText?: boolean;
  lightMode?: boolean;
  settings?: WebsiteSettings;
}

export const Logo: React.FC<LogoProps> = ({ 
  className = "h-10", 
  showText = true, 
  lightMode = false,
  settings 
}) => {
  const [bannerError, setBannerError] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const toCleanString = (val: any): string => {
    if (!val) return '';
    if (typeof val === 'string') return val;
    if (typeof val === 'object' && val.url) return String(val.url);
    return String(val);
  };

  const title = settings?.siteTitle || 'Desa Tlogowatu';
  const subtitle = settings?.siteSubtitle || 'Alpukat & Peternakan Sapi';
  const logoUrl = toCleanString(settings?.logoUrl);
  const fullBannerLogoUrl = toCleanString(settings?.fullBannerLogoUrl);
  const useFullBanner = settings?.useFullBannerLogo !== false && Boolean(fullBannerLogoUrl && fullBannerLogoUrl.trim() !== '');
  const iconType = settings?.logoIconType || 'avocado-cow';

  // Reset image error states when URLs change
  useEffect(() => {
    setBannerError(false);
  }, [fullBannerLogoUrl]);

  useEffect(() => {
    setLogoError(false);
  }, [logoUrl]);

  if (useFullBanner && fullBannerLogoUrl && fullBannerLogoUrl.trim() !== '' && !bannerError) {
    return (
      <div className={`flex items-center ${className}`}>
        <img 
          key={fullBannerLogoUrl}
          src={fullBannerLogoUrl} 
          alt={title} 
          className="h-10 sm:h-12 max-w-[280px] sm:max-w-[360px] object-contain drop-shadow-sm"
          onError={() => setBannerError(true)}
        />
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div className="relative flex items-center justify-center w-11 h-11 rounded-xl bg-gradient-to-br from-[#1b4332] via-[#2d6a4f] to-[#7e562e] shadow-md border border-[#c1ecd4]/30 overflow-hidden shrink-0">
        {logoUrl && logoUrl.trim() !== '' && !logoError ? (
          <img 
            key={logoUrl}
            src={logoUrl} 
            alt="Logo Website" 
            className="w-full h-full object-cover"
            onError={() => setLogoError(true)}
          />
        ) : (
          <>
            {iconType === 'sprout' && <Sprout className="w-6 h-6 text-[#c1ecd4]" />}
            {iconType === 'beef' && <Beef className="w-6 h-6 text-[#fdc796]" />}
            {iconType === 'building' && <Building2 className="w-6 h-6 text-[#c1ecd4]" />}
            {iconType === 'shield' && <Shield className="w-6 h-6 text-[#fdc796]" />}
            {iconType === 'avocado-cow' && (
              <svg viewBox="0 0 100 100" className="w-8 h-8 text-[#c1ecd4]" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path 
                  d="M50 8C30 8 18 28 18 52C18 74 32 90 50 90C68 90 82 74 82 52C82 28 70 8 50 8Z" 
                  fill="#1b4332" 
                  stroke="#c1ecd4" 
                  strokeWidth="4" 
                />
                <circle cx="50" cy="62" r="18" fill="#7e562e" stroke="#fdc796" strokeWidth="3" />
                <path 
                  d="M40 55C40 52 44 50 50 50C56 50 60 52 60 55C60 62 56 68 50 68C44 68 40 62 40 55Z" 
                  fill="#ffffff" 
                />
                <path d="M36 52C32 48 35 44 40 48" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M64 52C68 48 65 44 60 48" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M50 12C56 6 66 10 62 18C58 20 52 16 50 12Z" fill="#a5d0b9" />
              </svg>
            )}
          </>
        )}
      </div>

      {showText && (
        <div className="flex flex-col">
          <span className={`font-extrabold text-xl leading-tight tracking-tight ${lightMode ? 'text-white' : 'text-[#012d1d]'}`}>
            {title}
          </span>
          <span className={`text-[10px] font-semibold tracking-wider uppercase ${lightMode ? 'text-[#c1ecd4]' : 'text-[#7e562e]'}`}>
            {subtitle}
          </span>
        </div>
      )}
    </div>
  );
};
