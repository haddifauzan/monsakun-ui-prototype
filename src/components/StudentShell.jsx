import React, { useState } from 'react';
import { Home, User, ArrowLeft, LogOut, X, ArrowRightLeft } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { Sticker } from './Stickers';

export function StudentShell({
  student,
  classroom,
  showHomeButton = false,
  backLabel,
  onBack,
  onNavigate,
  onLeaveClassroom,
  onSwitchToTeacher,
  children,
}) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [confirmLeave, setConfirmLeave] = useState(false);

  return (
    <div className="min-h-screen bg-brand-primary relative overflow-x-hidden font-fredoka text-brand-text">
      {/* Subtle flat geometric shapes at <=10% opacity in Deep Violet (NO gradients) */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-20 -left-20 w-72 h-72 rounded-full bg-brand-violet opacity-15" />
        <div className="absolute top-1/3 -right-16 w-64 h-64 rounded-3xl rotate-12 bg-brand-violet opacity-15" />
        <div className="absolute bottom-12 left-10 w-44 h-44 rounded-full bg-brand-violet opacity-10" />
      </div>

      {/* Sticky Header (72px desktop / 64px mobile) */}
      <header className="sticky top-0 z-30 h-16 sm:h-[72px] bg-brand-primary border-b-2 border-brand-violet/30">
        <div className="max-w-[1120px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-3">
          <BrandLogo variant="light" onClick={() => onNavigate('student-dashboard')} />

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Discreet prototype switcher */}
            <button
              type="button"
              onClick={onSwitchToTeacher}
              title="Pindah ke Antarmuka Guru (Prototype)"
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-brand-violet text-white text-sm font-medium hover:bg-brand-violet/80 transition-colors"
            >
              <ArrowRightLeft className="w-3.5 h-3.5" />
              <span>Mode Guru</span>
            </button>

            {showHomeButton && (
              <button
                type="button"
                onClick={() => onNavigate('student-dashboard')}
                aria-label="Kembali ke Beranda Siswa"
                className="w-12 h-12 rounded-full bg-white text-brand-primary-ink flex items-center justify-center shadow-btn-press student-btn"
              >
                <Home className="w-5 h-5" />
              </button>
            )}

            {student && (
              <button
                type="button"
                onClick={() => setProfileOpen(true)}
                aria-label="Profil Siswa"
                className="h-12 px-3 sm:px-4 rounded-full bg-white text-brand-text flex items-center gap-2 shadow-btn-press student-btn"
              >
                <span className="w-8 h-8 rounded-full bg-tint-yellow flex items-center justify-center">
                  <User className="w-4 h-4 text-brand-yellow-ink" />
                </span>
                <span className="hidden sm:inline font-semibold text-base max-w-[120px] truncate">
                  {student.name}
                </span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Container (max 1120px) */}
      <main className="relative z-10 max-w-[1120px] mx-auto px-4 sm:px-6 py-5 sm:py-7">
        {backLabel && onBack && (
          <div className="mb-4">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 h-12 px-5 rounded-full bg-white text-brand-text font-semibold text-lg shadow-btn-press student-btn"
            >
              <ArrowLeft className="w-5 h-5 text-brand-primary-ink" />
              <span>{backLabel}</span>
            </button>
          </div>
        )}
        {children}
      </main>

      {/* Student Profile Sheet Modal (design.md D.4) */}
      {profileOpen && student && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[rgba(51,51,68,0.55)]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="profile-modal-title"
          onClick={() => {
            setProfileOpen(false);
            setConfirmLeave(false);
          }}
        >
          <div
            className="w-full max-w-md bg-white rounded-[28px] p-6 shadow-sticker border-2 border-brand-border animate-pop-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 id="profile-modal-title" className="text-2xl font-bold text-brand-text">
                Profilku
              </h2>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  setConfirmLeave(false);
                }}
                aria-label="Tutup profil"
                className="w-11 h-11 rounded-full bg-tint-violet text-brand-text flex items-center justify-center hover:bg-brand-border"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {!confirmLeave ? (
              <div className="space-y-5">
                <div className="flex items-center gap-4 p-4 rounded-2xl bg-tint-violet">
                  <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center shrink-0">
                    <Sticker name="star" size={48} />
                  </div>
                  <div>
                    <p className="text-xl font-bold text-brand-text">{student.name}</p>
                    <p className="text-base text-brand-muted-strong">
                      {classroom?.name} • Kelas {classroom?.grade} SD
                    </p>
                    <p className="text-sm text-brand-muted-strong mt-0.5">
                      Bergabung sejak {student.joinedAt}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-2xl bg-tint-yellow text-center">
                    <p className="text-sm font-medium text-brand-yellow-ink">Total Poin</p>
                    <p className="text-2xl font-bold text-brand-text tabular-nums">{student.points}</p>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-tint-green text-center">
                    <p className="text-sm font-medium text-brand-green-ink">Soal Selesai</p>
                    <p className="text-2xl font-bold text-brand-text tabular-nums">
                      {student.completedQuestionIds.length}
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-brand-border space-y-2.5">
                  <button
                    type="button"
                    onClick={() => setConfirmLeave(true)}
                    className="w-full h-12 rounded-full border-2 border-brand-coral-ink text-brand-coral-ink font-semibold text-lg inline-flex items-center justify-center gap-2 hover:bg-tint-coral transition-colors"
                  >
                    <LogOut className="w-5 h-5" />
                    <span>Keluar dari Kelas</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-tint-coral border border-brand-coral">
                  <p className="text-lg font-semibold text-brand-coral-ink mb-1">
                    Yakin mau keluar dari {classroom?.name}?
                  </p>
                  <p className="text-base text-brand-text">
                    Progres belajarmu tetap tersimpan untuk guru, tapi kamu perlu memasukkan kode kelas lagi jika ingin masuk kembali.
                  </p>
                </div>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setConfirmLeave(false)}
                    className="flex-1 h-12 rounded-full border-2 border-brand-border text-brand-text font-semibold text-lg hover:bg-brand-bg"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      setConfirmLeave(false);
                      onLeaveClassroom();
                    }}
                    className="flex-1 h-12 rounded-full bg-brand-coral-ink text-white font-semibold text-lg hover:opacity-90"
                  >
                    Ya, Keluar
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
