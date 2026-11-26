import React from 'react';
import { Sticker } from './Stickers';

export function BrandLogo({ variant = 'light', onClick }) {
  const textColor = variant === 'light' ? 'text-white' : 'text-brand-primary';
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-2 focus-visible:rounded-xl text-left group"
      aria-label="MONSAKUN Beranda"
    >
      <Sticker name="star" size={34} className="transition-transform duration-150 group-hover:scale-105" />
      <span className={`font-fredoka font-bold tracking-tight text-2xl sm:text-[26px] leading-none ${textColor}`}>
        MONSAKUN
      </span>
    </button>
  );
}
