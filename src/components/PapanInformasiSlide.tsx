import React, { useState, useEffect, useRef } from 'react';
import { PapanSlideItem, WebsiteSettings } from '../types';
import { ChevronLeft, ChevronRight, Maximize2, X, ZoomIn, ZoomOut, RotateCcw, Settings, Image as ImageIcon } from 'lucide-react';

interface PapanInformasiSlideProps {
  slides?: PapanSlideItem[];
  potensiSapi?: WebsiteSettings['potensiSapi'];
  fallbackSingle?: {
    imageUrl?: string;
  };
  onOpenEditWebsiteSettings?: (tab?: string) => void;
  onOpenEdit?: () => void;
  isAdminLoggedIn?: boolean;
}

export const PapanInformasiSlide: React.FC<PapanInformasiSlideProps> = ({
  slides = [],
  potensiSapi,
  fallbackSingle,
  onOpenEditWebsiteSettings,
  onOpenEdit,
}) => {
  // Normalize items to ensure at least 1 image slide
  const effectiveSlides: PapanSlideItem[] = React.useMemo(() => {
    // 1. Check slides prop directly
    if (slides && slides.length > 0) {
      return slides;
    }
    // 2. Check potensiSapi.slides
    if (potensiSapi?.slides && potensiSapi.slides.length > 0) {
      return potensiSapi.slides;
    }
    // 3. Check potensiSapi.imageUrl
    if (potensiSapi?.imageUrl) {
      return [{
        id: 'ps-1',
        imageUrl: potensiSapi.imageUrl
      }];
    }
    // 4. Check fallbackSingle
    if (fallbackSingle?.imageUrl) {
      return [{
        id: 'fallback-1',
        imageUrl: fallbackSingle.imageUrl
      }];
    }
    // Default fallback
    return [
      {
        id: 'default-1',
        imageUrl: 'https://images.unsplash.com/photo-1570042707223-92f72df9b7e9?auto=format&fit=crop&q=80&w=1200'
      },
      {
        id: 'default-2',
        imageUrl: 'https://images.unsplash.com/photo-1546445317-29f4545f9d52?auto=format&fit=crop&q=80&w=1200'
      },
      {
        id: 'default-3',
        imageUrl: 'https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&q=80&w=1200'
      }
    ];
  }, [slides, potensiSapi, fallbackSingle]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlay, setIsAutoPlay] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalIndex, setModalIndex] = useState(0);
  const [zoomLevel, setZoomLevel] = useState(1);
  const touchStartXRef = useRef<number | null>(null);

  // Auto slide rotation every 5 seconds when not hovered and modal is closed
  useEffect(() => {
    if (!isAutoPlay || effectiveSlides.length <= 1 || isModalOpen) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % effectiveSlides.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [isAutoPlay, effectiveSlides.length, isModalOpen]);

  // Keep index within bounds if slide count changes
  useEffect(() => {
    if (currentIndex >= effectiveSlides.length) {
      setCurrentIndex(0);
    }
  }, [effectiveSlides.length, currentIndex]);

  const handlePrev = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setCurrentIndex((prev) => (prev === 0 ? effectiveSlides.length - 1 : prev - 1));
  };

  const handleNext = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setCurrentIndex((prev) => (prev + 1) % effectiveSlides.length);
  };

  const openModal = (index: number) => {
    setModalIndex(index);
    setZoomLevel(1);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setZoomLevel(1);
  };

  const handleModalPrev = () => {
    setModalIndex((prev) => (prev === 0 ? effectiveSlides.length - 1 : prev - 1));
    setZoomLevel(1);
  };

  const handleModalNext = () => {
    setModalIndex((prev) => (prev + 1) % effectiveSlides.length);
    setZoomLevel(1);
  };

  const handleEditClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onOpenEditWebsiteSettings) {
      onOpenEditWebsiteSettings('potensi-sapi');
    } else if (onOpenEdit) {
      onOpenEdit();
    }
  };

  // Keyboard navigation for modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isModalOpen) return;
      if (e.key === 'Escape') closeModal();
      if (e.key === 'ArrowLeft') handleModalPrev();
      if (e.key === 'ArrowRight') handleModalNext();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isModalOpen]);

  const modalSlide = effectiveSlides[modalIndex] || effectiveSlides[0];

  return (
    <>
      <div 
        className="relative overflow-hidden rounded-3xl min-h-[300px] sm:min-h-[340px] md:min-h-[380px] h-full w-full bg-black/90 group shadow-lg select-none cursor-pointer border border-[#c1c8c2]/50 transition-all duration-300 hover:shadow-2xl flex items-center justify-center"
        onMouseEnter={() => setIsAutoPlay(false)}
        onMouseLeave={() => setIsAutoPlay(true)}
        onClick={() => openModal(currentIndex)}
        onTouchStart={(e) => { touchStartXRef.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => {
          if (touchStartXRef.current === null) return;
          const touchEndX = e.changedTouches[0].clientX;
          const diff = touchStartXRef.current - touchEndX;
          if (diff > 50) handleNext();
          if (diff < -50) handlePrev();
          touchStartXRef.current = null;
        }}
        id="papan-informasi-slider"
      >
        {/* Background Image Slide with Fade & Smooth Zoom Effect (Pure 100% Image, No Text Scrim) */}
        {effectiveSlides.map((slide, idx) => (
          <div
            key={slide.id || idx}
            className={`absolute inset-0 bg-cover bg-center transition-all duration-700 ease-out ${
              idx === currentIndex
                ? 'opacity-100 scale-100'
                : 'opacity-0 scale-105 pointer-events-none'
            }`}
            style={{ backgroundImage: `url('${slide.imageUrl}')` }}
          />
        ))}

        {/* Subtle bottom gradient just to make dots/counters readable */}
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />

        {/* Top Floating Control Badges: Edit & Expand Pop-up Indicator */}
        <div className="absolute top-3.5 right-3.5 z-20 flex items-center gap-2">
          {(onOpenEditWebsiteSettings || onOpenEdit) && (
            <button
              type="button"
              onClick={handleEditClick}
              className="bg-black/65 hover:bg-black/85 text-white text-xs font-bold px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-all backdrop-blur-md border border-white/30 shadow-lg hover:scale-105"
              title="Kelola & Tambah Slide Gambar"
            >
              <Settings className="w-3.5 h-3.5 text-[#fdc796]" />
              <span className="hidden sm:inline">Kelola Gambar</span>
            </button>
          )}

          <div
            className="bg-black/65 group-hover:bg-[#1b4332] text-white text-xs font-bold px-2.5 py-1.5 rounded-xl flex items-center gap-1.5 transition-all backdrop-blur-md border border-white/30 shadow-lg"
            title="Klik untuk memperbesar gambar penuh"
          >
            <Maximize2 className="w-3.5 h-3.5 text-[#c1ecd4]" />
            <span className="text-[11px] hidden xs:inline font-semibold">Perbesar</span>
          </div>
        </div>

        {/* Slide Navigation Arrows (if > 1 slide) */}
        {effectiveSlides.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-black/60 hover:bg-[#1b4332] text-white flex items-center justify-center backdrop-blur-md border border-white/20 transition-all opacity-80 group-hover:opacity-100 hover:scale-110 shadow-lg"
              title="Gambar Sebelumnya"
            >
              <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-black/60 hover:bg-[#1b4332] text-white flex items-center justify-center backdrop-blur-md border border-white/20 transition-all opacity-80 group-hover:opacity-100 hover:scale-110 shadow-lg"
              title="Gambar Berikutnya"
            >
              <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
          </>
        )}

        {/* Bottom Slide Indicators & Counter (No Text) */}
        {effectiveSlides.length > 1 && (
          <div className="absolute bottom-3 inset-x-0 z-20 flex items-center justify-between px-4">
            {/* Slide Indicator Dots */}
            <div className="flex items-center gap-1.5 bg-black/50 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/20">
              {effectiveSlides.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentIndex(idx);
                  }}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    idx === currentIndex
                      ? 'w-6 bg-[#fdc796]'
                      : 'w-2 bg-white/50 hover:bg-white/90'
                  }`}
                  title={`Ke gambar ${idx + 1}`}
                />
              ))}
            </div>

            {/* Counter Badge */}
            <div className="bg-black/60 text-white font-mono text-[11px] font-bold px-2.5 py-1 rounded-lg backdrop-blur-md border border-white/20">
              {currentIndex + 1} / {effectiveSlides.length}
            </div>
          </div>
        )}
      </div>

      {/* MODAL POP-UP BESAR (FULLSCREEN PURE IMAGE VIEWER) */}
      {isModalOpen && (
        <div 
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex flex-col justify-between p-3 sm:p-5 animate-in fade-in duration-200 select-none"
          onClick={closeModal}
        >
          {/* Header Bar: Pure Control Bar (No Title/Description Text) */}
          <div className="flex items-center justify-between text-white z-30 pb-2 border-b border-white/10" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-2">
              <span className="bg-white/10 text-white/90 px-3 py-1 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 border border-white/20">
                <ImageIcon className="w-3.5 h-3.5 text-[#c1ecd4]" />
                <span>Foto {modalIndex + 1} / {effectiveSlides.length}</span>
              </span>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setZoomLevel((prev) => Math.max(0.75, prev - 0.25))}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
                title="Zoom Out"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoomLevel(1)}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
                title="Reset Zoom"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoomLevel((prev) => Math.min(3, prev + 0.25))}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
                title="Zoom In"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={closeModal}
                className="p-2 rounded-xl bg-red-600 hover:bg-red-700 text-white transition-colors ml-2 flex items-center gap-1 text-xs font-bold shadow-lg"
                title="Tutup (Esc)"
              >
                <X className="w-4 h-4" />
                <span className="hidden sm:inline">Tutup</span>
              </button>
            </div>
          </div>

          {/* Main Pure Image Stage */}
          <div 
            className="flex-1 flex items-center justify-center relative my-2 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Nav Arrows */}
            {effectiveSlides.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handleModalPrev}
                  className="absolute left-2 sm:left-4 z-40 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-black/70 hover:bg-[#1b4332] text-white flex items-center justify-center backdrop-blur border border-white/20 transition-transform hover:scale-110 shadow-2xl"
                  title="Foto Sebelumnya"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  type="button"
                  onClick={handleModalNext}
                  className="absolute right-2 sm:right-4 z-40 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-black/70 hover:bg-[#1b4332] text-white flex items-center justify-center backdrop-blur border border-white/20 transition-transform hover:scale-110 shadow-2xl"
                  title="Foto Berikutnya"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}

            <img
              src={modalSlide.imageUrl}
              alt=""
              className="max-h-[76vh] sm:max-h-[82vh] max-w-full object-contain rounded-2xl shadow-2xl transition-transform duration-200"
              style={{ transform: `scale(${zoomLevel})` }}
            />
          </div>

          {/* Footer Thumbnail Strip (No Text) */}
          {effectiveSlides.length > 1 && (
            <div className="z-30 pt-2 border-t border-white/10" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-center gap-2 overflow-x-auto py-1 max-w-2xl mx-auto">
                {effectiveSlides.map((slide, idx) => (
                  <button
                    key={slide.id || idx}
                    type="button"
                    onClick={() => {
                      setModalIndex(idx);
                      setZoomLevel(1);
                    }}
                    className={`relative w-16 h-12 rounded-xl overflow-hidden border-2 transition-all shrink-0 ${
                      idx === modalIndex
                        ? 'border-[#fdc796] scale-105 ring-2 ring-[#fdc796]'
                        : 'border-white/20 opacity-50 hover:opacity-100'
                    }`}
                  >
                    <img src={slide.imageUrl} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
};
