import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, AlertCircle, LogOut } from 'lucide-react';
import { BrandLogo } from '../../components/BrandLogo';
import { Sticker } from '../../components/Stickers';
import { MathBgTexture } from '../../components/MathBgTexture';

export function JoinPage({
  classrooms,
  existingStudent,
  existingClassroom,
  onJoinSuccess,
  onContinueExisting,
  onLeaveExisting,
  onGoToTeacherLogin,
  onBackToLanding,
}) {
  const [step, setStep] = useState(1);
  const [code, setCode] = useState('');
  const [matchedClass, setMatchedClass] = useState(null);
  const [studentName, setStudentName] = useState('');
  const [error, setError] = useState('');

  const handleValidateCode = (e) => {
    e.preventDefault();
    const cleaned = code.trim().toUpperCase();
    const found = classrooms.find((c) => c.code.toUpperCase() === cleaned);
    if (!found) {
      setError('Kode kelas tidak ditemukan. Cek lagi ya! (Contoh kode: MTKA01)');
      return;
    }
    setError('');
    setMatchedClass(found);
    setStep(2);
  };

  const handleJoinSubmit = (e) => {
    e.preventDefault();
    const trimmed = studentName.trim();
    if (trimmed.length < 2) {
      setError('Tulis namamu minimal 2 huruf ya!');
      return;
    }
    setError('');
    onJoinSuccess({ classroom: matchedClass, name: trimmed });
  };

  return (
    <div className="min-h-screen student-shell-bg font-fredoka text-brand-text flex flex-col relative overflow-x-hidden">
      {/* Geometric math background texture */}
      <MathBgTexture opacity="opacity-[0.08]" />

      <header className="relative z-10 max-w-[1120px] w-full mx-auto px-4 sm:px-6 h-20 flex items-center justify-between gap-3">
        <BrandLogo variant="light" onClick={onBackToLanding} />
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToLanding}
            className="inline-flex items-center gap-1.5 px-4 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white text-sm sm:text-base font-semibold transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Beranda</span>
          </button>
          <button
            type="button"
            onClick={onGoToTeacherLogin}
            className="text-white/90 hover:text-white underline text-sm sm:text-base font-medium"
          >
            Saya Guru →
          </button>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 pb-12">
        <div className="relative w-full max-w-md">
          {/* Decorative stickers around join card */}
          <div className="hidden sm:block absolute -top-12 -left-14" aria-hidden="true">
            <Sticker name="cloud" size={68} />
          </div>
          <div className="hidden sm:block absolute -top-10 -right-12" aria-hidden="true">
            <Sticker name="star" size={60} />
          </div>
          <div className="hidden sm:block absolute -bottom-10 -left-10" aria-hidden="true">
            <Sticker name="flower" size={56} />
          </div>
          <div className="hidden sm:block absolute -bottom-10 -right-12" aria-hidden="true">
            <Sticker name="rainbow" size={64} />
          </div>

          <div className="bg-white rounded-[32px] p-6 sm:p-8 shadow-sticker border-2 border-brand-border relative z-10">
            {existingStudent && existingClassroom ? (
              <div className="text-center space-y-5">
                <div className="w-20 h-20 rounded-full bg-tint-green mx-auto flex items-center justify-center">
                  <Sticker name="star" size={56} />
                </div>
                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold text-brand-text mb-1">
                    Kamu sudah di {existingClassroom.name}!
                  </h1>
                  <p className="text-base text-brand-muted-strong">
                    Masuk sebagai <strong className="text-brand-text">{existingStudent.name}</strong>.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onContinueExisting}
                  className="w-full h-14 rounded-full bg-brand-yellow text-brand-text font-bold text-xl shadow-btn-press student-btn"
                >
                  Lanjut Main
                </button>

                <button
                  type="button"
                  onClick={onLeaveExisting}
                  className="w-full h-12 rounded-full border-2 border-brand-coral-ink text-brand-coral-ink font-semibold text-lg inline-flex items-center justify-center gap-2 hover:bg-tint-coral"
                >
                  <LogOut className="w-5 h-5" />
                  <span>Keluar dari Kelas</span>
                </button>
              </div>
            ) : step === 1 ? (
              <form onSubmit={handleValidateCode} className="space-y-5">
                <div className="text-center">
                  <h1 className="text-3xl font-bold text-brand-text mb-1">Ayo masuk kelas!</h1>
                  <p className="text-lg text-brand-muted-strong">
                    Masukkan kode kelas dari gurumu
                  </p>
                </div>

                <div>
                  <label htmlFor="classroom-code" className="block text-base font-semibold text-brand-text mb-2">
                    Kode Kelas (6 karakter)
                  </label>
                  <input
                    id="classroom-code"
                    type="text"
                    value={code}
                    onChange={(e) => {
                      setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6));
                      setError('');
                    }}
                    placeholder="MTKA01"
                    autoCapitalize="characters"
                    autoComplete="off"
                    className="w-full h-16 px-4 rounded-2xl border-2 border-brand-border text-center text-3xl font-bold tracking-[0.25em] uppercase text-brand-violet placeholder:text-brand-muted/40 focus:border-brand-primary"
                  />
                  {/* Helper quick-fill for prototype testing */}
                  <div className="mt-2.5 flex items-center justify-center gap-2 text-sm text-brand-muted-strong">
                    <span>Coba kode demo:</span>
                    <button
                      type="button"
                      onClick={() => {
                        setCode('MTKA01');
                        setError('');
                      }}
                      className="px-2.5 py-0.5 rounded-full bg-tint-violet text-brand-primary-ink font-bold hover:bg-tint-primary"
                    >
                      MTKA01
                    </button>
                  </div>
                </div>

                {error && (
                  <div role="alert" className="p-3.5 rounded-2xl bg-tint-coral border border-brand-coral text-brand-coral-ink flex items-start gap-2.5 text-base font-medium">
                    <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={code.trim().length < 4}
                  className="w-full h-14 rounded-full bg-brand-yellow text-brand-text font-bold text-xl inline-flex items-center justify-center gap-2 shadow-btn-press student-btn disabled:bg-brand-disabled disabled:text-brand-muted-strong disabled:shadow-none disabled:cursor-not-allowed"
                >
                  <span>Lanjut</span>
                  <ArrowRight className="w-5 h-5" />
                </button>

                <button
                  type="button"
                  onClick={onBackToLanding}
                  className="w-full h-11 rounded-full text-brand-primary-ink font-semibold text-base inline-flex items-center justify-center gap-1.5 hover:bg-tint-primary/60"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Kembali ke Halaman Utama</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleJoinSubmit} className="space-y-5">
                <div className="flex items-center justify-center">
                  <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-tint-green text-brand-green-ink font-bold text-base">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>{matchedClass.name}</span>
                  </span>
                </div>

                <div className="text-center">
                  <h1 className="text-3xl font-bold text-brand-text mb-1">Siapa namamu?</h1>
                  <p className="text-base text-brand-muted-strong">
                    Tulis nama panggilanmu agar guru dan temanmu mengenalimu
                  </p>
                </div>

                <div>
                  <label htmlFor="student-name" className="block text-base font-semibold text-brand-text mb-2">
                    Nama Panggilan
                  </label>
                  <input
                    id="student-name"
                    type="text"
                    value={studentName}
                    onChange={(e) => {
                      setStudentName(e.target.value);
                      setError('');
                    }}
                    placeholder="Contoh: Salsa"
                    autoFocus
                    className="w-full h-14 px-4 rounded-2xl border-2 border-brand-border text-xl font-medium text-brand-text placeholder:text-brand-muted/50 focus:border-brand-primary"
                  />
                </div>

                {error && (
                  <div role="alert" className="p-3.5 rounded-2xl bg-tint-coral border border-brand-coral text-brand-coral-ink flex items-start gap-2.5 text-base font-medium">
                    <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full h-14 rounded-full bg-brand-yellow text-brand-text font-bold text-xl shadow-btn-press student-btn"
                >
                  Masuk Kelas
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setStep(1);
                    setError('');
                  }}
                  className="w-full h-11 rounded-full text-brand-primary-ink font-semibold text-base inline-flex items-center justify-center gap-1.5 hover:bg-tint-primary/60"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Ganti Kode Kelas</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
