import React, { useState } from 'react';
import { Check, Lock, Play, CircleDot } from 'lucide-react';
import { Sticker } from '../../components/Stickers';

export function StudentLevels({ student, classroom, levels, questions, onPlayQuestion }) {
  const [expandedLevelId, setExpandedLevelId] = useState(null);
  const [shakingLevelId, setShakingLevelId] = useState(null);
  const [toastMsg, setToastMsg] = useState('');

  const publishedLevels = levels
    .filter((l) => l.classroomId === classroom.id && l.status === 'published')
    .sort((a, b) => a.order - b.order);

  // Sequential unlock computation (PRD BR-007)
  let previousCompleted = true;
  const levelStates = publishedLevels.map((lvl) => {
    const qIds = lvl.questionIds;
    const doneCount = qIds.filter((id) => student.completedQuestionIds.includes(id)).length;
    const isCompleted = qIds.length > 0 && doneCount === qIds.length;
    const isUnlocked = previousCompleted;
    previousCompleted = isCompleted;
    return {
      ...lvl,
      doneCount,
      totalCount: qIds.length,
      state: isCompleted ? 'completed' : isUnlocked ? 'unlocked' : 'locked',
    };
  });

  const handleLockedClick = (lvl) => {
    setShakingLevelId(lvl.id);
    setToastMsg(`Selesaikan Level ${lvl.order - 1} dulu ya!`);
    setTimeout(() => setShakingLevelId(null), 320);
    setTimeout(() => setToastMsg(''), 2600);
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white">Pilih Level</h1>
          <p className="text-lg text-white/90 mt-1">
            Selesaikan semua soal di satu level untuk membuka level berikutnya!
          </p>
        </div>
        <div className="hidden sm:block" aria-hidden="true">
          <Sticker name="rainbow" size={64} />
        </div>
      </div>

      {toastMsg && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 px-6 py-3.5 rounded-full bg-brand-text text-white font-bold text-lg shadow-sticker flex items-center gap-2.5 animate-pop-in"
        >
          <Lock className="w-5 h-5 text-brand-yellow" />
          <span>{toastMsg}</span>
        </div>
      )}

      {levelStates.length === 0 ? (
        <div className="bg-white rounded-[28px] p-10 text-center border-2 border-brand-border shadow-sticker">
          <Sticker name="moon" size={76} className="mb-3" />
          <h2 className="text-2xl font-bold text-brand-text">Guru belum membuka level</h2>
          <p className="text-base text-brand-muted-strong mt-1">
            Tunggu gurumu menyiapkan level pertama ya!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {levelStates.map((lvl) => {
            const isLocked = lvl.state === 'locked';
            const isCompleted = lvl.state === 'completed';
            const isExpanded = expandedLevelId === lvl.id || (!expandedLevelId && lvl.state === 'unlocked');

            return (
              <div
                key={lvl.id}
                className={`rounded-[24px] border-2 transition-all ${
                  shakingLevelId === lvl.id ? 'animate-wiggle' : ''
                } ${
                  isLocked
                    ? 'bg-brand-disabled border-brand-border'
                    : 'bg-white border-brand-border shadow-sticker'
                }`}
              >
                {/* Level Card Header */}
                <div
                  role="button"
                  tabIndex={0}
                  aria-disabled={isLocked}
                  onClick={() => {
                    if (isLocked) handleLockedClick(lvl);
                    else setExpandedLevelId(isExpanded ? '__none__' : lvl.id);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      if (isLocked) handleLockedClick(lvl);
                      else setExpandedLevelId(isExpanded ? '__none__' : lvl.id);
                    }
                  }}
                  className={`p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer rounded-[24px] ${
                    isLocked ? 'opacity-90' : 'hover:bg-brand-bg/40'
                  }`}
                >
                  <div className="flex items-start sm:items-center gap-4">
                    <div
                      className={`w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-2xl shrink-0 tabular-nums ${
                        isCompleted
                          ? 'bg-brand-green text-brand-text'
                          : isLocked
                          ? 'bg-white text-brand-muted-strong border border-brand-border'
                          : 'bg-brand-yellow text-brand-text'
                      }`}
                    >
                      {isLocked ? <Lock className="w-6 h-6" /> : lvl.order}
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h2 className="text-xl sm:text-2xl font-bold text-brand-text">{lvl.name}</h2>
                        {isCompleted && (
                          <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-tint-green text-brand-green-ink text-sm font-bold">
                            <Check className="w-4 h-4" />
                            Selesai
                          </span>
                        )}
                        {lvl.state === 'unlocked' && (
                          <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-tint-yellow text-brand-yellow-ink text-sm font-bold">
                            <Play className="w-3.5 h-3.5 fill-current" />
                            Terbuka
                          </span>
                        )}
                        {isLocked && (
                          <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-white text-brand-muted-strong text-sm font-bold border border-brand-border">
                            <Lock className="w-3.5 h-3.5" />
                            Terkunci
                          </span>
                        )}
                      </div>
                      <p className="text-base text-brand-muted-strong">
                        {isLocked ? `Selesaikan Level ${lvl.order - 1} dulu untuk membuka level ini.` : lvl.description}
                      </p>

                      {!isLocked && (
                        <div className="mt-2.5 flex items-center gap-3 max-w-xs">
                          <div
                            role="progressbar"
                            aria-valuenow={lvl.doneCount}
                            aria-valuemin={0}
                            aria-valuemax={lvl.totalCount}
                            className="flex-1 h-3 rounded-full bg-brand-disabled overflow-hidden"
                          >
                            <div
                              className="h-full bg-brand-green rounded-full transition-all duration-300"
                              style={{
                                width: `${(lvl.doneCount / Math.max(1, lvl.totalCount)) * 100}%`,
                              }}
                            />
                          </div>
                          <span className="text-sm font-bold text-brand-text tabular-nums">
                            {lvl.doneCount}/{lvl.totalCount} soal
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {!isLocked && (
                    <div className="flex items-center gap-3 self-end sm:self-center">
                      {isCompleted && <Sticker name="star" size={44} />}
                      <span className="h-12 px-6 rounded-full bg-brand-yellow text-brand-text font-bold text-lg inline-flex items-center gap-2 shadow-btn-press">
                        <Play className="w-4 h-4 fill-current" />
                        <span>{isExpanded ? 'Tutup Soal' : 'Pilih Soal'}</span>
                      </span>
                    </div>
                  )}
                </div>

                {/* Expanded Question Number Buttons (56px round buttons, design.md D.5) */}
                {!isLocked && isExpanded && (
                  <div className="px-5 sm:px-6 pb-6 pt-3 border-t-2 border-brand-border bg-brand-bg/40 rounded-b-[22px]">
                    <p className="text-sm font-bold uppercase tracking-wider text-brand-muted-strong mb-3">
                      Daftar Soal di Level {lvl.order} (Kerjakan berurutan dari Soal 1)
                    </p>
                    <div className="flex flex-wrap gap-3">
                      {lvl.questionIds.map((qId, idx) => {
                        const q = questions.find((item) => item.id === qId);
                        const done = student.completedQuestionIds.includes(qId);
                        const attempted = student.attemptedQuestionIds.includes(qId);
                        // Sequential question lock: question 1 is unlocked, next questions require previous to be completed
                        const isQuestionUnlocked = idx === 0 || student.completedQuestionIds.includes(lvl.questionIds[idx - 1]);

                        return (
                          <button
                            key={qId}
                            type="button"
                            disabled={!isQuestionUnlocked}
                            onClick={() => {
                              if (isQuestionUnlocked) {
                                onPlayQuestion(qId);
                              } else {
                                setToastMsg(`Selesaikan Soal ${idx} terlebih dahulu!`);
                                setTimeout(() => setToastMsg(''), 2500);
                              }
                            }}
                            className={`h-14 min-w-[160px] px-4 rounded-2xl border-2 font-bold text-lg flex items-center gap-3 transition-all shadow-sm ${
                              !isQuestionUnlocked
                                ? 'bg-brand-disabled/70 border-brand-border text-brand-muted-strong cursor-not-allowed opacity-60'
                                : done
                                ? 'bg-tint-green border-brand-green text-brand-text hover:-translate-y-0.5'
                                : attempted
                                ? 'bg-tint-yellow border-brand-yellow text-brand-text hover:-translate-y-0.5'
                                : 'bg-white border-brand-border text-brand-text hover:border-brand-primary hover:-translate-y-0.5'
                            }`}
                          >
                            <span
                              className={`w-9 h-9 rounded-full flex items-center justify-center text-base font-bold tabular-nums shrink-0 ${
                                !isQuestionUnlocked
                                  ? 'bg-white text-brand-muted-strong border border-brand-border'
                                  : done
                                  ? 'bg-brand-green text-brand-text'
                                  : attempted
                                  ? 'bg-brand-yellow text-brand-text'
                                  : 'bg-tint-violet text-brand-primary-ink'
                              }`}
                            >
                              {!isQuestionUnlocked ? (
                                <Lock className="w-4 h-4 text-brand-muted-strong" />
                              ) : done ? (
                                <Check className="w-5 h-5" />
                              ) : attempted ? (
                                <CircleDot className="w-5 h-5" />
                              ) : (
                                idx + 1
                              )}
                            </span>
                            <div className="text-left leading-tight">
                              <span className="block text-sm font-bold flex items-center gap-1.5">
                                <span>Soal {idx + 1}</span>
                                {!isQuestionUnlocked && (
                                  <span className="text-[10px] uppercase font-semibold text-brand-muted-strong px-1.5 py-0.5 bg-brand-disabled rounded">
                                    Terkunci
                                  </span>
                                )}
                              </span>
                              <span className="block text-xs font-medium text-brand-muted-strong tabular-nums">
                                {!isQuestionUnlocked ? 'Terkunci' : q?.operation}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
