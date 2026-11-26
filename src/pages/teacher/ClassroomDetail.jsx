import React, { useState } from 'react';
import {
  Copy,
  Check,
  Monitor,
  Search,
  Trash2,
  ArrowUp,
  ArrowDown,
  Plus,
  CheckCircle2,
  FileEdit,
  Eye,
} from 'lucide-react';
import { ProjectorModal } from '../../components/ProjectorModal';

const TABS = [
  { id: 'overview', label: 'Ringkasan' },
  { id: 'students', label: 'Siswa' },
  { id: 'levels', label: 'Level' },
  { id: 'progress', label: 'Progres' },
  { id: 'leaderboard', label: 'Papan Skor' },
];

export function ClassroomDetail({
  classroom,
  students,
  levels,
  questions,
  onRemoveStudent,
  onTogglePublishLevel,
  onOpenEditorForLevel,
  onDeleteQuestionFromLevel,
  onPreviewQuestion,
  onNavigate,
}) {
  const [activeTab, setActiveTab] = useState('overview');
  const [copied, setCopied] = useState(false);
  const [projectorOpen, setProjectorOpen] = useState(false);
  const [searchStudent, setSearchStudent] = useState('');

  const clsStudents = students.filter((s) => s.classroomId === classroom.id);
  const clsLevels = levels
    .filter((l) => l.classroomId === classroom.id)
    .sort((a, b) => a.order - b.order);

  const filteredStudents = clsStudents.filter((s) =>
    s.name.toLowerCase().includes(searchStudent.toLowerCase())
  );

  const rankedStudents = [...clsStudents].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.completedQuestionIds.length !== a.completedQuestionIds.length) {
      return b.completedQuestionIds.length - a.completedQuestionIds.length;
    }
    return a.totalAttempts - b.totalAttempts;
  });

  const handleCopyCode = () => {
    navigator.clipboard?.writeText(classroom.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-6">
      {/* Classroom Header Card (design.md E.4) */}
      <div className="bg-white rounded-2xl border border-brand-border shadow-teacher-card p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5 mb-1">
            <h1 className="font-fredoka text-2xl sm:text-3xl font-bold text-brand-text">
              {classroom.name}
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-tint-violet text-brand-primary-ink text-xs font-semibold">
              Kelas {classroom.grade} SD
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-tint-green text-brand-green-ink text-xs font-semibold">
              ● {classroom.status}
            </span>
          </div>
          <p className="text-sm text-brand-muted-strong">{classroom.description}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 bg-brand-bg p-3 rounded-xl border border-brand-border">
          <div className="px-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-muted-strong">
              Kode Kelas
            </p>
            <p className="font-mono text-xl font-bold tracking-[0.18em] text-brand-violet">
              {classroom.code}
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyCode}
            className="h-9 px-3 rounded-lg bg-white border border-brand-border text-xs font-semibold text-brand-text inline-flex items-center gap-1.5 hover:bg-tint-violet"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-brand-green-ink" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Disalin' : 'Salin'}</span>
          </button>
          <button
            type="button"
            onClick={() => setProjectorOpen(true)}
            className="h-9 px-3 rounded-lg bg-brand-primary text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-brand-primary-ink"
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>Mode Proyektor</span>
          </button>
        </div>
      </div>

      {/* Sub-navigation Tabs inside Classroom Detail (design.md E.1 & E.4) */}
      <div className="border-b border-brand-border flex items-center gap-1 overflow-x-auto">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
                isActive
                  ? 'border-brand-primary text-brand-primary-ink'
                  : 'border-transparent text-brand-muted-strong hover:text-brand-text'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: Overview */}
      {activeTab === 'overview' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-xl border border-brand-border p-4">
              <p className="text-xs font-medium text-brand-muted-strong">Total Siswa Terdaftar</p>
              <p className="font-fredoka text-2xl font-bold text-brand-text tabular-nums mt-1">
                {clsStudents.length}
              </p>
            </div>
            <div className="bg-white rounded-xl border border-brand-border p-4">
              <p className="text-xs font-medium text-brand-muted-strong">Level Dipublikasikan</p>
              <p className="font-fredoka text-2xl font-bold text-brand-text tabular-nums mt-1">
                {clsLevels.filter((l) => l.status === 'published').length} / {clsLevels.length}
              </p>
            </div>
            <div className="bg-white rounded-xl border border-brand-border p-4">
              <p className="text-xs font-medium text-brand-muted-strong">Total Soal Terpasang</p>
              <p className="font-fredoka text-2xl font-bold text-brand-text tabular-nums mt-1">
                {clsLevels.reduce((acc, l) => acc + l.questionIds.length, 0)}
              </p>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-brand-border p-5">
            <h2 className="font-fredoka text-lg font-semibold text-brand-text mb-3">
              Daftar Level di Kelas Ini
            </h2>
            <div className="divide-y divide-brand-border">
              {clsLevels.map((lvl) => (
                <div key={lvl.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-brand-text">
                      #{lvl.order} {lvl.name}
                    </p>
                    <p className="text-xs text-brand-muted-strong">
                      {lvl.questionIds.length} soal terpasang
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      lvl.status === 'published'
                        ? 'bg-tint-green text-brand-green-ink'
                        : 'bg-tint-yellow text-brand-yellow-ink'
                    }`}
                  >
                    {lvl.status === 'published' ? '✓ Published' : 'Draft'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Students */}
      {activeTab === 'students' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="relative max-w-xs w-full">
              <Search className="w-4 h-4 text-brand-muted-strong absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchStudent}
                onChange={(e) => setSearchStudent(e.target.value)}
                placeholder="Cari nama siswa..."
                className="w-full h-10 pl-9 pr-3 rounded-[10px] border border-brand-border bg-white text-sm"
              />
            </div>
          </div>

          <div className="bg-white rounded-xl border border-brand-border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-brand-border bg-brand-bg/70 text-xs font-semibold uppercase text-brand-muted-strong">
                    <th className="py-3 px-4">Nama Siswa</th>
                    <th className="py-3 px-4">Bergabung</th>
                    <th className="py-3 px-4">Poin</th>
                    <th className="py-3 px-4">Soal Selesai</th>
                    <th className="py-3 px-4">Aktivitas Terakhir</th>
                    <th className="py-3 px-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border">
                  {filteredStudents.map((stu) => (
                    <tr key={stu.id} className="hover:bg-tint-violet/30">
                      <td className="py-3 px-4 font-semibold text-brand-text">{stu.name}</td>
                      <td className="py-3 px-4 text-brand-muted-strong">{stu.joinedAt}</td>
                      <td className="py-3 px-4 font-semibold tabular-nums">{stu.points}</td>
                      <td className="py-3 px-4 tabular-nums">{stu.completedQuestionIds.length}</td>
                      <td className="py-3 px-4 text-brand-muted-strong">{stu.lastActivity}</td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => onRemoveStudent(stu.id)}
                          className="inline-flex items-center gap-1 px-2.5 h-8 rounded-lg border border-brand-coral-ink text-brand-coral-ink text-xs font-semibold hover:bg-tint-coral"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Keluarkan</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Levels Management (Level 1 - 5 Pasti) */}
      {activeTab === 'levels' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-tint-primary/40 border border-brand-primary/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm">
            <div>
              <p className="font-bold text-brand-primary-ink">
                Struktur Level Pasti (Level 1 – Level 5)
              </p>
              <p className="text-xs text-brand-muted-strong mt-0.5">
                Setiap level memiliki konsep matematika dan jumlah slot kartu tetap berstandar MONSAKUN. Tiap level maksimal menampung 10 soal.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenEditorForLevel && onOpenEditorForLevel(classroom.id, 1)}
              className="h-9 px-4 rounded-[10px] bg-brand-primary text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-brand-primary-ink shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Buka Editor Soal</span>
            </button>
          </div>

          <div className="space-y-3">
            {clsLevels.map((lvl) => {
              const qCount = lvl.questionIds.length;
              const isFull = qCount >= 10;

              return (
                <div
                  key={lvl.id}
                  className="bg-white rounded-xl border border-brand-border p-4 shadow-teacher-card space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="w-10 h-10 rounded-xl bg-tint-violet text-brand-primary-ink font-fredoka font-bold text-lg flex items-center justify-center shrink-0">
                        {lvl.order}
                      </span>

                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-fredoka font-bold text-lg text-brand-text">
                            {lvl.name}: {lvl.category}
                          </h3>
                          <span className="text-xs font-semibold px-2 py-0.5 rounded bg-brand-bg text-brand-muted-strong border border-brand-border">
                            {lvl.requiredSlots || (lvl.order === 5 ? 4 : 3)} Slot Kartu Cerita
                          </span>
                        </div>
                        <p className="text-xs text-brand-muted-strong mt-0.5">
                          {lvl.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 flex-wrap self-end sm:self-center">
                      {/* Quota Indicator */}
                      <div className="text-right">
                        <div className="flex items-center gap-1.5 justify-end">
                          <span className="text-xs text-brand-muted-strong">Kapasitas:</span>
                          <span className={`text-xs font-mono font-bold ${isFull ? 'text-brand-coral-ink' : 'text-brand-text'}`}>
                            {qCount}/10 Soal
                          </span>
                        </div>
                        <div className="w-24 h-1.5 rounded-full bg-brand-border overflow-hidden mt-1">
                          <div
                            className={`h-full rounded-full transition-all ${
                              isFull
                                ? 'bg-brand-coral-ink'
                                : qCount >= 7
                                ? 'bg-brand-yellow-ink'
                                : 'bg-brand-primary'
                            }`}
                            style={{ width: `${Math.min(100, (qCount / 10) * 100)}%` }}
                          />
                        </div>
                      </div>

                      {/* Add Question Button */}
                      <button
                        type="button"
                        disabled={isFull}
                        onClick={() => onOpenEditorForLevel && onOpenEditorForLevel(classroom.id, lvl.order)}
                        title={isFull ? 'Kapasitas maksimal 10 soal tercapai' : 'Tambah soal ke level ini'}
                        className="h-9 px-3 rounded-lg bg-tint-primary text-brand-primary-ink text-xs font-semibold inline-flex items-center gap-1 hover:bg-brand-primary hover:text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed border border-brand-primary/30"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>+ Tambah Soal</span>
                      </button>

                      {/* Publish / Draft Status Toggle */}
                      <button
                        type="button"
                        disabled={lvl.questionIds.length === 0 && lvl.status === 'draft'}
                        onClick={() => onTogglePublishLevel(lvl.id)}
                        title={
                          lvl.questionIds.length === 0
                            ? 'Tambahkan minimal 1 soal untuk mempublikasikan level'
                            : ''
                        }
                        className={`h-9 px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 border transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
                          lvl.status === 'published'
                            ? 'bg-tint-green border-brand-green text-brand-green-ink'
                            : 'bg-tint-yellow border-brand-yellow text-brand-yellow-ink'
                        }`}
                      >
                        {lvl.status === 'published' ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Published</span>
                          </>
                        ) : (
                          <>
                            <FileEdit className="w-3.5 h-3.5" />
                            <span>Draft</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Questions inside this level */}
                  {lvl.questionIds.length > 0 ? (
                    <div className="pl-0 sm:pl-12 pt-2 border-t border-brand-border space-y-1.5">
                      {lvl.questionIds.map((qId, qIdx) => {
                        const q = questions.find((item) => item.id === qId);
                        if (!q) return null;
                        return (
                          <div
                            key={qId}
                            className="flex items-center justify-between gap-2 py-2 px-3 rounded-lg bg-brand-bg/70 text-xs"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="font-bold text-brand-muted-strong">{qIdx + 1}.</span>
                              <span className="font-mono font-bold text-brand-violet tabular-nums text-sm">
                                {q.operation}
                              </span>
                              <span className="text-brand-text truncate hidden md:inline">{q.instruction}</span>
                              <span className="px-2 py-0.5 rounded-full bg-white border border-brand-border text-[11px] font-semibold shrink-0">
                                {q.source === 'predefined' ? 'Soal Bawaan' : 'Soal Mandiri'}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => onPreviewQuestion(q)}
                                className="inline-flex items-center gap-1 text-brand-primary-ink font-semibold hover:underline"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>Preview</span>
                              </button>
                              {onDeleteQuestionFromLevel && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (window.confirm(`Hapus soal "${q.operation}" dari ${lvl.name}?`)) {
                                      onDeleteQuestionFromLevel(lvl.id, q.id);
                                    }
                                  }}
                                  className="text-brand-coral-ink hover:underline p-1"
                                  title="Hapus soal dari level ini"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-xs text-brand-muted-strong italic pl-0 sm:pl-12 pt-1">
                      Belum ada soal di level ini. Klik "+ Tambah Soal" untuk membuat soal baru.
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: Progress Matrix (design.md E.10) */}
      {activeTab === 'progress' && (
        <div className="bg-white rounded-xl border border-brand-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-brand-border bg-brand-bg/70 text-xs font-semibold uppercase text-brand-muted-strong">
                  <th className="py-3 px-4">Siswa</th>
                  {clsLevels
                    .filter((l) => l.status === 'published')
                    .map((lvl) => (
                      <th key={lvl.id} className="py-3 px-4">
                        Level {lvl.order}
                      </th>
                    ))}
                  <th className="py-3 px-4 text-right">Total Poin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border">
                {clsStudents.map((stu) => (
                  <tr key={stu.id} className="hover:bg-tint-violet/30">
                    <td className="py-3 px-4 font-semibold text-brand-text">{stu.name}</td>
                    {clsLevels
                      .filter((l) => l.status === 'published')
                      .map((lvl) => {
                        const done = lvl.questionIds.filter((id) =>
                          stu.completedQuestionIds.includes(id)
                        ).length;
                        const total = lvl.questionIds.length;
                        const pct = Math.round((done / Math.max(1, total)) * 100);
                        return (
                          <td key={lvl.id} className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <div className="w-16 h-2 rounded-full bg-brand-disabled overflow-hidden">
                                <div
                                  className={`h-full rounded-full ${
                                    done === total && total > 0 ? 'bg-brand-green' : 'bg-brand-blue'
                                  }`}
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                              <span className="text-xs font-semibold tabular-nums text-brand-text">
                                {done}/{total}
                              </span>
                            </div>
                          </td>
                        );
                      })}
                    <td className="py-3 px-4 text-right font-bold tabular-nums text-brand-primary-ink">
                      {stu.points}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: Leaderboard Table (design.md E.11 — plain data table, NO podium) */}
      {activeTab === 'leaderboard' && (
        <div className="space-y-3">
          <div className="bg-white rounded-xl border border-brand-border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-brand-border bg-brand-bg/70 text-xs font-semibold uppercase text-brand-muted-strong">
                    <th className="py-3 px-4 w-20">Peringkat</th>
                    <th className="py-3 px-4">Nama Siswa</th>
                    <th className="py-3 px-4">Total Poin</th>
                    <th className="py-3 px-4">Soal Selesai</th>
                    <th className="py-3 px-4">Total Percobaan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border">
                  {rankedStudents.map((stu, idx) => (
                    <tr key={stu.id} className="hover:bg-tint-violet/30">
                      <td className="py-3 px-4 font-bold tabular-nums">#{idx + 1}</td>
                      <td className="py-3 px-4 font-semibold text-brand-text">{stu.name}</td>
                      <td className="py-3 px-4 font-bold tabular-nums text-brand-primary-ink">
                        {stu.points}
                      </td>
                      <td className="py-3 px-4 tabular-nums">{stu.completedQuestionIds.length}</td>
                      <td className="py-3 px-4 tabular-nums text-brand-muted-strong">
                        {stu.totalAttempts}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <p className="text-xs text-brand-muted-strong">
            Aturan peringkat: Total skor terbaik tertinggi → Jumlah soal selesai terbanyak → Jumlah percobaan lebih sedikit.
          </p>
        </div>
      )}

      {projectorOpen && (
        <ProjectorModal classroom={classroom} onClose={() => setProjectorOpen(false)} />
      )}
    </div>
  );
}
