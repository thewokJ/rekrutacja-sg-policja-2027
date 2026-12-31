import { describe, expect, it } from 'vitest';
import {
  addDaysIso,
  calculateDocumentsProgress,
  daysUntil,
  shiftUnfinishedPlanAToPlanB,
} from './scheduleGenerator';
import type { DocumentItem, MilestoneItem } from '../types/app';

describe('scheduleGenerator', () => {
  it('calculates exact day differences to 8 mar and 28 cze 2027', () => {
    expect(daysUntil('2027-03-08', '2027-01-01')).toBe(66);
    expect(daysUntil('2027-06-28', '2027-01-01')).toBe(178);
    expect(addDaysIso('2027-01-01', 66)).toBe('2027-03-08');
  });

  it('shifts only unfinished Plan A milestones to Plan B', () => {
    const list: MilestoneItem[] = [
      {
        id: '1',
        plan: '2027-03-08',
        formation: 'sg',
        date: '2027-01-10',
        title: 'Done task',
        description: '',
        category: 'dokumenty',
        priority: 'high',
        done: true,
        phase: 'F1',
      },
      {
        id: '2',
        plan: '2027-03-08',
        formation: 'sg',
        date: '2027-02-01',
        title: 'Pending task',
        description: '',
        category: 'wiedza',
        priority: 'medium',
        done: false,
        phase: 'F2',
      },
    ];
    const shifted = shiftUnfinishedPlanAToPlanB(list);
    expect(shifted[0].plan).toBe('2027-03-08');
    expect(shifted[0].date).toBe('2027-01-10');
    expect(shifted[1].plan).toBe('2027-06-28');
    expect(shifted[1].date > '2027-02-01').toBe(true);
    expect(shifted[1].date <= '2027-06-28').toBe(true);
  });

  it('computes documents progress by formation', () => {
    const docs: DocumentItem[] = [
      { id: '1', formation: 'both', title: 'A', detail: '', group: 'wglad', required: true, status: 'done', note: '' },
      { id: '2', formation: 'sg', title: 'B', detail: '', group: 'zlozenie', required: true, status: 'todo', note: '' },
      { id: '3', formation: 'policja', title: 'C', detail: '', group: 'zlozenie', required: true, status: 'todo', note: '' },
    ];
    expect(calculateDocumentsProgress(docs, 'sg').total).toBe(2);
    expect(calculateDocumentsProgress(docs, 'sg').percent).toBe(50);
    expect(calculateDocumentsProgress(docs, 'both').total).toBe(3);
  });
});
