/**
 * (c) 2026 DriveDE. All rights reserved.
 * This source code is proprietary and protected under international copyright law.
 */

import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Curriculum } from './Curriculum';

const { state } = vi.hoisted(() => ({
  state: {
    completed: [] as string[],
    pro: false,
    viewMode: 'list' as 'list' | 'quest',
    language: 'en' as 'en' | 'de',
  },
}));

vi.mock('../../store/useAppStore', () => ({
  useAppStore: () => ({
    language: state.language,
    userProgress: { completedLessons: state.completed },
    licenseType: 'manual',
    setLicenseType: vi.fn(),
    isProActive: () => state.pro,
    curriculumViewMode: state.viewMode,
    setCurriculumViewMode: vi.fn(),
  }),
}));

vi.mock('../../data/curriculum', () => {
  const mk = (id: string, extra: Record<string, unknown> = {}) => ({
    id, titleDe: `${id} de`, titleEn: `${id} en`, descriptionDe: 'd', descriptionEn: 'd', ...extra,
  });
  return {
    chapters: [
      { id: 'chapter-1', titleDe: 'K1', titleEn: 'C1', lessons: [mk('a1'), mk('p1', { isPremium: true }), mk('a2')] },
      { id: 'chapter-2', titleDe: 'K2', titleEn: 'C2', lessons: [mk('b1')] },
    ],
  };
});

// Both chapters expanded in list view: open chapter 2 explicitly when needed.
function renderCurriculum(onLessonSelect = vi.fn()) {
  render(<Curriculum onLessonSelect={onLessonSelect} />);
  return onLessonSelect;
}

describe('Curriculum order gate', () => {
  beforeEach(() => {
    state.completed = [];
    state.pro = false;
    state.viewMode = 'list';
    state.language = 'en';
  });

  it('list: open lesson opens directly', () => {
    const onSelect = renderCurriculum();
    fireEvent.click(screen.getByTestId('lesson-a1'));
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId('lesson-gate')).toBeNull();
  });

  it('list: locked lesson shows dialog and does not open', () => {
    state.completed = ['a1'];
    const onSelect = renderCurriculum();
    // a2 is next; chapter 1 active. Nothing locked yet except b1 (other chapter).
    fireEvent.click(screen.getByTestId('chapter-chapter-2'));
    const b1 = screen.getByTestId('lesson-b1');
    expect(b1.getAttribute('aria-label')).toContain('locked');
    fireEvent.click(b1);
    expect(onSelect).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toBeTruthy();
    expect(screen.getByText('Finish "a2 en" first')).toBeTruthy();
    expect(screen.getByText('The lessons build on each other.')).toBeTruthy();
  });

  it('dialog: Go to next lesson opens the next lesson', () => {
    state.completed = ['a1'];
    const onSelect = renderCurriculum();
    fireEvent.click(screen.getByTestId('chapter-chapter-2'));
    fireEvent.click(screen.getByTestId('lesson-b1'));
    fireEvent.click(screen.getByText('Go to next lesson'));
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect.mock.calls[0][0].id).toBe('a2');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('dialog: Open anyway opens the tapped lesson', () => {
    state.completed = ['a1'];
    const onSelect = renderCurriculum();
    fireEvent.click(screen.getByTestId('chapter-chapter-2'));
    fireEvent.click(screen.getByTestId('lesson-b1'));
    fireEvent.click(screen.getByText('Open anyway'));
    expect(onSelect.mock.calls[0][0].id).toBe('b1');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('dialog closes by X, Escape and backdrop without opening', () => {
    state.completed = ['a1'];
    const onSelect = renderCurriculum();
    fireEvent.click(screen.getByTestId('chapter-chapter-2'));
    const open = () => fireEvent.click(screen.getByTestId('lesson-b1'));

    open();
    fireEvent.click(screen.getByLabelText('Close'));
    expect(screen.queryByRole('dialog')).toBeNull();

    open();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();

    open();
    fireEvent.click(screen.getByTestId('lesson-gate-backdrop'));
    expect(screen.queryByRole('dialog')).toBeNull();

    expect(onSelect).not.toHaveBeenCalled();
  });

  it('premium lesson for free user goes straight to onLessonSelect', () => {
    state.completed = ['a1'];
    const onSelect = renderCurriculum();
    fireEvent.click(screen.getByTestId('lesson-p1'));
    expect(onSelect.mock.calls[0][0].id).toBe('p1');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('german copy', () => {
    state.language = 'de';
    state.completed = [];
    renderCurriculum();
    fireEvent.click(screen.getByTestId('lesson-a2'));
    expect(screen.getByText('Mach zuerst „a1 de“')).toBeTruthy();
    expect(screen.getByText('Zur nächsten Lektion')).toBeTruthy();
    expect(screen.getByText('Trotzdem öffnen')).toBeTruthy();
  });

  it('quest: locked node tap shows dialog, open node opens', () => {
    state.viewMode = 'quest';
    const onSelect = renderCurriculum();
    fireEvent.click(screen.getByLabelText(/^a2 en \(locked/));
    expect(onSelect).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toBeTruthy();
    fireEvent.click(screen.getByText('Open anyway'));
    expect(onSelect.mock.calls[0][0].id).toBe('a2');
    fireEvent.click(screen.getByLabelText('a1 en'));
    expect(onSelect.mock.calls[1][0].id).toBe('a1');
  });
});
