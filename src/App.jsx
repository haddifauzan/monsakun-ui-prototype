import React, { useState } from 'react';
import { X, ChevronDown, ChevronUp, KeyRound } from 'lucide-react';
import {
  INITIAL_CLASSROOMS,
  INITIAL_LEVELS,
  INITIAL_QUESTIONS,
  INITIAL_STUDENTS,
  FIXED_LEVEL_CONFIGS,
  MIN_QUESTIONS_PER_LEVEL,
  MAX_QUESTIONS_PER_LEVEL,
  REQUIRED_SLOTS,
} from './data/mockData';
import { registerCustomAnswerKey, getTeacherAnswerKey } from './api/mockApi';

import { LandingPage } from './pages/LandingPage';
import { StudentShell } from './components/StudentShell';
import { TeacherShell } from './components/TeacherShell';
import { PlayBoard } from './components/PlayBoard';

import { JoinPage } from './pages/student/JoinPage';
import { StudentDashboard } from './pages/student/StudentDashboard';
import { StudentLevels } from './pages/student/StudentLevels';
import { StudentPlay } from './pages/student/StudentPlay';
import { StudentProgress } from './pages/student/StudentProgress';
import { StudentLeaderboard } from './pages/student/StudentLeaderboard';

import { TeacherLogin } from './pages/teacher/TeacherLogin';
import { TeacherDashboard } from './pages/teacher/TeacherDashboard';
import { TeacherClassrooms } from './pages/teacher/TeacherClassrooms';
import { ClassroomDetail } from './pages/teacher/ClassroomDetail';
import { PredefinedQuestions } from './pages/teacher/PredefinedQuestions';
import { QuestionEditor } from './pages/teacher/QuestionEditor';

export default function App() {
  const [route, setRoute] = useState('landing');
  const [classrooms, setClassrooms] = useState(INITIAL_CLASSROOMS);
  const [levels, setLevels] = useState(INITIAL_LEVELS);
  const [questions, setQuestions] = useState(INITIAL_QUESTIONS);
  const [students, setStudents] = useState(INITIAL_STUDENTS);

  // Active session states
  const [activeStudentId, setActiveStudentId] = useState('stu-1'); // Default Salsa for quick prototype exploration
  const [activeQuestionId, setActiveQuestionId] = useState('q-1c');
  const [selectedClassroomId, setSelectedClassroomId] = useState('cls-a');
  const [classroomDetailTab, setClassroomDetailTab] = useState('overview');
  const [editorClassroomId, setEditorClassroomId] = useState('cls-a');
  const [editorLevelOrder, setEditorLevelOrder] = useState(1);
  const [editorTemplateQuestion, setEditorTemplateQuestion] = useState(null);

  // Teacher Question Preview Modal
  const [previewQuestion, setPreviewQuestion] = useState(null);
  const [showAnswerKey, setShowAnswerKey] = useState(false);

  const activeStudent = students.find((s) => s.id === activeStudentId) || null;
  const activeClassroom = activeStudent
    ? classrooms.find((c) => c.id === activeStudent.classroomId)
    : null;

  // --- Student Actions ---
  const handleStudentJoin = ({ classroom, name }) => {
    const existing = students.find(
      (s) => s.classroomId === classroom.id && s.name.toLowerCase() === name.toLowerCase()
    );
    if (existing) {
      setActiveStudentId(existing.id);
    } else {
      const newStu = {
        id: `stu-${Date.now()}`,
        classroomId: classroom.id,
        name,
        joinedAt: 'Hari ini',
        points: 0,
        completedQuestionIds: [],
        attemptedQuestionIds: [],
        totalAttempts: 0,
        lastActivity: 'Baru saja',
        history: [],
      };
      setStudents((prev) => [...prev, newStu]);
      setActiveStudentId(newStu.id);
    }
    setRoute('student-dashboard');
  };

  const handleLeaveClassroom = () => {
    setActiveStudentId(null);
    setRoute('join');
  };

  const handlePlayQuestion = (qId) => {
    setActiveQuestionId(qId);
    setRoute('student-play');
  };

  const handleAttemptRecorded = ({ questionId, isCorrect, scoreAwarded, hintViewed }) => {
    if (!activeStudent) return { levelUnlocked: false };

    const q = questions.find((item) => item.id === questionId);
    const parentLevel = levels.find(
      (l) => l.classroomId === activeStudent.classroomId && l.questionIds.includes(questionId)
    );
    const qIdx = parentLevel ? parentLevel.questionIds.indexOf(questionId) + 1 : 1;

    const alreadyDone = activeStudent.completedQuestionIds.includes(questionId);
    const nextCompleted =
      isCorrect && !alreadyDone
        ? [...activeStudent.completedQuestionIds, questionId]
        : activeStudent.completedQuestionIds;

    // Check if this completion finishes the level
    let levelUnlocked = false;
    if (isCorrect && !alreadyDone && parentLevel) {
      const allInLvlDone = parentLevel.questionIds.every((id) => nextCompleted.includes(id));
      if (allInLvlDone) {
        const nextLvl = levels.find(
          (l) =>
            l.classroomId === activeStudent.classroomId &&
            l.status === 'published' &&
            l.order === parentLevel.order + 1
        );
        if (nextLvl) levelUnlocked = true;
      }
    }

    const historyEntry = {
      id: `att-${Date.now()}`,
      questionId,
      label: `Level ${parentLevel?.order || 1} • Soal ${qIdx} (${q?.operation || ''})`,
      isCorrect,
      score: scoreAwarded,
      time: 'Baru saja',
      hintViewed,
    };

    setStudents((prev) =>
      prev.map((s) => {
        if (s.id !== activeStudent.id) return s;
        return {
          ...s,
          points: s.points + scoreAwarded,
          completedQuestionIds: nextCompleted,
          attemptedQuestionIds: s.attemptedQuestionIds.includes(questionId)
            ? s.attemptedQuestionIds
            : [...s.attemptedQuestionIds, questionId],
          totalAttempts: s.totalAttempts + 1,
          lastActivity: 'Baru saja',
          history: [historyEntry, ...s.history],
        };
      })
    );

    return { levelUnlocked };
  };

  const handleNextQuestion = () => {
    if (!activeClassroom) return;
    const pubLevels = levels
      .filter((l) => l.classroomId === activeClassroom.id && l.status === 'published')
      .sort((a, b) => a.order - b.order);

    const allQIds = pubLevels.flatMap((l) => l.questionIds);
    const currIdx = allQIds.indexOf(activeQuestionId);
    if (currIdx >= 0 && currIdx + 1 < allQIds.length) {
      setActiveQuestionId(allQIds[currIdx + 1]);
    } else {
      setRoute('student-levels');
    }
  };

  // --- Teacher Actions ---
  const handleCreateClassroom = ({ name, description }) => {
    const randCode =
      'MTK' + Math.random().toString(36).substring(2, 5).toUpperCase();
    const newCls = {
      id: `cls-${Date.now()}`,
      name,
      code: randCode,
      description: description || 'Kelas Penalaran Matematika MONSAKUN',
      teacherName: 'Bu Ratna',
      status: 'Aktif',
    };
    setClassrooms((prev) => [...prev, newCls]);
    setSelectedClassroomId(newCls.id);
    setClassroomDetailTab('levels');
    setRoute('teacher-classroom-detail');
  };

  const handleRemoveStudent = (studentId) => {
    setStudents((prev) => prev.filter((s) => s.id !== studentId));
    if (activeStudentId === studentId) setActiveStudentId(null);
  };

  const handleAddLevelToClassroom = (classroomId, levelOrder) => {
    const clsLvls = levels.filter((l) => l.classroomId === classroomId);
    const expectedNextOrder =
      clsLvls.length === 0 ? 1 : Math.max(...clsLvls.map((l) => l.order)) + 1;
    if (levelOrder !== expectedNextOrder || levelOrder > 5) return;

    const cfg = FIXED_LEVEL_CONFIGS.find((c) => c.order === levelOrder);
    if (!cfg) return;
    const newLvl = {
      id: `lvl-${classroomId}-${levelOrder}-${Date.now()}`,
      classroomId,
      order: cfg.order,
      name: cfg.name,
      category: cfg.category,
      difficulty: cfg.difficulty,
      requiredSlots: REQUIRED_SLOTS,
      description: cfg.description,
      status: 'draft',
      questionIds: [],
    };
    setLevels((prev) => [...prev, newLvl]);
  };

  const handleTogglePublishLevel = (levelId) => {
    setLevels((prev) =>
      prev.map((l) => {
        if (l.id !== levelId) return l;
        if (l.status === 'draft' && l.questionIds.length < MIN_QUESTIONS_PER_LEVEL) {
          alert(`Tambahkan minimal ${MIN_QUESTIONS_PER_LEVEL} soal sebelum mempublikasikan ${l.name}.`);
          return l;
        }
        return { ...l, status: l.status === 'published' ? 'draft' : 'published' };
      })
    );
  };

  const handleAddQuestionToLevel = (levelId, questionId) => {
    setLevels((prev) =>
      prev.map((l) =>
        l.id === levelId &&
        !l.questionIds.includes(questionId) &&
        l.questionIds.length < MAX_QUESTIONS_PER_LEVEL
          ? { ...l, questionIds: [...l.questionIds, questionId] }
          : l
      )
    );
  };

  const handleDeleteQuestionFromLevel = (levelId, questionId) => {
    setLevels((prev) =>
      prev.map((l) => {
        if (l.id !== levelId) return l;
        const nextIds = l.questionIds.filter((id) => id !== questionId);
        return {
          ...l,
          questionIds: nextIds,
          // Revert to draft if below minimum published threshold
          status: nextIds.length < MIN_QUESTIONS_PER_LEVEL ? 'draft' : l.status,
        };
      })
    );
  };

  const handleOpenEditorForLevel = (classroomId, levelOrder = 1, templateQuestion = null) => {
    const targetClsId = classroomId || selectedClassroomId || classrooms[0]?.id;
    if (targetClsId) {
      setSelectedClassroomId(targetClsId);
      setEditorClassroomId(targetClsId);
      // Ensure the level exists in this classroom if opened from PredefinedQuestions
      const exists = levels.some(
        (l) => l.classroomId === targetClsId && l.order === levelOrder
      );
      if (!exists) {
        handleAddLevelToClassroom(targetClsId, levelOrder);
      }
    }
    setEditorLevelOrder(levelOrder || 1);
    setEditorTemplateQuestion(templateQuestion || null);
    setRoute('teacher-editor');
  };

  const handleSaveCustomQuestion = ({
    operation,
    instruction,
    category,
    cards,
    acceptedSequences,
    hint,
    targetLevelId,
    levelOrder,
  }) => {
    const targetLvl = levels.find((l) => l.id === targetLevelId);
    if (targetLvl && targetLvl.questionIds.length >= MAX_QUESTIONS_PER_LEVEL) {
      alert(`Level ini sudah mencapai batas maksimal ${MAX_QUESTIONS_PER_LEVEL} soal.`);
      return;
    }

    const newId = `q-custom-${Date.now()}`;
    const newQ = {
      id: newId,
      levelOrder: levelOrder || targetLvl?.order || 1,
      source: 'custom',
      category,
      difficulty: 'Custom',
      operation,
      instruction,
      requiredSlots: REQUIRED_SLOTS,
      hasHint: Boolean(hint),
      cards,
    };
    registerCustomAnswerKey(newId, acceptedSequences, hint);
    setQuestions((prev) => [...prev, newQ]);
    if (targetLevelId) {
      handleAddQuestionToLevel(targetLevelId, newId);
    }
  };

  // --- Route Rendering ---
  if (route === 'landing') {
    return (
      <LandingPage
        onSelectStudent={() => setRoute(activeStudent ? 'student-dashboard' : 'join')}
        onSelectTeacher={() => setRoute('teacher-login')}
      />
    );
  }

  if (route === 'join') {
    return (
      <JoinPage
        classrooms={classrooms}
        existingStudent={activeStudent}
        existingClassroom={activeClassroom}
        onJoinSuccess={handleStudentJoin}
        onContinueExisting={() => setRoute('student-dashboard')}
        onLeaveExisting={handleLeaveClassroom}
        onGoToTeacherLogin={() => setRoute('teacher-login')}
        onBackToLanding={() => setRoute('landing')}
      />
    );
  }

  if (route === 'teacher-login') {
    return (
      <TeacherLogin
        onLoginSuccess={() => setRoute('teacher-dashboard')}
        onBackToLanding={() => setRoute('landing')}
      />
    );
  }

  // --- Student Routes (NO sidebar, purple canvas) ---
  if (route.startsWith('student-')) {
    if (!activeStudent || !activeClassroom) {
      setRoute('join');
      return null;
    }

    const currentQuestion = questions.find((q) => q.id === activeQuestionId) || questions[0];
    const currentLevel = levels.find(
      (l) => l.classroomId === activeClassroom.id && l.questionIds.includes(currentQuestion?.id)
    );
    const qIdx = currentLevel ? currentLevel.questionIds.indexOf(currentQuestion?.id) : 0;

    return (
      <StudentShell
        student={activeStudent}
        classroom={activeClassroom}
        showHomeButton={route !== 'student-dashboard'}
        backLabel={
          route === 'student-play'
            ? 'Kembali ke Level'
            : route !== 'student-dashboard'
            ? 'Kembali ke Beranda'
            : null
        }
        onBack={
          route === 'student-play'
            ? () => setRoute('student-levels')
            : () => setRoute('student-dashboard')
        }
        onNavigate={(target) => setRoute(target)}
        onLeaveClassroom={handleLeaveClassroom}
        onSwitchToTeacher={() => setRoute('teacher-dashboard')}
      >
        {route === 'student-dashboard' && (
          <StudentDashboard
            student={activeStudent}
            classroom={activeClassroom}
            levels={levels}
            questions={questions}
            onNavigate={(target) => setRoute(target)}
            onPlayQuestion={handlePlayQuestion}
          />
        )}

        {route === 'student-levels' && (
          <StudentLevels
            student={activeStudent}
            classroom={activeClassroom}
            levels={levels}
            questions={questions}
            onPlayQuestion={handlePlayQuestion}
          />
        )}

        {route === 'student-play' && (
          <StudentPlay
            student={activeStudent}
            level={currentLevel}
            question={currentQuestion}
            questionIndex={Math.max(0, qIdx)}
            totalInLevel={currentLevel?.questionIds.length || 1}
            onAttemptRecorded={handleAttemptRecorded}
            onNextQuestion={handleNextQuestion}
            onBackToLevels={() => setRoute('student-levels')}
          />
        )}

        {route === 'student-progress' && (
          <StudentProgress
            student={activeStudent}
            classroom={activeClassroom}
            levels={levels}
            onPlayQuestion={handlePlayQuestion}
          />
        )}

        {route === 'student-leaderboard' && (
          <StudentLeaderboard
            student={activeStudent}
            classroom={activeClassroom}
            students={students}
          />
        )}
      </StudentShell>
    );
  }

  // --- Teacher Routes (Sidebar + Calm #F7F5FC) ---
  const selectedClassroom =
    classrooms.find((c) => c.id === selectedClassroomId) || classrooms[0];

  const getBreadcrumbs = () => {
    if (route === 'teacher-dashboard') return [{ label: 'Dashboard' }];
    if (route === 'teacher-classrooms') return [{ label: 'Kelas' }];
    if (route === 'teacher-classroom-detail') {
      return [
        { label: 'Kelas', onClick: () => setRoute('teacher-classrooms') },
        { label: selectedClassroom?.name || 'Detail Kelas' },
      ];
    }
    if (route === 'teacher-predefined') return [{ label: 'Bank Soal (Referensi)' }];
    if (route === 'teacher-editor') {
      const edCls = classrooms.find((c) => c.id === editorClassroomId) || selectedClassroom;
      return [
        { label: 'Kelas', onClick: () => setRoute('teacher-classrooms') },
        {
          label: edCls?.name || 'Detail Kelas',
          onClick: () => {
            if (edCls) setSelectedClassroomId(edCls.id);
            setClassroomDetailTab('levels');
            setRoute('teacher-classroom-detail');
          },
        },
        { label: `Level ${editorLevelOrder}` },
        { label: 'Buat Soal' },
      ];
    }
    return [{ label: 'Dashboard' }];
  };

  const activeTeacherNav =
    route === 'teacher-classroom-detail' || route === 'teacher-editor'
      ? 'teacher-classrooms'
      : route;

  const previewKey = previewQuestion ? getTeacherAnswerKey(previewQuestion.id) : null;

  return (
    <>
      <TeacherShell
        activeNav={activeTeacherNav}
        breadcrumbs={getBreadcrumbs()}
        onNavigate={(target) => setRoute(target)}
        onLogout={() => setRoute('landing')}
        onSwitchToStudent={() => setRoute(activeStudent ? 'student-dashboard' : 'join')}
      >
        {route === 'teacher-dashboard' && (
          <TeacherDashboard
            classrooms={classrooms}
            students={students}
            levels={levels}
            questions={questions}
            onOpenClassroom={(id) => {
              setSelectedClassroomId(id);
              setClassroomDetailTab('overview');
              setRoute('teacher-classroom-detail');
            }}
            onNavigate={(target) => setRoute(target)}
          />
        )}

        {route === 'teacher-classrooms' && (
          <TeacherClassrooms
            classrooms={classrooms}
            students={students}
            levels={levels}
            onCreateClassroom={handleCreateClassroom}
            onOpenClassroom={(id) => {
              setSelectedClassroomId(id);
              setClassroomDetailTab('levels');
              setRoute('teacher-classroom-detail');
            }}
          />
        )}

        {route === 'teacher-classroom-detail' && selectedClassroom && (
          <ClassroomDetail
            key={`${selectedClassroom.id}-${classroomDetailTab}`}
            classroom={selectedClassroom}
            students={students}
            levels={levels}
            questions={questions}
            initialTab={classroomDetailTab}
            onRemoveStudent={handleRemoveStudent}
            onAddLevelToClassroom={handleAddLevelToClassroom}
            onTogglePublishLevel={handleTogglePublishLevel}
            onOpenEditorForLevel={handleOpenEditorForLevel}
            onDeleteQuestionFromLevel={handleDeleteQuestionFromLevel}
            onPreviewQuestion={(q) => {
              setPreviewQuestion(q);
              setShowAnswerKey(false);
            }}
          />
        )}

        {route === 'teacher-predefined' && (
          <PredefinedQuestions
            questions={questions}
            onPreviewQuestion={(q) => {
              setPreviewQuestion(q);
              setShowAnswerKey(false);
            }}
          />
        )}

        {route === 'teacher-editor' && (
          <QuestionEditor
            classrooms={classrooms}
            levels={levels}
            questions={questions}
            initialClassroomId={editorClassroomId}
            initialLevelOrder={editorLevelOrder}
            initialTemplateQuestion={editorTemplateQuestion}
            onBackToClassroom={() => {
              setSelectedClassroomId(editorClassroomId);
              setClassroomDetailTab('levels');
              setRoute('teacher-classroom-detail');
            }}
            onSaveCustomQuestion={handleSaveCustomQuestion}
            onDeleteQuestionFromLevel={handleDeleteQuestionFromLevel}
            onPreviewQuestion={(q) => {
              setPreviewQuestion(q);
              setShowAnswerKey(false);
            }}
          />
        )}
      </TeacherShell>

      {/* Teacher Question Preview Modal (design.md E.9) */}
      {previewQuestion && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[rgba(51,51,68,0.55)] overflow-y-auto"
          role="dialog"
          aria-modal="true"
          onClick={() => setPreviewQuestion(null)}
        >
          <div
            className="w-full max-w-4xl bg-white rounded-2xl border border-brand-border shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-brand-border flex items-center justify-between bg-brand-bg">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-brand-primary-ink">
                  Preview Soal (Mode Guru — Tidak Menyimpan Attempt)
                </span>
                <h2 className="font-fredoka text-lg font-bold text-brand-text">
                  {previewQuestion.operation}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPreviewQuestion(null)}
                aria-label="Tutup preview"
                className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-brand-border/50"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 sm:p-6 overflow-y-auto space-y-4 bg-brand-primary">
              <PlayBoard question={previewQuestion} previewMode={true} />

              {/* Collapsible Teacher-Only Answer Key Panel */}
              <div className="bg-white rounded-2xl border-2 border-brand-border overflow-hidden font-inter">
                <button
                  type="button"
                  onClick={() => setShowAnswerKey((s) => !s)}
                  className="w-full px-5 py-3.5 flex items-center justify-between text-sm font-semibold text-brand-text hover:bg-brand-bg"
                >
                  <span className="inline-flex items-center gap-2 text-brand-primary-ink">
                    <KeyRound className="w-4 h-4" />
                    <span>Kunci Jawaban & Petunjuk (Khusus Guru)</span>
                  </span>
                  {showAnswerKey ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
                {showAnswerKey && previewKey && (
                  <div className="px-5 pb-4 pt-2 border-t border-brand-border space-y-3 text-sm">
                    <div>
                      <p className="font-semibold text-brand-text mb-1.5">
                        Urutan Jawaban yang Diterima ({previewKey.acceptedSequences.length}):
                      </p>
                      <div className="space-y-2">
                        {previewKey.acceptedSequences.map((seq, i) => (
                          <div key={i} className="p-3 rounded-xl bg-tint-green/60 border border-brand-green/40">
                            <span className="text-xs font-bold text-brand-green-ink block mb-1">
                              Alternatif {i + 1}:
                            </span>
                            <ol className="list-decimal list-inside space-y-0.5 text-brand-text">
                              {seq.map((cid) => {
                                const card = previewQuestion.cards.find((c) => c.id === cid);
                                return <li key={cid}>{card?.text || cid}</li>;
                              })}
                            </ol>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="font-semibold text-brand-text">Petunjuk:</p>
                      <p className="text-brand-muted-strong mt-0.5">
                        {previewKey.hint || 'Soal ini tidak memiliki petunjuk.'}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
