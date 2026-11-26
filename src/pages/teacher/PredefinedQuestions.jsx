import React, { useState } from 'react';
import { Eye, Plus, Info, Lightbulb, Search, Sparkles, BookOpen, Layers } from 'lucide-react';
import { FIXED_LEVEL_CONFIGS, MAX_QUESTIONS_PER_LEVEL } from '../../data/mockData';

export function PredefinedQuestions({
  questions,
  levels,
  classrooms,
  onPreviewQuestion,
  onAddToLevel,
  onOpenEditorForLevel,
}) {
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState('Semua'); // 'Semua' | '1' | '2' | '3' | '4' | '5'
  const [selectedLevelId, setSelectedLevelId] = useState(levels[0]?.id || '');
  const [addedToast, setAddedToast] = useState('');

  const predefined = questions.filter((q) => q.source === 'predefined');

  const filtered = predefined.filter((q) => {
    const matchLevel =
      levelFilter === 'Semua' || String(q.levelOrder) === String(levelFilter);
    const matchSearch =
      q.operation.toLowerCase().includes(search.toLowerCase()) ||
      q.category.toLowerCase().includes(search.toLowerCase()) ||
      q.instruction.toLowerCase().includes(search.toLowerCase());
    return matchLevel && matchSearch;
  });

  const handleAdd = (q) => {
    if (!selectedLevelId) return;
    const targetLvl = levels.find((l) => l.id === selectedLevelId);
    if (!targetLvl) return;

    if (targetLvl.questionIds.length >= MAX_QUESTIONS_PER_LEVEL) {
      alert(`Level "${targetLvl.name}" sudah mencapai batas maksimal ${MAX_QUESTIONS_PER_LEVEL} soal.`);
      return;
    }

    onAddToLevel(selectedLevelId, q.id);
    setAddedToast(`Salinan soal "${q.operation}" berhasil ditambahkan ke ${targetLvl.name}.`);
    setTimeout(() => setAddedToast(''), 3000);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-fredoka text-2xl sm:text-[32px] font-bold text-brand-text">
          Bank Soal Bawaan (Referensi Guru)
        </h1>
        <p className="text-sm text-brand-muted-strong mt-1">
          Koleksi soal cerita berstandar kurikulum MONSAKUN untuk Level 1 hingga Level 5. Gunakan sebagai contoh acuan penyusunan soal atau salin langsung ke kelas Anda.
        </p>
      </div>

      {/* Pedagogical Reference Banner */}
      <div className="p-4 rounded-xl bg-tint-blue border border-brand-blue/30 text-brand-blue-ink text-sm flex items-start gap-3">
        <BookOpen className="w-5 h-5 shrink-0 mt-0.5" />
        <div>
          <p className="font-bold">Panduan Acuan Pembuatan Soal</p>
          <p className="text-xs text-brand-blue-ink/90 mt-0.5">
            Soal-soal di bawah ini dikelompokkan berdasarkan tingkatan Level 1 hingga Level 5. Anda dapat mengklik tombol <strong>"Gunakan Format di Editor"</strong> untuk langsung memuat struktur soal ke form pembuatan soal mandiri.
          </p>
        </div>
      </div>

      {addedToast && (
        <div className="p-3.5 rounded-xl bg-tint-green border border-brand-green text-brand-green-ink text-sm font-semibold">
          ✓ {addedToast}
        </div>
      )}

      {/* Level Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setLevelFilter('Semua')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
            levelFilter === 'Semua'
              ? 'bg-brand-primary text-white shadow-sm'
              : 'bg-white border border-brand-border text-brand-muted-strong hover:text-brand-text'
          }`}
        >
          Semua Level
        </button>
        {FIXED_LEVEL_CONFIGS.map((cfg) => {
          const isActive = String(levelFilter) === String(cfg.order);
          return (
            <button
              key={cfg.order}
              type="button"
              onClick={() => setLevelFilter(String(cfg.order))}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                isActive
                  ? 'bg-brand-primary text-white shadow-sm'
                  : 'bg-white border border-brand-border text-brand-muted-strong hover:text-brand-text'
              }`}
            >
              {cfg.name} ({cfg.category.split(' ')[0]})
            </button>
          );
        })}
      </div>

      {/* Search & Direct Add Control */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-brand-border shadow-teacher-card">
        <div className="relative">
          <Search className="w-4 h-4 text-brand-muted-strong absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari rumus atau instruksi..."
            className="h-9 pl-9 pr-3 rounded-lg border border-brand-border text-sm w-full sm:w-64"
          />
        </div>

        <div className="flex items-center gap-2 text-sm flex-wrap">
          <span className="text-brand-muted-strong whitespace-nowrap text-xs font-semibold">
            Salin Cepat ke:
          </span>
          <select
            value={selectedLevelId}
            onChange={(e) => setSelectedLevelId(e.target.value)}
            className="h-9 px-3 rounded-lg border border-brand-border text-xs bg-white max-w-xs font-medium"
          >
            {levels.map((lvl) => {
              const cls = classrooms.find((c) => c.id === lvl.classroomId);
              const qCount = lvl.questionIds.length;
              return (
                <option key={lvl.id} value={lvl.id}>
                  {cls?.name} — {lvl.name} ({qCount}/{MAX_QUESTIONS_PER_LEVEL} soal)
                </option>
              );
            })}
          </select>
        </div>
      </div>

      {/* Questions List */}
      <div className="bg-white rounded-xl border border-brand-border overflow-hidden shadow-teacher-card">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-brand-border bg-brand-bg/70 text-xs font-semibold uppercase text-brand-muted-strong">
                <th className="py-3 px-4">Rumus & Level</th>
                <th className="py-3 px-4">Kategori & Konsep</th>
                <th className="py-3 px-4">Slot / Kartu</th>
                <th className="py-3 px-4">Petunjuk</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border">
              {filtered.map((q) => {
                const targetLvl = levels.find((l) => l.id === selectedLevelId);
                const isTargetFull = (targetLvl?.questionIds.length || 0) >= MAX_QUESTIONS_PER_LEVEL;

                return (
                  <tr key={q.id} className="hover:bg-tint-violet/30 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-brand-violet text-base tabular-nums">
                          {q.operation}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-tint-primary text-brand-primary-ink text-[11px] font-bold">
                          Level {q.levelOrder}
                        </span>
                      </div>
                      <p className="text-xs text-brand-muted-strong mt-0.5 line-clamp-1">
                        {q.instruction}
                      </p>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-brand-text text-xs">{q.category}</div>
                      <div className="text-[11px] text-brand-muted-strong">
                        {q.difficulty}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-xs tabular-nums">
                      <span className="font-bold text-brand-violet">{q.requiredSlots} slot susunan</span>
                      <p className="text-brand-muted-strong text-[11px]">{q.cards?.length || 0} kartu cerita</p>
                    </td>

                    <td className="py-3.5 px-4">
                      {q.hasHint ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-tint-yellow text-brand-yellow-ink text-xs font-semibold">
                          <Lightbulb className="w-3 h-3" />
                          Ada
                        </span>
                      ) : (
                        <span className="text-xs text-brand-muted-strong">Tidak ada</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5 justify-end">
                        <button
                          type="button"
                          onClick={() => onPreviewQuestion(q)}
                          className="h-8 px-2.5 rounded-lg border border-brand-border text-xs font-semibold text-brand-text inline-flex items-center gap-1 hover:bg-brand-bg"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Preview</span>
                        </button>

                        {onOpenEditorForLevel && (
                          <button
                            type="button"
                            onClick={() => {
                              const clsId = targetLvl ? targetLvl.classroomId : classrooms[0]?.id;
                              onOpenEditorForLevel(clsId, q.levelOrder, q);
                            }}
                            className="h-8 px-2.5 rounded-lg bg-tint-primary text-brand-primary-ink border border-brand-primary/30 text-xs font-semibold inline-flex items-center gap-1 hover:bg-brand-primary hover:text-white transition-colors"
                            title="Buka di editor sebagai format contoh"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Gunakan di Editor</span>
                          </button>
                        )}

                        <button
                          type="button"
                          disabled={isTargetFull}
                          onClick={() => handleAdd(q)}
                          className="h-8 px-2.5 rounded-lg bg-brand-primary text-white text-xs font-semibold inline-flex items-center gap-1 hover:bg-brand-primary-ink disabled:opacity-40 disabled:cursor-not-allowed"
                          title={isTargetFull ? 'Level tujuan sudah penuh (10 soal)' : 'Salin ke level kelas'}
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Salin</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
