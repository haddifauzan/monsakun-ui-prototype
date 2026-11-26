import React, { useState } from 'react';
import { X, Copy, Check } from 'lucide-react';

export function ProjectorModal({ classroom, onClose }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(classroom.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-brand-primary flex flex-col items-center justify-center p-6 text-center font-fredoka"
      role="dialog"
      aria-modal="true"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup mode proyektor"
        className="absolute top-6 right-6 w-12 h-12 rounded-full bg-white text-brand-text flex items-center justify-center shadow-btn-press student-btn"
      >
        <X className="w-6 h-6" />
      </button>

      <p className="text-white/90 text-xl sm:text-2xl font-medium mb-2">
        Bergabung ke {classroom.name} (Kelas {classroom.grade} SD)
      </p>
      <h2 className="text-white text-3xl sm:text-4xl font-bold mb-8">
        Buka halaman Gabung Kelas & masukkan kode:
      </h2>

      <div className="bg-white rounded-[32px] px-10 sm:px-16 py-8 sm:py-12 shadow-sticker border-4 border-brand-yellow mb-8">
        <span className="text-5xl sm:text-8xl font-bold tracking-[0.22em] text-brand-violet tabular-nums select-all">
          {classroom.code}
        </span>
      </div>

      <button
        type="button"
        onClick={handleCopy}
        className="h-14 px-8 rounded-full bg-brand-yellow text-brand-text font-bold text-xl inline-flex items-center gap-2.5 shadow-btn-press student-btn"
      >
        {copied ? <Check className="w-6 h-6" /> : <Copy className="w-6 h-6" />}
        <span>{copied ? 'Kode Disalin!' : 'Salin Kode Kelas'}</span>
      </button>
    </div>
  );
}
