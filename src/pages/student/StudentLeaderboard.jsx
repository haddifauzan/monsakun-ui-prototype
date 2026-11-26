import React from 'react';
import { Trophy, Star } from 'lucide-react';
import { Sticker } from '../../components/Stickers';

export function StudentLeaderboard({ student, classroom, students }) {
  const ranked = students
    .filter((s) => s.classroomId === classroom.id)
    .sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.completedQuestionIds.length !== a.completedQuestionIds.length) {
        return b.completedQuestionIds.length - a.completedQuestionIds.length;
      }
      return a.totalAttempts - b.totalAttempts;
    });

  const top3 = ranked.slice(0, 3);
  const podiumOrder = [top3[1], top3[0], top3[2]].filter(Boolean);

  return (
    <div className="space-y-6 pb-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <span className="inline-block px-3.5 py-1 rounded-full bg-brand-violet text-white text-sm font-bold mb-2">
            Papan skor {classroom.name}
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold text-white">Papan Skor Kelas</h1>
        </div>
        <div className="hidden sm:block" aria-hidden="true">
          <Sticker name="duck" size={64} />
        </div>
      </div>

      {/* Flat Top-3 Podium (design.md D.12) */}
      <section className="bg-white rounded-[32px] p-6 sm:p-8 border-2 border-brand-border shadow-sticker">
        <div className="grid grid-cols-3 gap-3 sm:gap-5 items-end max-w-2xl mx-auto pt-4">
          {podiumOrder.map((entry) => {
            const actualRank = ranked.findIndex((r) => r.id === entry.id) + 1;
            const isFirst = actualRank === 1;
            const isSecond = actualRank === 2;
            const isSelf = entry.id === student.id;

            const barHeight = isFirst ? 'h-32 sm:h-36 bg-brand-yellow' : isSecond ? 'h-24 sm:h-28 bg-tint-violet' : 'h-20 sm:h-24 bg-tint-coral';
            const discColor = isFirst ? 'bg-brand-yellow text-brand-text' : isSecond ? 'bg-brand-violet text-white' : 'bg-brand-coral text-white';

            return (
              <div key={entry.id} className="flex flex-col items-center text-center">
                <div className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full ${discColor} flex items-center justify-center font-bold text-xl sm:text-2xl mb-2 tabular-nums shadow-sm`}>
                  #{actualRank}
                </div>
                <p className="text-base sm:text-lg font-bold text-brand-text truncate max-w-full px-1">
                  {entry.name} {isSelf && '(Kamu)'}
                </p>
                <p className="text-sm sm:text-base font-bold text-brand-primary-ink tabular-nums mb-2">
                  {entry.points} poin
                </p>
                <div className={`w-full rounded-t-2xl ${barHeight} flex items-center justify-center border-2 border-b-0 border-brand-border`}>
                  {isFirst && <Trophy className="w-8 h-8 text-brand-text" />}
                </div>
              </div>
            );
          })}
        </div>

        {/* Full Ranked List */}
        <div className="mt-8 pt-6 border-t-2 border-brand-border space-y-2.5">
          {ranked.map((entry, idx) => {
            const rank = idx + 1;
            const isSelf = entry.id === student.id;
            return (
              <div
                key={entry.id}
                className={`p-4 rounded-2xl border-2 flex items-center justify-between gap-4 ${
                  isSelf
                    ? 'bg-tint-yellow border-brand-yellow'
                    : 'bg-brand-bg/50 border-brand-border'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="w-10 h-10 rounded-full bg-white border border-brand-border flex items-center justify-center font-bold text-lg tabular-nums shrink-0">
                    #{rank}
                  </span>
                  <div className="min-w-0">
                    <p className="text-lg font-bold text-brand-text truncate">
                      {entry.name}
                      {isSelf && (
                        <span className="ml-2 px-2.5 py-0.5 rounded-full bg-brand-yellow text-brand-text text-xs font-bold">
                          Kamu
                        </span>
                      )}
                    </p>
                    <p className="text-sm text-brand-muted-strong">
                      {entry.completedQuestionIds.length} soal selesai
                    </p>
                  </div>
                </div>

                <div className="inline-flex items-center gap-1.5 font-bold text-xl text-brand-text tabular-nums shrink-0">
                  <Star className="w-5 h-5 text-brand-yellow fill-brand-yellow" />
                  <span>{entry.points}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
