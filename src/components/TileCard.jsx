import { Heart, Play } from 'lucide-react';
import { getYouTubeThumbnail } from '../utils/youtube';

const FALLBACK_IMAGE =
  'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 800 600%22%3E%3Crect width=%22800%22 height=%22600%22 fill=%22%23e2e8f0%22/%3E%3Cpath d=%22M0 475 205 285l132 120 122-137 341 207v125H0z%22 fill=%22%23cbd5e1%22/%3E%3Ccircle cx=%22582%22 cy=%22192%22 r=%2270%22 fill=%22%2394a3b8%22/%3E%3Cpath d=%22M260 95h280M400 95v100%22 stroke=%22%23475569%22 stroke-width=%2218%22 stroke-linecap=%22round%22/%3E%3C/svg%3E';
const LOCAL_FALLBACKS = {
  1: '/images/ai-gesture.svg',
  2: '/images/sumo-robot.svg',
  3: '/images/block-coding.svg',
  4: '/images/electronics-lab.svg',
  5: '/images/arcade-game.svg',
};

export default function TileCard({ tile, onLike, onOpenVideo, onImageError }) {
  const isVideo = tile.type === 'video';
  const thumbnail = isVideo
    ? getYouTubeThumbnail(tile.youtubeUrl)
    : tile.imageUrl;
  const localFallback = LOCAL_FALLBACKS[tile.order];
  const imageSource = thumbnail || localFallback || FALLBACK_IMAGE;

  const handleCardClick = () => {
    if (isVideo && tile.youtubeUrl) {
      onOpenVideo(tile);
    }
  };

  const handleImageError = (event) => {
    if (event.currentTarget.dataset.fallbackApplied) return;

    event.currentTarget.dataset.fallbackApplied = 'true';
    const fallbackImage = localFallback && localFallback !== thumbnail
      ? localFallback
      : FALLBACK_IMAGE;

    event.currentTarget.src = fallbackImage;
    onImageError?.({
      id: tile.id,
      order: tile.order,
      imageUrl: thumbnail || tile.imageUrl,
    });
  };

  return (
    <article
      onClick={handleCardClick}
      className={`group flex min-w-[260px] snap-start flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md sm:min-w-0 ${
        isVideo ? 'cursor-pointer' : ''
      }`}
    >
      {/* Top Image / Thumbnail Area */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
        {imageSource ? (
          <img
            src={imageSource}
            alt={tile.title || 'STEM content tile'}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            loading="lazy"
            onError={handleImageError}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs text-slate-400">
            No image
          </div>
        )}

        {/* Category Badge */}
        {tile.category && (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 shadow-sm backdrop-blur-sm">
            {tile.category}
          </span>
        )}

        {/* YouTube Play Overlay for Video Tile */}
        {isVideo && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/25 transition group-hover:bg-black/35">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-red-600 text-white shadow-lg transition group-hover:scale-110">
              <Play className="ml-0.5 h-5 w-5 fill-current" />
            </span>
          </div>
        )}
      </div>

      {/* Lower Text Area */}
      <div className="flex flex-1 flex-col justify-between p-3.5">
        <div>
          <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-slate-900">
            {tile.title}
          </h3>
          <p className="mt-1 line-clamp-1 text-xs text-slate-500">
            {tile.subtitle}
          </p>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5">
          <span className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
            {isVideo ? 'Watch' : tile.type}
          </span>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onLike(tile.id);
            }}
            className="flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium text-slate-600 transition hover:bg-rose-50 hover:text-rose-600"
            aria-label={`Like ${tile.title}`}
          >
            <Heart className="h-3.5 w-3.5" />
            <span>{tile.likes ?? 0}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
