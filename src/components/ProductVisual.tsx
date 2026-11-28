import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';

interface ProductVisualProps {
  image: string;
  alt: string;
  category?: string;
  className?: string;
}

/**
 * Renders generated studio photos with automatic fallback OR bespoke studio SVG
 * cosmetic illustrations for `svg:*` product keys so every product card has a clean visual.
 */
export const ProductVisual: React.FC<ProductVisualProps> = ({
  image,
  alt,
  category,
  className = 'w-full h-full',
}) => {
  const [imgError, setImgError] = useState(false);

  if (image.startsWith('svg:')) {
    const variant = image.replace('svg:', '');
    return (
      <div
        className={`${className} relative flex items-center justify-center bg-gradient-to-br from-[#FDF4F6] via-[#FAF6F7] to-[#F5E8EC] overflow-hidden`}
        role="img"
        aria-label={alt}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(255,255,255,0.9),transparent_70%)]" />
        <StudioCosmeticSvg variant={variant} />
      </div>
    );
  }

  if (imgError || !image) {
    return (
      <div
        className={`${className} flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#FDF4F6] to-[#F3E3E8] text-zinc-700 p-4 text-center`}
      >
        <Sparkles className="w-7 h-7 text-rose-400" />
        <span className="text-xs font-medium text-zinc-600 line-clamp-2">{alt}</span>
        {category && <span className="text-[11px] text-zinc-400">{category}</span>}
      </div>
    );
  }

  return (
    <img
      src={image}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setImgError(true)}
      className={`${className} object-cover`}
      loading="lazy"
    />
  );
};

const StudioCosmeticSvg: React.FC<{ variant: string }> = ({ variant }) => {
  switch (variant) {
    case 'blush-compact':
      return (
        <svg viewBox="0 0 240 180" className="w-4/5 h-4/5 relative z-10 drop-shadow-md">
          <ellipse cx="120" cy="148" rx="68" ry="10" fill="rgba(24,24,27,0.08)" />
          {/* Open compact lid */}
          <rect x="64" y="24" width="112" height="58" rx="16" fill="#18181B" />
          <rect x="72" y="30" width="96" height="46" rx="11" fill="#F4ECEE" />
          <path d="M84 40 L125 66 M95 36 L138 64" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
          {/* Base compact */}
          <rect x="60" y="84" width="120" height="62" rx="18" fill="#18181B" />
          <rect x="72" y="92" width="96" height="46" rx="12" fill="#E89CB0" />
          <circle cx="120" cy="115" r="18" fill="#DFA0B2" opacity="0.55" />
          <rect x="108" y="81" width="24" height="4" rx="2" fill="#D4AF37" />
        </svg>
      );

    case 'lip-gloss':
      return (
        <svg viewBox="0 0 240 180" className="w-4/5 h-4/5 relative z-10 drop-shadow-md">
          <ellipse cx="120" cy="150" rx="52" ry="9" fill="rgba(24,24,27,0.08)" />
          {/* Gloss tube */}
          <rect x="86" y="70" width="32" height="76" rx="8" fill="#F9DCE4" stroke="#E5B8C5" strokeWidth="1.5" />
          <rect x="90" y="78" width="24" height="60" rx="5" fill="#DF7E98" />
          <rect x="93" y="84" width="4" height="46" rx="2" fill="#FFFFFF" opacity="0.55" />
          {/* Cap */}
          <rect x="84" y="34" width="36" height="36" rx="6" fill="#18181B" />
          <rect x="84" y="66" width="36" height="5" fill="#D6A4B2" />
          {/* Wand */}
          <rect x="142" y="36" width="20" height="34" rx="5" fill="#18181B" />
          <rect x="150" y="70" width="4" height="56" fill="#D4D4D8" />
          <path d="M146 126 Q152 146 158 126 Z" fill="#C95978" />
        </svg>
      );

    case 'eye-cream':
      return (
        <svg viewBox="0 0 240 180" className="w-4/5 h-4/5 relative z-10 drop-shadow-md">
          <ellipse cx="120" cy="148" rx="58" ry="9" fill="rgba(24,24,27,0.08)" />
          <rect x="82" y="54" width="76" height="90" rx="14" fill="#FFFFFF" stroke="#E4E4E7" strokeWidth="1.5" />
          <rect x="82" y="88" width="76" height="38" fill="#F9E1E8" opacity="0.6" />
          <rect x="98" y="30" width="44" height="24" rx="5" fill="#18181B" />
          <rect x="92" y="49" width="56" height="7" rx="2" fill="#27272A" />
          <line x1="98" y1="103" x2="142" y2="103" stroke="#18181B" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="106" y1="112" x2="134" y2="112" stroke="#9F1239" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
        </svg>
      );

    case 'rose-mist':
      return (
        <svg viewBox="0 0 240 180" className="w-4/5 h-4/5 relative z-10 drop-shadow-md">
          <ellipse cx="120" cy="150" rx="48" ry="8" fill="rgba(24,24,27,0.08)" />
          <rect x="92" y="56" width="56" height="92" rx="12" fill="#FCE4EC" stroke="#F4B6C7" strokeWidth="1.5" />
          <rect x="98" y="64" width="6" height="74" rx="3" fill="#FFFFFF" opacity="0.65" />
          <rect x="104" y="76" width="32" height="44" rx="4" fill="#FFFFFF" opacity="0.9" />
          <circle cx="120" cy="96" r="8" fill="#F4B6C7" opacity="0.6" />
          <rect x="108" y="42" width="24" height="14" rx="2" fill="#18181B" />
          <rect x="112" y="28" width="16" height="14" rx="3" fill="#27272A" />
          <circle cx="126" cy="34" r="2" fill="#F4B6C7" />
        </svg>
      );

    case 'keratin-mask':
      return (
        <svg viewBox="0 0 240 180" className="w-4/5 h-4/5 relative z-10 drop-shadow-md">
          <ellipse cx="120" cy="148" rx="64" ry="10" fill="rgba(24,24,27,0.08)" />
          <rect x="68" y="74" width="104" height="72" rx="14" fill="#FFFFFF" stroke="#E4E4E7" strokeWidth="1.5" />
          <rect x="64" y="50" width="112" height="26" rx="8" fill="#18181B" />
          <rect x="78" y="88" width="84" height="40" rx="6" fill="#FBE5EC" />
          <line x1="94" y1="104" x2="146" y2="104" stroke="#18181B" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="104" y1="114" x2="136" y2="114" stroke="#BE185D" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
        </svg>
      );

    case 'mascara':
      return (
        <svg viewBox="0 0 240 180" className="w-4/5 h-4/5 relative z-10 drop-shadow-md">
          <ellipse cx="120" cy="150" rx="52" ry="8" fill="rgba(24,24,27,0.08)" />
          <rect x="86" y="44" width="26" height="102" rx="8" fill="#18181B" />
          <rect x="86" y="78" width="26" height="6" fill="#E5A9B8" />
          <rect x="92" y="96" width="14" height="30" rx="2" fill="#27272A" />
          <rect x="134" y="34" width="22" height="32" rx="5" fill="#18181B" />
          <rect x="143" y="66" width="4" height="44" fill="#A1A1AA" />
          <rect x="139" y="110" width="12" height="34" rx="6" fill="#27272A" />
          <line x1="136" y1="118" x2="154" y2="118" stroke="#18181B" strokeWidth="2" />
          <line x1="136" y1="126" x2="154" y2="126" stroke="#18181B" strokeWidth="2" />
          <line x1="136" y1="134" x2="154" y2="134" stroke="#18181B" strokeWidth="2" />
        </svg>
      );

    case 'micellar-water':
      return (
        <svg viewBox="0 0 240 180" className="w-4/5 h-4/5 relative z-10 drop-shadow-md">
          <ellipse cx="120" cy="150" rx="50" ry="8" fill="rgba(24,24,27,0.08)" />
          <rect x="86" y="48" width="68" height="100" rx="18" fill="#FFFFFF" stroke="#E4E4E7" strokeWidth="1.5" />
          <rect x="92" y="76" width="56" height="64" rx="10" fill="#FDF2F5" />
          <rect x="106" y="26" width="28" height="22" rx="6" fill="#18181B" />
          <circle cx="120" cy="108" r="14" fill="#F4C2D0" opacity="0.65" />
          <circle cx="114" cy="102" r="5" fill="#FFFFFF" opacity="0.8" />
        </svg>
      );

    case 'hair-serum':
    default:
      return (
        <svg viewBox="0 0 240 180" className="w-4/5 h-4/5 relative z-10 drop-shadow-md">
          <ellipse cx="120" cy="150" rx="48" ry="8" fill="rgba(24,24,27,0.08)" />
          <rect x="90" y="64" width="60" height="84" rx="16" fill="#F7D8DF" stroke="#E4B0BD" strokeWidth="1.5" />
          <rect x="98" y="84" width="44" height="44" rx="6" fill="#FFFFFF" opacity="0.92" />
          <rect x="108" y="46" width="24" height="18" rx="3" fill="#18181B" />
          <path d="M114 46 L114 34 Q114 26 122 26 L138 26 L138 33 L124 33 L124 46 Z" fill="#18181B" />
          <line x1="108" y1="102" x2="132" y2="102" stroke="#18181B" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="112" y1="111" x2="128" y2="111" stroke="#BE185D" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
        </svg>
      );
  }
};
