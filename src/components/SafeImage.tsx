import React, { useEffect, useRef, useState } from 'react';
import { STITCH_IMAGES } from '../data/images';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackSrc?: string;
  fallbackIcon?: string;
  fallbackLabel?: string;
}

export function SafeImage({
  src,
  alt,
  className = 'w-full h-full object-contain',
  fallbackSrc = STITCH_IMAGES.prodPowerbank,
  fallbackIcon = 'image_not_supported',
  fallbackLabel,
}: SafeImageProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [activeSrc, setActiveSrc] = useState<string>(src || fallbackSrc);
  const [triedFallback, setTriedFallback] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [hardFailed, setHardFailed] = useState(false);

  useEffect(() => {
    const nextSrc = src || fallbackSrc;
    setActiveSrc(nextSrc);
    setTriedFallback(false);
    setHardFailed(false);

    // Immediately show if image is already in browser memory/cache
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [src, fallbackSrc]);

  const handleLoad = () => {
    setLoaded(true);
    setHardFailed(false);
  };

  const handleError = () => {
    if (!triedFallback && fallbackSrc && activeSrc !== fallbackSrc) {
      setTriedFallback(true);
      setActiveSrc(fallbackSrc);
      setLoaded(false);
      return;
    }
    setHardFailed(true);
    setLoaded(true);
  };

  if (hardFailed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full flex flex-col items-center justify-center gap-1.5 bg-white text-on-surface-variant p-3 text-center"
      >
        <span className="material-symbols-outlined text-2xl opacity-70" aria-hidden="true">
          {fallbackIcon}
        </span>
        {fallbackLabel && (
          <span className="font-label text-label-md line-clamp-2 max-w-[160px]">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="relative w-full h-full">
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-surface-container-low animate-pulse"
        />
      )}
      <img
        ref={imgRef}
        src={activeSrc}
        alt={alt}
        loading="lazy"
        decoding="async"
        onLoad={handleLoad}
        onError={handleError}
        className={`${className} transition-opacity duration-200 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}
