import { useState } from 'react';
import { Feather } from 'lucide-react';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function SafeImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#F3ECF8] via-[#FCF9F5] to-[#F9E8EF] dark:from-[#261938] dark:via-[#1C1427] dark:to-[#32192B] ${className}`}
        role="img"
        aria-label={alt}
      >
        <Feather className="w-7 h-7 text-[#5B2A6E] dark:text-[#F082A9] mb-2 opacity-80" />
        {fallbackTitle && (
          <span className="font-editorial text-base font-semibold text-[#241731] dark:text-[#F7F1FA] line-clamp-2 max-w-[20ch]">
            {fallbackTitle}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
