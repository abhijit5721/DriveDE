// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { cleanText, defang, composeFeedbackMail, type ClaimedFeedback } from './format';

const base: ClaimedFeedback = {
  id: '00000000-0000-0000-0000-000000000000',
  kind: 'nps',
  reason: null,
  rating: 4,
  message: 'hi',
  user_prefix: 'abcd1234',
  is_anonymous: false,
  own_traffic: false,
  ctx_trigger: 'x',
  trial_state: null,
  plan: null,
  exam_month: null,
  created_at: '2026-12-08T10:11:12Z',
};

describe('defang', () => {
  it('defangs https links', () => {
    const o = defang('see https://evil.com/x');
    expect(o).toContain('hxxps://evil[.]com/x');
    expect(o).not.toContain('https://');
  });
  it('is case-insensitive for http', () => {
    expect(defang('HTTP://A.B.CO').toLowerCase()).not.toContain('http://');
  });
  it('defangs javascript scheme', () => {
    expect(defang('javascript:alert(1)')).toContain('javascript[:]');
  });
  it('defangs emails', () => {
    expect(defang('a@b.de')).toBe('a[at]b[.]de');
  });
});

describe('cleanText', () => {
  it('strips bidi and control chars', () => {
    expect(cleanText('a\u202Eb\u0000c', 50)).toBe('abc');
  });
  it('cuts to max with ellipsis', () => {
    const o = cleanText('x'.repeat(5000), 1000);
    expect([...o].length).toBe(1001);
    expect(o.endsWith('…')).toBe(true);
  });
  it('non-string gives empty', () => {
    expect(cleanText(null, 5)).toBe('');
  });
});

describe('composeFeedbackMail', () => {
  it('subject never carries message text', () => {
    const { subject } = composeFeedbackMail({ ...base, message: '\nBcc: x@y.z' });
    expect(subject).not.toContain('\n');
    expect(subject).not.toContain('Bcc');
    expect(subject).toBe('[DriveDE feedback] nps 4/5');
  });
  it('marks own traffic', () => {
    expect(composeFeedbackMail({ ...base, own_traffic: true }).subject).toContain('(own traffic)');
  });
  it('keeps user markup literal and adds none itself', () => {
    const { text } = composeFeedbackMail({ ...base, message: '<b>hi</b>' });
    expect(text).toContain('<b>hi</b>');
    expect(text.replace('<b>hi</b>', '')).not.toContain('<');
  });
});
