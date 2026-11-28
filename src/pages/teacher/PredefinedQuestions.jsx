import React, { useState } from 'react';
import { Eye, Lightbulb, Search, BookOpen } from 'lucide-react';
import { FIXED_LEVEL_CONFIGS } from '../../data/mockData';

export function PredefinedQuestions({ questions, onPreviewQuestion }) {
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState('Semua');

  const predefined = questions.filter((q) => q.source === 'predefined');

  const filtered = predefined.filter((q) => {
    const matchLevel =
      levelFilter === 'Semua' || String(q.levelOrder) === String(levelFilter);
    const matchSearch =
      q.operation.toLowerCase().includes(search.toLowerCase()) ||
      q.instruction.toLowerCase().includes(search.toLowerCase());
    return matchLevel && matchSearch;
  });

  const activeLevelConfig =
    levelFilter !== 'Semua'
      ? FIXED_LEVEL_CONFIGS.find((c) => String(c.order) === String(levelFilter))
      : null;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-fredoka text-2xl sm:text-[32px] font-bold text-brand-text">
          Bank Soal (Referensi Guru)
        </h1>
        <p className="text-sm text-brand-muted-strong mt-1">
          Koleksi contoh soal cerita berstandar MONSAKUN untuk Level 1 hingga Level 5 sebagai acuan penyusunan soal di kelas Anda.
        </p>
      </div>

      {/* Pedagogical Reference Banner */}
      <div className="p-4 rounded-xl bg-tint-blue border border-brand-blue/30 text-brand-blue-ink text-sm flex items-start gap-3">
        <BookOpen className="w-5 h-5 shrink-0 mt-0.5" />
        <div>
          <p className="font-bold">Panduan Acuan Pembuatan Soal</p>
          <p className="text-xs text-brand-blue-ink/90 mt-0.5">
            Soal-soal di bawah ini dikelompokkan berdasarkan tingkatan Level 1 hingga Level 5. Klik <strong>Preview</strong> untuk melihat tampilan siswa dan kunci jawabannya, lalu buat soal Anda melalui menu <strong>Kelas › Level &amp; Soal</strong>.
          </p>
        </div>
      </div>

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
              {cfg.name}
            </button>
          );
        })}
      </div>

      {activeLevelConfig && (
        <div className="p-3.5 rounded-xl bg-white border border-brand-border text-xs text-brand-muted-strong">
          <strong className="text-brand-text">{activeLevelConfig.name}:</strong>{' '}
          {activeLevelConfig.description}
        </div>
      )}

      {/* Search Control */}
      <div className="bg-white p-4 rounded-xl border border-brand-border shadow-teacher-card">
        <div className="relative max-w-sm">
          <Search className="w-4 h-4 text-brand-muted-strong absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari rumus atau instruksi..."
            className="h-9 pl-9 pr-3 rounded-lg border border-brand-border text-sm w-full"
          />
        </div>
      </div>

      {/* Questions List */}
      <div className="bg-white rounded-xl border border-brand-border overflow-hidden shadow-teacher-card">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-brand-border bg-brand-bg/70 text-xs font-semibold uppercase text-brand-muted-strong">
                <th className="py-3 px-4">Rumus &amp; Level</th>
                <th className="py-3 px-4">Slot / Opsi Kartu</th>
                <th className="py-3 px-4">Petunjuk</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border">
              {filtered.map((q) => (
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

                  <td className="py-3.5 px-4 text-xs tabular-nums">
                    <span className="font-bold text-brand-violet">{q.requiredSlots} slot susunan</span>
                    <p className="text-brand-muted-strong text-[11px]">{q.cards?.length || 0} opsi kartu</p>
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
                    <button
                      type="button"
                      onClick={() => onPreviewQuestion(q)}
                      className="h-8 px-3 rounded-lg border border-brand-border text-xs font-semibold text-brand-text inline-flex items-center gap-1.5 hover:bg-brand-bg"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Preview</span>
                    </button>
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
