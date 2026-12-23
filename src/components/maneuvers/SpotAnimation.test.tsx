import { describe, it, expect, vi, afterEach } from 'vitest';
import { StrictMode } from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import SpotAnimation from './SpotAnimation';
import { getSpotScene } from '../../data/spotScenes';
import { getSpot, streetViewUrl } from '../../data/examSpots';

const scene = getSpotScene('hamburg-glinder-moellner')!;

function mockMotion(reduce: boolean) {
  vi.stubGlobal('matchMedia', (q: string) => ({
    matches: reduce && q.includes('reduce'),
    media: q,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
}

afterEach(() => vi.unstubAllGlobals());

describe('SpotAnimation', () => {
  it('is attached to the two Hamburg spots, each with its own scene', () => {
    expect(getSpot('hamburg-glinder-moellner')?.sceneId).toBe(scene.id);
    expect(getSpot('hamburg-selgros-ausfahrt')?.sceneId).toBe('hamburg-selgros-ausfahrt');
    expect(getSpotScene('hamburg-selgros-ausfahrt')?.id).toBe('hamburg-selgros-ausfahrt');
  });

  it('shows a poster with a start button, the view from above and does not autoplay', () => {
    mockMotion(false);
    render(<SpotAnimation scene={scene} language="de" />);
    expect(screen.getByTestId('spot-start')).toHaveAttribute('aria-label', 'Animation starten');
    expect(screen.getByRole('img', { name: /von oben/ })).toBeInTheDocument();
    expect(screen.getByTestId('spot-caption')).toHaveTextContent(/Ampel ist Grün/);
    expect(screen.getByTestId('spot-caption')).toHaveAttribute('aria-live', 'polite');
    expect(screen.getByText(/Vereinfachte Zeichnung/)).toBeInTheDocument();
  });

  it('offers three views, starts in the cockpit and shows no canvas on the poster', () => {
    mockMotion(false);
    render(<SpotAnimation scene={scene} language="de" />);
    expect(screen.getByTestId('spot-view-cockpit')).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('spot-view-driver')).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByTestId('spot-view-top')).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getAllByRole('button', { pressed: true }).filter((b) => /^spot-view-/.test(b.getAttribute('data-testid') ?? ''))).toHaveLength(1);
    expect(screen.queryByTestId('spot-driver-canvas')).toBeNull();
    expect(screen.queryByTestId('spot-hud')).toBeNull();
    expect(screen.getByText('Start im Cockpit')).toBeInTheDocument();
  });

  it('switches between the three views without touching the caption', () => {
    mockMotion(false);
    render(<SpotAnimation scene={scene} language="en" />);
    const caption = screen.getByTestId('spot-caption').textContent;
    for (const [id, label] of [['driver', 'Driver\'s view'], ['top', 'From above'], ['cockpit', 'Cockpit']] as const) {
      fireEvent.click(screen.getByTestId(`spot-view-${id}`));
      expect(screen.getByTestId(`spot-view-${id}`)).toHaveTextContent(label);
      expect(screen.getByTestId(`spot-view-${id}`)).toHaveAttribute('aria-pressed', 'true');
      expect(screen.getByTestId('spot-caption').textContent).toBe(caption);
    }
  });

  it('keeps the time when the view changes', () => {
    mockMotion(false);
    render(<SpotAnimation scene={scene} language="de" />);
    fireEvent.click(screen.getByTestId('spot-next'));
    fireEvent.click(screen.getByTestId('spot-next'));
    const caption = screen.getByTestId('spot-caption').textContent;
    fireEvent.click(screen.getByTestId('spot-view-top'));
    expect(screen.getByTestId('spot-view-top')).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('spot-caption').textContent).toBe(caption);
  });

  it('falls back to the view from above with a notice when WebGL is missing', async () => {
    mockMotion(false);
    vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<SpotAnimation scene={scene} language="de" />);
    fireEvent.click(screen.getByTestId('spot-start'));
    expect(await screen.findByTestId('spot-fallback', undefined, { timeout: 8000 })).toHaveTextContent(/von oben/);
    expect(screen.getByTestId('spot-view-top')).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('spot-view-cockpit')).toBeDisabled();
    expect(screen.getByTestId('spot-view-driver')).toBeDisabled();
  });

  it('has labelled controls, steps through captions and switches clips', () => {
    mockMotion(false);
    render(<SpotAnimation scene={scene} language="en" />);
    for (const name of ['Replay from the start', 'Previous step', 'Next step', 'Play', 'Animation progress']) {
      expect(screen.getByLabelText(name)).toBeInTheDocument();
    }
    const first = screen.getByTestId('spot-caption').textContent;
    fireEvent.click(screen.getByTestId('spot-next'));
    expect(screen.getByTestId('spot-caption').textContent).not.toBe(first);
    fireEvent.click(screen.getByTestId('spot-prev'));
    expect(screen.getByTestId('spot-caption').textContent).toBe(first);
    fireEvent.click(screen.getByTestId('spot-clip-mistake-2'));
    expect(screen.getByTestId('spot-clip-mistake-2')).toHaveAttribute('aria-pressed', 'true');
  });

  it('shows the Street View button once, under the animation, as a plain new-tab link', () => {
    mockMotion(false);
    const spot = getSpot('hamburg-glinder-moellner')!;
    for (const [lang, label] of [['de', 'Echte Kreuzung in Street View ansehen'], ['en', 'See the real junction in Street View']] as const) {
      const { unmount } = render(<SpotAnimation scene={scene} language={lang} streetViewHref={streetViewUrl(spot)} />);
      const links = screen.getAllByRole('link', { name: /Street View/ });
      expect(links).toHaveLength(1);
      expect(links[0]).toHaveTextContent(label);
      expect(links[0].getAttribute('href')).toBe(streetViewUrl(spot));
      expect(links[0].getAttribute('target')).toBe('_blank');
      expect(links[0].getAttribute('rel')).toBe('noopener noreferrer');
      // directly after the stage, before the caption
      const stage = screen.getByTestId('spot-stage');
      expect(stage.compareDocumentPosition(links[0]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      expect(links[0].compareDocumentPosition(screen.getByTestId('spot-caption')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      expect(document.querySelector('iframe')).toBeNull();
      unmount();
    }
    render(<SpotAnimation scene={scene} language="de" />);
    expect(screen.queryByRole('link', { name: /Street View/ })).toBeNull();
  });

  it('rings the short white line only while the caption talks about it', () => {
    mockMotion(false);
    render(<SpotAnimation scene={scene} language="de" />);
    fireEvent.click(screen.getByTestId('spot-clip-mistake-2'));
    const rings = () => document.querySelectorAll('circle[stroke="#f59e0b"]').length;
    expect(rings()).toBe(0);
    fireEvent.click(screen.getByTestId('spot-next'));
    expect(screen.getByTestId('spot-caption')).toHaveTextContent(/kurze weiße Strich/);
    expect(rings()).toBeGreaterThan(0);
  });

  it('credits the source of each scene: OpenStreetMap for the Selgros exit, the LGV aerial photo for the killer junction', () => {
    mockMotion(false);
    for (const lang of ['de', 'en'] as const) {
      const { unmount } = render(<SpotAnimation scene={getSpotScene('hamburg-selgros-ausfahrt')!} language={lang} />);
      const link = screen.getByRole('link', { name: '© OpenStreetMap contributors' });
      expect(link).toBeVisible();
      expect(link).toHaveAttribute('href', 'https://www.openstreetmap.org/copyright');
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
      expect(screen.getByTestId('spot-stage').compareDocumentPosition(link) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      expect(screen.getByTestId('spot-credit')).toHaveTextContent(/^© OpenStreetMap contributors$/);
      expect(document.body.textContent).not.toMatch(/LGV|Luftbild|aerial photo|dl-de/);
      unmount();
    }
    for (const [lang, text] of [
      ['de', 'Lage nach Luftbild 2026: Freie und Hansestadt Hamburg, LGV (dl-de/by-2-0)'],
      ['en', 'Layout based on 2026 aerial photo: Free and Hanseatic City of Hamburg, LGV (dl-de/by-2-0)'],
    ] as const) {
      const { unmount } = render(<SpotAnimation scene={scene} language={lang} />);
      expect(screen.getByTestId('spot-credit').textContent).toBe(text);
      expect(screen.getByRole('link', { name: 'dl-de/by-2-0' })).toHaveAttribute('href', 'https://www.govdata.de/dl-de/by-2-0');
      expect(document.body.textContent).not.toMatch(/OpenStreetMap/);
      unmount();
    }
  });

  it('copes with a scene that has two clips: two buttons, the heads of its pedestrian light, its own credit, a ring on the 30 sign with its plate', () => {
    mockMotion(false);
    render(<SpotAnimation scene={getSpotScene('hamburg-august-macke-weg')!} language="de" />);
    expect(screen.getAllByRole('button').filter((b) => /^spot-clip-/.test(b.getAttribute('data-testid') ?? '')).map((b) => b.textContent)).toEqual(['Fehler 1', 'Richtig']);
    expect(document.querySelectorAll('svg rect[fill="#0f172a"][stroke="#f8fafc"]')).toHaveLength(3);
    expect(document.querySelector('[data-testid="spot-stage"] svg')).toHaveTextContent(/werktags6-22h/);
    expect(screen.getByTestId('spot-credit')).toHaveTextContent(/^© OpenStreetMap contributors$/);
    const rings = () => document.querySelectorAll('circle[stroke="#f59e0b"]').length;
    expect(rings()).toBe(0);
    fireEvent.click(screen.getByTestId('spot-clip-right'));
    fireEvent.click(screen.getByTestId('spot-view-top'));
    for (let i = 0; i < 4; i++) fireEvent.click(screen.getByTestId('spot-next'));
    expect(screen.getByTestId('spot-caption')).toHaveTextContent(/eigenes 30-Schild/);
    expect(rings()).toBe(1);
    for (let i = 0; i < 2; i++) fireEvent.click(screen.getByTestId('spot-next'));
    expect(screen.getByTestId('spot-caption')).toHaveTextContent(/werktags 6 bis 22 Uhr/);
    expect(rings()).toBe(1);
    for (let i = 0; i < 2; i++) fireEvent.click(screen.getByTestId('spot-next'));
    expect(screen.getByTestId('spot-caption')).toHaveTextContent(/50-Schild/);
    expect(rings()).toBe(0);
  });

  it('long road: the view from above moves with the learner, the 30 panel is ringed while its plates are read, the other one is grey', () => {
    mockMotion(false);
    render(<SpotAnimation scene={getSpotScene('hamburg-holzmuehlenstrasse')!} language="de" />);
    fireEvent.click(screen.getByTestId('spot-clip-right'));
    fireEvent.click(screen.getByTestId('spot-view-top'));
    const box = () => document.querySelector('[data-testid="spot-stage"] svg')!.getAttribute('viewBox')!.split(' ').map(Number);
    const rings = () => document.querySelectorAll('circle[stroke="#f59e0b"]').length;
    const before = box();
    expect(before.slice(2)).toEqual([56, 42]);
    expect(rings()).toBe(0);
    fireEvent.click(screen.getByTestId('spot-next'));
    expect(screen.getByTestId('spot-caption')).toHaveTextContent(/drei Zusätze/);
    expect(box()[1]).toBeLessThan(before[1] - 30);
    expect(rings()).toBe(1);
    expect(document.querySelectorAll('svg rect[height="4"][fill="#8a919c"]')).toHaveLength(1);
    expect(document.querySelector('[data-testid="spot-stage"] svg')).toHaveTextContent(/150 mMo-Fr6-19 h/);
  });

  it('Berzeliusstraße: rings the closed road sign behind the crossing only while the caption names it; signals dark, plate readable', () => {
    render(<SpotAnimation scene={getSpotScene('hamburg-berzeliusstrasse')!} language="de" />);
    fireEvent.click(screen.getByTestId('spot-clip-right'));
    fireEvent.click(screen.getByTestId('spot-view-top'));
    const rings = () => document.querySelectorAll('circle[stroke="#f59e0b"]').length;
    const seen: number[] = [rings()];
    for (let i = 0; i < 4; i++) { fireEvent.click(screen.getByTestId('spot-next')); seen.push(rings()); }
    expect(seen).toEqual([0, 0, 0, 1, 0]);
    expect(document.querySelector('[data-testid="spot-stage"] svg')).toHaveTextContent(/30ZONEAnliegerfrei/);
    expect(document.querySelectorAll('circle[fill="#ef4444"]')).toHaveLength(0);
  });

  it('Bauerberg: date of the route under the animation, a note after each skipped part, people in the view from above, the last light ringed', () => {
    mockMotion(false);
    render(<SpotAnimation scene={getSpotScene('hamburg-bauerberg')!} language="de" />);
    expect(screen.getByTestId('spot-credit')).toHaveTextContent(/^Stand der Strecke: März 2026\. © OpenStreetMap contributors$/);
    fireEvent.click(screen.getByTestId('spot-clip-right'));
    fireEvent.click(screen.getByTestId('spot-view-top'));
    const rings = () => document.querySelectorAll('circle[stroke="#f59e0b"]').length;
    const notes: string[] = [];
    const ringed: string[] = [];
    for (let i = 0; i < 12; i++) {
      fireEvent.click(screen.getByTestId('spot-next'));
      const note = screen.queryByTestId('spot-skip');
      if (note) notes.push(note.textContent!);
      if (rings()) ringed.push(screen.getByTestId('spot-caption').textContent!);
    }
    expect(notes).toEqual(['Etwa 190 m übersprungen', 'Etwa 200 m übersprungen']);
    expect(ringed).toHaveLength(1);
    expect(ringed[0]).toMatch(/Die Ampel kommt erst jetzt/);
    expect(screen.getAllByTestId('spot-pedestrian').length).toBeGreaterThan(0);
  });

  it('copes with a scene without any signals', () => {
    mockMotion(false);
    const base = getSpotScene('hamburg-august-macke-weg')!;
    render(<SpotAnimation scene={{ ...base, signals: [], clips: base.clips.map((q) => ({ ...q, phases: [] })) }} language="de" />);
    expect(document.querySelectorAll('svg rect[fill="#0f172a"][stroke="#f8fafc"]')).toHaveLength(0);
    expect(screen.getByTestId('spot-caption')).toHaveTextContent(/Werktag/);
  });

  it('with reduced motion offers no playback, only steps', () => {
    mockMotion(true);
    render(<SpotAnimation scene={scene} language="de" />);
    expect(screen.queryByTestId('spot-play')).toBeNull();
    expect(screen.queryByTestId('spot-replay')).toBeNull();
    expect(screen.getByTestId('spot-next')).toBeInTheDocument();
  });

  it('copy has no dashes in either language', () => {
    mockMotion(false);
    for (const s of [scene, getSpotScene('hamburg-selgros-ausfahrt')!, getSpotScene('hamburg-august-macke-weg')!, getSpotScene('hamburg-holzmuehlenstrasse')!, getSpotScene('hamburg-berzeliusstrasse')!, getSpotScene('hamburg-bauerberg')!]) {
      for (const lang of ['de', 'en'] as const) {
        const { container, unmount } = render(<SpotAnimation scene={s} language={lang} streetViewHref="https://example.com" />);
        expect(container.textContent).not.toMatch(/[\u2013\u2014]/);
        unmount();
      }
    }
  });
});

describe('SpotAnimation sound', () => {
  const made: FakeAudio[] = [];
  const param = () => ({ value: 0, setTargetAtTime: vi.fn(), setValueAtTime: vi.fn(), linearRampToValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() });

  class FakeAudio {
    state = 'suspended';
    currentTime = 0;
    destination = {};
    gains: { gain: ReturnType<typeof param>; disconnect: ReturnType<typeof vi.fn> }[] = [];
    oscillators: { stop: ReturnType<typeof vi.fn> }[] = [];
    resume = vi.fn(async () => { this.state = 'running'; });
    close = vi.fn(async () => { this.state = 'closed'; });
    constructor() { made.push(this); }
    private node() { return { connect: vi.fn(), disconnect: vi.fn() }; }
    createGain() { const g = { ...this.node(), gain: param() }; this.gains.push(g); return g; }
    createBiquadFilter() { return { ...this.node(), type: '', frequency: param() }; }
    createDynamicsCompressor() { return { ...this.node(), threshold: param(), knee: param(), ratio: param(), attack: param(), release: param() }; }
    createOscillator() {
      const o = { ...this.node(), type: '', frequency: param(), onended: null as null | (() => void), start: vi.fn(), stop: vi.fn(() => o.onended?.()) };
      this.oscillators.push(o);
      return o;
    }
    // the engine gain is the second one made, after the master: its last target level
    engineLevel() { return this.gains[1].gain.setTargetAtTime.mock.lastCall?.[0]; }
  }

  let frames: FrameRequestCallback[] = [];
  const setup = () => {
    made.length = 0;
    frames = [];
    mockMotion(false);
    vi.stubGlobal('AudioContext', FakeAudio);
    vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => frames.push(f));
    vi.stubGlobal('cancelAnimationFrame', () => {});
  };
  const advance = () => act(() => { const due = frames; frames = []; due.forEach((f) => f(performance.now() + 50)); });
  const button = () => screen.getByTestId('spot-sound');
  const top = () => fireEvent.click(screen.getByTestId('spot-view-top'));

  it('is off by default, labelled, and creates no audio context before the tap', () => {
    setup();
    render(<SpotAnimation scene={scene} language="de" />);
    expect(button()).toHaveAttribute('aria-pressed', 'false');
    expect(button()).toHaveAttribute('aria-label', 'Ton einschalten');
    top();
    fireEvent.click(screen.getByTestId('spot-play'));
    advance();
    expect(made).toHaveLength(0);
  });

  it('turns on inside the tap, survives clip and view changes, and turns off again', () => {
    setup();
    render(<StrictMode><SpotAnimation scene={scene} language="en" /></StrictMode>);
    fireEvent.click(button());
    expect(made).toHaveLength(1);
    expect(made[0].resume).toHaveBeenCalled();
    expect(made[0].close).not.toHaveBeenCalled();
    top();
    fireEvent.click(screen.getByTestId('spot-clip-mistake-2'));
    expect(button()).toHaveAttribute('aria-pressed', 'true');
    expect(button()).toHaveAttribute('aria-label', 'Turn sound off');
    fireEvent.click(button());
    expect(button()).toHaveAttribute('aria-pressed', 'false');
    expect(made[0].close).toHaveBeenCalledTimes(1);
    expect(made).toHaveLength(1);
  });

  it('sounds while playing and fades out on pause, slider and hidden page', () => {
    setup();
    render(<SpotAnimation scene={scene} language="de" />);
    top();
    fireEvent.click(button());
    const play = () => { fireEvent.click(screen.getByTestId('spot-play')); advance(); };
    play();
    expect(made[0].engineLevel()).toBeGreaterThan(0);
    fireEvent.click(screen.getByTestId('spot-play'));
    expect(made[0].engineLevel()).toBe(0);
    play();
    expect(made[0].engineLevel()).toBeGreaterThan(0);
    fireEvent.change(screen.getByTestId('spot-progress'), { target: { value: '3' } });
    expect(made[0].engineLevel()).toBe(0);
    play();
    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    act(() => { document.dispatchEvent(new Event('visibilitychange')); });
    expect(made[0].engineLevel()).toBe(0);
    hidden.mockRestore();
  });

  it('stops the oscillators, disconnects and closes on unmount', () => {
    setup();
    const { unmount } = render(<SpotAnimation scene={scene} language="de" />);
    fireEvent.click(button());
    unmount();
    expect(made[0].oscillators.every((o) => o.stop.mock.calls.length === 1)).toBe(true);
    expect(made[0].gains.every((g) => g.disconnect.mock.calls.length === 1)).toBe(true);
    expect(made[0].close).toHaveBeenCalledTimes(1);
  });

  it('has no button without Web Audio, and drops it when the context cannot be made', () => {
    mockMotion(false);
    vi.stubGlobal('AudioContext', undefined);
    const { unmount } = render(<SpotAnimation scene={scene} language="de" />);
    expect(screen.queryByTestId('spot-sound')).toBeNull();
    unmount();
    vi.stubGlobal('AudioContext', class { constructor() { throw new Error('blocked'); } });
    render(<SpotAnimation scene={scene} language="de" />);
    fireEvent.click(button());
    expect(screen.queryByTestId('spot-sound')).toBeNull();
  });
});
