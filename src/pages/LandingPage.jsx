import React from 'react';
import { ArrowRight, GraduationCap, Play, Sparkles, CheckCircle2, Trophy } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { Sticker } from '../components/Stickers';

export function LandingPage({ onSelectStudent, onSelectTeacher }) {
  return (
    <div className="min-h-screen bg-brand-primary font-fredoka text-brand-text relative overflow-x-hidden flex flex-col">
      {/* Subtle flat background shapes */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-24 -left-24 w-80 h-80 rounded-full bg-brand-violet opacity-20" />
        <div className="absolute top-1/2 -right-24 w-72 h-72 rounded-3xl rotate-12 bg-brand-violet opacity-15" />
      </div>

      {/* Top Header */}
      <header className="relative z-10 max-w-[1120px] w-full mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">
        <BrandLogo variant="light" onClick={() => {}} />
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onSelectTeacher}
            className="h-11 px-5 rounded-full bg-brand-violet text-white font-semibold text-base hover:opacity-95 transition-opacity"
          >
            Masuk Guru
          </button>
          <button
            type="button"
            onClick={onSelectStudent}
            className="h-11 px-5 rounded-full bg-brand-yellow text-brand-text font-bold text-base shadow-btn-press student-btn"
          >
            Gabung Kelas
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <main className="relative z-10 flex-1 max-w-[1120px] w-full mx-auto px-4 sm:px-6 pt-6 pb-14">
        <div className="relative text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          {/* Decorative flat stickers around hero */}
          <div className="hidden md:block absolute -left-24 top-4" aria-hidden="true">
            <Sticker name="cloud" size={72} />
          </div>
          <div className="hidden md:block absolute -right-24 top-2" aria-hidden="true">
            <Sticker name="sun" size={72} />
          </div>
          <div className="hidden md:block absolute -left-12 bottom-0" aria-hidden="true">
            <Sticker name="flower" size={56} />
          </div>
          <div className="hidden md:block absolute -right-12 bottom-2" aria-hidden="true">
            <Sticker name="rainbow" size={64} />
          </div>

          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-violet text-white font-semibold text-sm mb-4">
            <Sparkles className="w-4 h-4 text-brand-yellow" />
            <span>Permainan Soal Cerita Matematika SD Kelas 4–6</span>
          </span>

          <h1 className="text-4xl sm:text-[54px] font-bold text-white leading-[1.1] tracking-tight mb-4">
            Susun Kartu, Buat Soal Cerita Matematika!
          </h1>

          <p className="text-lg sm:text-xl text-white/90 font-normal leading-relaxed mb-8">
            Belajar penalaran matematika jadi seru dengan menyusun kartu kalimat menjadi soal cerita yang tepat. Tanpa password untuk siswa, mudah dikelola oleh guru.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              type="button"
              onClick={onSelectStudent}
              className="w-full sm:w-auto h-14 px-8 rounded-full bg-brand-yellow text-brand-text font-bold text-xl inline-flex items-center justify-center gap-2.5 shadow-btn-press student-btn"
            >
              <Play className="w-6 h-6 fill-current" />
              <span>Saya Siswa</span>
            </button>

            <button
              type="button"
              onClick={onSelectTeacher}
              className="w-full sm:w-auto h-14 px-8 rounded-full bg-white text-brand-primary-ink font-bold text-xl inline-flex items-center justify-center gap-2.5 shadow-btn-press student-btn"
            >
              <GraduationCap className="w-6 h-6" />
              <span>Saya Guru</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 3-Step How It Works White Panel */}
        <section className="bg-white rounded-[32px] p-6 sm:p-9 shadow-sticker border-2 border-brand-border">
          <h2 className="text-2xl sm:text-3xl font-bold text-center text-brand-text mb-7">
            Cara Bermain MONSAKUN
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-5 rounded-3xl bg-tint-yellow/60 border-2 border-brand-border text-center">
              <div className="w-20 h-20 rounded-full bg-brand-yellow mx-auto mb-4 flex items-center justify-center">
                <Sticker name="pencil" size={54} />
              </div>
              <h3 className="text-xl font-bold text-brand-text mb-1.5">1. Masuk Pakai Kode</h3>
              <p className="text-base text-brand-muted-strong">
                Siswa cukup masukkan 6 huruf kode kelas dari guru dan tulis nama panggilan.
              </p>
            </div>

            <div className="p-5 rounded-3xl bg-tint-blue/60 border-2 border-brand-border text-center">
              <div className="w-20 h-20 rounded-full bg-brand-blue mx-auto mb-4 flex items-center justify-center">
                <Sticker name="star" size={54} />
              </div>
              <h3 className="text-xl font-bold text-brand-text mb-1.5">2. Susun Kartu Cerita</h3>
              <p className="text-base text-brand-muted-strong">
                Seret atau ketuk kartu kalimat ke kotak jawaban agar cocok dengan rumus matematika.
              </p>
            </div>

            <div className="p-5 rounded-3xl bg-tint-green/60 border-2 border-brand-border text-center">
              <div className="w-20 h-20 rounded-full bg-brand-green mx-auto mb-4 flex items-center justify-center">
                <Sticker name="balloon" size={54} />
              </div>
              <h3 className="text-xl font-bold text-brand-text mb-1.5">3. Buka Level & Poin</h3>
              <p className="text-base text-brand-muted-strong">
                Kumpulkan poin, buka level berikutnya secara berurutan, dan cek papan skor kelasmu!
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Minimal White Footer Band (design.md A.1) */}
      <footer className="relative z-10 bg-white border-t-2 border-brand-border py-4 px-6">
        <div className="max-w-[1120px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-brand-muted-strong">
          <span className="font-semibold text-brand-primary-ink">MONSAKUN — Prototype Referensi UI/UX</span>
          <span>React + Vite.js • Mengikuti Spesifikasi design.md, PRD.md & user-flow.md</span>
        </div>
      </footer>
    </div>
  );
}
