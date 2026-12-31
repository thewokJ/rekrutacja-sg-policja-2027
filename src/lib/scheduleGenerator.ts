import type { CalendarEvent, DocumentItem, MilestoneItem, TargetPlan } from '../types/app';

export function todayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function daysUntil(targetDateIso: string, fromDateIso: string = todayIsoDate()): number {
  const [ty, tm, td] = targetDateIso.split('-').map(Number);
  const [fy, fm, fd] = fromDateIso.split('-').map(Number);
  const target = Date.UTC(ty, tm - 1, td);
  const from = Date.UTC(fy, fm - 1, fd);
  return Math.round((target - from) / (1000 * 60 * 60 * 24));
}

export function addDaysIso(dateIso: string, days: number): string {
  const [y, m, d] = dateIso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(
    dt.getUTCDate()
  ).padStart(2, '0')}`;
}

export function formatDatePl(dateIso: string): string {
  const [y, m, d] = dateIso.split('-').map(Number);
  const months = [
    'stycznia',
    'lutego',
    'marca',
    'kwietnia',
    'maja',
    'czerwca',
    'lipca',
    'sierpnia',
    'września',
    'października',
    'listopada',
    'grudnia',
  ];
  return `${d} ${months[m - 1] ?? ''} ${y}`;
}

export function formatShortDatePl(dateIso: string): string {
  const [, m, d] = dateIso.split('-').map(Number);
  const months = ['sty', 'lut', 'mar', 'kwi', 'maj', 'cze', 'lip', 'sie', 'wrz', 'paź', 'lis', 'gru'];
  return `${d} ${months[m - 1] ?? ''}`;
}

export function calculateDocumentsProgress(
  docs: DocumentItem[],
  formation: 'sg' | 'policja' | 'both'
): { done: number; inProgress: number; total: number; percent: number } {
  const filtered = docs.filter((d) =>
    formation === 'both' ? true : d.formation === 'both' || d.formation === formation
  );
  const total = filtered.length;
  const done = filtered.filter((d) => d.status === 'done').length;
  const inProgress = filtered.filter((d) => d.status === 'in_progress').length;
  const percent = total === 0 ? 0 : Math.round(((done + inProgress * 0.4) / total) * 100);
  return { done, inProgress, total, percent };
}

export function shiftUnfinishedPlanAToPlanB(
  milestones: MilestoneItem[],
  fromPlan: TargetPlan = '2027-03-08',
  toPlan: TargetPlan = '2027-06-28'
): MilestoneItem[] {
  const offsetDays = daysUntil(toPlan, fromPlan); // +112 days
  return milestones.map((m) => {
    if (m.plan === fromPlan && !m.done) {
      const shifted = addDaysIso(m.date, Math.max(21, Math.min(offsetDays, 105)));
      const clamped = shifted > toPlan ? toPlan : shifted;
      return {
        ...m,
        plan: toPlan,
        date: clamped,
      };
    }
    return m;
  });
}

export function syncMilestonesToEvents(
  milestones: MilestoneItem[],
  existingEvents: CalendarEvent[]
): CalendarEvent[] {
  const manualEvents = existingEvents.filter((e) => !e.milestoneId);
  const milestoneEvents: CalendarEvent[] = milestones.map((m) => ({
    id: `ev-ms-${m.id}`,
    date: m.date,
    title: m.title,
    description: m.description,
    category: m.category,
    formation: m.formation,
    done: m.done,
    milestoneId: m.id,
  }));
  return [...manualEvents, ...milestoneEvents].sort((a, b) => a.date.localeCompare(b.date));
}
