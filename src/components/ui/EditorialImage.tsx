import React, { useState } from 'react';

interface EditorialImageProps {
  src: string | null;
  alt: string;
  className?: string;
  fallbackClass?: string;
  fallbackContent?: React.ReactNode;
  loading?: 'lazy' | 'eager';
}

export const EditorialImage: React.FC<EditorialImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackClass = 'from-emerald-950 to-slate-900',
  fallbackContent,
  loading = 'lazy',
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`w-full h-full bg-gradient-to-br ${fallbackClass} flex items-center justify-center`}
        role="img"
        aria-label={alt}
      >
        {fallbackContent}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
