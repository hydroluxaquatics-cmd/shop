import { useState } from 'react';
import { Waves } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function SafeImage({ src, alt, className = '', fallbackTitle }: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#EDF4F7] via-[#F6FAFC] to-[#CCFBF1]/50 text-black p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Waves className="w-8 h-8 text-black mb-2" strokeWidth={1.6} />
        <span className="text-xs font-medium tracking-wide text-black/75">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
