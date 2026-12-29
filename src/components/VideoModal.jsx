import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { getYouTubeEmbedUrl } from '../utils/youtube';

export default function VideoModal({ tile, onClose }) {
  const closeButtonRef = useRef(null);

  useEffect(() => {
    if (!tile) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };

    document.addEventListener('keydown', handleKeyDown);
    closeButtonRef.current?.focus();
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [tile, onClose]);

  if (!tile) return null;
  const embedUrl = getYouTubeEmbedUrl(tile.youtubeUrl);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="video-modal-title"
    >
      <div
        className="w-full max-w-3xl overflow-hidden rounded-2xl bg-slate-950 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3 text-white">
          <div className="min-w-0 pr-4">
            <h3 id="video-modal-title" className="truncate text-sm font-semibold">
              {tile.title}
            </h3>
            <p className="truncate text-xs text-slate-400">{tile.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            ref={closeButtonRef}
            className="rounded-full p-1.5 text-slate-300 transition hover:bg-slate-800 hover:text-white"
            aria-label="Close video player"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="aspect-video w-full bg-black">
          {embedUrl ? (
            <iframe
              src={embedUrl}
              title={tile.title}
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-slate-400">
              Invalid YouTube URL
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
