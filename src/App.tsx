import { useEffect, useState } from 'react';
import { Layout } from './components/Layout';
import { createDefaultState } from './data/defaultPlans';
import {
  rescheduleOverdueMilestones,
  shiftUnfinishedPlanAToPlanB,
  syncMilestonesToEvents,
} from './lib/scheduleGenerator';
import { loadState, saveState } from './lib/storage';
import type {
  AppState,
  CalendarEvent,
  DocumentItem,
  FitnessLogEntry,
  MilestoneItem,
  NavTab,
  PolicjaTrialInputs,
  QuizAttempt,
  QuizQuestion,
  SgTrialInputs,
} from './types/app';
import { CalendarView } from './views/CalendarView';
import { DashboardView } from './views/DashboardView';
import { FitnessView } from './views/FitnessView';
import { GuidesAndDocsView } from './views/GuidesAndDocsView';
import { KnowledgeView } from './views/KnowledgeView';
import { SettingsView } from './views/SettingsView';
import { TimelineView } from './views/TimelineView';

export function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [state, setState] = useState<AppState>(() => loadState(createDefaultState()));
  const [previousMilestones, setPreviousMilestones] = useState<MilestoneItem[] | null>(null);
  const [rescheduleNotice, setRescheduleNotice] = useState<{
    changedCount: number;
    suggestPlanB: boolean;
  } | null>(null);

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.profile.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.profile.theme]);

  const updateProfile = (patch: Partial<AppState['profile']>) =>
    setState((prev) => ({ ...prev, profile: { ...prev.profile, ...patch } }));

  const toggleMilestone = (id: string) =>
    setState((prev) => {
      const milestones = prev.milestones.map((m) => (m.id === id ? { ...m, done: !m.done } : m));
      return {
        ...prev,
        milestones,
        calendarEvents: syncMilestonesToEvents(milestones, prev.calendarEvents),
      };
    });

  const addMilestone = (m: MilestoneItem) =>
    setState((prev) => {
      const milestones = [...prev.milestones, m];
      return {
        ...prev,
        milestones,
        calendarEvents: syncMilestonesToEvents(milestones, prev.calendarEvents),
      };
    });

  const deleteMilestone = (id: string) =>
    setState((prev) => {
      const milestones = prev.milestones.filter((m) => m.id !== id);
      return {
        ...prev,
        milestones,
        calendarEvents: syncMilestonesToEvents(milestones, prev.calendarEvents),
      };
    });

  const updateMilestoneDate = (id: string, date: string) =>
    setState((prev) => {
      const milestones = prev.milestones.map((m) => (m.id === id ? { ...m, date } : m));
      return {
        ...prev,
        milestones,
        calendarEvents: syncMilestonesToEvents(milestones, prev.calendarEvents),
      };
    });

  const shiftToPlanB = () =>
    setState((prev) => {
      const milestones = shiftUnfinishedPlanAToPlanB(prev.milestones, '2027-03-08', '2027-06-28');
      return {
        ...prev,
        profile: { ...prev.profile, targetPlan: '2027-06-28' },
        milestones,
        calendarEvents: syncMilestonesToEvents(milestones, prev.calendarEvents),
      };
    });

  const handleRescheduleOverdue = () => {
    const result = rescheduleOverdueMilestones(state.milestones);
    if (result.changedCount === 0) return;
    setPreviousMilestones(state.milestones);
    setRescheduleNotice({
      changedCount: result.changedCount,
      suggestPlanB: result.suggestPlanB,
    });
    setState((prev) => ({
      ...prev,
      milestones: result.milestones,
      calendarEvents: syncMilestonesToEvents(result.milestones, prev.calendarEvents),
    }));
  };

  const handleUndoReschedule = () => {
    if (!previousMilestones) return;
    const restored = previousMilestones;
    setPreviousMilestones(null);
    setRescheduleNotice(null);
    setState((prev) => ({
      ...prev,
      milestones: restored,
      calendarEvents: syncMilestonesToEvents(restored, prev.calendarEvents),
    }));
  };

  const addEvent = (ev: CalendarEvent) =>
    setState((prev) => ({ ...prev, calendarEvents: [...prev.calendarEvents, ev] }));

  const toggleEvent = (id: string) =>
    setState((prev) => {
      const target = prev.calendarEvents.find((e) => e.id === id);
      if (target?.milestoneId) {
        const milestones = prev.milestones.map((m) =>
          m.id === target.milestoneId ? { ...m, done: !m.done } : m
        );
        return {
          ...prev,
          milestones,
          calendarEvents: syncMilestonesToEvents(milestones, prev.calendarEvents),
        };
      }
      return {
        ...prev,
        calendarEvents: prev.calendarEvents.map((e) => (e.id === id ? { ...e, done: !e.done } : e)),
      };
    });

  const deleteEvent = (id: string) =>
    setState((prev) => ({
      ...prev,
      calendarEvents: prev.calendarEvents.filter((e) => e.id !== id),
    }));

  const addQuizAttempt = (attempt: QuizAttempt) =>
    setState((prev) => ({ ...prev, quizAttempts: [...prev.quizAttempts, attempt] }));

  const updateFlashcard = (questionId: string, known: boolean) =>
    setState((prev) => {
      const prevCard = prev.flashcards[questionId];
      return {
        ...prev,
        flashcards: {
          ...prev.flashcards,
          [questionId]: {
            known,
            needsReview: !known,
            reviews: (prevCard?.reviews ?? 0) + 1,
            lastReviewed: new Date().toISOString(),
          },
        },
      };
    });

  const addCustomQuestion = (q: QuizQuestion) =>
    setState((prev) => ({ ...prev, customQuestions: [...prev.customQuestions, q] }));

  const deleteCustomQuestion = (id: string) =>
    setState((prev) => ({
      ...prev,
      customQuestions: prev.customQuestions.filter((q) => q.id !== id),
    }));

  const importQuestions = (qs: QuizQuestion[]) =>
    setState((prev) => ({ ...prev, customQuestions: [...prev.customQuestions, ...qs] }));

  const updateSgInputs = (sgInputs: SgTrialInputs) => setState((prev) => ({ ...prev, sgInputs }));
  const updatePolInputs = (polInputs: PolicjaTrialInputs) => setState((prev) => ({ ...prev, polInputs }));

  const addFitnessLog = (entry: FitnessLogEntry) =>
    setState((prev) => ({ ...prev, fitnessLogs: [...prev.fitnessLogs, entry] }));

  const deleteFitnessLog = (id: string) =>
    setState((prev) => ({ ...prev, fitnessLogs: prev.fitnessLogs.filter((l) => l.id !== id) }));

  const updateDocument = (id: string, patch: Partial<DocumentItem>) =>
    setState((prev) => ({
      ...prev,
      documents: prev.documents.map((d) => (d.id === id ? { ...d, ...patch } : d)),
    }));

  const addDocument = (doc: DocumentItem) =>
    setState((prev) => ({ ...prev, documents: [...prev.documents, doc] }));

  const deleteDocument = (id: string) =>
    setState((prev) => ({ ...prev, documents: prev.documents.filter((d) => d.id !== id) }));

  const updateInterviewNote = (id: string, note: string) =>
    setState((prev) => ({ ...prev, interviewNotes: { ...prev.interviewNotes, [id]: note } }));

  return (
    <Layout
      activeTab={activeTab}
      onTabChange={setActiveTab}
      formation={state.profile.activeFormation}
      onFormationChange={(activeFormation) => updateProfile({ activeFormation })}
      targetPlan={state.profile.targetPlan}
      onTargetPlanChange={(targetPlan) => updateProfile({ targetPlan })}
      theme={state.profile.theme}
      onToggleTheme={() =>
        updateProfile({ theme: state.profile.theme === 'light' ? 'dark' : 'light' })
      }
    >
      {activeTab === 'dashboard' && (
        <DashboardView
          state={state}
          onNavigate={setActiveTab}
          onToggleMilestone={toggleMilestone}
          onSwitchPlan={(targetPlan) => updateProfile({ targetPlan })}
          onRescheduleOverdue={handleRescheduleOverdue}
          rescheduleNotice={rescheduleNotice}
          onUndoReschedule={handleUndoReschedule}
          onShiftToPlanB={shiftToPlanB}
        />
      )}
      {activeTab === 'knowledge' && (
        <KnowledgeView
          state={state}
          onAddAttempt={addQuizAttempt}
          onUpdateFlashcard={updateFlashcard}
          onAddCustomQuestion={addCustomQuestion}
          onDeleteCustomQuestion={deleteCustomQuestion}
          onImportQuestions={importQuestions}
        />
      )}
      {activeTab === 'fitness' && (
        <FitnessView
          state={state}
          onUpdateSgInputs={updateSgInputs}
          onUpdatePolInputs={updatePolInputs}
          onUpdateProfile={updateProfile}
          onAddLog={addFitnessLog}
          onDeleteLog={deleteFitnessLog}
        />
      )}
      {activeTab === 'guides' && (
        <GuidesAndDocsView
          state={state}
          onUpdateDocument={updateDocument}
          onAddDocument={addDocument}
          onDeleteDocument={deleteDocument}
          onUpdateInterviewNote={updateInterviewNote}
        />
      )}
      {activeTab === 'timeline' && (
        <TimelineView
          state={state}
          onToggleMilestone={toggleMilestone}
          onAddMilestone={addMilestone}
          onDeleteMilestone={deleteMilestone}
          onUpdateMilestoneDate={updateMilestoneDate}
          onShiftToPlanB={shiftToPlanB}
          onRescheduleOverdue={handleRescheduleOverdue}
          rescheduleNotice={rescheduleNotice}
          onUndoReschedule={handleUndoReschedule}
        />
      )}
      {activeTab === 'calendar' && (
        <CalendarView
          state={state}
          onAddEvent={addEvent}
          onToggleEvent={toggleEvent}
          onDeleteEvent={deleteEvent}
        />
      )}
      {activeTab === 'settings' && (
        <SettingsView
          state={state}
          onUpdateProfile={updateProfile}
          onReplaceState={setState}
          onUpdatePersonalNotes={(personalNotes) => setState((prev) => ({ ...prev, personalNotes }))}
        />
      )}
    </Layout>
  );
}
