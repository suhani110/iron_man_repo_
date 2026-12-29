import { useMemo, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useContentTiles } from './hooks/useContentTiles';
import TileCard from './components/TileCard';
import SkeletonCard from './components/SkeletonCard';
import VideoModal from './components/VideoModal';

const FILTERS = ['All', 'AI & ML', 'Robotics', 'Courses', 'Electronics', 'Videos'];

export default function App() {
  const { tiles, loading, error, likeTile } = useContentTiles();
  const [activeFilter, setActiveFilter] = useState('All');
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [failedImages, setFailedImages] = useState([]);
  const [webViewPreview, setWebViewPreview] = useState(false);

  const visibleTiles = useMemo(() => {
    if (activeFilter === 'All') return tiles;
    return tiles.filter((tile) => tile.category === activeFilter);
  }, [tiles, activeFilter]);

  const handleImageError = ({ id, order, imageUrl }) => {
    setFailedImages((current) => {
      if (current.some((item) => item.id === id)) return current;
      return [...current, { id, order, imageUrl }];
    });

    if (import.meta.env.DEV) {
      console.warn(
        '[Tile image fallback]',
        'tile.id:', id,
        'tile.order:', order,
        'tile.imageUrl:', imageUrl
      );
    }
  };

  return (
    <div
      className={`min-h-screen bg-slate-50 text-slate-900 transition-[max-width,box-shadow] duration-200 ${
        webViewPreview ? 'mx-auto max-w-[390px] shadow-2xl' : 'w-full'
      }`}
    >
      {/* Compact WebView Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="flex items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold leading-tight text-slate-900">
                Explore & Create
              </h1>
              <p className="text-xs text-slate-500">
                Dynamic STEM Content Delivery Prototype
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setWebViewPreview((current) => !current)}
              className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-100"
              aria-pressed={webViewPreview}
            >
              WebView: {webViewPreview ? 'On' : 'Off'}
            </button>
            <span className="hidden rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 sm:inline-flex">
            Live • Firestore
            </span>
          </div>
        </div>
      </header>

      <main className="px-4 py-6 sm:px-6">
        {/* Section Header & Filter Pills */}
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Featured Tiles</h2>
            <p className="text-xs text-slate-500">
              Curated courses, student projects, and video tutorials
            </p>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1">
            {FILTERS.map((filter) => {
              const isActive = activeFilter === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setActiveFilter(filter)}
                  aria-pressed={isActive}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {filter}
                </button>
              );
            })}
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {import.meta.env.DEV && failedImages.length > 0 && (
          <div className="mb-5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
            {failedImages.length} tile image{failedImages.length === 1 ? '' : 's'} failed to load and{' '}
            {failedImages.length === 1 ? 'is' : 'are'} using a fallback placeholder. Check the browser console for the failing URL.
          </div>
        )}

        {/* Responsive 6-Tile Row (Carousel on mobile/WebView, Grid on desktop) */}
        <section className="flex gap-4 overflow-x-auto pb-3 snap-x snap-mandatory sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-3 xl:grid-cols-6">
          {loading
            ? Array.from({ length: 6 }).map((_, idx) => (
                <SkeletonCard key={idx} />
              ))
            : visibleTiles.map((tile) => (
                <TileCard
                  key={tile.id}
                  tile={tile}
                  onLike={likeTile}
                  onOpenVideo={setSelectedVideo}
                  onImageError={handleImageError}
                />
              ))}
        </section>

        {!loading && visibleTiles.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
            No tiles found for &ldquo;{activeFilter}&rdquo;.
          </div>
        )}
      </main>

      {/* Embedded YouTube Viewer Modal */}
      <VideoModal
        tile={selectedVideo}
        onClose={() => setSelectedVideo(null)}
      />
    </div>
  );
}
