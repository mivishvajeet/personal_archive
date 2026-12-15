import React, { useState } from 'react';
import { Database } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  fallbackLabel?: string;
  className?: string;
  imgClassName?: string;
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  fallbackLabel,
  className = '',
  imgClassName = '',
}) => {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-stone-200/70 dark:bg-slate-900/90 text-slate-600 dark:text-slate-400 p-6 text-center select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        <Database className="w-7 h-7 mb-2.5 text-teal-700 dark:text-teal-400 opacity-80" />
        <span className="text-xs font-mono-code tracking-tight text-slate-700 dark:text-slate-300">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <div className={`overflow-hidden bg-stone-200/50 dark:bg-slate-900 ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setHasError(true)}
        className={`w-full h-full object-cover ${imgClassName}`}
      />
    </div>
  );
};
