// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { isoWeekKey, reminderKey, escapeHtml, unsubscribeFooter, examMail, trialEndingEmail, buildExamPlan, type ExamMailKind } from './examMail';
import { buildExamPlan as srcBuildExamPlan } from '../../src/utils/examPlan';

describe('isoWeekKey', () => {
  it('uses the ISO week-year across the year boundary', () => {
    expect(isoWeekKey(new Date(Date.UTC(2026, 11, 28)))).toBe('exam_plan_2026-W53');
    expect(isoWeekKey(new Date(Date.UTC(2027, 0, 4)))).toBe('exam_plan_2027-W01');
    expect(isoWeekKey(new Date(Date.UTC(2027, 0, 3)))).toBe('exam_plan_2026-W53');
    expect(isoWeekKey(new Date(Date.UTC(2026, 11, 14)))).toBe('exam_plan_2026-W51');
  });
});

describe('reminderKey', () => {
  it('contains the exam date', () => {
    expect(reminderKey('d7', '2027-01-15')).toBe('exam_reminder_d7_2027-01-15');
    expect(reminderKey('d1', '2027-01-15')).toContain('2027-01-15');
  });
});

describe('templates', () => {
  const kinds: ExamMailKind[] = ['start', 'weekly', 'd7', 'd1'];
  const now = new Date(2026, 11, 14);

  it('escapes the display name', () => {
    expect(escapeHtml('<b>"x"&</b>')).toBe('&lt;b&gt;&quot;x&quot;&amp;&lt;/b&gt;');
    for (const kind of kinds) {
      const { html } = examMail({ kind, name: '<script>alert(1)</script>', isDe: true, examDate: '2027-01-15', completed: 2, now });
      expect(html).not.toContain('<script>');
      expect(html).toContain('&lt;script&gt;');
    }
  });

  it('has no dashes in any copy', () => {
    for (const kind of kinds) for (const isDe of [true, false]) for (const examDate of ['2027-01-15', null]) {
      const { subject, html } = examMail({ kind, name: 'Sam', isDe, examDate, completed: 3, now });
      expect(subject + html + unsubscribeFooter('a@b.de', isDe)).not.toMatch(/[\u2013\u2014]/);
    }
  });

  it('carries utm_campaign and never the email address', () => {
    const plan = examMail({ kind: 'weekly', name: 'Sam', isDe: false, examDate: '2027-01-15', completed: 1, now });
    expect(plan.html).toContain('utm_campaign=exam_plan');
    expect(examMail({ kind: 'd7', name: 'Sam', isDe: false, examDate: '2027-01-15', completed: 1, now }).html).toContain('utm_campaign=exam_reminder');
    expect(plan.html).not.toContain('@');
  });

  it('uses the agreed subjects', () => {
    expect(examMail({ kind: 'start', name: 'S', isDe: true, examDate: '2027-01-15', completed: 0, now }).subject).toBe('Dein Plan bis zur Prüfung am 15.01.2027');
    expect(examMail({ kind: 'weekly', name: 'S', isDe: false, examDate: '2027-01-15', completed: 0, now }).subject).toBe('32 days to go: your plan for this week');
    expect(examMail({ kind: 'weekly', name: 'S', isDe: true, examDate: null, completed: 0, now }).subject).toBe('Dein Plan für diese Woche');
    expect(examMail({ kind: 'd1', name: 'S', isDe: false, examDate: '2027-01-15', completed: 0, now }).subject).toBe('Your exam is tomorrow');
  });

  it('has the unsubscribe footer', () => {
    const footer = unsubscribeFooter('a@b.de', true);
    expect(footer).toContain('/api/unsubscribe?email=a%40b.de&token=');
    expect(footer).toContain('Keine weiteren E-Mails erhalten');
  });
});

describe('buildExamPlan parity with src/utils/examPlan', () => {
  it('returns the same plan for a grid of inputs', () => {
    const now = new Date(2026, 11, 14, 22, 0);
    for (const date of [null, 'garbage', '2026-12-01', '2026-12-14', '2026-12-15', '2026-12-30', '2027-01-20', '2027-06-01', '2028-02-29']) {
      for (const done of [-1, 0, 3, 11, 20]) {
        expect(buildExamPlan(date, done, now)).toEqual(srcBuildExamPlan(date, done, now));
        expect(buildExamPlan(date, done, now, 5)).toEqual(srcBuildExamPlan(date, done, now, 5));
      }
    }
  });
});

describe('trialEndingEmail (service mail)', () => {
  it('states the end date and sells nothing', () => {
    const endsAt = new Date('2027-01-15T10:00:00Z');
    for (const isDe of [true, false]) {
      const { subject, html } = trialEndingEmail('Sam', isDe, endsAt);
      const text = subject + html;
      expect(text).toMatch(/2027/);
      expect(text).not.toMatch(/€|EUR|\d+[.,]\d{2}/);
      expect(text).not.toMatch(/upgrade|unlock|keep pro|buy|pro freischalten|pro behalten|pro kaufen|jetzt kaufen|rabatt|discount/i);
      expect(text).not.toMatch(/[\u2013\u2014]/);
      expect(html).toContain(isDe ? 'Zur App' : 'Open the app');
    }
  });

  it('escapes the name and copes with no end date', () => {
    expect(trialEndingEmail('<i>x</i>', true, null).html).toContain('&lt;i&gt;');
  });
});
