import { useState } from 'react';
import { getVenueInitials } from '../lib/venueHelpers';

interface VenueLogoProps {
  name: string;
  logoUrl?: string;
  size?: 'sm' | 'md';
  closed?: boolean;
}

export function VenueLogo({
  name,
  logoUrl,
  size = 'md',
  closed = false,
}: VenueLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const dimensionClass = size === 'sm' ? 'w-10 h-10 text-xs' : 'w-11 h-11 text-sm';

  if (logoUrl && !imgFailed) {
    return (
      <div
        className={`${dimensionClass} shrink-0 rounded-lg border border-[#394457] bg-[#161B23] p-0.5 overflow-hidden ${
          closed ? 'grayscale opacity-75' : ''
        }`}
      >
        <img
          src={logoUrl}
          alt={`โลโก้ ${name}`}
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="w-full h-full rounded-[6px] object-cover bg-[#13171D]"
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`${dimensionClass} shrink-0 rounded-lg bg-[#13171D] text-[#D98A1C] font-display font-bold flex items-center justify-center border border-[#394457] ${
        closed ? 'grayscale opacity-75' : ''
      }`}
    >
      {getVenueInitials(name)}
    </div>
  );
}
