import React, { useState, useEffect } from 'react';
import { ImageOff } from 'lucide-react';

interface SkeletonBlockProps {
  className?: string;
}

export const SkeletonBlock: React.FC<SkeletonBlockProps> = ({ className = '' }) => (
  <div aria-hidden="true" className={`skeleton-box rounded-lg ${className}`} />
);

interface SkeletonImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  imgClassName?: string;
  loading?: 'lazy' | 'eager';
  showUnavailableLabel?: boolean;
  fitMode?: 'cover' | 'contain';
  onLoadComplete?: () => void;
}

/**
 * Renders a real image over a smooth shimmer skeleton while loading.
 * If the image URL is empty or fails to load, shows a clean skeleton placeholder
 * instead of a fake/dummy poster image.
 */
export const SkeletonImage: React.FC<SkeletonImageProps> = ({
  src,
  alt,
  className = '',
  imgClassName = '',
  loading = 'lazy',
  showUnavailableLabel = true,
  fitMode = 'cover',
  onLoadComplete,
}) => {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  const trimmedSrc = (src || '').trim();

  useEffect(() => {
    setLoaded(false);
    setFailed(false);
  }, [trimmedSrc]);

  const showNoImage = !trimmedSrc || failed;

  return (
    <div
      className={`relative overflow-hidden bg-zinc-100 dark:bg-[#141722] ${className}`}
    >
      {/* Loading shimmer (only while a real image URL is actively loading) */}
      {!showNoImage && !loaded && (
        <div
          className="skeleton-box absolute inset-0"
          aria-label={`Loading ${alt}`}
        />
      )}

      {/* Clean "No image" placeholder when no image is uploaded or URL fails */}
      {showNoImage && (
        <div
          className="absolute inset-0 flex flex-col items-center justify-center p-4 bg-zinc-100 dark:bg-[#141722]"
          aria-label={`${alt}: No image`}
        >
          {showUnavailableLabel ? (
            <div className="flex flex-col items-center gap-2 text-center text-zinc-400 dark:text-zinc-500">
              <ImageOff className="w-7 h-7 stroke-[1.5]" aria-hidden="true" />
              <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
                No image
              </span>
            </div>
          ) : (
            <ImageOff className="w-5 h-5 text-zinc-400 dark:text-zinc-500 stroke-[1.5]" aria-hidden="true" />
          )}
        </div>
      )}

      {/* Real Image */}
      {!showNoImage && (
        <img
          src={trimmedSrc}
          alt={alt}
          loading={loading}
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={() => {
            setLoaded(true);
            onLoadComplete?.();
          }}
          onError={() => {
            setFailed(true);
          }}
          className={`w-full h-full ${
            fitMode === 'contain' ? 'object-contain' : 'object-cover'
          } transition-opacity duration-300 ${
            loaded ? 'opacity-100' : 'opacity-0'
          } ${imgClassName}`}
        />
      )}
    </div>
  );
};

export const ProjectsSkeleton: React.FC = () => (
  <div className="space-y-6" aria-label="Loading projects" role="status">
    {/* Lead skeleton card */}
    <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl surface-card overflow-hidden">
      <div className="lg:col-span-7 min-h-[260px] sm:min-h-[320px] skeleton-box" />
      <div className="lg:col-span-5 p-6 sm:p-8 space-y-4">
        <SkeletonBlock className="h-3.5 w-28" />
        <SkeletonBlock className="h-8 w-4/5" />
        <SkeletonBlock className="h-4 w-full" />
        <SkeletonBlock className="h-4 w-11/12" />
        <SkeletonBlock className="h-4 w-2/3" />
        <div className="flex gap-2 pt-3">
          <SkeletonBlock className="h-7 w-20" />
          <SkeletonBlock className="h-7 w-24" />
        </div>
        <div className="flex gap-3 pt-4">
          <SkeletonBlock className="h-10 w-32 rounded-xl" />
          <SkeletonBlock className="h-10 w-24 rounded-xl" />
        </div>
      </div>
    </div>

    {/* Secondary grid skeleton cards */}
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {[0, 1].map((idx) => (
        <div key={idx} className="rounded-2xl surface-card overflow-hidden">
          <div className="aspect-[16/10] skeleton-box" />
          <div className="p-6 space-y-3.5">
            <SkeletonBlock className="h-3.5 w-24" />
            <SkeletonBlock className="h-7 w-3/4" />
            <SkeletonBlock className="h-4 w-full" />
            <SkeletonBlock className="h-4 w-4/5" />
            <div className="flex gap-2 pt-2">
              <SkeletonBlock className="h-7 w-16" />
              <SkeletonBlock className="h-7 w-20" />
              <SkeletonBlock className="h-7 w-16" />
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

export const SectionListSkeleton: React.FC<{ rows?: number }> = ({ rows = 2 }) => (
  <div className="rounded-2xl surface-card divide-y divide-slate-200/80 dark:divide-white/10" role="status" aria-label="Loading content">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 flex items-start gap-4">
          <SkeletonBlock className="w-12 h-12 rounded-xl shrink-0" />
          <div className="flex-1 space-y-2">
            <SkeletonBlock className="h-4 w-3/4" />
            <SkeletonBlock className="h-3 w-1/2" />
            <SkeletonBlock className="h-3 w-2/3" />
          </div>
        </div>
        <div className="lg:col-span-8 space-y-3">
          <SkeletonBlock className="h-6 w-2/3" />
          <SkeletonBlock className="h-4 w-full" />
          <SkeletonBlock className="h-4 w-5/6" />
        </div>
      </div>
    ))}
  </div>
);

export const ProjectDetailSkeleton: React.FC = () => (
  <div className="max-w-[1100px] mx-auto px-5 sm:px-8 py-10 space-y-8" role="status" aria-label="Loading project details">
    <SkeletonBlock className="h-9 w-36 rounded-xl" />
    <div className="space-y-4">
      <SkeletonBlock className="h-4 w-40" />
      <SkeletonBlock className="h-10 sm:h-12 w-3/4" />
      <SkeletonBlock className="h-5 w-full max-w-2xl" />
    </div>
    <div className="aspect-[16/9] w-full rounded-2xl skeleton-box" />
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div className="lg:col-span-8 space-y-4">
        <SkeletonBlock className="h-6 w-48" />
        <SkeletonBlock className="h-4 w-full" />
        <SkeletonBlock className="h-4 w-11/12" />
        <SkeletonBlock className="h-4 w-4/5" />
      </div>
      <div className="lg:col-span-4 space-y-3">
        <SkeletonBlock className="h-6 w-32" />
        <SkeletonBlock className="h-10 w-full rounded-xl" />
        <SkeletonBlock className="h-10 w-full rounded-xl" />
      </div>
    </div>
  </div>
);
