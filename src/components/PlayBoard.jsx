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
  const [selectedCardId, setSelectedCardId] = useState(null);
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
    setSelectedCardId(null);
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
  const allFilled = slots.length === slotCount && slots.every(Boolean);

  const getCardById = (id) => cards.find((c) => c.id === id);

  // Place card into specific slot (handles tap-to-place or slot-to-slot)
  const placeCardInSlot = (cardId, targetIdx, fromSlotIdx = null) => {
    if (submitting) return;
    setFeedback(null);
    setSlots((prev) => {
      const next = [...prev];
      const existingAtTarget = next[targetIdx];
      if (fromSlotIdx !== null && fromSlotIdx !== targetIdx) {
        // Swap between slots
        next[targetIdx] = cardId;
        next[fromSlotIdx] = existingAtTarget;
      } else {
        // Remove if already in another slot, then place
        const oldIdx = next.indexOf(cardId);
        if (oldIdx !== -1) next[oldIdx] = null;
        next[targetIdx] = cardId;
      }
      return next;
    });
    setSelectedCardId(null);
    const card = getCardById(cardId);
    if (card) setAnnouncement(`Kartu "${card.text}" ditempatkan di kotak ${targetIdx + 1}.`);
  };

  // Tap-to-place from pool -> first empty slot or currently selected
  const handleTapPoolCard = (card) => {
    if (submitting) return;
    if (selectedCardId === card.id) {
      setSelectedCardId(null);
      return;
    }
    const emptyIdx = slots.findIndex((s) => s === null);
    if (emptyIdx !== -1) {
      placeCardInSlot(card.id, emptyIdx, null);
    } else {
      setSelectedCardId(card.id);
    }
  };

  // Remove card from slot back to pool
  const handleRemoveFromSlot = (slotIdx) => {
    if (submitting) return;
    const card = getCardById(slots[slotIdx]);
    const next = [...slots];
    next[slotIdx] = null;
    setSlots(next);
    setSelectedCardId(null);
    setFeedback(null);
    if (card) setAnnouncement(`Kartu "${card.text}" dikembalikan ke baki kartu.`);
  };

  const handleClearAll = () => {
    if (submitting) return;
    setSlots(Array(slotCount).fill(null));
    setSelectedCardId(null);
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
    placeCardInSlot(cardId, targetSlotIdx, fromSlotIdx);
    setDragPayload(null);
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
      setHintAvailable(Boolean(res.hintAvailable));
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
          <p className="text-lg sm:text-[21px] font-medium text-brand-text leading-snug mb-3.5">
            {question.instruction || 'Susun 3 kartu menjadi soal cerita yang cocok dengan rumus'}
          </p>
          <div className="inline-flex items-center justify-center px-7 sm:px-9 py-3 rounded-[20px] bg-[#6827C7] text-white shadow-[0_4px_0_#4E1A99]">
            <span className="text-3xl sm:text-[42px] font-bold tabular-nums tracking-wide leading-none">
              {question.operation || '12 + 8 = ?'}
            </span>
          </div>
        </div>

        {/* Two-Pane Board: Left JAWABANMU, Right KARTU CERITA */}
        <div className="mt-7 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Section 1: Answer Slots (JAWABANMU) */}
          <div className="lg:col-span-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-semibold text-[#6827C7] tracking-wide">
                JAWABANMU
              </h2>
              {placedIds.size > 0 && (
                <button
                  type="button"
                  onClick={handleClearAll}
                  disabled={submitting}
                  className="text-sm font-medium text-[#1F61B8] hover:underline inline-flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Ulangi susunan</span>
                </button>
              )}
            </div>

            <div className={`space-y-3 ${shaking ? 'animate-wiggle' : ''}`}>
              {slots.map((cardId, idx) => {
                const card = cardId ? getCardById(cardId) : null;
                const isDragOver = dragOverSlot === idx;
                const isErrorState = feedback?.type === 'incorrect';
                const isCorrectState = feedback?.type === 'correct';
                const isTargetForTap = Boolean(selectedCardId);

                let slotStyle = 'bg-[#E9DEFA]/70 border-2 border-dashed border-[#6827C7]';
                if (isCorrectState) {
                  slotStyle = 'bg-[#D5F4EA] border-2 border-[#19B98C]';
                } else if (isErrorState) {
                  slotStyle = 'bg-[#FDE0E0]/45 border-2 border-[#F45B5B]';
                } else if (isDragOver) {
                  slotStyle = 'bg-[#FFF3CC] border-2 border-solid border-[#FFC928] scale-[1.01]';
                } else if (card) {
                  slotStyle = 'bg-white border-2 border-[#6827C7] shadow-sm';
                } else if (isTargetForTap) {
                  slotStyle = 'bg-[#FFF3CC]/70 border-2 border-dashed border-[#D9A400] cursor-pointer';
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
                    onClick={() => {
                      if (selectedCardId) {
                        placeCardInSlot(selectedCardId, idx, null);
                      }
                    }}
                    className={`min-h-[72px] rounded-[20px] p-3 flex items-center gap-3 transition-all ${slotStyle}`}
                  >
                    {/* Numbered badge */}
                    <span
                      className={`w-9 h-9 rounded-full font-bold text-lg flex items-center justify-center shrink-0 ${
                        isCorrectState
                          ? 'bg-[#19B98C] text-[#333344]'
                          : 'bg-[#6827C7] text-white'
                      }`}
                    >
                      {isCorrectState ? <Check className="w-5 h-5 stroke-[2.8]" /> : idx + 1}
                    </span>

                    {card ? (
                      <div
                        draggable={!submitting}
                        onDragStart={(e) => handleDragStart(e, card.id, idx)}
                        className="flex-1 flex items-center justify-between gap-2 cursor-grab active:cursor-grabbing"
                      >
                        <span className="text-lg sm:text-[19px] font-medium text-[#333344] leading-snug">
                          {card.text}
                        </span>
                        {!isCorrectState && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRemoveFromSlot(idx);
                            }}
                            disabled={submitting}
                            aria-label={`Hapus kartu dari slot ${idx + 1}`}
                            className="w-9 h-9 rounded-full bg-[#F7F5FC] hover:bg-[#FDE0E0] text-[#666677] hover:text-[#C62F2F] flex items-center justify-center shrink-0 transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="flex-1 text-base text-[#666677] font-medium">
                        {isDragOver
                          ? 'Lepaskan kartu di sini'
                          : isTargetForTap
                          ? 'Ketuk di sini untuk menaruh kartu'
                          : 'Taruh kartu di sini'}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Section 2: Sentence Card Pool (KARTU CERITA) */}
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDropOnPool}
            className="lg:col-span-6"
          >
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-semibold text-[#666677] tracking-wide">
                KARTU CERITA
              </h2>
              <span className="text-sm text-[#666677]">Tarik atau ketuk kartu</span>
            </div>

            <div className="space-y-3">
              {cards.map((card) => {
                const isPlaced = placedIds.has(card.id);
                const isSelected = selectedCardId === card.id;

                if (isPlaced) {
                  return (
                    <div
                      key={card.id}
                      aria-hidden="true"
                      className="min-h-[64px] rounded-[20px] border-2 border-dashed border-[#E6E1F2] bg-[#E9DEFA]/35 flex items-center justify-center text-sm text-[#666677]"
                    >
                      Kartu sedang dipakai
                    </div>
                  );
                }

                return (
                  <div
                    key={card.id}
                    draggable={!submitting}
                    onDragStart={(e) => {
                      handleDragStart(e, card.id, null);
                      setSelectedCardId(null);
                    }}
                    onClick={() => handleTapPoolCard(card)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleTapPoolCard(card);
                      }
                    }}
                    className={`min-h-[64px] rounded-[20px] px-4 py-3.5 border-2 flex items-center gap-3 cursor-grab active:cursor-grabbing select-none transition-all duration-150 focus:outline-none focus-visible:ring-[3px] focus-visible:ring-[#6827C7] ${
                      isSelected
                        ? 'bg-[#FFF3CC] border-[#FFC928] -translate-y-0.5 shadow-md'
                        : 'bg-white border-[#E6E1F2] hover:border-[#6827C7] hover:-translate-y-0.5 shadow-sm'
                    }`}
                  >
                    <GripVertical className="w-5 h-5 text-[#666677] shrink-0" aria-hidden="true" />
                    <span className="text-lg sm:text-[19px] font-medium text-[#333344] leading-snug">
                      {card.text}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Gentle Incorrect Banner with Hint Button */}
        {feedback?.type === 'incorrect' && (
          <div
            role="status"
            className="mt-6 p-4 sm:p-5 rounded-[22px] bg-[#FDE0E0] border-2 border-[#F45B5B] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-pop-in"
          >
            <div className="flex items-center gap-3.5">
              <div className="shrink-0 p-1 bg-white rounded-2xl shadow-sm border border-[#F45B5B]/30 flex items-center justify-center">
                <Sticker name="bunny" size={48} />
              </div>
              <div>
                <div className="text-lg sm:text-xl font-bold text-[#C62F2F] flex items-center gap-2">
                  <span>Belum tepat. Coba susun lagi, ya!</span>
                </div>
                <div className="text-sm sm:text-base text-[#333344] mt-0.5">
                  Kartu tetap ada di kotaknya. Kamu bisa menukar atau mengganti kartu kapan saja.
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
              {hintAvailable && (
                <button
                  type="button"
                  onClick={handleOpenHint}
                  className="h-11 px-5 rounded-full bg-[#438FE8] text-white font-semibold text-base inline-flex items-center gap-2 shadow-[0_3px_0_#2C6FC2] hover:brightness-[1.04] active:translate-y-[2px]"
                >
                  <Lightbulb className="w-4 h-4" />
                  <span>Petunjuk</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setFeedback(null)}
                className="h-11 px-5 rounded-full bg-[#FFC928] text-[#333344] font-semibold text-base inline-flex items-center gap-2 shadow-[0_3px_0_#D9A400] hover:brightness-[1.03] active:translate-y-[2px]"
              >
                <span>Coba Lagi</span>
              </button>
            </div>
          </div>
        )}

        {/* Action Row: Hint (ONLY after >= 1 incorrect check) + Submit CTA */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
          {hintAvailable && (
            <button
              type="button"
              onClick={handleOpenHint}
              className="h-12 px-6 rounded-full bg-brand-blue text-white font-bold text-[18px] inline-flex items-center justify-center gap-2 shadow-btn-press student-btn"
            >
              <Lightbulb className="w-5 h-5" />
              <span>Petunjuk</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleSubmit}
            disabled={!allFilled || submitting}
            aria-busy={submitting}
            className={`h-14 px-10 rounded-full font-fredoka font-semibold text-xl inline-flex items-center justify-center gap-2.5 transition-all duration-150 min-w-[220px] ${
              allFilled && !submitting
                ? 'bg-[#FFC928] text-[#333344] shadow-[0_4px_0_#D9A400] hover:brightness-[1.03] active:translate-y-[3px] active:shadow-[0_1px_0_#D9A400] cursor-pointer'
                : 'bg-[#F0EDF6] text-[#A09CAE] cursor-not-allowed shadow-none'
            }`}
          >
            {submitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Memeriksa...</span>
              </>
            ) : (
              <>
                <span>Cek Jawaban</span>
                <Check className="w-5 h-5 stroke-[2.8]" />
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
