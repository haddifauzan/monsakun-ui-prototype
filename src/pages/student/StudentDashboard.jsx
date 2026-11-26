import React from 'react';
import { Play, Star, CheckCircle2, Target } from 'lucide-react';
import { Sticker } from '../../components/Stickers';

export function StudentDashboard({
  student,
  classroom,
  levels,
  questions,
  onNavigate,
  onPlayQuestion,
}) {
  const publishedLevels = levels
    .filter((l) => l.classroomId === classroom.id && l.status === 'published')
    .sort((a, b) => a.order - b.order);

  // Determine current active unlocked level and next unfinished question
  let nextLevel = null;
  let nextQuestionId = null;
  let levelDoneCount = 0;
  let levelTotalCount = 0;

  for (const lvl of publishedLevels) {
    const qIds = lvl.questionIds;
    const doneInLvl = qIds.filter((id) => student.completedQuestionIds.includes(id)).length;
    if (doneInLvl < qIds.length) {
      nextLevel = lvl;
      nextQuestionId = qIds.find((id) => !student.completedQuestionIds.includes(id));
      levelDoneCount = doneInLvl;
      levelTotalCount = qIds.length;
      break;
    }
  }

  const allCompleted = publishedLevels.length > 0 && !nextLevel;
  const activeLevelNumber = nextLevel ? nextLevel.order : publishedLevels.length || 1;
  const nextQuestionIdx = nextLevel ? nextLevel.questionIds.indexOf(nextQuestionId) + 1 : 0;

  const menuTiles = [
    {
      id: 'play',
      title: 'Main',
      subtitle: 'Susun soal cerita sekarang',
      cta: 'MAIN',
      discBg: 'bg-brand-yellow',
      sticker: 'star',
      btnClass: 'bg-brand-yellow text-brand-text',
      onClick: () => {
        if (nextQuestionId) onPlayQuestion(nextQuestionId);
        else onNavigate('student-levels');
      },
    },
    {
      id: 'levels',
      title: 'Level',
      subtitle: 'Pilih tingkat belajarmu',
      cta: 'LIHAT LEVEL',
      discBg: 'bg-brand-blue',
      sticker: 'pencil',
      btnClass: 'bg-brand-blue text-white',
      onClick: () => onNavigate('student-levels'),
    },
    {
      id: 'progress',
      title: 'Progresku',
      subtitle: 'Lihat bintang & riwayatmu',
      cta: 'LIHAT',
      discBg: 'bg-brand-green',
      sticker: 'butterfly',
      btnClass: 'bg-brand-green text-brand-text',
      onClick: () => onNavigate('student-progress'),
    },
    {
      id: 'leaderboard',
      title: 'Papan Skor',
      subtitle: 'Lihat peringkat teman sekelas',
      cta: 'LIHAT',
      discBg: 'bg-brand-coral',
      sticker: 'duck',
      btnClass: 'bg-brand-coral text-white',
      onClick: () => onNavigate('student-leaderboard'),
    },
  ];

  return (
    <div className="space-y-6 pb-8">
      {/* Welcome Row on Purple Canvas (design.md D.2) */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-brand-violet text-white text-sm font-semibold mb-2">
            <span>{classroom.name}</span>
            <span>•</span>
            <span>Kelas {classroom.grade} SD</span>
          </div>
          <h1 className="text-3xl sm:text-[42px] font-bold text-white leading-tight">
            Halo, {student.name}!
          </h1>
          <p className="text-lg sm:text-xl text-white/90 mt-1">
            Ayo susun soal cerita matematika hari ini!
          </p>
        </div>

        {/* Decorative welcome stickers (max 3, hidden on very small screens) */}
        <div className="hidden sm:flex items-center gap-3" aria-hidden="true">
          <Sticker name="cloud" size={58} />
          <Sticker name="star" size={62} />
          <Sticker name="flower" size={54} />
        </div>
      </section>

      {/* Continue Playing Strip (KidoTV "TODAY" strip adaptation, design.md A.1 & D.2) */}
      {publishedLevels.length > 0 && (
        <section
          aria-label="Lanjut Main"
          className="bg-white rounded-[24px] overflow-hidden shadow-sticker border-2 border-brand-border flex flex-col sm:flex-row items-stretch"
        >
          {/* Yellow Label Block */}
          <div className="bg-brand-yellow px-6 py-4 sm:py-5 sm:w-44 flex sm:flex-col items-center justify-between sm:justify-center text-center shrink-0">
            <span className="text-xl font-bold text-brand-text leading-tight uppercase tracking-wide">
              Lanjut Main
            </span>
            <span className="text-xs font-bold uppercase px-2.5 py-0.5 rounded-full bg-white text-brand-text mt-0 sm:mt-1.5">
              {allCompleted ? 'Selesai' : `Level ${activeLevelNumber}`}
            </span>
          </div>

          {/* White Strip Content */}
          <div className="flex-1 px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            {allCompleted ? (
              <div>
                <p className="text-xl font-bold text-brand-text">Hebat! Semua level sudah selesai!</p>
                <p className="text-base text-brand-muted-strong">
                  Kamu bisa mengulang soal untuk latihan atau melihat progresmu.
                </p>
              </div>
            ) : (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-brand-primary-ink uppercase tracking-wide">
                  Level {nextLevel.order} • Soal {nextQuestionIdx} dari {levelTotalCount}
                </p>
                <p className="text-xl font-bold text-brand-text truncate">{nextLevel.name}</p>
                <div className="mt-2 flex items-center gap-3 max-w-sm">
                  <div
                    role="progressbar"
                    aria-valuenow={levelDoneCount}
                    aria-valuemin={0}
                    aria-valuemax={levelTotalCount}
                    className="flex-1 h-3 rounded-full bg-brand-disabled overflow-hidden"
                  >
                    <div
                      className="h-full bg-brand-green rounded-full transition-all duration-300"
                      style={{ width: `${(levelDoneCount / Math.max(1, levelTotalCount)) * 100}%` }}
                    />
                  </div>
                  <span className="text-sm font-bold text-brand-text tabular-nums">
                    {levelDoneCount}/{levelTotalCount}
                  </span>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() =>
                allCompleted ? onNavigate('student-progress') : onPlayQuestion(nextQuestionId)
              }
              className="h-14 px-7 rounded-full bg-brand-yellow text-brand-text font-bold text-xl inline-flex items-center justify-center gap-2 shadow-btn-press student-btn shrink-0"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>{allCompleted ? 'Lihat Progres' : 'Lanjut'}</span>
            </button>
          </div>
        </section>
      )}

      {/* White Rounded Panel holding 2x2 Grid of Menu Tiles (design.md A.1 & D.2) */}
      <section className="bg-white rounded-[32px] p-5 sm:p-8 shadow-sticker border-2 border-brand-border">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          {menuTiles.map((tile) => (
            <button
              key={tile.id}
              type="button"
              onClick={tile.onClick}
              className="group text-left p-5 sm:p-6 rounded-[24px] bg-white border-2 border-brand-border hover:border-brand-primary hover:-translate-y-1 transition-all flex items-center gap-5 min-h-[132px] shadow-sm hover:shadow-sticker"
            >
              {/* Flat circular colour disc (96-112px) with flat sticker */}
              <div
                className={`w-24 h-24 sm:w-28 sm:h-28 rounded-full ${tile.discBg} flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-105`}
              >
                <Sticker name={tile.sticker} size={74} />
              </div>

              {/* Text & Coloured Pill CTA */}
              <div className="flex-1 min-w-0">
                <h2 className="text-2xl sm:text-[26px] font-bold text-brand-text leading-tight">
                  {tile.title}
                </h2>
                <p className="text-base text-brand-muted-strong mt-1 mb-3.5 leading-snug">
                  {tile.subtitle}
                </p>
                <span
                  className={`inline-flex items-center justify-center h-11 px-6 rounded-full font-bold text-[19px] shadow-btn-press ${tile.btnClass}`}
                >
                  {tile.cta}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Progress Summary Row: 3 Stat Chips */}
      <section aria-label="Ringkasan Progres" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl px-5 py-4 border-2 border-brand-border shadow-sticker flex items-center gap-3.5">
          <span className="w-12 h-12 rounded-full bg-tint-yellow text-brand-yellow-ink flex items-center justify-center shrink-0">
            <Star className="w-6 h-6 fill-current" />
          </span>
          <div>
            <p className="text-sm font-medium text-brand-muted-strong">Total Poin</p>
            <p className="text-2xl font-bold text-brand-text tabular-nums">{student.points} poin</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl px-5 py-4 border-2 border-brand-border shadow-sticker flex items-center gap-3.5">
          <span className="w-12 h-12 rounded-full bg-tint-green text-brand-green-ink flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </span>
          <div>
            <p className="text-sm font-medium text-brand-muted-strong">Soal Selesai</p>
            <p className="text-2xl font-bold text-brand-text tabular-nums">
              {student.completedQuestionIds.length} soal
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl px-5 py-4 border-2 border-brand-border shadow-sticker flex items-center gap-3.5">
          <span className="w-12 h-12 rounded-full bg-tint-blue text-brand-blue-ink flex items-center justify-center shrink-0">
            <Target className="w-6 h-6" />
          </span>
          <div>
            <p className="text-sm font-medium text-brand-muted-strong">Level Aktif</p>
            <p className="text-2xl font-bold text-brand-text tabular-nums">
              Level {activeLevelNumber}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
