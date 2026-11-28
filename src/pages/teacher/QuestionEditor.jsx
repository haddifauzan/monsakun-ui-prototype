import React, { useState, useEffect } from 'react';
import {
  Plus,
  Trash2,
  Save,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Sparkles,
  Eye,
  X,
  PanelRightOpen,
} from 'lucide-react';
import { PlayBoard } from '../../components/PlayBoard';
import {
  FIXED_LEVEL_CONFIGS,
  MIN_QUESTIONS_PER_LEVEL,
  MAX_QUESTIONS_PER_LEVEL,
  REQUIRED_SLOTS,
  MIN_CARD_OPTIONS,
  MAX_CARD_OPTIONS,
} from '../../data/mockData';

const LETTERS = 'ABCDEFG'.split('');

export function QuestionEditor({
  classrooms = [],
  levels = [],
  questions = [],
  initialClassroomId = null,
  initialLevelOrder = 1,
  initialTemplateQuestion = null,
  onBackToClassroom,
  onSaveCustomQuestion,
  onDeleteQuestionFromLevel,
  onPreviewQuestion,
}) {
  const selectedClassId = initialClassroomId || classrooms[0]?.id || '';
  const selectedLevelOrder = initialLevelOrder || 1;

  // Left Drawer state for Reference Questions (hidden by default per user request)
  const [referenceDrawerOpen, setReferenceDrawerOpen] = useState(false);
  const [drawerLevelFilter, setDrawerLevelFilter] = useState(selectedLevelOrder);
  const [appliedTemplateToast, setAppliedTemplateToast] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  const currentLevelConfig =
    FIXED_LEVEL_CONFIGS.find((cfg) => cfg.order === selectedLevelOrder) || FIXED_LEVEL_CONFIGS[0];

  const currentClassroom = classrooms.find((c) => c.id === selectedClassId);
  const currentClassLevel = levels.find(
    (l) => l.classroomId === selectedClassId && l.order === selectedLevelOrder
  );

  const existingQuestionsInLevel = currentClassLevel
    ? currentClassLevel.questionIds
        .map((qid) => questions.find((q) => q.id === qid))
        .filter(Boolean)
    : [];

  const isLevelFull = existingQuestionsInLevel.length >= MAX_QUESTIONS_PER_LEVEL;
  const meetsMinQuestions = existingQuestionsInLevel.length >= MIN_QUESTIONS_PER_LEVEL;

  // Form states — always 3 slots, 5 to 7 card options
  const [operation, setOperation] = useState('');
  const [instruction, setInstruction] = useState('');
  const [category, setCategory] = useState(currentLevelConfig.category);
  const [cards, setCards] = useState([]);
  const [sequences, setSequences] = useState([]);
  const [hint, setHint] = useState('');

  // Predefined questions filtered for the Left Drawer
  const drawerReferenceQuestions = questions.filter(
    (q) => q.source === 'predefined' && q.levelOrder === drawerLevelFilter
  );

  const buildCardsWithinBounds = (rawCards) => {
    const base = rawCards.slice(0, MAX_CARD_OPTIONS).map((c, i) => ({
      id: `ed-card-${Date.now()}-${i}`,
      text: c.text || '',
    }));
    while (base.length < MIN_CARD_OPTIONS) {
      base.push({
        id: `ed-card-${Date.now()}-${base.length}`,
        text: '',
      });
    }
    return base;
  };

  const applyTemplate = (tpl, closeDrawer = false) => {
    if (!tpl) return;
    setOperation(tpl.operation);
    setInstruction(tpl.instruction);
    setCategory(tpl.category);
    const nextCards = buildCardsWithinBounds(tpl.cards || []);
    setCards(nextCards);
    setSequences([nextCards.slice(0, REQUIRED_SLOTS).map((c) => c.id)]);
    setHint(
      tpl.hasHint
        ? 'Perhatikan hubungan angka, tipe cerita, dan kata kunci pada kartu kalimat agar sesuai dengan rumus target.'
        : ''
    );
    if (closeDrawer) {
      setReferenceDrawerOpen(false);
    }
    setAppliedTemplateToast(`Contoh soal "${tpl.operation}" berhasil dimuat ke formulir!`);
    setTimeout(() => setAppliedTemplateToast(''), 3000);
  };

  // Initialize form when level or template changes
  useEffect(() => {
    setDrawerLevelFilter(selectedLevelOrder);

    if (initialTemplateQuestion && initialTemplateQuestion.levelOrder === selectedLevelOrder) {
      applyTemplate(initialTemplateQuestion, false);
      return;
    }

    const sample = questions.find(
      (q) => q.source === 'predefined' && q.levelOrder === selectedLevelOrder
    );

    if (sample) {
      setOperation(sample.operation);
      setInstruction(sample.instruction);
      setCategory(sample.category);
      const nextCards = buildCardsWithinBounds(sample.cards);
      setCards(nextCards);
      setSequences([nextCards.slice(0, REQUIRED_SLOTS).map((c) => c.id)]);
      setHint('Perhatikan kata kunci dan tipe cerita pada kartu kalimat agar sesuai dengan rumus.');
    } else {
      setOperation(currentLevelConfig.formulaExample.split(' ')[0] || '15 + 12 = ?');
      setInstruction('Susun 3 kartu menjadi soal cerita yang cocok dengan rumus');
      setCategory(currentLevelConfig.category);
      const demoCards = Array.from({ length: MIN_CARD_OPTIONS }, (_, i) => ({
        id: `init-card-${i + 1}`,
        text: '',
      }));
      setCards(demoCards);
      setSequences([demoCards.slice(0, REQUIRED_SLOTS).map((c) => c.id)]);
      setHint('');
    }
  }, [selectedClassId, selectedLevelOrder, initialTemplateQuestion]);

  const handleAddCard = () => {
    if (cards.length >= MAX_CARD_OPTIONS) return;
    const newId = `ed-${Date.now()}`;
    setCards([...cards, { id: newId, text: '' }]);
  };

  const handleRemoveCard = (id) => {
    if (cards.length <= MIN_CARD_OPTIONS) return;
    const nextCards = cards.filter((c) => c.id !== id);
    setCards(nextCards);
    setSequences(
      sequences.map((seq) =>
        seq.map((cid) => (cid === id ? nextCards[0]?.id || '' : cid))
      )
    );
  };

  const handleAddSequence = () => {
    setSequences([...sequences, cards.slice(0, REQUIRED_SLOTS).map((c) => c.id)]);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!currentClassLevel) return;
    if (isLevelFull) {
      alert(`Level ini sudah mencapai batas maksimal ${MAX_QUESTIONS_PER_LEVEL} soal.`);
      return;
    }

    const validCards = cards.filter((c) => c.text.trim().length > 0);
    if (validCards.length < MIN_CARD_OPTIONS || validCards.length > MAX_CARD_OPTIONS) {
      alert(
        `Setiap soal wajib memiliki minimal ${MIN_CARD_OPTIONS} dan maksimal ${MAX_CARD_OPTIONS} opsi kartu kalimat yang terisi.`
      );
      return;
    }

    const cleanSequences = sequences
      .map((seq) => seq.filter((id) => validCards.some((c) => c.id === id)))
      .filter((seq) => seq.length === REQUIRED_SLOTS);

    if (cleanSequences.length === 0) {
      alert(`Pastikan minimal ada 1 urutan jawaban benar yang lengkap (${REQUIRED_SLOTS} slot).`);
      return;
    }

    onSaveCustomQuestion({
      operation,
      instruction,
      category,
      requiredSlots: REQUIRED_SLOTS,
      cards: validCards.map((c, idx) => ({ ...c, code: LETTERS[idx] || String(idx + 1) })),
      acceptedSequences: cleanSequences,
      hint: hint.trim() || null,
      targetLevelId: currentClassLevel.id,
      levelOrder: selectedLevelOrder,
    });

    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3500);
  };

  const previewQuestion = {
    id: 'live-preview',
    operation: operation || '... = ?',
    instruction: instruction || `Susun ${REQUIRED_SLOTS} kartu menjadi soal cerita`,
    requiredSlots: REQUIRED_SLOTS,
    hasHint: Boolean(hint.trim()),
    cards: cards.filter((c) => c.text.trim()),
  };

  return (
    <div className="space-y-6">
      {/* Top Action Row: Back to Classroom Level + Open Reference Left Drawer */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToClassroom}
          className="inline-flex items-center gap-2 text-sm font-semibold text-brand-primary-ink hover:underline self-start"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke {currentClassroom?.name || 'Detail Kelas'} (Daftar Level)</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setDrawerLevelFilter(selectedLevelOrder);
            setReferenceDrawerOpen(true);
          }}
          className="h-10 px-4 rounded-[10px] bg-white border border-brand-primary text-brand-primary-ink text-sm font-semibold inline-flex items-center gap-2 hover:bg-tint-primary/40 transition-colors self-start sm:self-auto shadow-sm"
        >
          <PanelRightOpen className="w-4 h-4" />
          <span>Buka Contoh Soal Referensi</span>
        </button>
      </div>

      {/* Header Ringkasan Kelas & Level Terpilih */}
      <div className="bg-white rounded-2xl border border-brand-border p-5 shadow-teacher-card flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <span className="w-11 h-11 rounded-xl bg-brand-primary text-white flex items-center justify-center font-bold text-lg font-fredoka shadow-sm shrink-0">
            L{selectedLevelOrder}
          </span>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-fredoka text-xl sm:text-2xl font-bold text-brand-text">
                {currentClassroom?.name} › {currentLevelConfig.name}
              </h1>
            </div>
            <p className="text-xs text-brand-muted-strong mt-1 leading-relaxed max-w-2xl">
              {currentLevelConfig.description}
            </p>
            <p className="text-[11px] text-brand-muted-strong mt-1">
              Aturan level: <strong>{REQUIRED_SLOTS} slot jawaban wajib</strong> •{' '}
              <strong>{MIN_CARD_OPTIONS}–{MAX_CARD_OPTIONS} opsi kartu</strong> •{' '}
              <strong>Min. {MIN_QUESTIONS_PER_LEVEL}, Maks. {MAX_QUESTIONS_PER_LEVEL} soal</strong>
            </p>
          </div>
        </div>

        <div className="flex flex-col items-end gap-1 shrink-0">
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold ${
              isLevelFull
                ? 'bg-tint-coral text-brand-coral-ink'
                : !meetsMinQuestions
                ? 'bg-tint-yellow text-brand-yellow-ink'
                : 'bg-tint-green text-brand-green-ink'
            }`}
          >
            {isLevelFull
              ? `● Kapasitas Penuh (${MAX_QUESTIONS_PER_LEVEL}/${MAX_QUESTIONS_PER_LEVEL})`
              : !meetsMinQuestions
              ? `● ${existingQuestionsInLevel.length}/${MAX_QUESTIONS_PER_LEVEL} Soal (Min. ${MIN_QUESTIONS_PER_LEVEL} untuk publish)`
              : `● ${existingQuestionsInLevel.length}/${MAX_QUESTIONS_PER_LEVEL} Soal (Siap Publish)`}
          </span>
        </div>
      </div>

      {appliedTemplateToast && (
        <div className="p-3.5 rounded-xl bg-tint-blue border border-brand-blue text-brand-blue-ink text-xs font-bold flex items-center gap-2 shadow-sm">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{appliedTemplateToast}</span>
        </div>
      )}

      {savedNotice && (
        <div className="p-3.5 rounded-xl bg-tint-green border border-brand-green text-brand-green-ink text-sm font-semibold flex items-center gap-2 shadow-sm">
          <CheckCircle2 className="w-4 h-4" />
          <span>
            Soal berhasil disimpan ke {currentClassLevel?.name}! Total soal saat ini: {existingQuestionsInLevel.length}/{MAX_QUESTIONS_PER_LEVEL}.
          </span>
        </div>
      )}

      {/* Form + Live Preview Columns */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Form Column */}
        <form
          onSubmit={handleSave}
          className="xl:col-span-6 space-y-5 bg-white rounded-2xl border border-brand-border p-5 sm:p-6 shadow-teacher-card"
        >
          {/* 1. Informasi Dasar */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-fredoka text-lg font-semibold text-brand-text">
                1. Informasi Dasar
              </h3>
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-tint-violet text-brand-primary-ink">
                Target: {currentLevelConfig.name}
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-brand-text mb-1">
                Rumus Target <span className="text-brand-coral-ink">*</span>
              </label>
              <input
                type="text"
                required
                value={operation}
                onChange={(e) => setOperation(e.target.value)}
                placeholder="Contoh: 15 + 12 = ?"
                className="w-full h-10 px-3 rounded-[10px] border border-brand-border text-sm font-mono font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-brand-text mb-1">
                Instruksi Soal <span className="text-brand-coral-ink">*</span>
              </label>
              <input
                type="text"
                required
                value={instruction}
                onChange={(e) => setInstruction(e.target.value)}
                className="w-full h-10 px-3 rounded-[10px] border border-brand-border text-sm"
              />
            </div>

            <div className="p-3 rounded-xl bg-brand-bg border border-brand-border flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-brand-text">
                  Tempat Taruh Kartu (Slot Jawaban):{' '}
                  <span className="font-bold text-brand-primary">Wajib {REQUIRED_SLOTS} Slot</span>
                </p>
                <p className="text-[11px] text-brand-muted-strong">
                  Semua level MONSAKUN menggunakan struktur triplet 3 slot kalimat.
                </p>
              </div>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded bg-white border border-brand-border text-brand-muted-strong shrink-0">
                3 Slot Tetap
              </span>
            </div>
          </div>

          {/* 2. Kartu Kalimat (Min 5, Max 7) */}
          <div className="space-y-3 pt-4 border-t border-brand-border">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-fredoka text-lg font-semibold text-brand-text">
                  2. Opsi Kartu Kalimat ({cards.length}/{MAX_CARD_OPTIONS})
                </h3>
                <p className="text-xs text-brand-muted-strong">
                  Minimal {MIN_CARD_OPTIONS} dan maksimal {MAX_CARD_OPTIONS} kartu (3 kalimat benar + {Math.max(2, cards.length - REQUIRED_SLOTS)} kartu pengecoh).
                </p>
              </div>
              <button
                type="button"
                disabled={cards.length >= MAX_CARD_OPTIONS}
                onClick={handleAddCard}
                title={cards.length >= MAX_CARD_OPTIONS ? `Maksimal ${MAX_CARD_OPTIONS} opsi kartu` : 'Tambah opsi kartu'}
                className="h-8 px-3 rounded-lg border border-brand-primary text-brand-primary-ink text-xs font-semibold inline-flex items-center gap-1 hover:bg-tint-primary/40 disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Kartu</span>
              </button>
            </div>

            <div className="space-y-2">
              {cards.map((card, idx) => (
                <div key={card.id} className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-md bg-tint-violet text-brand-primary-ink font-bold text-xs flex items-center justify-center shrink-0">
                    {LETTERS[idx] || idx + 1}
                  </span>
                  <input
                    type="text"
                    required
                    value={card.text}
                    onChange={(e) =>
                      setCards(cards.map((c) => (c.id === card.id ? { ...c, text: e.target.value } : c)))
                    }
                    placeholder={`Tulis kalimat cerita untuk Kartu ${LETTERS[idx]}...`}
                    className="flex-1 h-9 px-3 rounded-lg border border-brand-border text-sm"
                  />
                  <button
                    type="button"
                    disabled={cards.length <= MIN_CARD_OPTIONS}
                    onClick={() => handleRemoveCard(card.id)}
                    aria-label="Hapus kartu"
                    title={
                      cards.length <= MIN_CARD_OPTIONS
                        ? `Minimal ${MIN_CARD_OPTIONS} opsi kartu`
                        : 'Hapus kartu'
                    }
                    className="w-9 h-9 rounded-lg flex items-center justify-center text-brand-muted-strong hover:bg-tint-coral hover:text-brand-coral-ink disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* 3. Urutan Jawaban Benar (3 Slot) */}
          <div className="space-y-3 pt-4 border-t border-brand-border">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-fredoka text-lg font-semibold text-brand-text">
                  3. Urutan Jawaban Benar ({REQUIRED_SLOTS} Slot)
                </h3>
                <p className="text-xs text-brand-muted-strong">
                  Tentukan susunan 3 kartu yang diakui benar oleh sistem
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddSequence}
                className="h-8 px-3 rounded-lg border border-brand-primary text-brand-primary-ink text-xs font-semibold inline-flex items-center gap-1 hover:bg-tint-primary/40"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Alternatif</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {sequences.map((seq, seqIdx) => (
                <div
                  key={seqIdx}
                  className="p-3 rounded-xl bg-brand-bg border border-brand-border flex flex-wrap items-center gap-2"
                >
                  <span className="text-xs font-semibold text-brand-muted-strong mr-1">
                    Urutan {seqIdx + 1}:
                  </span>
                  {seq.map((cardId, posIdx) => (
                    <div key={posIdx} className="flex items-center gap-1">
                      <span className="text-[11px] font-bold text-brand-primary w-5 h-5 rounded-full bg-white flex items-center justify-center border border-brand-border">
                        {posIdx + 1}
                      </span>
                      <select
                        value={cardId}
                        onChange={(e) => {
                          const updated = sequences.map((s, i) =>
                            i === seqIdx ? s.map((v, p) => (p === posIdx ? e.target.value : v)) : s
                          );
                          setSequences(updated);
                        }}
                        className="h-8 px-2 rounded-lg border border-brand-border bg-white text-xs font-semibold"
                      >
                        {cards.map((c, cIdx) => (
                          <option key={c.id} value={c.id}>
                            Kartu {LETTERS[cIdx]}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                  {sequences.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setSequences(sequences.filter((_, i) => i !== seqIdx))}
                      className="ml-auto text-brand-coral-ink hover:underline text-xs font-semibold"
                    >
                      Hapus
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* 4. Petunjuk (Opsional) */}
          <div className="space-y-1.5 pt-4 border-t border-brand-border">
            <h3 className="font-fredoka text-lg font-semibold text-brand-text">
              4. Petunjuk (Opsional, Maksimal 1)
            </h3>
            <textarea
              rows={2}
              value={hint}
              onChange={(e) => setHint(e.target.value)}
              placeholder="Contoh: Perhatikan tipe cerita yang diminta dan hubungan angka dengan rumus..."
              className="w-full p-3 rounded-[10px] border border-brand-border text-sm"
            />
            <p className="text-xs text-brand-muted-strong">
              Petunjuk akan muncul jika siswa menjawab salah dan menekan tombol &apos;Petunjuk&apos;.
            </p>
          </div>

          {/* 5. Simpan Button */}
          <div className="pt-4 border-t border-brand-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-brand-muted-strong">
              Menyimpan ke: <span className="font-semibold text-brand-text">{currentClassroom?.name}</span> ›{' '}
              <span className="font-semibold text-brand-text">{currentLevelConfig.name}</span>
            </div>

            <button
              type="submit"
              disabled={isLevelFull}
              className="h-10 px-6 rounded-[10px] bg-brand-primary text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-brand-primary-ink transition-colors disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
            >
              <Save className="w-4 h-4" />
              <span>
                {isLevelFull
                  ? `Kapasitas Penuh (${MAX_QUESTIONS_PER_LEVEL}/${MAX_QUESTIONS_PER_LEVEL})`
                  : `Simpan Soal ke ${currentLevelConfig.name}`}
              </span>
            </button>
          </div>
        </form>

        {/* Live Preview Column */}
        <div className="xl:col-span-6 space-y-3 xl:sticky xl:top-20">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-primary-ink">
              Live Preview (Tampilan Siswa)
            </span>
            <span className="text-xs text-brand-muted-strong">
              Interaktif: coba susun 3 kartu & cek jawaban
            </span>
          </div>
          <div className="p-4 rounded-[32px] bg-brand-primary shadow-xl">
            <PlayBoard
              question={previewQuestion}
              previewMode={true}
              customKey={{ acceptedSequences: sequences, hint: hint.trim() || null }}
            />
          </div>
        </div>
      </div>

      {/* Daftar Soal yang Sudah Ada di Level Ini */}
      <div className="bg-white rounded-2xl border border-brand-border p-5 shadow-teacher-card space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-fredoka text-lg font-bold text-brand-text">
              Daftar Soal di {currentLevelConfig.name} ({existingQuestionsInLevel.length} / {MAX_QUESTIONS_PER_LEVEL} Soal)
            </h3>
            <p className="text-xs text-brand-muted-strong">
              Minimal {MIN_QUESTIONS_PER_LEVEL} soal dan maksimal {MAX_QUESTIONS_PER_LEVEL} soal per level.
            </p>
          </div>
          {!meetsMinQuestions && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-tint-yellow text-brand-yellow-ink">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>Butuh {MIN_QUESTIONS_PER_LEVEL - existingQuestionsInLevel.length} soal lagi untuk publish</span>
            </span>
          )}
        </div>

        {existingQuestionsInLevel.length === 0 ? (
          <div className="py-6 text-center text-xs text-brand-muted-strong italic border border-dashed border-brand-border rounded-xl">
            Belum ada soal yang ditambahkan ke level ini. Buat soal pertama menggunakan form di atas atau buka contoh soal referensi!
          </div>
        ) : (
          <div className="divide-y divide-brand-border">
            {existingQuestionsInLevel.map((q, idx) => (
              <div key={q.id} className="py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-6 h-6 rounded-full bg-brand-bg text-brand-text text-xs font-bold flex items-center justify-center shrink-0 border border-brand-border">
                    {idx + 1}
                  </span>
                  <span className="font-mono text-sm font-bold text-brand-violet tabular-nums shrink-0">
                    {q.operation}
                  </span>
                  <span className="text-xs text-brand-text truncate hidden sm:inline">
                    {q.instruction}
                  </span>
                  <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-tint-violet text-brand-primary-ink shrink-0">
                    {q.cards?.length || 0} Kartu
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onPreviewQuestion(q)}
                    className="h-8 px-2.5 rounded-lg border border-brand-border text-xs font-semibold text-brand-text hover:bg-brand-bg inline-flex items-center gap-1"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Preview</span>
                  </button>
                  {currentClassLevel && onDeleteQuestionFromLevel && (
                    <button
                      type="button"
                      onClick={() => onDeleteQuestionFromLevel(currentClassLevel.id, q.id)}
                      className="h-8 px-2.5 rounded-lg border border-brand-coral-ink/30 text-brand-coral-ink text-xs font-semibold hover:bg-tint-coral inline-flex items-center gap-1"
                      title="Hapus soal dari level ini"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Hapus</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* RIGHT DRAWER: Soal Referensi (Hidden by default, opened via button) */}
      {referenceDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[rgba(51,51,68,0.55)]"
          role="dialog"
          aria-modal="true"
          aria-label="Drawer Contoh Soal Referensi"
          onClick={() => setReferenceDrawerOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white h-full shadow-2xl border-l border-brand-border flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div className="px-5 py-4 border-b border-brand-border flex items-start justify-between gap-3 bg-brand-bg/60">
              <div className="flex items-start gap-2.5">
                <BookOpen className="w-5 h-5 text-brand-primary-ink shrink-0 mt-0.5" />
                <div>
                  <h2 className="font-fredoka text-lg font-bold text-brand-text leading-tight">
                    Contoh Soal Referensi
                  </h2>
                  <p className="text-xs text-brand-muted-strong mt-0.5">
                    Pilih contoh soal MONSAKUN untuk dimuat ke formulir pembuatan soal.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setReferenceDrawerOpen(false)}
                aria-label="Tutup drawer referensi"
                className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-brand-border/50 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Level Filter Pills inside Drawer */}
            <div className="px-5 py-3 border-b border-brand-border flex items-center gap-1.5 overflow-x-auto">
              {FIXED_LEVEL_CONFIGS.map((cfg) => {
                const active = drawerLevelFilter === cfg.order;
                return (
                  <button
                    key={cfg.order}
                    type="button"
                    onClick={() => setDrawerLevelFilter(cfg.order)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-brand-primary text-white'
                        : 'bg-brand-bg text-brand-muted-strong hover:text-brand-text'
                    }`}
                  >
                    Level {cfg.order}
                  </button>
                );
              })}
            </div>

            {/* Level Description Info inside Drawer */}
            {(() => {
              const drawerCfg = FIXED_LEVEL_CONFIGS.find((c) => c.order === drawerLevelFilter);
              if (!drawerCfg) return null;
              return (
                <div className="px-5 py-3 bg-tint-blue/30 border-b border-brand-border text-xs">
                  <p className="font-bold text-brand-blue-ink">{drawerCfg.name}</p>
                  <p className="text-brand-blue-ink/90 mt-0.5 leading-relaxed">
                    {drawerCfg.description}
                  </p>
                </div>
              );
            })()}

            {/* Drawer Reference Cards List */}
            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {drawerReferenceQuestions.length === 0 ? (
                <p className="text-xs text-brand-muted-strong italic text-center py-8">
                  Belum ada soal referensi untuk Level {drawerLevelFilter}.
                </p>
              ) : (
                drawerReferenceQuestions.map((refQ) => (
                  <div
                    key={refQ.id}
                    className="bg-white rounded-xl border border-brand-border p-4 shadow-sm space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-base font-bold text-brand-violet tabular-nums bg-tint-violet px-2.5 py-0.5 rounded-lg">
                        {refQ.operation}
                      </span>
                      <span className="text-[11px] font-semibold text-brand-muted-strong bg-brand-bg px-2 py-0.5 rounded">
                        Level {refQ.levelOrder} • {refQ.cards?.length || 0} Kartu
                      </span>
                    </div>

                    <p className="text-xs text-brand-text font-medium">{refQ.instruction}</p>

                    <div className="space-y-1 pt-1">
                      {refQ.cards.map((c, i) => (
                        <div
                          key={c.id}
                          className="text-[11px] text-brand-muted-strong flex items-start gap-1.5"
                        >
                          <span className="font-bold text-brand-primary-ink shrink-0">
                            {LETTERS[i]}.
                          </span>
                          <span>{c.text}</span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-2.5 border-t border-brand-border flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onPreviewQuestion(refQ)}
                        className="text-xs font-semibold text-brand-muted-strong hover:text-brand-text inline-flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Preview</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => applyTemplate(refQ, true)}
                        className="h-8 px-3 rounded-lg bg-brand-primary text-white text-xs font-semibold inline-flex items-center gap-1 hover:bg-brand-primary-ink transition-colors"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Gunakan Contoh Ini</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
