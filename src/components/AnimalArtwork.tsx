import React, { useState } from 'react';
import { PawPrint } from 'lucide-react';
import { PhotoCrop } from '../types';

interface AnimalArtworkProps {
  name: string;
  photoCrop: PhotoCrop;
  bgTint?: string;
  className?: string;
}

/**
 * Crops a clean 2x2 real-photo grid into an exact single quadrant,
 * trimming a 1.5% margin around outer edges and center dividers so
 * zero border seams appear.
 */
function getQuadrantStyle(quadrant: 0 | 1 | 2 | 3): React.CSSProperties {
  const isRight = quadrant === 1 || quadrant === 3;
  const isBottom = quadrant === 2 || quadrant === 3;

  // [0.015 .. 0.485] or [0.515 .. 0.985] -> span = 0.47
  const size = '212.77%';
  const left = isRight ? '-109.57%' : '-3.19%';
  const top = isBottom ? '-109.57%' : '-3.19%';

  return {
    width: size,
    height: size,
    maxWidth: 'none',
    position: 'absolute',
    left,
    top,
  };
}

export const AnimalArtwork: React.FC<AnimalArtworkProps> = ({
  name,
  photoCrop,
  bgTint = '#F8FAFC',
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (imgFailed) {
    return (
      <div
        className={`relative overflow-hidden flex flex-col items-center justify-center gap-2 text-slate-500 ${className}`}
        style={{ backgroundColor: bgTint }}
      >
        <PawPrint className="w-10 h-10 text-slate-400" />
        <span className="text-xs font-bold text-slate-600 px-2 text-center">{name}</span>
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{ backgroundColor: bgTint }}
    >
      <img
        src={photoCrop.src}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        style={getQuadrantStyle(photoCrop.quadrant)}
        className="object-cover select-none pointer-events-none"
      />
    </div>
  );
};
