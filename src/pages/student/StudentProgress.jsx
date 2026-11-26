import React from 'react';
import { Star, CheckCircle2, Layers, RotateCcw, Check } from 'lucide-react';
import { Sticker } from '../../components/Stickers';

export function StudentProgress({ student, classroom, levels, onPlayQuestion }) {
  const publishedLevels = levels
    .filter((l) => l.classroomId === classroom.id && l.status === 'published')
    .sort((a, b) => a.order - b.order);

  const completedLevelsCount = publishedLevels.filter(
    (l) => l.questionIds.length > 0 && l.questionIds.every((id) => student.completedQuestionIds.includes(id))
  ).length;

  return (
    <div className="space-y-6 pb-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white">Progresku</h1>
          <p className="text-lg text-white/90 mt-1">
            Catatan bintang dan soal yang sudah kamu selesaikan di {classroom.name}
          </p>
        </div>
        <div className="hidden sm:block" aria-hidden="true">
          <Sticker name="butterfly" size={64} />
        </div>
      </div>

      {/* Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-[24px] p-5 border-2 border-brand-border shadow-sticker flex items-center gap-4">
          <span className="w-14 h-14 rounded-full bg-tint-yellow text-brand-yellow-ink flex items-center justify-center">
            <Star className="w-7 h-7 fill-current" />
          </span>
          <div>
            <p className="text-sm font-medium text-brand-muted-strong">Total Poin</p>
            <p className="text-3xl font-bold text-brand-text tabular-nums">{student.points}</p>
          </div>
        </div>

        <div className="bg-white rounded-[24px] p-5 border-2 border-brand-border shadow-sticker flex items-center gap-4">
          <span className="w-14 h-14 rounded-full bg-tint-green text-brand-green-ink flex items-center justify-center">
            <CheckCircle2 className="w-7 h-7" />
          </span>
          <div>
            <p className="text-sm font-medium text-brand-muted-strong">Soal Selesai</p>
            <p className="text-3xl font-bold text-brand-text tabular-nums">
              {student.completedQuestionIds.length}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-[24px] p-5 border-2 border-brand-border shadow-sticker flex items-center gap-4">
          <span className="w-14 h-14 rounded-full bg-tint-blue text-brand-blue-ink flex items-center justify-center">
            <Layers className="w-7 h-7" />
          </span>
          <div>
            <p className="text-sm font-medium text-brand-muted-strong">Level Selesai</p>
            <p className="text-3xl font-bold text-brand-text tabular-nums">
              {completedLevelsCount}/{publishedLevels.length}
            </p>
          </div>
        </div>
      </div>

      {/* Level Progress Bars (no complex charts, design.md D.11) */}
      <section className="bg-white rounded-[28px] p-6 border-2 border-brand-border shadow-sticker space-y-4">
        <h2 className="text-2xl font-bold text-brand-text">Kemajuan Setiap Level</h2>
        <div className="space-y-4">
          {publishedLevels.map((lvl) => {
            const done = lvl.questionIds.filter((id) => student.completedQuestionIds.includes(id)).length;
            const total = lvl.questionIds.length;
            const isComplete = total > 0 && done === total;

            return (
              <div key={lvl.id} className="p-4 rounded-2xl bg-brand-bg border border-brand-border">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <p className="text-lg font-bold text-brand-text">{lvl.name}</p>
                  <span
                    className={`inline-flex items-center gap-1 px-3 py-0.5 rounded-full text-sm font-bold ${
                      isComplete
                        ? 'bg-tint-green text-brand-green-ink'
                        : 'bg-tint-blue text-brand-blue-ink'
                    }`}
                  >
                    {isComplete ? <Check className="w-4 h-4" /> : null}
                    {done}/{total} selesai
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-valuenow={done}
                  aria-valuemin={0}
                  aria-valuemax={total}
                  className="h-3 rounded-full bg-brand-disabled overflow-hidden"
                >
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      isComplete ? 'bg-brand-green' : 'bg-brand-blue'
                    }`}
                    style={{ width: `${(done / Math.max(1, total)) * 100}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Play History */}
      <section className="bg-white rounded-[28px] p-6 border-2 border-brand-border shadow-sticker">
        <h2 className="text-2xl font-bold text-brand-text mb-4">Riwayat Mainku</h2>
        {student.history.length === 0 ? (
          <div className="py-8 text-center">
            <Sticker name="bunny" size={64} className="mb-2" />
            <p className="text-lg text-brand-muted-strong">Belum ada riwayat pengerjaan.</p>
          </div>
        ) : (
          <ul className="divide-y divide-brand-border">
            {student.history.map((item) => (
              <li
                key={item.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                      item.isCorrect
                        ? 'bg-tint-green text-brand-green-ink'
                        : 'bg-tint-coral text-brand-coral-ink'
                    }`}
                  >
                    {item.isCorrect ? <Check className="w-5 h-5" /> : <RotateCcw className="w-5 h-5" />}
                  </span>
                  <div>
                    <p className="text-lg font-semibold text-brand-text">{item.label}</p>
                    <p className="text-sm text-brand-muted-strong">
                      {item.isCorrect ? 'Benar' : 'Belum tepat'} • {item.time}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 self-end sm:self-center">
                  <span className="text-lg font-bold tabular-nums text-brand-primary-ink">
                    {item.score > 0 ? `+${item.score} poin` : '—'}
                  </span>
                  <button
                    type="button"
                    onClick={() => onPlayQuestion(item.questionId)}
                    className="h-10 px-4 rounded-full border-2 border-brand-border text-sm font-bold text-brand-text hover:bg-brand-bg"
                  >
                    Main Lagi
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
