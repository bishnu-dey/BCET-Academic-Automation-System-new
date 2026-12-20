import React, { useEffect } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { CampusPhoto } from '../../config/images';

interface GalleryLightboxProps {
  photos: CampusPhoto[];
  activeIndex: number | null;
  onClose: () => void;
  onNavigate: (newIndex: number) => void;
}

export const GalleryLightbox: React.FC<GalleryLightboxProps> = ({
  photos,
  activeIndex,
  onClose,
  onNavigate,
}) => {
  useEffect(() => {
    if (activeIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onNavigate((activeIndex + 1) % photos.length);
      if (e.key === 'ArrowLeft') onNavigate((activeIndex - 1 + photos.length) % photos.length);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKey);
    };
  }, [activeIndex, photos.length, onClose, onNavigate]);

  if (activeIndex === null || !photos[activeIndex]) return null;

  const photo = photos[activeIndex];

  return (
    <div
      className="fixed inset-0 z-[90] bg-bcet-forestDark/95 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={photo.label}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close gallery"
        className="absolute top-5 right-5 w-11 h-11 rounded-full bg-white/10 hover:bg-bcet-gold text-white hover:text-bcet-forestDark flex items-center justify-center transition-colors z-10"
      >
        <X className="w-5 h-5" />
      </button>

      {photos.length > 1 && (
        <>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onNavigate((activeIndex - 1 + photos.length) % photos.length);
            }}
            aria-label="Previous photograph"
            className="absolute left-4 sm:left-6 w-11 h-11 rounded-full bg-white/10 hover:bg-bcet-gold text-white hover:text-bcet-forestDark flex items-center justify-center transition-colors z-10"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onNavigate((activeIndex + 1) % photos.length);
            }}
            aria-label="Next photograph"
            className="absolute right-4 sm:right-6 w-11 h-11 rounded-full bg-white/10 hover:bg-bcet-gold text-white hover:text-bcet-forestDark flex items-center justify-center transition-colors z-10"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </>
      )}

      <div
        className="max-w-5xl w-full flex flex-col items-center gap-5 animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-full max-h-[75vh] flex items-center justify-center overflow-hidden rounded-2xl border border-bcet-gold/30 bg-black/30">
          <img
            src={photo.src}
            alt={photo.alt}
            className="max-h-[75vh] w-auto max-w-full object-contain"
          />
        </div>

        <div className="text-center max-w-2xl space-y-1.5">
          <div className="flex items-center justify-center gap-3">
            <span className="gold-rule w-8" />
            <h3 className="font-editorial text-xl text-white font-semibold">{photo.label}</h3>
            <span className="gold-rule w-8" />
          </div>
          <p className="text-sm text-white/75">{photo.caption}</p>
          <p className="text-xs text-bcet-gold tracking-widest uppercase pt-1">
            {activeIndex + 1} / {photos.length}
          </p>
        </div>
      </div>
    </div>
  );
};
