import { useState } from 'react';
import { Bug, CloudRain, Leaf, ShieldAlert } from 'lucide-react';
import { APP_IMAGES } from '../data/cropsData';
import type { CropId, ProblemCategory, VisualPattern } from '../types/crop';

interface SymptomDiagramProps {
  crop: CropId;
  category: ProblemCategory;
  pattern: VisualPattern;
  title: string;
  compact?: boolean;
}

export function SymptomDiagram({
  crop,
  category,
  pattern,
  title,
  compact = false,
}: SymptomDiagramProps) {
  const [imgError, setImgError] = useState(false);

  const photoSrc =
    category === 'Insect Pest' || category === 'Mite Pest'
      ? APP_IMAGES.pestSample
      : category === 'Weather & Soil'
      ? APP_IMAGES[crop]
      : pattern === 'leaf_spot' ||
        pattern === 'blast' ||
        pattern === 'bacterial_blight' ||
        pattern === 'powdery' ||
        pattern === 'sheath_blight'
      ? APP_IMAGES.diseaseSample
      : APP_IMAGES[crop];

  return (
    <div
      className={`relative overflow-hidden bg-emerald-950 ${
        compact ? 'h-36 rounded-xl' : 'h-56 sm:h-64 rounded-2xl'
      }`}
    >
      {!imgError ? (
        <img
          src={photoSrc}
          alt={title}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover opacity-80"
        />
      ) : (
        <div className="w-full h-full bg-gradient-to-br from-emerald-900 to-green-950 flex items-center justify-center">
          <Leaf className="w-10 h-10 text-emerald-300/60" />
        </div>
      )}

      {/* Measured contrast scrim */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/15" />

      {/* Botanical / entomological vector overlay */}
      <div className="absolute top-3 right-3 w-12 h-12 rounded-xl bg-white/90 backdrop-blur-sm border border-white/60 flex items-center justify-center shadow-sm">
        <PatternGlyph pattern={pattern} category={category} />
      </div>

      <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2 text-white">
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-emerald-200 tracking-wide">
            {crop.toUpperCase()} · {category}
          </p>
          <p className="text-sm font-semibold leading-snug line-clamp-1">{title}</p>
        </div>
      </div>
    </div>
  );
}

function PatternGlyph({
  pattern,
  category,
}: {
  pattern: VisualPattern;
  category: ProblemCategory;
}) {
  if (category === 'Insect Pest' || category === 'Mite Pest') {
    return <Bug className="w-6 h-6 text-amber-700" />;
  }
  if (category === 'Weather & Soil') {
    return <CloudRain className="w-6 h-6 text-sky-700" />;
  }
  if (pattern === 'leaf_curl' || pattern === 'mosaic') {
    return <ShieldAlert className="w-6 h-6 text-rose-700" />;
  }
  return (
    <svg viewBox="0 0 32 32" className="w-7 h-7" aria-hidden="true">
      <path
        d="M16 4C9.5 7.5 6 14 7 22c6.5 1 13.5-2.5 17-9 1-4.5-2-7.5-8-9z"
        fill="#dcfce7"
        stroke="#15803d"
        strokeWidth="1.75"
      />
      <path d="M9 21L21 9" stroke="#15803d" strokeWidth="1.3" strokeLinecap="round" />
      {pattern === 'blast' && (
        <ellipse cx="15" cy="14" rx="3.2" ry="1.8" transform="rotate(-35 15 14)" fill="#991b1b" />
      )}
      {(pattern === 'leaf_spot' || pattern === 'bacterial_blight' || pattern === 'anthracnose') && (
        <>
          <circle cx="14" cy="14" r="2" fill="#92400e" />
          <circle cx="19" cy="17" r="1.5" fill="#92400e" />
        </>
      )}
      {pattern === 'powdery' && (
        <circle cx="15" cy="15" r="4" fill="#f1f5f9" fillOpacity="0.85" stroke="#94a3b8" strokeWidth="0.8" />
      )}
    </svg>
  );
}