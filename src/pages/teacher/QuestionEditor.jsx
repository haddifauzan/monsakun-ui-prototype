import React, { useState, useEffect } from 'react';
import {
  Plus,
  Trash2,
  Save,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Layers,
  School,
  BookOpen,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Eye,
  Info,
  Check,
} from 'lucide-react';
import { PlayBoard } from '../../components/PlayBoard';
import { FIXED_LEVEL_CONFIGS, MAX_QUESTIONS_PER_LEVEL } from '../../data/mockData';

const LETTERS = 'ABCDEFGHIJKLMN'.split('');

export function QuestionEditor({
  classrooms = [],
  levels = [],
  questions = [],
  initialClassroomId = null,
  initialLevelOrder = null,
  initialTemplateQuestion = null,
  onSaveCustomQuestion,
  onDeleteQuestionFromLevel,
  onPreviewQuestion,
}) {
  // Step 1: Select Classroom
  const [selectedClassId, setSelectedClassId] = useState(
    initialClassroomId || classrooms[0]?.id || ''
  );

  // Step 2: Select Level (order: 1..5)
  const [selectedLevelOrder, setSelectedLevelOrder] = useState(
    initialLevelOrder || null
  );

  // Reference accordion open/close
  const [showReferencePanel, setShowReferencePanel] = useState(true);
  const [appliedTemplateToast, setAppliedTemplateToast] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  // Get current level config & existing classroom level object
  const currentLevelConfig = FIXED_LEVEL_CONFIGS.find(
    (cfg) => cfg.order === selectedLevelOrder
  ) || FIXED_LEVEL_CONFIGS[0];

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

  // Form states
  const defaultSlots = currentLevelConfig.requiredSlots;
  const [operation, setOperation] = useState('');
  const [instruction, setInstruction] = useState('');
  const [category, setCategory] = useState(currentLevelConfig.category);
  const [requiredSlots, setRequiredSlots] = useState(defaultSlots);
  const [cards, setCards] = useState([]);
  const [sequences, setSequences] = useState([]);
  const [hint, setHint] = useState('');

  // Predefined questions that match this level as reference materials
  const referenceQuestions = questions.filter(
    (q) => q.source === 'predefined' && q.levelOrder === selectedLevelOrder
  );

  // Helper to load template into form
  const applyTemplate = (tpl) => {
    if (!tpl) return;
    setOperation(tpl.operation);
    setInstruction(tpl.instruction);
    setCategory(tpl.category);
    setRequiredSlots(tpl.requiredSlots);
    setCards(
      tpl.cards.map((c, i) => ({
        id: `tpl-card-${Date.now()}-${i}`,
        text: c.text,
      }))
    );
    // Initial sequence
    const newCardIds = tpl.cards.slice(0, tpl.requiredSlots).map((_, i) => `tpl-card-${Date.now()}-${i}`);
    setSequences([newCardIds]);
    setHint(
      tpl.hasHint
        ? 'Perhatikan angka dan kata kunci pada cerita untuk dicocokkan dengan rumus target.'
        : ''
    );
    setAppliedTemplateToast(`Contoh soal "${tpl.operation}" berhasil dimuat ke formulir!`);
    setTimeout(() => setAppliedTemplateToast(''), 3000);
  };

  // Initialize or reset form when level changes or template is provided
  useEffect(() => {
    if (!selectedLevelOrder) return;

    const lvlCfg = FIXED_LEVEL_CONFIGS.find((cfg) => cfg.order === selectedLevelOrder);
    const slots = lvlCfg ? lvlCfg.requiredSlots : 3;

    if (initialTemplateQuestion && initialTemplateQuestion.levelOrder === selectedLevelOrder) {
      applyTemplate(initialTemplateQuestion);
    } else {
      // Find a reference question for this level to provide sensible defaults
      const sample = questions.find(
        (q) => q.source === 'predefined' && q.levelOrder === selectedLevelOrder
      );

      if (sample) {
        setOperation(sample.operation);
        setInstruction(`Susun ${slots} kartu menjadi soal cerita yang cocok dengan rumus`);
        setCategory(sample.category);
        setRequiredSlots(slots);
        setCards(
          sample.cards.map((c, i) => ({
            id: `init-card-${i + 1}`,
            text: c.text,
          }))
        );
        setSequences([
          sample.cards.slice(0, slots).map((_, i) => `init-card-${i + 1}`),
        ]);
        setHint('Perhatikan kata kunci dan angka yang ada pada kartu cerita.');
      } else {
        setOperation(selectedLevelOrder === 5 ? '(5 × 4) + 3 = ?' : '8 × 4 = ?');
        setInstruction(`Susun ${slots} kartu menjadi soal cerita yang cocok dengan rumus`);
        setCategory(lvlCfg?.category || 'Matematika');
        setRequiredSlots(slots);
        const demoCards = Array.from({ length: slots + 1 }, (_, i) => ({
          id: `card-${i + 1}`,
          text: `Kalimat cerita ${LETTERS[i]} untuk soal ini...`,
        }));
        setCards(demoCards);
        setSequences([demoCards.slice(0, slots).map((c) => c.id)]);
        setHint('');
      }
    }
  }, [selectedLevelOrder, initialTemplateQuestion]);

  const handleAddCard = () => {
    const newId = `ed-${Date.now()}`;
    setCards([...cards, { id: newId, text: '' }]);
  };

  const handleRemoveCard = (id) => {
    if (cards.length <= requiredSlots) return;
    setCards(cards.filter((c) => c.id !== id));
    setSequences(sequences.map((seq) => seq.map((cid) => (cid === id ? '' : cid))));
  };

  const handleAddSequence = () => {
    setSequences([...sequences, cards.slice(0, requiredSlots).map((c) => c.id)]);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!currentClassLevel) return;
    if (isLevelFull) {
      alert('Level ini sudah mencapai batas maksimal 10 soal.');
      return;
    }

    const validCards = cards.filter((c) => c.text.trim().length > 0);
    if (validCards.length < requiredSlots) {
      alert(`Minimal ${requiredSlots} kartu kalimat yang terisi diperlukan.`);
      return;
    }

    // Ensure all sequence slots are filled
    const cleanSequences = sequences
      .map((seq) => seq.filter((id) => validCards.some((c) => c.id === id)))
      .filter((seq) => seq.length === requiredSlots);

    if (cleanSequences.length === 0) {
      alert('Pastikan minimal ada 1 urutan jawaban benar yang terisi lengkap.');
      return;
    }

    onSaveCustomQuestion({
      operation,
      instruction,
      category,
      grade: currentClassroom?.grade || 4,
      requiredSlots,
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
    instruction: instruction || `Susun ${requiredSlots} kartu menjadi soal cerita`,
    requiredSlots,
    hasHint: Boolean(hint.trim()),
    cards: cards.filter((c) => c.text.trim()),
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="font-fredoka text-2xl sm:text-[32px] font-bold text-brand-text">
          Buat & Kelola Soal Guru
        </h1>
        <p className="text-sm text-brand-muted-strong mt-1">
          Pilih kelas, pilih level pasti (Level 1–5), gunakan soal bawaan sebagai referensi format, lalu susun soal baru (maksimal 10 soal per level).
        </p>
      </div>

      {/* STEP 1: Pilih Kelas */}
      <div className="bg-white rounded-2xl border border-brand-border p-5 shadow-teacher-card space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-brand-primary text-white text-xs font-bold flex items-center justify-center">
              1
            </span>
            <h2 className="font-fredoka text-base font-semibold text-brand-text">
              Pilih Kelas Tujuan
            </h2>
          </div>
          <span className="text-xs text-brand-muted-strong">
            Pilih kelas tempat level dan soal akan dikelola
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {classrooms.map((cls) => {
            const isSelected = cls.id === selectedClassId;
            return (
              <button
                key={cls.id}
                type="button"
                onClick={() => {
                  setSelectedClassId(cls.id);
                }}
                className={`p-3.5 rounded-xl border text-left transition-all flex items-start justify-between gap-2 ${
                  isSelected
                    ? 'border-brand-primary bg-tint-primary/30 ring-2 ring-brand-primary/20 shadow-sm'
                    : 'border-brand-border bg-white hover:border-brand-primary/50 hover:bg-brand-bg/50'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <School className={`w-4 h-4 ${isSelected ? 'text-brand-primary' : 'text-brand-muted-strong'}`} />
                    <p className="font-bold text-sm text-brand-text">{cls.name}</p>
                  </div>
                  <p className="text-xs text-brand-muted-strong mt-1">
                    Kelas {cls.grade} SD • Kode: <span className="font-mono font-semibold">{cls.code}</span>
                  </p>
                </div>
                {isSelected && (
                  <span className="w-5 h-5 rounded-full bg-brand-primary text-white flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* STEP 2: Pilih Level (Level 1 - 5 Pasti) */}
      <div className="bg-white rounded-2xl border border-brand-border p-5 shadow-teacher-card space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-brand-primary text-white text-xs font-bold flex items-center justify-center">
              2
            </span>
            <h2 className="font-fredoka text-base font-semibold text-brand-text">
              Pilih Level (Level 1 – 5)
            </h2>
          </div>
          <p className="text-xs text-brand-muted-strong">
            Level bersifat tetap: nama tidak dapat diubah, beda di tingkatan soal & slot jawaban (maksimal 10 soal)
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {FIXED_LEVEL_CONFIGS.map((cfg) => {
            const isSelected = selectedLevelOrder === cfg.order;
            const lvlObj = levels.find(
              (l) => l.classroomId === selectedClassId && l.order === cfg.order
            );
            const qCount = lvlObj ? lvlObj.questionIds.length : 0;
            const full = qCount >= MAX_QUESTIONS_PER_LEVEL;

            return (
              <button
                key={cfg.order}
                type="button"
                onClick={() => setSelectedLevelOrder(cfg.order)}
                className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between gap-2.5 relative ${
                  isSelected
                    ? 'border-brand-primary bg-tint-primary/40 ring-2 ring-brand-primary/20 shadow-sm'
                    : 'border-brand-border bg-white hover:border-brand-primary/50 hover:bg-brand-bg/50'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-fredoka text-base font-bold text-brand-text">
                      {cfg.name}
                    </span>
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                        full
                          ? 'bg-tint-coral text-brand-coral-ink'
                          : 'bg-tint-violet text-brand-primary-ink'
                      }`}
                    >
                      {qCount}/{MAX_QUESTIONS_PER_LEVEL} Soal
                    </span>
                  </div>

                  <p className="text-xs font-semibold text-brand-violet mt-1">
                    {cfg.category}
                  </p>
                  <p className="text-[11px] text-brand-muted-strong mt-0.5 line-clamp-2">
                    {cfg.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-brand-border/60 flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-brand-text bg-brand-bg px-2 py-0.5 rounded">
                    {cfg.requiredSlots} Slot Kartu
                  </span>
                  <span className="text-brand-muted-strong">{cfg.difficulty.split(' ')[0]}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* STEP 3: Form Pembuatan Soal & Live Preview (Hanya jika Level sudah dipilih) */}
      {!selectedLevelOrder ? (
        <div className="p-8 rounded-2xl border-2 border-dashed border-brand-border text-center bg-white/50 space-y-2">
          <Layers className="w-10 h-10 text-brand-muted-strong mx-auto opacity-50" />
          <p className="font-fredoka text-lg font-bold text-brand-text">
            Pilih Level di Atas untuk Memulai
          </p>
          <p className="text-xs text-brand-muted-strong max-w-md mx-auto">
            Silakan klik salah satu kartu Level 1 sampai Level 5 di atas untuk melihat soal yang ada, membaca referensi soal bawaan, dan menambah soal baru.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Header Ringkasan Level Terpilih */}
          <div className="bg-white rounded-2xl border border-brand-border p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-brand-primary text-white flex items-center justify-center font-bold text-lg font-fredoka shadow-sm">
                L{selectedLevelOrder}
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-fredoka text-lg font-bold text-brand-text">
                    {currentClassroom?.name} › {currentLevelConfig.name}: {currentLevelConfig.category}
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-tint-primary text-brand-primary-ink text-xs font-bold">
                    {currentLevelConfig.requiredSlots} Slot Kartu
                  </span>
                </div>
                <p className="text-xs text-brand-muted-strong mt-0.5">
                  Tingkat: {currentLevelConfig.difficulty} • Kapasitas saat ini: {existingQuestionsInLevel.length} dari {MAX_QUESTIONS_PER_LEVEL} soal maksimal
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold ${
                  isLevelFull
                    ? 'bg-tint-coral text-brand-coral-ink'
                    : 'bg-tint-green text-brand-green-ink'
                }`}
              >
                {isLevelFull ? '● Kapasitas Penuh (10/10)' : `● Kuota Tersedia (${MAX_QUESTIONS_PER_LEVEL - existingQuestionsInLevel.length} Soal)`}
              </span>
            </div>
          </div>

          {/* Banner Soal Bawaan sebagai Referensi / Acuan (User Request) */}
          <div className="bg-tint-blue/30 rounded-2xl border border-brand-blue/30 p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-brand-blue-ink shrink-0" />
                <h4 className="font-fredoka text-base font-bold text-brand-blue-ink">
                  📚 Contoh & Referensi Soal Bawaan untuk {currentLevelConfig.name}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setShowReferencePanel(!showReferencePanel)}
                className="text-xs font-semibold text-brand-blue-ink hover:underline inline-flex items-center gap-1"
              >
                <span>{showReferencePanel ? 'Sembunyikan Referensi' : 'Tampilkan Referensi'}</span>
                {showReferencePanel ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            </div>

            <p className="text-xs text-brand-blue-ink leading-relaxed">
              Berikut adalah contoh struktur soal matematika berstandar MONSAKUN untuk level ini. Gunakan sebagai acuan bagaimana menyusun kartu cerita, kalimat pengecoh, dan pertanyaan yang selaras dengan rumus. Anda juga dapat langsung menyalin formatnya ke formulir di bawah.
            </p>

            {showReferencePanel && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                {referenceQuestions.length === 0 ? (
                  <p className="text-xs text-brand-muted-strong italic col-span-2">
                    Belum ada soal bawaan untuk level ini.
                  </p>
                ) : (
                  referenceQuestions.map((refQ) => (
                    <div
                      key={refQ.id}
                      className="bg-white rounded-xl border border-brand-border p-3.5 shadow-sm space-y-2 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-base font-bold text-brand-violet tabular-nums bg-tint-violet px-2.5 py-0.5 rounded-lg">
                            {refQ.operation}
                          </span>
                          <span className="text-[11px] font-semibold text-brand-muted-strong bg-brand-bg px-2 py-0.5 rounded">
                            {refQ.requiredSlots} Slot • {refQ.difficulty}
                          </span>
                        </div>
                        <p className="text-xs text-brand-text font-medium mt-2">
                          "{refQ.instruction}"
                        </p>
                        <div className="mt-2 space-y-1">
                          {refQ.cards.map((c, i) => (
                            <div key={c.id} className="text-[11px] text-brand-muted-strong flex items-start gap-1.5">
                              <span className="font-bold text-brand-primary-ink">{LETTERS[i]}.</span>
                              <span className="truncate">{c.text}</span>
                            </div>
                          ))}
                        </div>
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
                          onClick={() => applyTemplate(refQ)}
                          className="h-7 px-3 rounded-lg bg-tint-primary text-brand-primary-ink text-xs font-bold inline-flex items-center gap-1 hover:bg-brand-primary hover:text-white transition-colors"
                        >
                          <Sparkles className="w-3 h-3" />
                          <span>Gunakan Format Ini</span>
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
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
              <span>Soal berhasil disimpan ke {currentClassLevel?.name}! Kapasitas sekarang: {existingQuestionsInLevel.length + 1}/{MAX_QUESTIONS_PER_LEVEL}</span>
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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-brand-text mb-1">
                      Rumus Target <span className="text-brand-coral-ink">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={operation}
                      onChange={(e) => setOperation(e.target.value)}
                      placeholder="Contoh: 12 + 8 = ?"
                      className="w-full h-10 px-3 rounded-[10px] border border-brand-border text-sm font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-brand-text mb-1">
                      Kategori Operasi
                    </label>
                    <input
                      type="text"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full h-10 px-3 rounded-[10px] border border-brand-border text-sm"
                    />
                  </div>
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
                      Jumlah Slot Jawaban: <span className="font-bold text-brand-primary">{requiredSlots} Slot</span>
                    </p>
                    <p className="text-[11px] text-brand-muted-strong">
                      Terkunci sesuai spesifikasi {currentLevelConfig.name} ({currentLevelConfig.category})
                    </p>
                  </div>
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-white border border-brand-border text-brand-muted-strong">
                    Standar Level
                  </span>
                </div>
              </div>

              {/* 2. Kartu Kalimat */}
              <div className="space-y-3 pt-4 border-t border-brand-border">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-fredoka text-lg font-semibold text-brand-text">
                      2. Kartu Kalimat Cerita ({cards.length})
                    </h3>
                    <p className="text-xs text-brand-muted-strong">
                      Tulis kalimat cerita penyusun serta kalimat pengecoh
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddCard}
                    className="h-8 px-3 rounded-lg border border-brand-primary text-brand-primary-ink text-xs font-semibold inline-flex items-center gap-1 hover:bg-tint-primary/40"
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
                        value={card.text}
                        onChange={(e) =>
                          setCards(cards.map((c) => (c.id === card.id ? { ...c, text: e.target.value } : c)))
                        }
                        placeholder={`Tulis kalimat cerita untuk Kartu ${LETTERS[idx]}...`}
                        className="flex-1 h-9 px-3 rounded-lg border border-brand-border text-sm"
                      />
                      <button
                        type="button"
                        disabled={cards.length <= requiredSlots}
                        onClick={() => handleRemoveCard(card.id)}
                        aria-label="Hapus kartu"
                        title={cards.length <= requiredSlots ? `Minimal ${requiredSlots} kartu` : 'Hapus kartu'}
                        className="w-9 h-9 rounded-lg flex items-center justify-center text-brand-muted-strong hover:bg-tint-coral hover:text-brand-coral-ink disabled:opacity-30"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* 3. Urutan Jawaban Benar */}
              <div className="space-y-3 pt-4 border-t border-brand-border">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-fredoka text-lg font-semibold text-brand-text">
                      3. Urutan Jawaban Benar
                    </h3>
                    <p className="text-xs text-brand-muted-strong">
                      Tentukan susunan kartu yang diakui benar oleh sistem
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
                  placeholder="Contoh: Perhatikan kata kunci datang untuk penjumlahan, lalu akhiri dengan pertanyaan jumlah seluruhnya..."
                  className="w-full p-3 rounded-[10px] border border-brand-border text-sm"
                />
                <p className="text-xs text-brand-muted-strong">
                  Petunjuk akan muncul jika siswa menjawab salah dan menekan tombol 'Petunjuk'.
                </p>
              </div>

              {/* 5. Simpan Button & Validasi 10 Soal */}
              <div className="pt-4 border-t border-brand-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs text-brand-muted-strong">
                  Menyimpan ke: <span className="font-semibold text-brand-text">{currentClassroom?.name}</span> › <span className="font-semibold text-brand-text">{currentLevelConfig.name}</span>
                </div>

                <button
                  type="submit"
                  disabled={isLevelFull}
                  className="h-10 px-6 rounded-[10px] bg-brand-primary text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-brand-primary-ink transition-colors disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
                >
                  <Save className="w-4 h-4" />
                  <span>{isLevelFull ? 'Kapasitas Penuh (10/10)' : `Simpan Soal ke ${currentLevelConfig.name}`}</span>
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
                  Interaktif: Anda dapat langsung mencoba menyusun kartu & cek jawaban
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
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-fredoka text-lg font-bold text-brand-text">
                  Daftar Soal di {currentLevelConfig.name} ({existingQuestionsInLevel.length} / {MAX_QUESTIONS_PER_LEVEL} Soal)
                </h3>
                <p className="text-xs text-brand-muted-strong">
                  Soal-soal yang aktif dikerjakan siswa di level ini (tersusun berurutan)
                </p>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-brand-bg text-brand-text border border-brand-border">
                Maksimal 10 Soal
              </span>
            </div>

            {existingQuestionsInLevel.length === 0 ? (
              <div className="py-6 text-center text-xs text-brand-muted-strong italic border border-dashed border-brand-border rounded-xl">
                Belum ada soal yang ditambahkan ke level ini. Buat soal pertama menggunakan form di atas!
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
                        {q.source === 'predefined' ? 'Bawaan' : 'Mandiri'}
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
        </div>
      )}
    </div>
  );
}
