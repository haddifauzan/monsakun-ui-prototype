import React, { useState } from 'react';
import { School, Users, Layers, FileText, Plus, Copy, Check, ArrowRight, BookOpen } from 'lucide-react';

export function TeacherDashboard({
  classrooms,
  students,
  levels,
  questions,
  onOpenClassroom,
  onNavigate,
}) {
  const [copiedId, setCopiedId] = useState(null);

  const publishedLevelsCount = levels.filter((l) => l.status === 'published').length;
  const customQuestionsCount = questions.filter((q) => q.source === 'custom').length;

  const stats = [
    { label: 'Total Kelas', value: classrooms.length, icon: School, tint: 'bg-tint-primary text-brand-primary-ink' },
    { label: 'Siswa Aktif', value: students.length, icon: Users, tint: 'bg-tint-blue text-brand-blue-ink' },
    { label: 'Level Dipublikasikan', value: publishedLevelsCount, icon: Layers, tint: 'bg-tint-green text-brand-green-ink' },
    { label: 'Soal Mandiri', value: customQuestionsCount, icon: FileText, tint: 'bg-tint-yellow text-brand-yellow-ink' },
  ];

  const handleCopy = (e, cls) => {
    e.stopPropagation();
    navigator.clipboard?.writeText(cls.code);
    setCopiedId(cls.id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-fredoka text-2xl sm:text-[32px] font-bold text-brand-text leading-tight">
            Dashboard Guru
          </h1>
          <p className="text-sm text-brand-muted-strong mt-1">
            Ringkasan kelas, siswa, dan materi MONSAKUN milikmu.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('teacher-predefined')}
            className="h-10 px-4 rounded-[10px] bg-white border border-brand-primary text-brand-primary-ink font-medium text-sm inline-flex items-center gap-2 hover:bg-tint-primary/40"
          >
            <BookOpen className="w-4 h-4" />
            <span>Lihat Soal Bawaan</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('teacher-classrooms')}
            className="h-10 px-4 rounded-[10px] bg-brand-primary text-white font-medium text-sm inline-flex items-center gap-2 hover:bg-brand-primary-ink"
          >
            <Plus className="w-4 h-4" />
            <span>Kelola Kelas</span>
          </button>
        </div>
      </div>

      {/* Stat Cards (calm, no analytics charts) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((st) => {
          const Icon = st.icon;
          return (
            <div
              key={st.label}
              className="bg-white rounded-xl border border-brand-border shadow-teacher-card p-4 flex items-center gap-3.5"
            >
              <span className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${st.tint}`}>
                <Icon className="w-5 h-5" />
              </span>
              <div>
                <p className="text-xs font-medium text-brand-muted-strong">{st.label}</p>
                <p className="font-fredoka text-2xl font-bold text-brand-text tabular-nums leading-tight mt-0.5">
                  {st.value}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* My Classrooms Card List */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-fredoka text-xl font-semibold text-brand-text">Kelas Saya</h2>
          <button
            type="button"
            onClick={() => onNavigate('teacher-classrooms')}
            className="text-sm font-medium text-brand-primary-ink hover:underline"
          >
            Lihat semua kelas
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {classrooms.map((cls) => {
            const clsStudents = students.filter((s) => s.classroomId === cls.id);
            const clsLevels = levels.filter((l) => l.classroomId === cls.id);
            const pubLevels = clsLevels.filter((l) => l.status === 'published');

            return (
              <div
                key={cls.id}
                onClick={() => onOpenClassroom(cls.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && onOpenClassroom(cls.id)}
                className="bg-white rounded-xl border border-brand-border shadow-teacher-card p-5 hover:border-brand-primary transition-colors cursor-pointer flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-fredoka text-lg font-semibold text-brand-text">{cls.name}</h3>
                        <span className="px-2.5 py-0.5 rounded-full bg-tint-violet text-brand-primary-ink text-xs font-semibold">
                          Kelas {cls.grade}
                        </span>
                      </div>
                      <p className="text-sm text-brand-muted-strong mt-1 line-clamp-2">
                        {cls.description}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => handleCopy(e, cls)}
                      title="Salin kode kelas"
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-brand-bg border border-brand-border text-xs font-mono font-bold text-brand-text hover:bg-tint-violet shrink-0"
                    >
                      <span>{cls.code}</span>
                      {copiedId === cls.id ? (
                        <Check className="w-3.5 h-3.5 text-brand-green-ink" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-brand-muted-strong" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="pt-3 border-t border-brand-border flex items-center justify-between text-xs text-brand-muted-strong">
                  <div className="flex items-center gap-4">
                    <span>
                      <strong className="text-brand-text tabular-nums">{clsStudents.length}</strong> siswa
                    </span>
                    <span>
                      <strong className="text-brand-text tabular-nums">
                        {pubLevels.length}/{clsLevels.length}
                      </strong>{' '}
                      level aktif
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 font-semibold text-brand-primary-ink">
                    <span>Buka</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
