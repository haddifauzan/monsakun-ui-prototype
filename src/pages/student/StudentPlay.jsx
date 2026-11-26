import React from 'react';
import { Star } from 'lucide-react';
import { PlayBoard } from '../../components/PlayBoard';
import { Sticker } from '../../components/Stickers';

export function StudentPlay({
  student,
  level,
  question,
  questionIndex,
  totalInLevel,
  onAttemptRecorded,
  onNextQuestion,
  onBackToLevels,
}) {
  if (!question) return null;

  const alreadyCompleted = student.completedQuestionIds.includes(question.id);

  return (
    <div className="relative pb-10">
      {/* Slim contextual status strip above board */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 text-white">
        <div className="flex items-center gap-2.5">
          <span className="px-3.5 py-1 rounded-full bg-brand-violet font-bold text-base">
            Level {level?.order || 1} • Soal {questionIndex + 1}/{totalInLevel}
          </span>
          {alreadyCompleted && (
            <span className="px-3 py-1 rounded-full bg-brand-green text-brand-text font-bold text-sm">
              ✓ Pernah Selesai
            </span>
          )}
        </div>

        <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white text-brand-text font-bold text-lg tabular-nums shadow-sm">
          <Star className="w-5 h-5 text-brand-yellow fill-brand-yellow" />
          <span>{student.points}</span>
        </div>
      </div>

      {/* Max 2 small stickers OUTSIDE the play board, never overlapping cards/slots (design.md D.6) */}
      <div className="relative">
        <div className="hidden xl:block absolute -left-16 top-6" aria-hidden="true">
          <Sticker name="cloud" size={54} />
        </div>
        <div className="hidden xl:block absolute -right-16 bottom-6" aria-hidden="true">
          <Sticker name="flower" size={50} />
        </div>

        <PlayBoard
          question={question}
          previewMode={false}
          alreadyCompleted={alreadyCompleted}
          onAttemptRecorded={onAttemptRecorded}
          onNextQuestion={onNextQuestion}
          onBackToLevels={onBackToLevels}
        />
      </div>
    </div>
  );
}
