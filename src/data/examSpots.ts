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
    heading: 170,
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
            'Links von dir ist eine Verkehrsinsel: Warte leicht schräg nach links.',
            'Warte, bis der Gegenverkehr geradeaus und alle Rechtsabbieger durch sind.',
            'Schau kurz nach rechts: Steht der Querverkehr noch?',
            'Achte auf Fußgänger und Radfahrer, dann biege ab.',
          ],
          en: [
            'Drive slowly to the middle, to the cross marked on the ground.',
            'There is a traffic island on your left: wait slightly angled to the left.',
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
    localTip: {
      de: 'Leicht schräg mit Insel, gerade ohne Insel: Das ist ein Tipp von Fahrlehrern, keine Verkehrsregel.',
      en: 'Slightly angled with an island, straight without one: this is a tip from driving instructors, not a traffic rule.',
    },
    scenarioId: 'linksabbiegen-gegenverkehr',
    sceneId: 'hamburg-selgros-ausfahrt',
  },
  {
    id: 'hamburg-berzeliusstrasse',
    cityId: 'hamburg',
    approved: true,
    name: { de: 'Berzeliusstraße am Bahnübergang', en: 'Berzeliusstraße at the level crossing' },
    streets: 'Berzeliusstraße, Billbrook',
    lat: 53.53273,
    lng: 10.10512,
    heading: 127,
    route: {
      de: 'Du fährst die Berzeliusstraße entlang auf den Bahnübergang zu.',
      en: 'You drive along Berzeliusstraße towards the level crossing.',
    },
    mistakes: [
      {
        title: {
          de: 'Du schaust nur auf den Bahnübergang und übersiehst das Verbotsschild mit dem Zusatz "Anlieger frei"',
          en: 'You only watch the level crossing and miss the prohibition sign with the plate "Anlieger frei" (residents only)',
        },
        why: {
          de: 'In der Prüfung bist du kein Anlieger. Du darfst hier nicht einfahren.',
          en: 'In the exam you are not a resident. You must not drive in here.',
        },
        fix: {
          de: [
            'Schau auch hinter den Bahnübergang: Rechts stehen dort das Verbotsschild und der Zusatz "Anlieger frei".',
            'Fahr dort nicht hinein. "Anlieger frei" gilt nur für Leute, die dort ein Ziel haben.',
            'Fahr nicht über die Haltlinie. Wende selbstständig vor dem Bahnübergang, wenn es dort sicher und erlaubt ist, und sag dem Prüfer kurz, warum.',
          ],
          en: [
            'Look beyond the level crossing too: on the right there are the prohibition sign and the plate "Anlieger frei" (residents only).',
            'Do not drive in there. "Anlieger frei" only applies to people who have a destination there.',
            'Do not drive over the stop line. Turn around on your own before the level crossing if it is safe and allowed there, and briefly tell the examiner why.',
          ],
        },
      },
    ],
    scenarioId: 'bahnuebergang',
    sceneId: 'hamburg-berzeliusstrasse',
  },
  {
    id: 'hamburg-august-macke-weg',
    cityId: 'hamburg',
    approved: true,
    name: { de: 'Ausfahrt August-Macke-Weg', en: 'August-Macke-Weg exit' },
    streets: 'August-Macke-Weg / Havighorster Redder, Mümmelmannsberg',
    lat: 53.52720,
    lng: 10.14197,
    heading: 0,
    route: {
      de: 'Du fährst aus dem August-Macke-Weg und biegst rechts in den Havighorster Redder ab.',
      en: 'You leave August-Macke-Weg and turn right into Havighorster Redder.',
    },
    mistakes: [
      {
        title: {
          de: 'Nach "Ende Tempo-30-Zone" beschleunigst du auf 50',
          en: 'After "end of 30 zone" you speed up to 50',
        },
        why: {
          de: 'Auf dem Havighorster Redder steht direkt ein eigenes 30-Schild. Das Ende der Zone heißt nicht automatisch 50.',
          en: 'Havighorster Redder has its own 30 sign right there. The end of the zone does not automatically mean 50.',
        },
        fix: {
          de: [
            'Beachte "Vorfahrt gewähren" beim Abbiegen.',
            'Schau nach dem Abbiegen sofort nach dem nächsten Tempo-Schild.',
            'Lies auch das Zusatzschild: Die 30 gilt werktags von 6 bis 22 Uhr. Auch Samstag ist ein Werktag.',
            'Bleib in dieser Zeit bei 30, bis das 50-Schild kommt.',
          ],
          en: [
            'Obey "give way" when you turn.',
            'Right after the turn, look for the next speed sign.',
            'Read the plate below it too: the 30 applies on working days ("werktags") from 6:00 to 22:00. Saturday counts as a working day.',
            'During these hours, stay at 30 until you reach the 50 sign.',
          ],
        },
      },
    ],
    scenarioId: 'tempo-30-zone',
    sceneId: 'hamburg-august-macke-weg',
  },
  {
    id: 'hamburg-bauerberg',
    cityId: 'hamburg',
    approved: true,
    name: { de: 'Bauerberg: Grünpfeil und rote Ampel', en: 'Bauerberg: green arrow and red light' },
    streets: 'Horner Landstraße / Bauerberg / Rennbahnstraße, Horn',
    lat: 53.55300,
    lng: 10.08250,
    heading: 77,
    route: {
      de: 'Du kommst aus Billstedt über die Horner Landstraße, biegst an der Ampel rechts in den Bauerberg ab und fährst bis zur Rennbahnstraße.',
      en: 'You come from Billstedt along Horner Landstraße, turn right at the light into Bauerberg and drive to Rennbahnstraße.',
    },
    mistakes: [
      {
        title: {
          de: 'Du rollst beim Grünpfeil ohne Halt über die Haltlinie',
          en: 'You roll over the stop line at the green arrow without stopping',
        },
        why: {
          de: 'Beim Grünpfeil musst du erst vollständig an der Haltlinie anhalten.',
          en: 'At a green arrow you must first come to a full stop at the stop line.',
        },
        fix: {
          de: [
            'Halt komplett an.',
            'Roll dann langsam vor und schau nach links.',
            'Mach den Schulterblick nach rechts.',
          ],
          en: [
            'Come to a full stop.',
            'Then roll forward slowly and look left.',
            'Do your shoulder check to the right.',
          ],
        },
      },
      {
        title: {
          de: 'Am Ende fährst du über Rot',
          en: 'At the end you run the red light',
        },
        why: {
          de: 'Nach dem Zebrastreifen musst du Vorfahrt gewähren und darfst nur nach rechts. Die Ampel kommt erst beim Abbiegen, deshalb übersieht man sie leicht. Über Rot beendet die Prüfung sofort.',
          en: 'After the zebra crossing you must give way and may only turn right. The light only comes while you are turning, so it is easy to miss. Running a red light ends the exam at once.',
        },
        fix: {
          de: [
            'Lass Fußgänger am Zebrastreifen gehen.',
            'Gewähre Radfahrern und Autos Vorfahrt.',
            'Schau beim Abbiegen auf die Ampel und halte bei Rot an der Haltlinie.',
          ],
          en: [
            'Let pedestrians cross at the zebra crossing.',
            'Give way to cyclists and cars.',
            'Look at the light while you turn and stop at the stop line when it is red.',
          ],
        },
      },
    ],
    localTip: {
      de: 'Rechts mündet das Ende einer Einbahnstraße, dort kommen Autos und Radfahrer heraus. Die Straße ist eng, halte genug Abstand zu parkenden Autos. Stand der Strecke: März 2026. Wegen der U-Bahn-Baustelle kann sich die Lage geändert haben.',
      en: 'On the right, the end of a one-way street joins, and cars and cyclists come out there. The street is narrow, so keep enough distance from parked cars. Route as of March 2026. The layout may have changed because of the metro building site.',
    },
    scenarioId: 'gruenpfeil',
    sceneId: 'hamburg-bauerberg',
  },
  {
    id: 'hamburg-holzmuehlenstrasse',
    cityId: 'hamburg',
    approved: true,
    name: { de: 'Holzmühlenstraße: 30 für 150 m', en: 'Holzmühlenstraße: 30 for 150 m' },
    streets: 'Walddörferstraße / Holzmühlenstraße, Wandsbek',
    lat: 53.58080,
    lng: 10.08095,
    heading: 350,
    route: {
      de: 'Du fährst die Walddörferstraße entlang und biegst an der Ampel links in die Holzmühlenstraße ab.',
      en: 'You drive along Walddörferstraße and turn left at the light into Holzmühlenstraße.',
    },
    mistakes: [
      {
        title: {
          de: 'Du übersiehst das 30-Schild mit den Zusatzzeichen "Kindergarten" und "150 m"',
          en: 'You miss the 30 sign with the plates "Kindergarten" and "150 m"',
        },
        why: {
          de: 'Die 30 gilt nur auf dieser Strecke. Wer zu schnell fährt oder danach unnötig langsam bleibt, fällt auf.',
          en: 'The 30 only applies on this stretch. Driving too fast, or staying needlessly slow afterwards, gets noticed.',
        },
        fix: {
          de: [
            'Lies alle Zusatzzeichen unter dem Schild: Kindergarten, 150 m und Montag bis Freitag von 6 bis 19 Uhr.',
            'Fahr in dieser Zeit 150 m lang 30.',
            'Danach gilt wieder 50, wenn kein anderes Schild steht.',
          ],
          en: [
            'Read every plate under the sign: Kindergarten, 150 m and Monday to Friday, 6:00 to 19:00.',
            'During these hours, drive 30 for 150 m.',
            'After that, 50 applies again unless another sign says otherwise.',
          ],
        },
      },
    ],
    scenarioId: 'tempo-30-zone',
    sceneId: 'hamburg-holzmuehlenstrasse',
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
