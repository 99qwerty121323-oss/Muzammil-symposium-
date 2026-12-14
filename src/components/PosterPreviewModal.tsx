import { useEffect } from 'react';
import { X } from 'lucide-react';

interface PosterPreviewModalProps {
  open: boolean;
  onClose: () => void;
}

export function PosterPreviewModal({ open, onClose }: PosterPreviewModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="poster-modal-title"
      onClick={onClose}
    >
      <div
        className="relative max-w-3xl w-full max-h-[90vh] overflow-y-auto rounded-xl border border-[#C8D7C8] bg-white p-4 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 pb-3 mb-3 border-b border-[#DCE7DC]">
          <div>
            <h2 id="poster-modal-title" className="text-base font-display font-bold text-[#0D3B26]">
              PMAS-AAUR National Symposium 2026 Poster
            </h2>
            <p className="text-xs text-slate-600">
              Department of Physics &amp; Department of Chemistry · 14–15 December 2026
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close poster preview"
            className="rounded-lg border border-[#C8D7C8] p-1.5 text-[#0D3B26] hover:bg-[#EDF3EC]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <img
          src="/assets/aistudio/1797263128756_ac7a1d0f.jpg"
          alt="Green Nanotechnology for Enhanced Solar Power Production and Sustainable Crop Yield Poster"
          className="w-full h-auto rounded-lg border border-[#DCE7DC]"
          referrerPolicy="no-referrer"
        />
      </div>
    </div>
  );
}
