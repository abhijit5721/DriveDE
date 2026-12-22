/**
 * (c) 2026 DriveDE. All rights reserved.
 * This source code is proprietary and protected under international copyright law.
 */

import { examSpotsVisible, isExamSpotsPreview } from '../utils/examSpotsFlag';

export { examSpotsVisible };

export interface Bilingual<T = string> { de: T; en: T }

export interface ExamCity {
  id: string;
  name: Bilingual;
}

export interface ExamSpotMistake {
  title: Bilingual;
  why: Bilingual;
  fix: Bilingual<string[]>;
}

export interface ExamSpot {
  id: string;
  cityId: string;
  /** Only approved spots show once the feature is public. Drafts show in preview with a badge. */
  approved: boolean;
  name: Bilingual;
  streets: string;
  lat: number;
  lng: number;
  heading?: number;
  route: Bilingual;
  mistakes: ExamSpotMistake[];
  localTip?: Bilingual;
  /** Id of a scenario in examScenarios (opened by "Practise this situation"). */
  scenarioId: string;
  /** Id of an animated scene (src/data/spotScenes). Spots without one show no animation. */
  sceneId?: string;
}

export const EXAM_CITIES: ExamCity[] = [
  { id: 'hamburg', name: { de: 'Hamburg', en: 'Hamburg' } },
  { id: 'berlin', name: { de: 'Berlin', en: 'Berlin' } },
  { id: 'muenchen', name: { de: 'München', en: 'Munich' } },
  { id: 'koeln', name: { de: 'Köln', en: 'Cologne' } },
  { id: 'frankfurt', name: { de: 'Frankfurt', en: 'Frankfurt' } },
  { id: 'stuttgart', name: { de: 'Stuttgart', en: 'Stuttgart' } },
  { id: 'duesseldorf', name: { de: 'Düsseldorf', en: 'Düsseldorf' } },
  { id: 'leipzig', name: { de: 'Leipzig', en: 'Leipzig' } },
  { id: 'bremen', name: { de: 'Bremen', en: 'Bremen' } },
  { id: 'hannover', name: { de: 'Hannover', en: 'Hanover' } },
];

export const EXAM_SPOTS: ExamSpot[] = [
  {
    id: 'hamburg-glinder-moellner',
    cityId: 'hamburg',
    approved: true,
    name: { de: '"Killerkreuzung" bei Selgros', en: '"Killer junction" near Selgros' },
    streets: 'Glinder Straße / Möllner Landstraße / Oststeinbeker Weg / Willinghusener Weg',
    lat: 53.5428,
    lng: 10.1523,
    heading: 20,
    route: {
      de: 'Du kommst aus dem Oststeinbeker Weg und biegst links in die Glinder Straße ab, Richtung A1.',
      en: 'You come from Oststeinbeker Weg and turn left into Glinder Straße, towards the A1.',
    },
    mistakes: [
      {
        title: {
          de: 'Du fährst einem zweiten Auto hinterher bis in die Mitte',
          en: 'You follow a second car into the middle of the junction',
        },
        why: {
          de: 'Die Ampel springt hier sehr schnell wieder auf Rot. Das zweite Auto steht dann mitten auf der Kreuzung, wenn der Querverkehr Grün bekommt.',
          en: 'The light here goes back to red very quickly. The second car is then stuck in the middle of the junction when the cross traffic gets green.',
        },
        fix: {
          de: [
            'Lass nur ein Auto in der Mitte warten.',
            'Bleib mit deinem Auto an der Ampel stehen.',
            'Fahr erst vor, wenn das Auto die Kreuzung verlassen hat und deine Ampel noch Grün zeigt.',
          ],
          en: [
            'Let only one car wait in the middle.',
            'Stay at the light with your own car.',
            'Move up only once that car has cleared the junction and your light is still green.',
          ],
        },
      },
      {
        title: {
          de: 'Du fährst zu weit links in die Mitte',
          en: 'You drive too far left into the middle',
        },
        why: {
          de: 'Dann stehst du in der Spur der Autos, die von vorne geradeaus kommen.',
          en: 'Then you are standing in the lane of the cars coming straight towards you.',
        },
        fix: {
          de: [
            'Halte dich leicht rechts. Der kurze weiße Strich in der Mitte bleibt links von dir.',
            'Rolle langsam bis zur Mitte, warte dort mit geraden Rädern und lass die Autos aus der Gegenrichtung durch. Will von vorne auch jemand links abbiegen, biegt ihr voreinander ab.',
            'Mach den Schulterblick und biege dann auf die linke Spur ab.',
          ],
          en: [
            'Keep slightly to the right. The short white line in the middle stays on your left.',
            'Roll slowly to the middle, wait there with your wheels straight and let the oncoming cars through. If someone from the front also wants to turn left, you each turn in front of the other.',
            'Do your shoulder check, then turn into the left lane.',
          ],
        },
      },
    ],
    localTip: {
      de: 'Nur ein Auto in der Mitte ist eine Empfehlung für diese Kreuzung, keine Verkehrsregel. An anderen Kreuzungen passen vielleicht mehr Autos zum Warten in die Mitte.',
      en: 'Only one car in the middle is a recommendation for this junction, not a traffic rule. At other junctions more cars may be able to wait in the middle.',
    },
    scenarioId: 'linksabbiegen-gegenverkehr',
    sceneId: 'hamburg-glinder-moellner',
  },
  {
    id: 'hamburg-selgros-ausfahrt',
    cityId: 'hamburg',
    approved: true,
    name: { de: 'Ausfahrt Selgros Öjendorf', en: 'Selgros Öjendorf exit' },
    streets: 'Selgros-Ausfahrt / Glinder Straße',
    lat: 53.5436,
    lng: 10.1487,
    route: {
      de: 'Du fährst vom Parkplatz zur Ampel und biegst links in die Glinder Straße ab.',
      en: 'You drive from the car park to the light and turn left into Glinder Straße.',
    },
    mistakes: [
      {
        title: {
          de: 'Du biegst ab, sobald der Gegenverkehr geradeaus steht, obwohl noch Rechtsabbieger kommen',
          en: 'You turn as soon as oncoming straight traffic stops, although right-turners are still coming',
        },
        why: {
          de: 'Wenn du links abbiegst, dürfen auch die Rechtsabbieger aus der Gegenrichtung zuerst fahren (§ 9 Abs. 4 StVO).',
          en: 'When you turn left, oncoming traffic turning right also goes first (§ 9 Abs. 4 StVO).',
        },
        fix: {
          de: [
            'Fahr langsam bis in die Mitte, zum Kreuz auf dem Boden.',
            'Warte, bis der Gegenverkehr geradeaus und alle Rechtsabbieger durch sind.',
            'Schau kurz nach rechts: Steht der Querverkehr noch?',
            'Achte auf Fußgänger und Radfahrer, dann biege ab.',
          ],
          en: [
            'Drive slowly to the middle, to the cross marked on the ground.',
            'Wait until the oncoming straight traffic and all right-turners are through.',
            'Glance to the right: is the cross traffic still stopped?',
            'Check for pedestrians and cyclists, then turn.',
          ],
        },
      },
      {
        title: {
          de: 'Die kurze Grünphase überrascht dich gleich am Anfang, oder du übersiehst die Ampel',
          en: 'The short green phase catches you out right at the start, or you overlook the light',
        },
        why: {
          de: 'Die Grünphase ist kurz und kommt direkt zu Beginn der Fahrt. Wer spät hinschaut, verpasst Grün oder fährt hektisch los.',
          en: 'The green phase is short and comes right at the start of the drive. If you look late, you miss the green or set off in a rush.',
        },
        fix: {
          de: [
            'Behalte die Ampel schon vom Parkplatz aus im Blick.',
            'Nimm die linke Spur: Sie gilt für geradeaus und links, die rechte Spur nur für rechts.',
            'Sei startklar, wenn es Grün wird.',
          ],
          en: [
            'Watch the light early, already from the car park.',
            'Take the left lane: it is for straight on and left, the right lane is for turning right only.',
            'Be ready to go when it turns green.',
          ],
        },
      },
    ],
    scenarioId: 'linksabbiegen-gegenverkehr',
  },
];

export function getCity(id: string | null | undefined): ExamCity | undefined {
  return EXAM_CITIES.find((c) => c.id === id);
}

/** Spots of a city. Unapproved ones only when asked for (preview). */
export function spotsForCity(cityId: string, includeUnapproved: boolean): ExamSpot[] {
  return EXAM_SPOTS.filter((s) => s.cityId === cityId && (includeUnapproved || s.approved));
}

/** Preview shows drafts too; the public feature shows approved spots only. */
export function visibleSpotsForCity(cityId: string): ExamSpot[] {
  return spotsForCity(cityId, isExamSpotsPreview());
}

export function getSpot(id: string | null | undefined): ExamSpot | undefined {
  return EXAM_SPOTS.find((s) => s.id === id);
}

/** Plain link: nothing is loaded from Google until the learner taps it. */
export function streetViewUrl(spot: ExamSpot): string {
  const heading = spot.heading === undefined ? '' : `&heading=${spot.heading}`;
  return `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${spot.lat},${spot.lng}${heading}&pitch=5&fov=80`;
}

export function mapsUrl(spot: ExamSpot): string {
  return `https://www.google.com/maps/search/?api=1&query=${spot.lat},${spot.lng}`;
}

/** Plain link: nothing is loaded from Apple until the learner taps it. */
export function appleMapsUrl(spot: ExamSpot, language: 'de' | 'en'): string {
  return `https://maps.apple.com/?ll=${spot.lat},${spot.lng}&q=${encodeURIComponent(spot.name[language])}&z=18`;
}

const WISH_KEY = 'drivede_exam_city_wishes';

export function readCityWishes(): string[] {
  try {
    const raw = localStorage.getItem(WISH_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

/** Returns true when the wish is new (so the caller sends the event exactly once). */
export function addCityWish(cityId: string): boolean {
  const wishes = readCityWishes();
  if (wishes.includes(cityId)) return false;
  try { localStorage.setItem(WISH_KEY, JSON.stringify([...wishes, cityId])); } catch { /* storage blocked */ }
  return true;
}
