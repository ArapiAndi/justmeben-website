import { useState } from 'react';

// Square or vertical covers (posters with text) are shown whole over a blurred copy, instead of being cropped
export function CoverImage({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  const [poster, setPoster] = useState(false);
  return (
    <>
      {poster && (
        <img src={src} alt="" aria-hidden="true" className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-60" />
      )}
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        decoding="async"
        onLoad={(e) => {
          const img = e.currentTarget;
          setPoster(img.naturalWidth / img.naturalHeight < 1.25);
        }}
        className={`relative w-full h-full ${poster ? 'object-contain' : 'object-cover'} ${className}`}
      />
    </>
  );
}
