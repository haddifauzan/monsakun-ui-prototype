import React, { useState, useEffect } from 'react';
import {
  GripVertical,
  X,
  Trash2,
  Lightbulb,
  Check,
  RotateCcw,
  Loader2,
  ArrowRight,
  Layers,
} from 'lucide-react';
import { Sticker } from './Stickers';
import { submitAttemptApi, requestHintApi } from '../api/mockApi';

const ORDINALS = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧'];

/**
 * Shared MONSAKUN PlayBoard (design.md D.6 & E.9)
 * Used in both Student Gameplay and Teacher Preview / Live Editor Preview.
 * - Dynamic slot count from question.requiredSlots
 * - No card letters (A-G) shown to students
 * - Drag-and-drop (pool->slot, slot<->slot swap, slot->pool) + Tap-to-place + Keyboard
 * - Hint button appears ONLY after >= 1 incorrect attempt AND question.hasHint
 */
export function PlayBoard({
  question,
  previewMode = false,
  customKey = null,
  alreadyCompleted = false,
  onAttemptRecorded,
  onNextQuestion,
  onBackToLevels,
}) {
  const slotCount = Math.max(1, question?.requiredSlots || 3);
  const cards = question?.cards || [];

  const [slots, setSlots] = useState(() => Array(slotCount).fill(null));
  const [dragPayload, setDragPayload] = useState(null); // { cardId, fromSlotIdx: number | null }
  const [dragOverSlot, setDragOverSlot] = useState(null);
  const [announcement, setAnnouncement] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [attemptCount, setAttemptCount] = useState(0);
  const [feedback, setFeedback] = useState(null); // { type: 'correct' | 'incorrect', score, isReplay, levelUnlocked }
  const [shaking, setShaking] = useState(false);

  const [hintAvailable, setHintAvailable] = useState(false);
  const [hintModalOpen, setHintModalOpen] = useState(false);
  const [hintLoading, setHintLoading] = useState(false);
  const [hintText, setHintText] = useState('');

  // Reset board when question or slot count changes
  useEffect(() => {
    setSlots(Array(Math.max(1, question?.requiredSlots || 3)).fill(null));
    setFeedback(null);
    setAttemptCount(0);
    setHintAvailable(false);
    setHintModalOpen(false);
    setHintText('');
    setShaking(false);
  }, [question?.id, question?.requiredSlots]);

  // Close hint modal on Esc
  useEffect(() => {
    if (!hintModalOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') setHintModalOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [hintModalOpen]);

  const placedIds = new Set(slots.filter(Boolean));
  const poolCards = cards.filter((c) => !placedIds.has(c.id));
  const allFilled = slots.length === slotCount && slots.every(Boolean);

  const getCardById = (id) => cards.find((c) => c.id === id);

  // Tap-to-place from pool -> first empty slot
  const handleTapPoolCard = (card) => {
    if (submitting) return;
    const emptyIdx = slots.findIndex((s) => s === null);
    if (emptyIdx === -1) return;
    const next = [...slots];
    next[emptyIdx] = card.id;
    setSlots(next);
    setFeedback(null);
    setAnnouncement(`Kartu "${card.text}" ditempatkan di kotak ${emptyIdx + 1}.`);
  };

  // Remove card from slot back to pool
  const handleRemoveFromSlot = (slotIdx) => {
    if (submitting) return;
    const card = getCardById(slots[slotIdx]);
    const next = [...slots];
    next[slotIdx] = null;
    setSlots(next);
    setFeedback(null);
    if (card) setAnnouncement(`Kartu "${card.text}" dikembalikan ke baki kartu.`);
  };

  const handleClearAll = () => {
    if (submitting) return;
    setSlots(Array(slotCount).fill(null));
    setFeedback(null);
    setAnnouncement('Semua kotak jawaban dikosongkan.');
  };

  // Drag handlers
  const handleDragStart = (e, cardId, fromSlotIdx) => {
    if (submitting) return;
    setDragPayload({ cardId, fromSlotIdx });
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', cardId);
  };

  const handleDropOnSlot = (e, targetSlotIdx) => {
    e.preventDefault();
    setDragOverSlot(null);
    if (!dragPayload || submitting) return;

    const { cardId, fromSlotIdx } = dragPayload;
    const next = [...slots];

    if (fromSlotIdx === null) {
      // Pool -> Slot (swap if occupied: displaced returns to pool)
      next[targetSlotIdx] = cardId;
    } else if (fromSlotIdx !== targetSlotIdx) {
      // Slot <-> Slot swap
      const temp = next[targetSlotIdx];
      next[targetSlotIdx] = cardId;
      next[fromSlotIdx] = temp;
    }

    setSlots(next);
    setDragPayload(null);
    setFeedback(null);
    const card = getCardById(cardId);
    if (card) setAnnouncement(`Kartu "${card.text}" dipindahkan ke kotak ${targetSlotIdx + 1}.`);
  };

  const handleDropOnPool = (e) => {
    e.preventDefault();
    if (!dragPayload || dragPayload.fromSlotIdx === null || submitting) return;
    handleRemoveFromSlot(dragPayload.fromSlotIdx);
    setDragPayload(null);
  };

  const handleSubmit = async () => {
    if (!allFilled || submitting) return;
    setSubmitting(true);
    setFeedback(null);

    const nextAttemptCount = attemptCount + 1;
    setAttemptCount(nextAttemptCount);

    const res = await submitAttemptApi({
      questionId: question.id,
      submittedCardIds: slots,
      attemptCount: nextAttemptCount,
      alreadyCompleted,
      customKey,
    });

    setSubmitting(false);

    if (res.isCorrect) {
      let levelUnlocked = false;
      if (!previewMode && onAttemptRecorded) {
        const recordResult = onAttemptRecorded({
          questionId: question.id,
          isCorrect: true,
          scoreAwarded: res.scoreAwarded,
          hintViewed: Boolean(hintText),
        });
        levelUnlocked = Boolean(recordResult?.levelUnlocked);
      }
      setFeedback({
        type: 'correct',
        score: res.scoreAwarded,
        isReplay: res.isReplay,
        levelUnlocked,
      });
      setAnnouncement('Benar! Hebat!');
    } else {
      if (!previewMode && onAttemptRecorded) {
        onAttemptRecorded({
          questionId: question.id,
          isCorrect: false,
          scoreAwarded: 0,
          hintViewed: Boolean(hintText),
        });
      }
      setShaking(true);
      setTimeout(() => setShaking(false), 300);
      if (res.hintAvailable) {
        setHintAvailable(true);
      }
      setFeedback({ type: 'incorrect' });
      setAnnouncement('Belum tepat. Coba lagi ya! Kartu tetap berada di kotak agar bisa diperbaiki.');
    }
  };

  const handleOpenHint = async () => {
    setHintModalOpen(true);
    if (hintText) return;
    setHintLoading(true);
    const res = await requestHintApi({ questionId: question.id, customKey });
    setHintText(res.hint || 'Perhatikan kata kunci pada setiap kalimat cerita.');
    setHintLoading(false);
  };

  return (
    <div className="font-fredoka text-brand-text">
      {/* Screen-reader live region */}
      <div className="sr-only" aria-live="polite">
        {announcement}
      </div>

      {/* Main White Play Board */}
      <div className="bg-white rounded-[28px] border-2 border-brand-border shadow-sticker p-5 sm:p-8">
        {/* Instruction & Target Formula */}
        <div className="text-center mb-6 sm:mb-7">
          <p className="text-lg sm:text-[22px] font-medium text-brand-text leading-snug mb-3">
            {question.instruction || 'Susun kartu menjadi soal cerita yang cocok dengan rumus'}
          </p>
          <div className="inline-flex items-center justify-center px-6 sm:px-8 py-3 rounded-2xl bg-tint-violet border-2 border-brand-border">
            <span className="text-3xl sm:text-5xl font-bold text-brand-violet tabular-nums tracking-tight">
              {question.operation || '6 × 3 = ?'}
            </span>
          </div>
        </div>

        {/* Section 1: Answer Slots (JAWABANMU) */}
        <div className="mb-6">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-brand-muted-strong">
              Jawabanmu ({slots.filter(Boolean).length}/{slotCount})
            </h2>
            <button
              type="button"
              onClick={handleClearAll}
              disabled={slots.every((s) => s === null) || submitting}
              className="inline-flex items-center gap-1.5 px-3.5 h-10 rounded-full text-sm font-semibold border-2 border-brand-border text-brand-text hover:bg-brand-bg disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              <span>Kosongkan</span>
            </button>
          </div>

          <div
            className={`grid gap-3 ${
              slotCount <= 3
                ? 'grid-cols-1 md:grid-cols-3'
                : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4'
            } ${shaking ? 'animate-wiggle' : ''}`}
          >
            {slots.map((cardId, idx) => {
              const card = cardId ? getCardById(cardId) : null;
              const isDragOver = dragOverSlot === idx;
              const isErrorState = feedback?.type === 'incorrect';
              const isCorrectState = feedback?.type === 'correct';

              let slotStyle = 'border-dashed border-brand-border bg-brand-bg/50';
              if (isDragOver) {
                slotStyle = 'border-solid border-brand-primary bg-tint-primary scale-[1.02]';
              } else if (isCorrectState) {
                slotStyle = 'border-solid border-brand-green bg-tint-green';
              } else if (isErrorState) {
                slotStyle = 'border-solid border-brand-coral-ink bg-tint-coral/60';
              } else if (card) {
                slotStyle = 'border-solid border-brand-violet/40 bg-tint-violet';
              }

              return (
                <div
                  key={idx}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOverSlot(idx);
                  }}
                  onDragLeave={() => setDragOverSlot(null)}
                  onDrop={(e) => handleDropOnSlot(e, idx)}
                  className={`min-h-[104px] rounded-2xl border-[3px] p-3.5 transition-all flex flex-col justify-between ${slotStyle}`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-lg font-bold text-brand-primary-ink inline-flex items-center gap-1">
                      <span>{ORDINALS[idx] || idx + 1}</span>
                      {isCorrectState && <Check className="w-4 h-4 text-brand-green-ink" />}
                      {isErrorState && <RotateCcw className="w-4 h-4 text-brand-coral-ink" />}
                    </span>
                    {card && (
                      <button
                        type="button"
                        onClick={() => handleRemoveFromSlot(idx)}
                        disabled={submitting}
                        aria-label={`Hapus kartu dari kotak ${idx + 1}`}
                        className="w-11 h-11 -mr-1.5 -mt-1.5 rounded-full bg-white text-brand-text hover:bg-tint-coral hover:text-brand-coral-ink flex items-center justify-center border border-brand-border transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {card ? (
                    <div
                      draggable={!submitting}
                      onDragStart={(e) => handleDragStart(e, card.id, idx)}
                      className="cursor-grab active:cursor-grabbing flex items-start gap-2"
                    >
                      <GripVertical className="w-4 h-4 text-brand-muted-strong shrink-0 mt-1" aria-hidden="true" />
                      <p className="text-[18px] sm:text-[19px] font-medium text-brand-text leading-snug">
                        {card.text}
                      </p>
                    </div>
                  ) : (
                    <p className="text-base text-brand-muted-strong py-2">
                      Taruh kartu di sini
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Gentle Incorrect Feedback Banner (design.md D.9) */}
        {feedback?.type === 'incorrect' && (
          <div
            role="status"
            className="mb-6 p-4 sm:p-5 rounded-2xl bg-tint-coral border-2 border-brand-coral flex flex-col sm:flex-row items-center justify-between gap-4 animate-pop-in"
          >
            <div className="flex items-center gap-3.5">
              <Sticker name="bunny" size={52} />
              <div>
                <p className="text-xl font-bold text-brand-coral-ink flex items-center gap-2">
                  <RotateCcw className="w-5 h-5" />
                  <span>Belum tepat. Coba lagi ya!</span>
                </p>
                <p className="text-base text-brand-text mt-0.5">
                  Kartu tetap ada di kotaknya. Kamu bisa tukar atau ganti kartunya.
                </p>
              </div>
            </div>

            {hintAvailable && (
              <button
                type="button"
                onClick={handleOpenHint}
                className="shrink-0 h-12 px-5 rounded-full bg-brand-blue text-white font-bold text-[19px] inline-flex items-center gap-2 shadow-btn-press student-btn"
              >
                <Lightbulb className="w-5 h-5" />
                <span>Petunjuk</span>
              </button>
            )}
          </div>
        )}

        {/* Section 2: Sentence Card Pool (KARTU CERITA) */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDropOnPool}
          className="pt-5 border-t-2 border-brand-border"
        >
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-brand-muted-strong">
              Kartu Cerita — Seret atau Ketuk Kartu
            </h2>
          </div>

          {poolCards.length === 0 ? (
            <div className="p-5 rounded-2xl bg-brand-bg text-center text-base text-brand-muted-strong">
              Semua kartu sudah dipilih. Tekan ✕ pada kotak jika ingin menukar kartu.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {poolCards.map((card) => (
                <button
                  key={card.id}
                  type="button"
                  draggable={!submitting}
                  onDragStart={(e) => handleDragStart(e, card.id, null)}
                  onClick={() => handleTapPoolCard(card)}
                  disabled={submitting}
                  className="text-left min-h-[76px] p-4 rounded-2xl bg-white border-2 border-brand-border hover:border-brand-primary hover:-translate-y-0.5 active:scale-[0.98] transition-all flex items-start gap-3 shadow-sm disabled:opacity-60 cursor-grab active:cursor-grabbing"
                >
                  <GripVertical className="w-5 h-5 text-brand-muted-strong shrink-0 mt-0.5" aria-hidden="true" />
                  <span className="text-[18px] sm:text-[20px] font-medium text-brand-text leading-snug">
                    {card.text}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Action Row: Hint (when available) + Submit CTA */}
        <div className="mt-7 pt-5 border-t-2 border-brand-border flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {(hintAvailable || (previewMode && question.hasHint)) && (
              <button
                type="button"
                onClick={handleOpenHint}
                className="h-14 px-6 rounded-full bg-brand-blue text-white font-bold text-[19px] inline-flex items-center justify-center gap-2 shadow-btn-press student-btn"
              >
                <Lightbulb className="w-5 h-5" />
                <span>Petunjuk</span>
              </button>
            )}
            {!allFilled && (
              <p className="text-base text-brand-muted-strong">
                Isi semua kotak dulu ({slots.filter(Boolean).length}/{slotCount})
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={!allFilled || submitting}
            aria-busy={submitting}
            className={`h-14 px-8 rounded-full font-bold text-xl inline-flex items-center justify-center gap-2.5 transition-all ${
              allFilled && !submitting
                ? 'bg-brand-yellow text-brand-text shadow-btn-press student-btn'
                : 'bg-brand-disabled text-brand-muted-strong cursor-not-allowed'
            }`}
          >
            {submitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Memeriksa...</span>
              </>
            ) : (
              <>
                <Check className="w-6 h-6" />
                <span>Cek Jawaban</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Hint Popup Modal (design.md D.7) */}
      {hintModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[rgba(51,51,68,0.55)]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="hint-modal-title"
          onClick={() => setHintModalOpen(false)}
        >
          <div
            className="w-full max-w-[520px] bg-white rounded-[28px] overflow-hidden shadow-sticker border-2 border-brand-border animate-pop-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-tint-yellow px-6 py-4 flex items-center justify-between border-b-2 border-brand-yellow">
              <div className="flex items-center gap-2.5">
                <span className="w-10 h-10 rounded-full bg-brand-yellow text-brand-text flex items-center justify-center">
                  <Lightbulb className="w-5 h-5" />
                </span>
                <h3 id="hint-modal-title" className="text-2xl font-bold text-brand-text">
                  Petunjuk
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setHintModalOpen(false)}
                aria-label="Tutup petunjuk"
                className="w-11 h-11 rounded-full bg-white text-brand-text flex items-center justify-center hover:bg-brand-bg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6">
              {hintLoading ? (
                <div className="flex items-center gap-3 py-4 text-brand-muted-strong text-lg">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Memuat petunjuk...</span>
                </div>
              ) : (
                <p className="text-lg sm:text-xl text-brand-text leading-relaxed mb-6">
                  {hintText}
                </p>
              )}

              <button
                type="button"
                onClick={() => setHintModalOpen(false)}
                className="w-full h-14 rounded-full bg-brand-yellow text-brand-text font-bold text-xl shadow-btn-press student-btn"
              >
                Mengerti
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Correct Answer Feedback Overlay Modal (design.md D.8) */}
      {feedback?.type === 'correct' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[rgba(51,51,68,0.55)]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="correct-modal-title"
        >
          <div className="w-full max-w-[500px] bg-white rounded-[28px] p-6 sm:p-8 text-center shadow-sticker border-2 border-brand-green animate-pop-in">
            <div className="w-24 h-24 rounded-full bg-tint-green mx-auto mb-4 flex items-center justify-center animate-bounce-once">
              <Sticker name={feedback.levelUnlocked ? 'gift' : 'star'} size={68} />
            </div>

            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-green text-brand-text font-bold text-lg mb-3">
              <Check className="w-5 h-5" />
              <span>Benar! Hebat!</span>
            </div>

            <h3 id="correct-modal-title" className="text-2xl sm:text-3xl font-bold text-brand-text mb-2">
              Soal ceritamu sudah tepat!
            </h3>

            {previewMode ? (
              <p className="text-base text-brand-muted-strong mb-5">
                Mode Preview Guru — percobaan ini tidak disimpan ke database.
              </p>
            ) : feedback.isReplay ? (
              <p className="text-base text-brand-muted-strong bg-brand-bg rounded-2xl py-2.5 px-4 mb-5">
                Kamu sudah menyelesaikan soal ini (poin tidak bertambah).
              </p>
            ) : (
              <div className="inline-block px-5 py-2 rounded-2xl bg-tint-yellow text-brand-text font-bold text-2xl tabular-nums mb-5 animate-float-up">
                +{feedback.score} poin
              </div>
            )}

            {feedback.levelUnlocked && (
              <div className="mb-5 p-4 rounded-2xl bg-tint-primary border-2 border-brand-primary flex items-center justify-center gap-3">
                <Sticker name="balloon" size={40} />
                <p className="text-lg font-bold text-brand-primary-ink">
                  Level berikutnya sudah terbuka!
                </p>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 mt-2">
              {previewMode ? (
                <button
                  type="button"
                  onClick={() => setFeedback(null)}
                  className="w-full h-14 rounded-full bg-brand-yellow text-brand-text font-bold text-xl shadow-btn-press student-btn"
                >
                  Tutup Preview
                </button>
              ) : (
                <>
                  {onBackToLevels && (
                    <button
                      type="button"
                      onClick={onBackToLevels}
                      className="flex-1 h-14 rounded-full border-2 border-brand-border bg-white text-brand-text font-bold text-lg inline-flex items-center justify-center gap-2 hover:bg-brand-bg"
                    >
                      <Layers className="w-5 h-5" />
                      <span>Kembali ke Level</span>
                    </button>
                  )}
                  {onNextQuestion && (
                    <button
                      type="button"
                      onClick={onNextQuestion}
                      className="flex-1 h-14 rounded-full bg-brand-yellow text-brand-text font-bold text-lg inline-flex items-center justify-center gap-2 shadow-btn-press student-btn"
                    >
                      <span>Soal Berikutnya</span>
                      <ArrowRight className="w-5 h-5" />
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
