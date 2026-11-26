import React, { useState } from 'react';
import { Plus, Copy, Check, X, ArrowRight } from 'lucide-react';

export function TeacherClassrooms({ classrooms, students, levels, onCreateClassroom, onOpenClassroom }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [grade, setGrade] = useState(4);
  const [description, setDescription] = useState('');
  const [copiedId, setCopiedId] = useState(null);

  const handleCopy = (code, id) => {
    navigator.clipboard?.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onCreateClassroom({ name: name.trim(), grade, description: description.trim() });
    setName('');
    setGrade(4);
    setDescription('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-fredoka text-2xl sm:text-[32px] font-bold text-brand-text">
            Manajemen Kelas
          </h1>
          <p className="text-sm text-brand-muted-strong mt-1">
            Buat kelas baru, bagikan kode kelas, dan atur level belajar untuk siswa.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="h-10 px-4 rounded-[10px] bg-brand-primary text-white font-medium text-sm inline-flex items-center gap-2 hover:bg-brand-primary-ink self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Buat Kelas Baru</span>
        </button>
      </div>

      {/* Data Table (design.md F.6) */}
      <div className="bg-white rounded-xl border border-brand-border shadow-teacher-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-brand-border bg-brand-bg/70 text-xs font-semibold uppercase tracking-wider text-brand-muted-strong">
                <th className="py-3 px-4">Nama Kelas</th>
                <th className="py-3 px-4">Tingkat</th>
                <th className="py-3 px-4">Kode Kelas</th>
                <th className="py-3 px-4">Siswa</th>
                <th className="py-3 px-4">Level (Aktif/Total)</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border">
              {classrooms.map((cls) => {
                const stuCount = students.filter((s) => s.classroomId === cls.id).length;
                const clsLvls = levels.filter((l) => l.classroomId === cls.id);
                const pubCount = clsLvls.filter((l) => l.status === 'published').length;

                return (
                  <tr key={cls.id} className="hover:bg-tint-violet/40 transition-colors">
                    <td className="py-3 px-4 font-semibold text-brand-text">
                      <div>{cls.name}</div>
                      <div className="text-xs font-normal text-brand-muted-strong truncate max-w-xs">
                        {cls.description}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2.5 py-0.5 rounded-full bg-tint-violet text-brand-primary-ink text-xs font-semibold">
                        Kelas {cls.grade}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => handleCopy(cls.code, cls.id)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-brand-bg border border-brand-border font-mono font-bold text-xs text-brand-text hover:bg-tint-primary/40"
                      >
                        <span>{cls.code}</span>
                        {copiedId === cls.id ? (
                          <Check className="w-3.5 h-3.5 text-brand-green-ink" />
                        ) : (
                          <Copy className="w-3.5 h-3.5 text-brand-muted-strong" />
                        )}
                      </button>
                    </td>
                    <td className="py-3 px-4 tabular-nums">{stuCount}</td>
                    <td className="py-3 px-4 tabular-nums">
                      {pubCount}/{clsLvls.length}
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-tint-green text-brand-green-ink text-xs font-semibold">
                        ● {cls.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => onOpenClassroom(cls.id)}
                        className="inline-flex items-center gap-1 px-3 h-8 rounded-lg border border-brand-primary text-brand-primary-ink text-xs font-semibold hover:bg-tint-primary/50"
                      >
                        <span>Detail</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Classroom Modal (design.md E.3) */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[rgba(51,51,68,0.55)]"
          role="dialog"
          aria-modal="true"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-lg bg-white rounded-2xl border border-brand-border p-6 shadow-xl animate-pop-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-fredoka text-xl font-bold text-brand-text">Buat Kelas Baru</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-brand-bg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-brand-text mb-1">Nama Kelas</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Kelas 4C"
                  className="w-full h-10 px-3 rounded-[10px] border border-brand-border text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-brand-text mb-1.5">
                  Tingkat Kelas SD
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[4, 5, 6].map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGrade(g)}
                      className={`h-10 rounded-[10px] border text-sm font-semibold transition-colors ${
                        grade === g
                          ? 'bg-brand-primary text-white border-brand-primary'
                          : 'bg-white text-brand-text border-brand-border hover:bg-brand-bg'
                      }`}
                    >
                      Kelas {g}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-brand-text mb-1">
                  Deskripsi Singkat (Opsional)
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Contoh: Latihan soal cerita semester ganjil"
                  className="w-full p-3 rounded-[10px] border border-brand-border text-sm"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-10 px-4 rounded-[10px] border border-brand-border text-sm font-medium text-brand-text hover:bg-brand-bg"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="h-10 px-5 rounded-[10px] bg-brand-primary text-white text-sm font-semibold hover:bg-brand-primary-ink"
                >
                  Simpan & Buat Kode
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
