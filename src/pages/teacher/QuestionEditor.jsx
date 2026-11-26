import React, { useState } from 'react';
import { Plus, Trash2, Save, CheckCircle2 } from 'lucide-react';
import { PlayBoard } from '../../components/PlayBoard';

const LETTERS = 'ABCDEFGHIJKLMN'.split('');

export function QuestionEditor({ levels, classrooms, onSaveCustomQuestion }) {
  const [operation, setOperation] = useState('8 × 4 = ?');
  const [instruction, setInstruction] = useState(
    'Susun 3 kartu menjadi soal cerita yang cocok dengan rumus'
  );
  const [category, setCategory] = useState('Perkalian');
  const [grade, setGrade] = useState(4);
  const [requiredSlots, setRequiredSlots] = useState(3);
  const [cards, setCards] = useState([
    { id: 'ed-1', text: 'Di kebun sekolah ada 8 pot bunga matahari.' },
    { id: 'ed-2', text: 'Setiap pot memiliki 4 tangkai bunga.' },
    { id: 'ed-3', text: 'Berapa jumlah seluruh tangkai bunga matahari di kebun?' },
    { id: 'ed-4', text: 'Sebanyak 4 tangkai bunga dipetik untuk hiasan kelas.' },
  ]);
  const [sequences, setSequences] = useState([['ed-1', 'ed-2', 'ed-3']]);
  const [hint, setHint] = useState(
    'Cari kalimat yang menunjukkan jumlah pot dan isi setiap pot, lalu akhiri dengan pertanyaan jumlah seluruhnya.'
  );
  const [targetLevelId, setTargetLevelId] = useState(levels[0]?.id || '');
  const [savedNotice, setSavedNotice] = useState(false);

  const handleAddCard = () => {
    const newId = `ed-${Date.now()}`;
    setCards([...cards, { id: newId, text: '' }]);
  };

  const handleRemoveCard = (id) => {
    if (cards.length <= requiredSlots) return;
    setCards(cards.filter((c) => c.id !== id));
    setSequences(sequences.map((seq) => seq.map((cid) => (cid === id ? '' : cid))));
  };

  const handleSlotCountChange = (val) => {
    const num = Math.max(2, Math.min(6, Number(val) || 3));
    setRequiredSlots(num);
    setSequences(
      sequences.map((seq) => {
        if (seq.length > num) return seq.slice(0, num);
        return [...seq, ...Array(num - seq.length).fill(cards[0]?.id || '')];
      })
    );
  };

  const handleAddSequence = () => {
    setSequences([...sequences, cards.slice(0, requiredSlots).map((c) => c.id)]);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const validCards = cards.filter((c) => c.text.trim().length > 0);
    if (validCards.length < requiredSlots) return;

    onSaveCustomQuestion({
      operation,
      instruction,
      category,
      grade,
      requiredSlots,
      cards: validCards.map((c, idx) => ({ ...c, code: LETTERS[idx] || String(idx + 1) })),
      acceptedSequences: sequences,
      hint: hint.trim() || null,
      targetLevelId,
    });

    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const previewQuestion = {
    id: 'live-preview',
    operation,
    instruction,
    requiredSlots,
    hasHint: Boolean(hint.trim()),
    cards: cards.filter((c) => c.text.trim()),
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-fredoka text-2xl sm:text-[32px] font-bold text-brand-text">
            Editor Soal Mandiri
          </h1>
          <p className="text-sm text-brand-muted-strong mt-1">
            Buat soal cerita MONSAKUN dengan dukungan multi-urutan jawaban benar dan preview langsung.
          </p>
        </div>
      </div>

      {savedNotice && (
        <div className="p-3.5 rounded-xl bg-tint-green border border-brand-green text-brand-green-ink text-sm font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>Soal mandiri berhasil disimpan dan ditambahkan ke level!</span>
        </div>
      )}

      {/* Two-Column Desktop Layout: Form Left, Sticky Live Preview Right (design.md E.8) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <form onSubmit={handleSave} className="xl:col-span-6 space-y-5 bg-white rounded-2xl border border-brand-border p-5 sm:p-6 shadow-teacher-card">
          {/* 1. Basics */}
          <div className="space-y-3">
            <h2 className="font-fredoka text-lg font-semibold text-brand-text">1. Informasi Dasar</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-brand-text mb-1">Rumus Target</label>
                <input
                  type="text"
                  required
                  value={operation}
                  onChange={(e) => setOperation(e.target.value)}
                  className="w-full h-10 px-3 rounded-[10px] border border-brand-border text-sm font-mono font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-brand-text mb-1">Kategori</label>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full h-10 px-3 rounded-[10px] border border-brand-border text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-brand-text mb-1">Instruksi Soal</label>
              <input
                type="text"
                required
                value={instruction}
                onChange={(e) => setInstruction(e.target.value)}
                className="w-full h-10 px-3 rounded-[10px] border border-brand-border text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-brand-text mb-1">
                  Jumlah Slot Jawaban (2–6)
                </label>
                <input
                  type="number"
                  min={2}
                  max={6}
                  value={requiredSlots}
                  onChange={(e) => handleSlotCountChange(e.target.value)}
                  className="w-full h-10 px-3 rounded-[10px] border border-brand-border text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-brand-text mb-1">Tingkat Kelas</label>
                <select
                  value={grade}
                  onChange={(e) => setGrade(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-[10px] border border-brand-border text-sm bg-white"
                >
                  <option value={4}>Kelas 4 SD</option>
                  <option value={5}>Kelas 5 SD</option>
                  <option value={6}>Kelas 6 SD</option>
                </select>
              </div>
            </div>
          </div>

          {/* 2. Sentence Cards */}
          <div className="space-y-3 pt-4 border-t border-brand-border">
            <div className="flex items-center justify-between">
              <h2 className="font-fredoka text-lg font-semibold text-brand-text">
                2. Kartu Kalimat ({cards.length})
              </h2>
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
                    placeholder="Tulis kalimat cerita atau pengecoh..."
                    className="flex-1 h-9 px-3 rounded-lg border border-brand-border text-sm"
                  />
                  <button
                    type="button"
                    disabled={cards.length <= requiredSlots}
                    onClick={() => handleRemoveCard(card.id)}
                    aria-label="Hapus kartu"
                    className="w-9 h-9 rounded-lg flex items-center justify-center text-brand-muted-strong hover:bg-tint-coral hover:text-brand-coral-ink disabled:opacity-30"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* 3. Accepted Answer Sequences */}
          <div className="space-y-3 pt-4 border-t border-brand-border">
            <div className="flex items-center justify-between">
              <h2 className="font-fredoka text-lg font-semibold text-brand-text">
                3. Urutan Jawaban Benar
              </h2>
              <button
                type="button"
                onClick={handleAddSequence}
                className="h-8 px-3 rounded-lg border border-brand-primary text-brand-primary-ink text-xs font-semibold inline-flex items-center gap-1 hover:bg-tint-primary/40"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Alternatif Urutan</span>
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
                    <select
                      key={posIdx}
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

          {/* 4. Single Optional Hint */}
          <div className="space-y-1.5 pt-4 border-t border-brand-border">
            <h2 className="font-fredoka text-lg font-semibold text-brand-text">
              4. Petunjuk (Opsional, Maksimal 1)
            </h2>
            <textarea
              rows={2}
              value={hint}
              onChange={(e) => setHint(e.target.value)}
              placeholder="Beri petunjuk tanpa menyebut urutan jawaban..."
              className="w-full p-3 rounded-[10px] border border-brand-border text-sm"
            />
            <p className="text-xs text-brand-muted-strong">
              Beri petunjuk tanpa menyebut urutan jawaban. Muncul setelah siswa salah sekali.
            </p>
          </div>

          {/* 5. Placement */}
          <div className="pt-4 border-t border-brand-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <select
              value={targetLevelId}
              onChange={(e) => setTargetLevelId(e.target.value)}
              className="h-10 px-3 rounded-[10px] border border-brand-border text-sm bg-white flex-1"
            >
              {levels.map((lvl) => {
                const cls = classrooms.find((c) => c.id === lvl.classroomId);
                return (
                  <option key={lvl.id} value={lvl.id}>
                    Masukkan ke: {cls?.name} — {lvl.name}
                  </option>
                );
              })}
            </select>

            <button
              type="submit"
              className="h-10 px-5 rounded-[10px] bg-brand-primary text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-brand-primary-ink shrink-0"
            >
              <Save className="w-4 h-4" />
              <span>Simpan Soal</span>
            </button>
          </div>
        </form>

        {/* Live Preview Column (renders exact shared PlayBoard, design.md E.8 & E.9) */}
        <div className="xl:col-span-6 space-y-3 xl:sticky xl:top-20">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-primary-ink">
              Live Preview (Tampilan Siswa)
            </span>
            <span className="text-xs text-brand-muted-strong">
              Coba susun kartu & klik Cek Jawaban langsung di sini
            </span>
          </div>
          <div className="p-4 rounded-[32px] bg-brand-primary">
            <PlayBoard
              question={previewQuestion}
              previewMode={true}
              customKey={{ acceptedSequences: sequences, hint: hint.trim() || null }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
