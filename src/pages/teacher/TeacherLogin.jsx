import React, { useState } from 'react';
import { ArrowLeft, LogIn } from 'lucide-react';
import { BrandLogo } from '../../components/BrandLogo';
import { Sticker } from '../../components/Stickers';

export function TeacherLogin({ onLoginSuccess, onBackToLanding }) {
  const [email, setEmail] = useState('ratna.guru@sdn01.sch.id');
  const [password, setPassword] = useState('••••••••');

  const handleSubmit = (e) => {
    e.preventDefault();
    onLoginSuccess();
  };

  return (
    <div className="min-h-screen bg-brand-bg font-inter text-brand-text flex flex-col">
      <header className="max-w-5xl w-full mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <BrandLogo variant="dark" onClick={onBackToLanding} />
        <button
          type="button"
          onClick={onBackToLanding}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-muted-strong hover:text-brand-primary-ink"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Beranda</span>
        </button>
      </header>

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl border border-brand-border shadow-teacher-card p-6 sm:p-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="font-fredoka text-2xl sm:text-[28px] font-bold text-brand-text">
                Masuk Guru
              </h1>
              <p className="text-sm text-brand-muted-strong mt-1">
                Kelola kelas, level, dan soal cerita MONSAKUN
              </p>
            </div>
            <Sticker name="pencil" size={48} />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="teacher-email" className="block text-sm font-medium text-brand-text mb-1.5">
                Email Guru
              </label>
              <input
                id="teacher-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-10 px-3 rounded-[10px] border border-brand-border text-sm focus:border-brand-primary"
              />
            </div>

            <div>
              <label htmlFor="teacher-password" className="block text-sm font-medium text-brand-text mb-1.5">
                Kata Sandi
              </label>
              <input
                id="teacher-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-10 px-3 rounded-[10px] border border-brand-border text-sm focus:border-brand-primary"
              />
            </div>

            <button
              type="submit"
              className="w-full h-10 rounded-[10px] bg-brand-primary text-white font-semibold text-sm inline-flex items-center justify-center gap-2 hover:bg-brand-primary-ink transition-colors mt-2"
            >
              <LogIn className="w-4 h-4" />
              <span>Masuk ke Dashboard Guru</span>
            </button>
          </form>

          <p className="text-xs text-brand-muted-strong text-center mt-5">
            Mode Prototype: langsung klik tombol di atas untuk masuk sebagai <strong>Bu Ratna</strong>.
          </p>
        </div>
      </main>
    </div>
  );
}
