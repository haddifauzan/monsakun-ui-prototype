import React, { useState } from 'react';
import { Eye, Plus, Info, Lightbulb, Search } from 'lucide-react';

export function PredefinedQuestions({ questions, levels, classrooms, onPreviewQuestion, onAddToLevel }) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Semua');
  const [selectedLevelId, setSelectedLevelId] = useState(levels[0]?.id || '');
  const [addedToast, setAddedToast] = useState('');

  const predefined = questions.filter((q) => q.source === 'predefined');
  const categories = ['Semua', ...new Set(predefined.map((q) => q.category))];

  const filtered = predefined.filter((q) => {
    const matchCat = categoryFilter === 'Semua' || q.category === categoryFilter;
    const matchSearch =
      q.operation.toLowerCase().includes(search.toLowerCase()) ||
      q.category.toLowerCase().includes(search.toLowerCase()) ||
      q.instruction.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const handleAdd = (q) => {
    if (!selectedLevelId) return;
    onAddToLevel(selectedLevelId, q.id);
    const targetLvl = levels.find((l) => l.id === selectedLevelId);
    setAddedToast(`Salinan soal "${q.operation}" ditambahkan ke ${targetLvl?.name}.`);
    setTimeout(() => setAddedToast(''), 2500);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-fredoka text-2xl sm:text-[32px] font-bold text-brand-text">
          Soal Bawaan (Default)
        </h1>
        <p className="text-sm text-brand-muted-strong mt-1">
          Kumpulan soal matematika SD dari kurikulum bawaan yang siap digunakan di kelasmu.
        </p>
      </div>

      {/* Read-only banner (design.md E.7) */}
      <div className="p-3.5 rounded-xl bg-tint-blue border border-brand-blue/30 text-brand-blue-ink text-sm flex items-start gap-2.5">
        <Info className="w-4 h-4 shrink-0 mt-0.5" />
        <span>
          Soal bawaan tidak bisa diubah langsung. Menambahkannya ke level akan membuat salinan milikmu sendiri.
        </span>
      </div>

      {addedToast && (
        <div className="p-3 rounded-xl bg-tint-green border border-brand-green text-brand-green-ink text-sm font-semibold">
          ✓ {addedToast}
        </div>
      )}

      {/* Filter & Target Level Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-brand-border">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-brand-muted-strong absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari operasi atau kategori..."
              className="h-9 pl-9 pr-3 rounded-lg border border-brand-border text-sm w-56"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-9 px-3 rounded-lg border border-brand-border text-sm bg-white"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                Kategori: {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2 text-sm">
          <span className="text-brand-muted-strong whitespace-nowrap">Tambahkan ke:</span>
          <select
            value={selectedLevelId}
            onChange={(e) => setSelectedLevelId(e.target.value)}
            className="h-9 px-3 rounded-lg border border-brand-border text-sm bg-white max-w-xs"
          >
            {levels.map((lvl) => {
              const cls = classrooms.find((c) => c.id === lvl.classroomId);
              return (
                <option key={lvl.id} value={lvl.id}>
                  {cls?.name} — {lvl.name}
                </option>
              );
            })}
          </select>
        </div>
      </div>

      {/* Questions Table */}
      <div className="bg-white rounded-xl border border-brand-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-brand-border bg-brand-bg/70 text-xs font-semibold uppercase text-brand-muted-strong">
                <th className="py-3 px-4">Rumus</th>
                <th className="py-3 px-4">Kategori & Tingkat</th>
                <th className="py-3 px-4">Slot / Kartu</th>
                <th className="py-3 px-4">Petunjuk</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border">
              {filtered.map((q) => (
                <tr key={q.id} className="hover:bg-tint-violet/30">
                  <td className="py-3 px-4 font-mono font-bold text-brand-violet tabular-nums">
                    {q.operation}
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-medium text-brand-text">{q.category}</div>
                    <div className="text-xs text-brand-muted-strong">
                      Kelas {q.grade} • {q.difficulty}
                    </div>
                  </td>
                  <td className="py-3 px-4 tabular-nums">
                    {q.requiredSlots} slot • {q.cards.length} kartu
                  </td>
                  <td className="py-3 px-4">
                    {q.hasHint ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-tint-yellow text-brand-yellow-ink text-xs font-semibold">
                        <Lightbulb className="w-3 h-3" />
                        Ada
                      </span>
                    ) : (
                      <span className="text-xs text-brand-muted-strong">Tidak ada</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onPreviewQuestion(q)}
                        className="h-8 px-3 rounded-lg border border-brand-border text-xs font-semibold text-brand-text inline-flex items-center gap-1 hover:bg-brand-bg"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Preview</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAdd(q)}
                        className="h-8 px-3 rounded-lg bg-brand-primary text-white text-xs font-semibold inline-flex items-center gap-1 hover:bg-brand-primary-ink"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Tambah ke Level</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
