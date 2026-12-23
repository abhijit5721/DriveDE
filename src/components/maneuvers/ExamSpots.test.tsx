import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

vi.mock('../../services/supabaseSync', () => ({
  ensureProfileFromState: vi.fn().mockResolvedValue(undefined),
  syncExamDate: vi.fn().mockResolvedValue(undefined),
  resetAllDataFromCloud: vi.fn().mockResolvedValue(undefined),
}));
vi.mock('idb-keyval', () => ({ get: vi.fn(), set: vi.fn(), del: vi.fn() }));
vi.mock('../../services/AnalyticsService', async (orig) => ({
  ...(await orig<typeof import('../../services/AnalyticsService')>()),
  trackFunnel: vi.fn(),
}));

import ExamSpots from './ExamSpots';
import { Maneuvers } from './Maneuvers';
import { Dashboard } from '../dashboard/Dashboard';
import { useAppStore } from '../../store/useAppStore';
import { trackFunnel } from '../../services/AnalyticsService';
import { captureExamSpotsPreview } from '../../utils/examSpotsFlag';
import { EXAM_SPOTS, mapsUrl, appleMapsUrl } from '../../data/examSpots';

function enablePreview() {
  window.history.replaceState({}, '', '/?spots=1');
  captureExamSpotsPreview();
  window.history.replaceState({}, '', '/');
}

const memoryStorage = () => {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => (m.has(k) ? m.get(k)! : null),
    setItem: (k: string, v: string) => { m.set(k, String(v)); },
    removeItem: (k: string) => { m.delete(k); },
    clear: () => m.clear(),
  };
};

const noop = () => {};

describe('Maneuvers entry card', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', memoryStorage());
    window.history.replaceState({}, '', '/?spots=0');
    captureExamSpotsPreview();
    useAppStore.setState({ language: 'de', examCity: null });
  });

  it('shows the card without preview', () => {
    render(<Maneuvers onLessonSelect={noop} />);
    expect(screen.getByTestId('exam-spots-card')).toBeTruthy();
  });

  it('shows the card in preview and opens the feature', () => {
    enablePreview();
    const open = vi.fn();
    render(<Maneuvers onLessonSelect={noop} onOpenExamSpots={open} />);
    fireEvent.click(screen.getByTestId('exam-spots-card'));
    expect(open).toHaveBeenCalled();
  });

  it('puts the spots card first, before the maneuver cards', () => {
    enablePreview();
    render(<Maneuvers onLessonSelect={noop} onOpenExamSpots={noop} />);
    const card = screen.getByTestId('exam-spots-card');
    const firstManeuver = document.querySelector('[data-tour="tour-maneuvers"] button:not([data-testid])');
    expect(firstManeuver).toBeTruthy();
    expect(card.compareDocumentPosition(firstManeuver!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});

describe('Dashboard spots card', () => {
  const props = {
    onNavigate: noop, onChangePath: noop, onOpenPaywall: noop, onStartSimulation: noop,
    onDirectLessonSelect: noop, onOpenReadiness: noop,
  };
  beforeEach(() => {
    vi.stubGlobal('localStorage', memoryStorage());
    window.history.replaceState({}, '', '/?spots=0');
    captureExamSpotsPreview();
    useAppStore.setState({ language: 'de', examCity: null });
  });

  it('is shown without preview', () => {
    render(<Dashboard {...props} onOpenExamSpots={noop} />);
    expect(screen.getByTestId('exam-spots-home-card')).toBeTruthy();
  });

  it('invites to pick a city when none is set, and opens the view', () => {
    enablePreview();
    const open = vi.fn();
    render(<Dashboard {...props} onOpenExamSpots={open} />);
    const card = screen.getByTestId('exam-spots-home-card');
    expect(card.textContent).toContain('Schwierige Prüfungsstellen');
    expect(card.textContent).toContain('Wähle deine Prüfungsstadt');
    fireEvent.click(card);
    expect(open).toHaveBeenCalled();
  });

  it('shows the spot count for Hamburg', () => {
    enablePreview();
    useAppStore.setState({ examCity: 'hamburg' });
    render(<Dashboard {...props} onOpenExamSpots={noop} />);
    const n = EXAM_SPOTS.filter((s) => s.cityId === 'hamburg').length;
    expect(screen.getByTestId('exam-spots-home-card').textContent).toMatch(new RegExp(`${n} schwierige Stellen? in Hamburg`));
  });

  it('says there are no spots yet for another city', () => {
    enablePreview();
    useAppStore.setState({ examCity: 'berlin' });
    render(<Dashboard {...props} onOpenExamSpots={noop} />);
    expect(screen.getByTestId('exam-spots-home-card').textContent).toContain('Für Berlin noch keine Stellen. Diese Fallen gibt es überall');
  });
});

describe('ExamSpots', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', memoryStorage());
    vi.mocked(trackFunnel).mockClear();
    useAppStore.setState({ language: 'en', examCity: null });
    enablePreview();
  });

  it('city list shows spot count and a wish button for empty cities', () => {
    render(<ExamSpots spotId={null} onSpotChange={noop} onClose={noop} onPractice={noop} />);
    const n = EXAM_SPOTS.filter((s) => s.cityId === 'hamburg').length;
    expect(screen.getByRole('button', { name: new RegExp(`Hamburg.*${n} spots`) })).toBeTruthy();
    expect(screen.getAllByText('Coming later').length).toBeGreaterThan(0);
  });

  it('sends a city wish once and shows it as thanked', () => {
    render(<ExamSpots spotId={null} onSpotChange={noop} onClose={noop} onPractice={noop} />);
    const btn = screen.getAllByRole('button', { name: 'I want this city' })[0];
    fireEvent.click(btn);
    fireEvent.click(btn);
    expect(trackFunnel).toHaveBeenCalledTimes(1);
    expect(trackFunnel).toHaveBeenCalledWith('exam_city_wish', { city: 'berlin' });
    expect(screen.getAllByText('Thanks, noted').length).toBe(1);
  });

  it('remembers the city and goes straight to its list, no draft badge on approved spots', () => {
    const { unmount } = render(<ExamSpots spotId={null} onSpotChange={noop} onClose={noop} onPractice={noop} />);
    fireEvent.click(screen.getByRole('button', { name: /Hamburg/ }));
    expect(useAppStore.getState().examCity).toBe('hamburg');
    expect(screen.getByTestId('exam-spot-list')).toBeTruthy();
    expect(screen.queryAllByText('Draft').length).toBe(0);
    unmount();
    render(<ExamSpots spotId={null} onSpotChange={noop} onClose={noop} onPractice={noop} />);
    expect(screen.getByTestId('exam-spot-list')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Change city' }));
    expect(screen.getByTestId('exam-city-list')).toBeTruthy();
  });

  it('detail has a plain Street View link and practise button', () => {
    const onPractice = vi.fn();
    render(<ExamSpots spotId="hamburg-glinder-moellner" onSpotChange={noop} onClose={noop} onPractice={onPractice} />);
    const link = screen.getByRole('link', { name: /See the real junction in Street View/ });
    expect(screen.getAllByRole('link', { name: /Street View/ })).toHaveLength(1);
    expect(link.getAttribute('href')).toContain('map_action=pano');
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
    expect(document.querySelector('iframe')).toBeNull();
    const spot = EXAM_SPOTS.find((s) => s.id === 'hamburg-glinder-moellner')!;
    const google = screen.getByRole('link', { name: 'Open in Google Maps' });
    expect(google.getAttribute('href')).toBe(mapsUrl(spot));
    const apple = screen.getByRole('link', { name: 'Open in Apple Maps' });
    expect(apple.getAttribute('href')).toBe(appleMapsUrl(spot, 'en'));
    for (const l of [google, apple]) {
      expect(l.getAttribute('target')).toBe('_blank');
      expect(l.getAttribute('rel')).toBe('noopener noreferrer');
    }
    fireEvent.click(screen.getByRole('button', { name: /Practise this situation/ }));
    expect(onPractice).toHaveBeenCalledWith('linksabbiegen-gegenverkehr');
  });

  it('other city shows the note, labelled Hamburg examples and the wish button', () => {
    useAppStore.setState({ examCity: 'berlin' });
    render(<ExamSpots spotId={null} onSpotChange={noop} onClose={noop} onPractice={noop} />);
    expect(screen.getByTestId('exam-spot-list')).toBeTruthy();
    expect(screen.getByTestId('exam-examples-note').textContent).toBe('There are no spots for Berlin yet. These traps exist everywhere, here are examples from Hamburg:');
    const n = EXAM_SPOTS.filter((s) => s.cityId === 'hamburg' && s.approved).length;
    expect(screen.getAllByText('Example from Hamburg')).toHaveLength(n);
    fireEvent.click(screen.getByRole('button', { name: 'I want this city' }));
    expect(trackFunnel).toHaveBeenCalledWith('exam_city_wish', { city: 'berlin' });
    expect(screen.getByText('Thanks, noted')).toBeTruthy();
  });

  it('Hamburg list has no example label', () => {
    useAppStore.setState({ examCity: 'hamburg' });
    render(<ExamSpots spotId={null} onSpotChange={noop} onClose={noop} onPractice={noop} />);
    expect(screen.queryByText('Example from Hamburg')).toBeNull();
    expect(screen.queryByTestId('exam-examples-note')).toBeNull();
  });

  it('an empty city can be picked from the city list', () => {
    render(<ExamSpots spotId={null} onSpotChange={noop} onClose={noop} onPractice={noop} />);
    fireEvent.click(screen.getByRole('button', { name: 'Choose Berlin as your exam city' }));
    expect(useAppStore.getState().examCity).toBe('berlin');
    expect(screen.getByTestId('exam-examples-note')).toBeTruthy();
  });
});
