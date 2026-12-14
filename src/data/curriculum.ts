/**
 * (c) 2026 DriveDE. All rights reserved.
 * This source code is proprietary and protected under international copyright law.
 */

import type { Chapter, Lesson, ManeuverStep, QuizQuestion, GuidedPoint, LessonScenario, TrafficSign } from '../types';
import { TRANSLATIONS } from './translations';

// Helper to map scenarios from translations
const getScenario = (id: string, arrayName: 'scenarios' | 'vehicleCheckScenarios' = 'scenarios'): LessonScenario => {
  const deArray = (TRANSLATIONS.de.curriculumData[arrayName] || []) as any[];
  const enArray = (TRANSLATIONS.en.curriculumData[arrayName] || []) as any[];
  
  let de = deArray?.find(s => s.id === id);
  let en = enArray?.find(s => s.id === id);

  if (!de) {
    const deLessons = (TRANSLATIONS.de.curriculumData as any).lessons;
    if (deLessons) {
      for (const lessonId in deLessons) {
        const lesson = deLessons[lessonId];
        if (lesson.scenarios) {
          const found = lesson.scenarios.find((s: any) => s.id === id);
          if (found) { de = found; break; }
        }
        if (lesson.vehicleCheckScenarios) {
          const found = lesson.vehicleCheckScenarios.find((s: any) => s.id === id);
          if (found) { de = found; break; }
        }
      }
    }
  }

  if (!en) {
    const enLessons = (TRANSLATIONS.en.curriculumData as any).lessons;
    if (enLessons) {
      for (const lessonId in enLessons) {
        const lesson = enLessons[lessonId];
        if (lesson.scenarios) {
          const found = lesson.scenarios.find((s: any) => s.id === id);
          if (found) { en = found; break; }
        }
        if (lesson.vehicleCheckScenarios) {
          const found = lesson.vehicleCheckScenarios.find((s: any) => s.id === id);
          if (found) { en = found; break; }
        }
      }
    }
  }
  
  if (!de) {
    console.warn(`Scenario not found: ${id} in ${arrayName}`);
    return {
      id,
      titleDe: id,
      titleEn: id,
      situationDe: '',
      situationEn: '',
      steps: []
    };
  }
  
  return {
    id,
    titleDe: de.title || '',
    titleEn: en?.title || de.title || '',
    situationDe: de.situation || '',
    situationEn: en?.situation || de.situation || '',
    steps: (de.steps || []).filter(Boolean).map((step: any, idx: number) => ({
      id: idx + 1,
      titleDe: step.title || '',
      titleEn: en?.steps?.[idx]?.title || step.title || '',
      descriptionDe: step.description || '',
      descriptionEn: en?.steps?.[idx]?.description || step.description || '',
      icon: step.icon || 'Circle',
      critical: step.critical || false,
    })),
    mistakes: (de.mistakes || []).filter(Boolean).map((m: any, idx: number) => ({
      id: `m-${idx}`,
      titleDe: m.title || '',
      titleEn: en?.mistakes?.[idx]?.title || m.title || '',
      contentDe: m.content || '',
      contentEn: en?.mistakes?.[idx]?.content || m.content || '',
      type: 'warning'
    }))
  };
};

// Helper to map guided points from translations
const getGuidedPoints = (key: keyof typeof TRANSLATIONS.de.curriculumData.guidedPoints, prefix: string): GuidedPoint[] => {
  const dePoints = (TRANSLATIONS.de.curriculumData.guidedPoints?.[key] || []) as any[];
  const enPoints = (TRANSLATIONS.en.curriculumData.guidedPoints?.[key] || []) as any[];
  
  return dePoints.filter(Boolean).map((point, index) => ({
    id: `${prefix}-${index}`,
    titleDe: point.title || '',
    titleEn: enPoints?.[index]?.title || point.title || '',
    contentDe: point.content || '',
    contentEn: enPoints?.[index]?.content || point.content || '',
    emphasis: 'safety',
  }));
};

// Helper to map traffic signs from translations
const getTrafficSign = (id: string, overrides: Partial<TrafficSign> = {}): TrafficSign => {
  let de = (TRANSLATIONS.de.curriculumData.trafficSigns as any)?.[id];
  let en = (TRANSLATIONS.en.curriculumData.trafficSigns as any)?.[id];

  if (!de) {
    const deLessons = (TRANSLATIONS.de.curriculumData as any).lessons;
    // Check lessons
    if (deLessons) {
      for (const lessonId in deLessons) {
        const lesson = deLessons[lessonId];
        if (lesson.vehicleCheckVisuals) {
          const found = lesson.vehicleCheckVisuals.find((s: any) => s.id === id);
          if (found) { de = found; break; }
        }
      }
    }
    // Check top-level vehicleCheckVisuals if still not found
    if (!de) {
      const deVCV = (TRANSLATIONS.de.curriculumData as any).vehicleCheckVisuals;
      if (deVCV) {
        const found = deVCV.find((s: any) => s.id === id);
        if (found) de = found;
      }
    }
  }

  if (!en) {
    const enLessons = (TRANSLATIONS.en.curriculumData as any).lessons;
    // Check lessons
    if (enLessons) {
      for (const lessonId in enLessons) {
        const lesson = enLessons[lessonId];
        if (lesson.vehicleCheckVisuals) {
          const found = lesson.vehicleCheckVisuals.find((s: any) => s.id === id);
          if (found) { en = found; break; }
        }
      }
    }
    // Check top-level vehicleCheckVisuals if still not found
    if (!en) {
      const enVCV = (TRANSLATIONS.en.curriculumData as any).vehicleCheckVisuals;
      if (enVCV) {
        const found = enVCV.find((s: any) => s.id === id);
        if (found) en = found;
      }
    }
  }
  
  if (!de) {
    return {
      id,
      titleDe: id,
      titleEn: id,
      descriptionDe: '',
      descriptionEn: '',
      ...overrides
    };
  }

  return {
    id,
    titleDe: de?.title || '',
    titleEn: en?.title || de?.title || '',
    descriptionDe: de?.description || '',
    descriptionEn: en?.description || de?.description || '',
    ...overrides
  };
};


const getLessonStrings = (id: string) => {
  const de = (TRANSLATIONS.de.curriculumData as any).lessons[id];
  const en = (TRANSLATIONS.en.curriculumData as any).lessons[id];
  
  if (!de) return { titleDe: id, titleEn: id, descriptionDe: '', descriptionEn: '' };

  const result: any = {
    titleDe: de.title || '',
    titleEn: en?.title || de.title || '',
    descriptionDe: de.description || '',
    descriptionEn: en?.description || de.description || '',
  };

  if (de.tips) {
    result.tips = de.tips.filter(Boolean).map((tip: any, index: number) => ({
      ...tip,
      titleDe: tip.title || '',
      titleEn: en?.tips?.[index]?.title || tip.title || '',
      contentDe: tip.content || '',
      contentEn: en?.tips?.[index]?.content || tip.content || '',
    }));
  }

  if (de.guidedPoints) {
    result.guidedPoints = de.guidedPoints.filter(Boolean).map((gp: any, index: number) => ({
      ...gp,
      titleDe: gp.title || '',
      titleEn: en?.guidedPoints?.[index]?.title || gp.title || '',
      contentDe: gp.content || '',
      contentEn: en?.guidedPoints?.[index]?.content || gp.content || '',
    }));
  }

  if (de.glossary) {
    result.glossary = de.glossary.filter(Boolean).map((item: any, index: number) => ({
      ...item,
      german: item.german || item.term || '',
      english: en?.glossary?.[index]?.german || en?.glossary?.[index]?.term || item.german || item.term || '',
      noteDe: item.noteDe || item.note || '',
      noteEn: en?.glossary?.[index]?.noteDe || en?.glossary?.[index]?.note || item.noteDe || item.note || '',
    }));
  }

  if (de.examinerCommands) {
    result.examinerCommands = de.examinerCommands.filter(Boolean).map((cmd: any, index: number) => ({
      ...cmd,
      commandDe: cmd.commandDe || cmd.command || '',
      commandEn: en?.examinerCommands?.[index]?.commandDe || en?.examinerCommands?.[index]?.command || cmd.commandDe || cmd.command || '',
      noteDe: cmd.noteDe || cmd.note || '',
      noteEn: en?.examinerCommands?.[index]?.noteDe || en?.examinerCommands?.[index]?.note || cmd.noteDe || cmd.note || '',
    }));
  }

  if (de.scenarioSectionTitle) {
    result.scenarioSectionTitleDe = de.scenarioSectionTitle;
    result.scenarioSectionTitleEn = en?.scenarioSectionTitle || de.scenarioSectionTitle;
  }
  if (de.scenarioSectionSubtitle) {
    result.scenarioSectionSubtitleDe = de.scenarioSectionSubtitle;
    result.scenarioSectionSubtitleEn = en?.scenarioSectionSubtitle || de.scenarioSectionSubtitle;
  }

  // Scenarios mapping
  if (de.scenarios) {
    result.scenarios = de.scenarios.map((scenario: any, sIdx: number) => {
      const enScenario = en?.scenarios?.[sIdx];
      return {
        id: scenario.id,
        titleDe: scenario.title,
        titleEn: enScenario?.title || scenario.title,
        situationDe: scenario.situation,
        situationEn: enScenario?.situation || scenario.situation,
        steps: scenario.steps.map((step: any, stepIdx: number) => {
          const enStep = enScenario?.steps?.[stepIdx];
          return {
            id: step.id,
            titleDe: step.title,
            titleEn: enStep?.title || step.title,
            descriptionDe: step.description,
            descriptionEn: enStep?.description || step.description,
            icon: step.icon,
            critical: step.critical,
          };
        }),
      };
    });
  }

  return result;
};

// Helper to map arrays from curriculumData
const getTranslatedArray = <T>(
  arrayName: keyof typeof TRANSLATIONS.de.curriculumData,
  mapper: (de: any, en: any, index: number) => T
): T[] => {
  const de = TRANSLATIONS.de.curriculumData[arrayName] as any[];
  const en = TRANSLATIONS.en.curriculumData[arrayName] as any[];
  if (!de || !en) return [];
  return de.map((item, index) => mapper(item, en[index], index));
};

// Helper to map steps from curriculumData
const getSteps = (
  arrayName: keyof typeof TRANSLATIONS.de.curriculumData,
  icons: string[],
  criticalFlags: boolean[]
): ManeuverStep[] => {
  return getTranslatedArray(arrayName, (de, en, index) => ({
    id: index + 1,
    titleDe: de.title,
    titleEn: en?.title || de.title,
    descriptionDe: de.description,
    descriptionEn: en?.description || de.description,
    icon: icons[index] || 'CheckCircle',
    critical: criticalFlags[index] || false,
  }));
};

// Basics chapter steps
const basics1Steps: ManeuverStep[] = getSteps(
  'basics1Steps',
  ['ArrowRight', 'AlignCenter', 'Eye', 'AlertTriangle', 'Target', 'Lock', 'Search'],
  [false, false, false, true, false, true, true]
);

const basics1bSteps: ManeuverStep[] = getSteps(
  'basics1bSteps',
  ['Eye', 'Search', 'ArrowLeft', 'ArrowRight', 'CornerDownRight', 'CheckCircle'],
  [false, true, true, true, true, false]
);

const basics2Steps: ManeuverStep[] = getSteps(
  'basics2Steps',
  ['Gauge', 'Eye', 'Target', 'ArrowUp', 'AlertTriangle', 'Square', 'Lock'],
  [false, true, false, false, false, true, false]
);

const basics2aSteps: ManeuverStep[] = getSteps(
  'basics2aSteps',
  ['Activity', 'Circle', 'Gauge', 'Eye', 'ArrowUp', 'Square', 'Lock'],
  [false, true, false, true, false, false, true]
);

// Parallel Parking Steps
const parallelParkingSteps: ManeuverStep[] = getSteps(
  'parallelParkingSteps',
  ['Search', 'ArrowRight', 'Eye', 'RotateCcw', 'RotateCw', 'AlignCenter', 'CheckCircle'],
  [false, false, true, true, false, false, true]
);

// Reverse Parking Steps
const reverseParkingSteps: ManeuverStep[] = getSteps(
  'reverseParkingSteps',
  ['Target', 'Eye', 'CornerDownRight', 'Search', 'AlignCenter', 'CheckCircle'],
  [false, true, false, false, false, false]
);

// Three-Point Turn Steps
const threePointTurnSteps: ManeuverStep[] = getSteps(
  'threePointTurnSteps',
  ['Eye', 'ArrowLeft', 'Square', 'RotateCw', 'Square', 'ArrowUp'],
  [true, false, false, true, false, false]
);

// Emergency Braking Steps for MANUAL
const emergencyBrakingStepsManual: ManeuverStep[] = getSteps(
  'emergencyBrakingStepsManual',
  ['Gauge', 'Eye', 'Zap', 'Activity', 'Move', 'Wind', 'RefreshCw'],
  [false, true, true, false, false, false, true]
);

// Emergency Braking Steps for AUTOMATIC
const emergencyBrakingStepsAutomatic: ManeuverStep[] = getSteps(
  'emergencyBrakingStepsAutomatic',
  ['Gauge', 'Eye', 'Zap', 'Move', 'Wind', 'RefreshCw'],
  [false, true, true, false, false, true]
);









const wendenGuidedPoints: GuidedPoint[] = (TRANSLATIONS.de.curriculumData.wendenGuidedPoints || []).map((item, index) => ({
  id: `wenden-gp${index + 1}`,
  titleDe: item.title,
  titleEn: TRANSLATIONS.en.curriculumData.wendenGuidedPoints?.[index]?.title || item.title,
  contentDe: item.content,
  contentEn: TRANSLATIONS.en.curriculumData.wendenGuidedPoints?.[index]?.content || item.content,
  emphasis: (['exam', 'look', 'safety', 'exam', 'safety', 'priority', 'exam'] as const)[index],
}));

const leftTurnGuidedPoints: GuidedPoint[] = (TRANSLATIONS.de.curriculumData.leftTurnGuidedPoints || []).map((item, index) => ({
  id: `left-turn-gp${index + 1}`,
  titleDe: item.title,
  titleEn: TRANSLATIONS.en.curriculumData.leftTurnGuidedPoints?.[index]?.title || item.title,
  contentDe: item.content,
  contentEn: TRANSLATIONS.en.curriculumData.leftTurnGuidedPoints?.[index]?.content || item.content,
  emphasis: (['safety', 'look', 'priority', 'exam', 'priority', 'safety', 'exam'] as const)[index],
}));

const germanRoadGlossary = (TRANSLATIONS.de.curriculumData.glossary || []).map((item, index) => ({
  id: `glossary-${item.term.toLowerCase().replace(/[^a-z]/g, '-')}`,
  german: item.term,
  english: TRANSLATIONS.en.curriculumData.glossary?.[index]?.term || item.term,
  noteDe: item.note,
  noteEn: TRANSLATIONS.en.curriculumData.glossary?.[index]?.note || item.note,
}));

const examinerCommandsCore = (TRANSLATIONS.de.curriculumData.examinerCommands || []).map((item, index) => ({
  id: `cmd-${index}`,
  commandDe: item.command,
  commandEn: TRANSLATIONS.en.curriculumData.examinerCommands?.[index]?.command || item.command,
  noteDe: item.note,
  noteEn: TRANSLATIONS.en.curriculumData.examinerCommands?.[index]?.note || item.note,
}));

const signGreenArrow: TrafficSign = {
  id: 'sign-green-arrow',
  code: 'Zeichen 720',
  titleDe: TRANSLATIONS.de.curriculumData.trafficSigns.greenArrow.title,
  titleEn: TRANSLATIONS.en.curriculumData.trafficSigns.greenArrow.title,
  descriptionDe: TRANSLATIONS.de.curriculumData.trafficSigns.greenArrow.description,
  descriptionEn: TRANSLATIONS.en.curriculumData.trafficSigns.greenArrow.description,
  category: 'traffic-light',
};

const signGreenArrowSignal: TrafficSign = {
  id: 'sign-green-arrow-signal',
  code: 'Lichtzeichen',
  titleDe: TRANSLATIONS.de.curriculumData.trafficSigns.greenArrowSignal.title,
  titleEn: TRANSLATIONS.en.curriculumData.trafficSigns.greenArrowSignal.title,
  descriptionDe: TRANSLATIONS.de.curriculumData.trafficSigns.greenArrowSignal.description,
  descriptionEn: TRANSLATIONS.en.curriculumData.trafficSigns.greenArrowSignal.description,
  category: 'traffic-light',
  variant: 'left', // Protected left-turn arrow signal, matches "Turning (Left)" lesson context
};

const leftTurnScenarios: LessonScenario[] = TRANSLATIONS.de.curriculumData.scenarios
  .filter(s => s.id.startsWith('left-turn-'))
  .map(s => getScenario(s.id));


const rightBeforeLeftGuidedPoints: GuidedPoint[] = getGuidedPoints('rightBeforeLeft', 'rvl-gp');


const laneChangeGuidedPoints: GuidedPoint[] = getGuidedPoints('laneChange', 'lane-gp');


// Traffic Sign Definitions
// These objects are used throughout the curriculum lessons.
// IDs should match the cases in TrafficSignIcon.tsx for custom SVG rendering.
const signRoundabout: TrafficSign = {
  id: 'sign-roundabout',
  code: 'Zeichen 215',
  titleDe: 'Kreisverkehr',
  titleEn: 'Roundabout',
  descriptionDe: 'Zeigt einen Kreisverkehr an. Zusammen mit Zeichen 205 haben Fahrzeuge im Kreisverkehr Vorfahrt.',
  descriptionEn: 'Indicates a roundabout. Together with sign 205, vehicles in the roundabout have priority.',
  category: 'mandatory',
};

const signYield: TrafficSign = {
  id: 'sign-yield',
  code: 'Zeichen 205',
  titleDe: 'Vorfahrt gewähren',

  titleEn: 'Yield',
  descriptionDe: 'Sie müssen dem Querverkehr oder dem Verkehr im Kreisverkehr Vorfahrt gewähren.',
  descriptionEn: 'You must yield to cross traffic or traffic already in the roundabout.',
  category: 'priority',
};

const signStop: TrafficSign = {
  id: 'sign-stop',
  code: 'Zeichen 206',
  titleDe: 'Halt! Vorfahrt gewähren',
  titleEn: 'Stop',
  descriptionDe: 'Haltpflicht! Das Fahrzeug muss an der Haltlinie (oder Sichtlinie) vollständig zum Stillstand kommen.',
  descriptionEn: 'Mandatory stop! The vehicle must come to a complete standstill at the stop line (or line of sight).',
  category: 'priority',
};

const signPedestrianCrossing: TrafficSign = {
  id: 'sign-crosswalk',
  code: 'Zeichen 350',
  titleDe: 'Fußgängerüberweg',

  titleEn: 'Pedestrian Crossing',
  descriptionDe: 'Markiert einen Zebrastreifen. Fußgänger haben hier Vorrang.',
  descriptionEn: 'Marks a zebra crossing. Pedestrians have priority here.',
  category: 'pedestrian',
};

const signPriorityRoadBending: TrafficSign = {
  id: 'sign-bending-priority',
  code: 'Zeichen 306',
  titleDe: 'Vorfahrtstraße mit Verlauf',
  titleEn: 'Priority Road with Course',
  descriptionDe: 'Die dicke Linie zeigt, wie die Vorfahrtstraße verläuft. Beim Verlassen oder Folgen gelten Blink- und Wartepflichten je nach Fahrtrichtung.',
  descriptionEn: 'The thick line shows how the priority road bends. Depending on your route, signaling and yielding duties apply.',
  category: 'priority',
  variant: 'bottom-left', // Priority road bends left, matches "Turning (Left)" lesson context
};

const signYieldBending: TrafficSign = {
  id: 'sign-yield-bending',
  code: 'Zeichen 205 + 1002',
  titleDe: 'Vorfahrt gewähren (abknickend)',
  titleEn: 'Yield (Bending Priority)',
  descriptionDe: 'Sie befinden sich auf der untergeordneten Straße und müssen allen Fahrzeugen auf der Vorfahrtstraße Vorrang gewähren.',
  descriptionEn: 'You are on the subordinate road and must yield to all vehicles on the priority road.',
  category: 'priority',
};

const signStopBending: TrafficSign = {
  id: 'sign-stop-bending',
  code: 'Zeichen 206 + 1002',
  titleDe: 'Halt! Vorfahrt gewähren (abknickend)',
  titleEn: 'Stop (Bending Priority)',
  descriptionDe: 'Haltpflicht an der Nebenstraße! Stoppen Sie an der Linie und gewähren Sie der Hauptstraße Vorrang.',
  descriptionEn: 'Mandatory stop at the side street! Stop at the line and yield to the main road.',
  category: 'priority',
};

const signOneWay: TrafficSign = {
  id: 'sign-one-way',
  code: 'Zeichen 220',
  titleDe: 'Einbahnstraße',
  titleEn: 'One-Way Street',
  descriptionDe: 'Schreibt die Fahrtrichtung vor. Parken ist links und rechts erlaubt.',
  descriptionEn: 'Prescribes the direction of travel. Parking is allowed on both left and right.',
  category: 'mandatory',
};

const signNoEntry: TrafficSign = {
  id: 'sign-no-entry',
  code: 'Zeichen 267',
  titleDe: 'Verbot der Einfahrt',
  titleEn: 'No Entry',
  descriptionDe: 'Einfahrt in diese Straße ist aus dieser Richtung verboten.',
  descriptionEn: 'Entry into this street is prohibited from this direction.',
  category: 'prohibitory',
};

const signCyclistsAllowed: TrafficSign = {
  id: 'sign-cyclists-allowed',
  code: 'Zusatzzeichen 1022-10',
  titleDe: 'Radfahrer frei',
  titleEn: 'Cyclists allowed',
  descriptionDe: 'Radfahrer dürfen die Einbahnstraße in beide Richtungen befahren.',
  descriptionEn: 'Cyclists are allowed to travel in both directions in the one-way street.',
  category: 'information',
};

const signMotorway: TrafficSign = {
  id: 'sign-motorway',
  code: 'Zeichen 330.1',
  titleDe: 'Autobahn',

  titleEn: 'Motorway',
  descriptionDe: 'Beginn einer Autobahn. Es gelten die Regeln für die Autobahn, inklusive Einfädeln und Mindestgeschwindigkeit des Fahrzeugs.',
  descriptionEn: 'Start of a motorway. Motorway rules apply, including merging and suitable vehicle speed.',
  category: 'motorway',
};

const signNoStopping: TrafficSign = {
  id: 'sign-no-stopping',
  code: 'Zeichen 283',
  titleDe: 'Absolutes Halteverbot',

  titleEn: 'No Stopping',
  descriptionDe: 'Hier dürfen Sie nicht halten. Wichtig bei Parkplatzsuche und Einparkaufgaben.',
  descriptionEn: 'You may not stop here. Important during parking searches and parking tasks.',
  category: 'parking',
};

const signParking: TrafficSign = {
  id: 'sign-parking',
  code: 'Zeichen 314',
  titleDe: 'Parken',

  titleEn: 'Parking',
  descriptionDe: 'Kennzeichnet erlaubte Parkflächen oder Parkzonen.',
  descriptionEn: 'Marks permitted parking areas or parking zones.',
  category: 'parking',
};

const roundaboutGuidedPoints: GuidedPoint[] = getGuidedPoints('roundabout', 'rb-gp');

// Roundabout Scenarios
const roundaboutScenarios: LessonScenario[] = [
  getScenario('rb-standard-entry'),
  getScenario('rb-no-signs'),
];


const zebraGuidedPoints: GuidedPoint[] = getGuidedPoints('zebra', 'zebra-gp');

// Zebra Crossing Scenarios
const zebraScenarios: LessonScenario[] = [
  getScenario('zebra-child-waiting'),
  getScenario('zebra-hidden-pedestrian'),
];


const rightTurnGuidedPoints: GuidedPoint[] = getGuidedPoints('rightTurn', 'rt-gp');

// Right Turn Scenarios
const rightTurnScenarios: LessonScenario[] = [
  getScenario('rt-bike-lane'),
  getScenario('rt-pedestrian-green'),
  getScenario('rt-multi-lane'),
];


const parkingGuidedPoints: GuidedPoint[] = getGuidedPoints('parking', 'park-gp');

const parkingScenarios: LessonScenario[] = [
  getScenario('park-tight-space'),
  getScenario('park-no-stopping-zone'),
];



const highwayMergeScenarios: LessonScenario[] = [
  getScenario('hwy-strong-acceleration'),
  getScenario('hwy-missed-exit'),
  getScenario('hwy-short-ramp'),
  getScenario('hwy-truck-right-lane'),
];

const countryRoadScenarios: LessonScenario[] = [
  getScenario('country-forest-area'),
  getScenario('country-narrow-curve'),
];



const nightDrivingGuidedPoints: GuidedPoint[] = getGuidedPoints('nightDriving', 'night-gp');





// Quiz Questions - Based on official German driving exam content
// Quiz Questions - Lesson Specific
const basicsQuiz: QuizQuestion[] = [
  {
    id: 'quiz-seat',
    questionDe: 'Wie prüfen Sie die richtige Entfernung zum Lenkrad?',
    questionEn: 'How do you check the correct distance to the steering wheel?',
    options: [
      { id: 'a', textDe: 'Arme voll durchgestreckt', textEn: 'Arms fully extended' },
      { id: 'b', textDe: 'Handgelenke liegen bei gestreckten Armen oben auf dem Lenkradkranz auf', textEn: 'Wrists rest on top of the steering wheel rim with arms extended' },
      { id: 'c', textDe: 'Oberkörper so nah wie möglich am Lenkrad', textEn: 'Upper body as close as possible to the steering wheel' },
    ],
    correctOptionId: 'b',
    explanationDe: 'Die Handgelenke sollten bei gestreckten Armen oben auf dem Kranz liegen, damit die Arme beim Greifen in der 9-und-3-Uhr-Stellung leicht gebeugt sind.',
    explanationEn: 'Your wrists should rest on the top of the rim with arms extended, so your arms are slightly bent when gripping in the 9-and-3 o\'clock position.',
  }
];

const mirrorQuiz: QuizQuestion[] = [
  {
    id: 'quiz-sb',
    questionDe: 'Wann ist ein Schulterblick in Deutschland zwingend erforderlich?',
    questionEn: 'When is a shoulder check mandatory in Germany?',
    options: [
      { id: 'a', textDe: 'Nur beim Rückwärtsfahren', textEn: 'Only when reversing' },
      { id: 'b', textDe: 'Vor jedem Abbiegen, Fahrstreifenwechsel und beim Anfahren', textEn: 'Before every turn, lane change, and when moving off' },
      { id: 'c', textDe: 'Gar nicht, wenn die Spiegel groß sind', textEn: 'Not at all if the mirrors are large' },
    ],
    correctOptionId: 'b',
    explanationDe: 'Der Schulterblick sichert den "Toten Winkel" ab, den Spiegel nicht erfassen können.',
    explanationEn: 'The shoulder check secures the "blind spot" that mirrors cannot capture.',
  }
];

// Compact builder for three-option questions (ids a/b/c)
const makeQuiz = (
  id: string,
  questionDe: string,
  questionEn: string,
  options: [string, string][],
  correctOptionId: 'a' | 'b' | 'c',
  explanationDe: string,
  explanationEn: string
): QuizQuestion => ({
  id,
  questionDe,
  questionEn,
  options: options.map(([textDe, textEn], i) => ({ id: ['a', 'b', 'c'][i], textDe, textEn })),
  correctOptionId,
  explanationDe,
  explanationEn,
});

// basics-1: keeps the shared seat question, adds four more
const seatingQuiz: QuizQuestion[] = [
  ...basicsQuiz,
  makeQuiz(
    'quiz-seat-hands',
    'Wo hast du die Hände beim Fahren am Lenkrad?',
    'Where do your hands go on the wheel?',
    [['10 und 2 Uhr', '10 and 2'], ['9 und 3 Uhr', '9 and 3'], ['Eine Hand oben auf 12 Uhr', 'One hand at 12']],
    'b',
    '9 und 3 Uhr gibt dir die beste Kontrolle und hält die Arme aus dem Airbag-Bereich.',
    '9 and 3 gives the best control and keeps your arms clear of the airbag.'
  ),
  makeQuiz(
    'quiz-seat-headrest',
    'Wie hoch stellst du die Kopfstütze ein?',
    'How high do you set the head restraint?',
    [['Auf Höhe des Nackens', 'Level with your neck'], ['Oberkante etwa auf Höhe des Scheitels', 'Top edge about level with the top of your head'], ['Ganz unten, damit sie nicht stört', 'All the way down so it is out of the way']],
    'b',
    'Die Oberkante liegt höchstens auf Höhe deines Scheitels, so schützt die Kopfstütze bei einem Auffahrunfall deinen Nacken.',
    'The top edge sits at most level with the top of your head, so the restraint protects your neck in a rear-end crash.'
  ),
  makeQuiz(
    'quiz-seat-knee',
    'Kupplung ganz durchgetreten: Wie ist dein Knie?',
    'Clutch pressed all the way: how is your knee?',
    [['Ganz durchgestreckt', 'Fully straight'], ['Leicht gebeugt', 'Slightly bent'], ['Stark angewinkelt, Sitz ganz vorne', 'Sharply bent, seat all the way forward']],
    'b',
    'Bei ganz durchgetretener Kupplung soll das Knie noch leicht gebeugt sein, nicht durchgestreckt.',
    'With the clutch fully pressed, your knee should still be slightly bent, not locked straight.'
  ),
  makeQuiz(
    'quiz-seat-sidemirror',
    'Was zeigt dir der Außenspiegel richtig eingestellt?',
    'Correctly set, what does the side mirror show?',
    [['Nur das eigene Auto', 'Only your own car'], ['Nur Straße, kein Stück vom Auto', 'Only road, none of your car'], ['Einen schmalen Streifen vom eigenen Auto, sonst Straße', 'A thin strip of your own car, the rest road']],
    'c',
    'Beim Außenspiegel sieht man einen schmalen Streifen vom eigenen Auto, der Rest ist Straße.',
    'In the side mirror you see a thin strip of your own car, the rest is road.'
  ),
];

// basics-1b: keeps the shared shoulder-check question, adds four more
const shoulderCheckQuiz: QuizQuestion[] = [
  ...mirrorQuiz,
  makeQuiz(
    'quiz-sb-coverage',
    'Was deckt der Schulterblick ab?',
    'What does the shoulder check cover?',
    [['Den Bereich vor dem Auto', 'The area in front'], ['Den toten Winkel, den die Spiegel nicht zeigen', 'The blind spot the mirrors miss'], ['Die Ampel', 'The traffic light']],
    'b',
    'Kein Spiegel deckt den toten Winkel ab, dafür gibt es den Schulterblick.',
    'No mirror covers the blind spot, that is what the shoulder check is for.'
  ),
  makeQuiz(
    'quiz-sb-order',
    'In welcher Reihenfolge beim Fahrstreifenwechsel?',
    'Order for a lane change?',
    [['Lenken, Blinker, Spiegel', 'Steer, indicate, mirror'], ['Spiegel, Blinker, Schulterblick', 'Mirror, indicator, shoulder check'], ['Schulterblick, Lenken, Blinker', 'Shoulder check, steer, indicate']],
    'b',
    'Erst Spiegel, dann Blinker, dann Schulterblick, und erst danach lenkst du.',
    'Mirror first, then indicator, then shoulder check, and only then do you steer.'
  ),
  makeQuiz(
    'quiz-sb-kerb',
    'Du fährst vom rechten Fahrbahnrand an. Über welche Schulter schaust du?',
    'You pull away from the right-hand kerb. Which shoulder?',
    [['Links', 'Left'], ['Rechts', 'Right'], ['Gar nicht, der Spiegel reicht', 'None, the mirror is enough']],
    'a',
    'Beim Anfahren vom Rand blinkst du links und schaust über die linke Schulter.',
    'When moving off from the kerb you indicate left and look over your left shoulder.'
  ),
  makeQuiz(
    'quiz-sb-assist',
    'Dein Auto hat eine Rückfahrkamera und Totwinkel-Assistent. Brauchst du den Schulterblick noch?',
    'Your car has a reversing camera and blind-spot assist. Do you still need the shoulder check?',
    [['Nein', 'No'], ['Ja, die Systeme ersetzen ihn nicht', 'Yes, the systems don\'t replace it'], ['Nur nachts', 'Only at night']],
    'b',
    'Kamera und Assistent ersetzen den Schulterblick nicht.',
    'Camera and assistant do not replace the shoulder check.'
  ),
];

// basics-2: manual start/stop
const startStopManualQuiz: QuizQuestion[] = [
  makeQuiz(
    'quiz-start-indicate',
    'Musst du beim Anfahren vom Fahrbahnrand blinken?',
    'Must you indicate when moving off from the kerb?',
    [['Nur wenn Verkehr kommt', 'Only if traffic is coming'], ['Ja, immer (§ 10 StVO)', 'Yes, always (§ 10 StVO)'], ['Nein', 'No']],
    'b',
    'Beim Anfahren vom Rand ist der Blinker Pflicht (§ 10 StVO).',
    'Indicating is required when moving off from the kerb (§ 10 StVO).'
  ),
  makeQuiz(
    'quiz-start-bitepoint',
    'Was ist der Schleifpunkt?',
    'What is the biting point?',
    [['Wenn die Kupplung ganz oben ist', 'When the clutch is fully up'], ['Der Punkt, an dem das Auto zu ziehen beginnt', 'The point where the car starts to pull'], ['Wenn der Motor aufheult', 'When the engine revs']],
    'b',
    'Am Schleifpunkt zieht das Auto leicht und der Motor brummt etwas tiefer.',
    'At the biting point the car starts to pull and the engine note drops a little.'
  ),
  makeQuiz(
    'quiz-start-hill',
    'Wann löst du am Berg die Handbremse?',
    'When do you release the handbrake on a hill?',
    [['Vor dem Gang einlegen', 'Before selecting gear'], ['Wenn du am Schleifpunkt merkst, dass das Auto zieht', 'When you feel the car pull at the biting point'], ['Wenn das Auto schon rollt', 'Once the car is already rolling']],
    'b',
    'Erst wenn du am Schleifpunkt merkst, dass das Auto zieht, lösen, so rollst du nicht zurück.',
    'Release it only once you feel the car pull at the biting point, so you don\'t roll back.'
  ),
  makeQuiz(
    'quiz-start-stall',
    'Warum trittst du kurz vor dem Stillstand die Kupplung?',
    'Why press the clutch just before stopping?',
    [['Damit der Motor nicht ausgeht', 'So the engine doesn\'t stall'], ['Um stärker zu bremsen', 'To brake harder'], ['Um Sprit zu sparen', 'To save fuel']],
    'a',
    'Kurz vor dem Stillstand die Kupplung zu treten verhindert, dass der Motor ausgeht.',
    'Pressing the clutch just before the car stops keeps the engine from stalling.'
  ),
  makeQuiz(
    'quiz-start-shoulder',
    'Über welche Schulter schaust du vor dem Anfahren vom rechten Rand?',
    'Which shoulder before moving off from the right kerb?',
    [['Rechts', 'Right'], ['Links', 'Left'], ['Keine', 'Neither']],
    'b',
    'Vor dem Anfahren schaust du über die linke Schulter.',
    'Before moving off you look over your left shoulder.'
  ),
];

// basics-2a: automatic start/stop
const startStopAutoQuiz: QuizQuestion[] = [
  makeQuiz(
    'quiz-auto-brake',
    'Was musst du tun, bevor du von P auf D schaltest?',
    'What do you do before shifting from P to D?',
    [['Gas geben', 'Press the gas'], ['Fuß auf die Bremse', 'Foot on the brake'], ['Feststellbremse anziehen', 'Pull the parking brake']],
    'b',
    'Du schaltest auf D oder R mit dem Fuß auf der Bremse.',
    'You select D or R with your foot on the brake.'
  ),
  makeQuiz(
    'quiz-auto-foot',
    'Welchen Fuß benutzt du im Automatikauto für die Pedale?',
    'Which foot works the pedals in an automatic?',
    [['Links Bremse, rechts Gas', 'Left brake, right gas'], ['Nur den rechten', 'Right foot only'], ['Beide abwechselnd', 'Both, alternating']],
    'b',
    'Gas und Bremse bedienst du nur mit dem rechten Fuß.',
    'You work gas and brake with your right foot only.'
  ),
  makeQuiz(
    'quiz-auto-code78',
    'Was bedeutet die Schlüsselzahl 78 im Führerschein?',
    'What does code 78 on the licence mean?',
    [['Brille nötig', 'Glasses required'], ['Nur Automatikfahrzeuge', 'Automatic vehicles only'], ['Probezeit', 'Probation period']],
    'b',
    'Die Schlüsselzahl 78 bedeutet: nur Automatik.',
    'Code 78 means automatic only.'
  ),
  makeQuiz(
    'quiz-auto-creep',
    'Du stehst mit D an der Ampel und nimmst den Fuß von der Bremse. Was passiert?',
    'You\'re stopped in D at a light and lift your foot off the brake. What happens?',
    [['Nichts', 'Nothing'], ['Das Auto kriecht los', 'The car creeps forward'], ['Der Motor geht aus', 'The engine stops']],
    'b',
    'Das Auto kriecht los, außer Autohold ist eingeschaltet.',
    'The car creeps forward, unless Autohold is on.'
  ),
  makeQuiz(
    'quiz-auto-secure',
    'Wie sicherst du das Automatikauto beim Abstellen?',
    'How do you secure an automatic when you park?',
    [['N und Fuß weg', 'N and feet off'], ['P und Feststellbremse', 'P and parking brake'], ['D und Motor aus', 'D and engine off']],
    'b',
    'Im Stand auf P schalten und die Feststellbremse anziehen.',
    'Once stopped, shift to P and set the parking brake.'
  ),
];

const techQuiz: QuizQuestion[] = [
  {
    id: 'quiz-oil',
    questionDe: 'Wie prüfen Sie den Motorölstand korrekt?',
    questionEn: 'How do you correctly check the engine oil level?',
    options: [
      { id: 'a', textDe: 'Bei laufendem Motor', textEn: 'With the engine running' },
      { id: 'b', textDe: 'Auf ebener Fläche, Motor aus, kurz warten, Peilstab nutzen', textEn: 'On level ground, engine off, wait briefly, use dipstick' },
      { id: 'c', textDe: 'Nur wenn die Warnleuchte brennt', textEn: 'Only when the warning light is on' },
    ],
    correctOptionId: 'b',
    explanationDe: 'Für eine genaue Messung muss das Öl in die Wanne zurücklaufen und das Fahrzeug gerade stehen.',
    explanationEn: 'For an accurate measurement, the oil must drain back into the pan and the vehicle must be level.',
  }
];

const maneuverQuiz: QuizQuestion[] = [
  {
    id: 'quiz-park-1',
    questionDe: 'Wie viele Korrekturzüge sind beim Einparken in der Prüfung erlaubt?',
    questionEn: 'How many correction moves are allowed during parking in the exam?',
    options: [
      { id: 'a', textDe: 'Maximal 2', textEn: 'Maximum 2' },
      { id: 'b', textDe: 'Beliebig viele', textEn: 'As many as you like' },
      { id: 'c', textDe: 'Keine', textEn: 'None' },
    ],
    correctOptionId: 'a',
    explanationDe: 'In der praktischen Prüfung sind pro Grundfahraufgabe maximal 2 Korrekturzüge zulässig.',
    explanationEn: 'In the practical exam, a maximum of 2 correction moves are permitted per basic maneuver.',
  }
];

const emergencyBrakeQuiz: QuizQuestion[] = [
  {
    id: 'quiz-eb-1',
    questionDe: 'Was ist bei der Gefahrenbremsung im Schaltwagen entscheidend?',
    questionEn: 'What is crucial during emergency braking in a manual car?',
    options: [
      { id: 'a', textDe: 'Sanft bremsen', textEn: 'Brake gently' },
      { id: 'b', textDe: 'Kupplung und Bremse schlagartig gleichzeitig voll durchtreten', textEn: 'Press clutch and brake abruptly and fully at the same time' },
      { id: 'c', textDe: 'Erst Schulterblick machen', textEn: 'First perform a shoulder check' },
    ],
    correctOptionId: 'b',
    explanationDe: 'Sofortige maximale Verzögerung ist das Ziel. Der Fahrlehrer sichert nach hinten ab.',
    explanationEn: 'Immediate maximum deceleration is the goal. The instructor secures the area behind.',
  }
];

const cityQuiz: QuizQuestion[] = [
  {
    id: 'quiz-rvl',
    questionDe: 'Wo gilt die Regel "Rechts vor Links"?',
    questionEn: 'Where does the "Right before Left" rule apply?',
    options: [
      { id: 'a', textDe: 'An allen Kreuzungen', textEn: 'At all intersections' },
      { id: 'b', textDe: 'An Kreuzungen ohne vorfahrtregelnde Verkehrszeichen oder Ampeln', textEn: 'At intersections without priority signs or traffic lights' },
      { id: 'c', textDe: 'Nur in Sackgassen', textEn: 'Only in dead-end streets' },
    ],
    correctOptionId: 'b',
    explanationDe: 'Rechts vor Links (§ 8 StVO) gilt immer dann, wenn keine andere Regelung (Schilder, Ampeln, Polizei) vorhanden ist.',
    explanationEn: 'Right before Left (§ 8 StVO) always applies when no other regulation (signs, lights, police) is present.',
  }
];

const roundaboutQuiz: QuizQuestion[] = [
  {
    id: 'quiz-roundabout',
    questionDe: 'Wann müssen Sie im Kreisverkehr (Zeichen 215) blinken?',
    questionEn: 'When must you signal in a roundabout (Sign 215)?',
    options: [
      { id: 'a', textDe: 'Beim Einfahren', textEn: 'When entering' },
      { id: 'b', textDe: 'Beim Ausfahren', textEn: 'When exiting' },
      { id: 'c', textDe: 'Beides', textEn: 'Both' },
    ],
    correctOptionId: 'b',
    explanationDe: 'In Deutschland wird beim Einfahren in den Kreisel NICHT geblinkt. Erst beim Verlassen ist das Blinken nach rechts Pflicht.',
    explanationEn: 'In Germany, you do NOT signal when entering the roundabout. Signaling right is mandatory only when exiting.',
  }
];

const pedestrianQuiz: QuizQuestion[] = [
  {
    id: 'quiz-zebra',
    questionDe: 'Wie verhalten Sie sich an einem Zebrastreifen?',
    questionEn: 'How should you behave at a zebra crossing?',
    options: [
      { id: 'a', textDe: 'Zügig weiterfahren, wenn niemand auf der Straße ist', textEn: 'Drive on quickly if no one is on the road' },
      { id: 'b', textDe: 'Mit mäßiger Geschwindigkeit heranfahren und bremsbereit sein', textEn: 'Approach at moderate speed and be ready to brake' },
      { id: 'c', textDe: 'Hupen, um Fußgänger zu warnen', textEn: 'Honk to warn pedestrians' },
    ],
    correctOptionId: 'b',
    explanationDe: 'Sie müssen Fußgängern das Überqueren ermöglichen und dürfen sie nicht gefährden oder behindern.',
    explanationEn: 'You must allow pedestrians to cross and must not endanger or hinder them.',
  }
];

const priorityQuiz: QuizQuestion[] = [
  {
    id: 'quiz-stop-line',
    questionDe: 'Wo müssen Sie bei einem Stop-Schild anhalten, wenn keine Haltlinie vorhanden ist?',
    questionEn: 'Where must you stop at a stop sign if there is no stop line?',
    options: [
      { id: 'a', textDe: 'Direkt am Schild', textEn: 'Directly at the sign' },
      { id: 'b', textDe: 'An der Sichtlinie (Schnittpunkt der Fahrbahnen)', textEn: 'At the line of sight (intersection of the lanes)' },
      { id: 'c', textDe: 'Gar nicht, wenn frei ist', textEn: 'Not at all if it\'s clear' },
    ],
    correctOptionId: 'b',
    explanationDe: 'Ohne Haltlinie gilt die Sichtlinie als Haltepunkt, um den Querverkehr optimal einsehen zu können.',
    explanationEn: 'Without a stop line, the line of sight is the stopping point to optimally see cross traffic.',
  },
  {
    id: 'quiz-bending-follow',
    questionDe: 'Sie folgen einer abknickenden Vorfahrtstraße. Müssen Sie blinken?',
    questionEn: 'You are following a bending priority road. Do you have to signal?',
    options: [
      { id: 'a', textDe: 'Nein, da ich auf der Vorfahrtstraße bleibe', textEn: 'No, because I am staying on the priority road' },
      { id: 'b', textDe: 'Ja, da ich die Fahrtrichtung ändere', textEn: 'Yes, because I am changing direction' },
      { id: 'c', textDe: 'Nur wenn andere Fahrzeuge in der Nähe sind', textEn: 'Only if other vehicles are nearby' },
    ],
    correctOptionId: 'b',
    explanationDe: 'Auch wenn Sie auf der Vorfahrtstraße bleiben, ändern Sie Ihre Fahrtrichtung und müssen dies rechtzeitig anzeigen.',
    explanationEn: 'Even if you stay on the priority road, you are changing your direction of travel and must indicate this in time.',
  },
  {
    id: 'quiz-bending-leave',
    questionDe: 'Die Vorfahrtstraße knickt nach links ab. Sie wollen geradeaus weiterfahren. Wie verhalten Sie sich?',
    questionEn: 'The priority road bends to the left. You want to continue straight. how do you behave?',
    options: [
      { id: 'a', textDe: 'Ich blinke links, um dem virtuellen Verlauf zu folgen', textEn: 'I signal left to follow the virtual course' },
      { id: 'b', textDe: 'Ich blinke nicht, da ich geradeaus fahre', textEn: 'I do not signal because I am going straight' },
      { id: 'c', textDe: 'Ich blinke rechts, um das Verlassen anzuzeigen', textEn: 'I signal right to indicate leaving' },
    ],
    correctOptionId: 'b',
    explanationDe: 'Beim Geradeausfahren (Verlassen der abknickenden Vorfahrt ohne Richtungsänderung) wird nicht geblinkt.',
    explanationEn: 'When driving straight (leaving the bending priority road without changing direction), you do not signal.',
  }
];

const highwayQuiz: QuizQuestion[] = [
  {
    id: 'quiz-hwy-merge',
    questionDe: 'Wie fädeln Sie korrekt auf die Autobahn ein?',
    questionEn: 'How do you correctly merge onto the motorway?',
    options: [
      { id: 'a', textDe: 'Am Ende des Beschleunigungsstreifens anhalten', textEn: 'Stop at the end of the acceleration lane' },
      { id: 'b', textDe: 'Auf dem Beschleunigungsstreifen deutlich beschleunigen und Lücke nutzen', textEn: 'Accelerate significantly on the acceleration lane and use a gap' },
      { id: 'c', textDe: 'Sofort nach links ziehen', textEn: 'Pull left immediately' },
    ],
    correctOptionId: 'b',
    explanationDe: 'Der Beschleunigungsstreifen dient dazu, die Geschwindigkeit des fließenden Verkehrs zu erreichen.',
    explanationEn: 'The acceleration lane is used to match the speed of the flowing traffic.',
  }
];

const countryRoadQuiz: QuizQuestion[] = [
  {
    id: 'quiz-wildlife',
    questionDe: 'Was tun Sie, wenn nachts Wild am Straßenrand steht?',
    questionEn: 'What do you do if there is wildlife by the roadside at night?',
    options: [
      { id: 'a', textDe: 'Fernlicht einschalten', textEn: 'Turn on high beams' },
      { id: 'b', textDe: 'Abblenden, hupen und bremsbereit sein', textEn: 'Dip headlights, honk, and be ready to brake' },
      { id: 'c', textDe: 'Vollgas geben, um vorbei zu kommen', textEn: 'Go full throttle to get past' },
    ],
    correctOptionId: 'b',
    explanationDe: 'Fernlicht blendet das Tier und lässt es verharren. Hupen verscheucht es meist.',
    explanationEn: 'High beams dazzle the animal and cause it to freeze. Honking usually scares it away.',
  }
];

const specialRulesQuiz: QuizQuestion[] = [
  {
    id: 'quiz-oneway',
    questionDe: 'Wo ordnen Sie sich zum Linksabbiegen in einer Einbahnstraße ein?',
    questionEn: 'Where do you position yourself to turn left in a one-way street?',
    options: [
      { id: 'a', textDe: 'In der Mitte der Fahrbahn', textEn: 'In the middle of the lane' },
      { id: 'b', textDe: 'Möglichst weit links', textEn: 'As far left as possible' },
      { id: 'c', textDe: 'Immer rechts', textEn: 'Always on the right' },
    ],
    correctOptionId: 'b',
    explanationDe: 'In Einbahnstraßen muss man sich zum Linksabbiegen ganz links einordnen.',
    explanationEn: 'In one-way streets, you must position yourself completely to the left to turn left.',
  }
];

const examPrepQuiz: QuizQuestion[] = [
  {
    id: 'quiz-exam-fail',
    questionDe: 'Was führt in der Prüfung sofort zum Nichtbestehen?',
    questionEn: 'What leads to immediate failure in the exam?',
    options: [
      { id: 'a', textDe: 'Einmaliges Abwürgen des Motors', textEn: 'Stalling the engine once' },
      { id: 'b', textDe: 'Gefährdung anderer oder Missachten einer roten Ampel', textEn: 'Endangering others or ignoring a red light' },
      { id: 'c', textDe: 'Zu langsames Fahren', textEn: 'Driving too slowly' },
    ],
    correctOptionId: 'b',
    explanationDe: 'Sicherheitsrelevante Verstöße führen zum sofortigen Ende der Prüfungsfahrt.',
    explanationEn: 'Safety-relevant violations lead to the immediate end of the exam drive.',
  }
];


// Vehicle Check Visuals
const vehicleCheckVisuals: TrafficSign[] = [
  getTrafficSign('visual-dipstick', { code: 'CHECK', category: 'vehicle-check' }),
  getTrafficSign('visual-tyre', { code: '1.6 MM', category: 'vehicle-check' }),
  getTrafficSign('visual-dashboard', { code: 'ROT / GELB', category: 'vehicle-check' }),
  getTrafficSign('visual-lights', { code: 'LIGHTS', category: 'vehicle-check' }),
];

const vehicleCheckScenarios: LessonScenario[] = [
  getScenario('vehicle-check-oil-dipstick', 'vehicleCheckScenarios'),
  getScenario('vehicle-check-tyres', 'vehicleCheckScenarios'),
  getScenario('vehicle-check-dashboard', 'vehicleCheckScenarios'),
  getScenario('vehicle-check-lights', 'vehicleCheckScenarios'),
  getScenario('vehicle-check-safety-equipment', 'vehicleCheckScenarios'),
];

const vehicleCheckGuidedPoints: GuidedPoint[] = getGuidedPoints('vehicleCheck', 'vehicle-check-gp');

// Lessons Data
const basicsLessons: Lesson[] = [
  {
    id: 'basics-0',
    chapterId: 'chapter-1',
    ...getLessonStrings('basics-0'),
    completed: false,
    licenseType: 'both',
    learningPath: 'both',
    isPremium: true,
    glossary: [...germanRoadGlossary],
    examinerCommands: [...examinerCommandsCore],
    quiz: cityQuiz,
  },
  {
    id: 'basics-1',
    chapterId: 'chapter-1',
    ...getLessonStrings('basics-1'),
    completed: false,
    licenseType: 'both',
    isPremium: false,
    steps: basics1Steps,
    quiz: seatingQuiz,
  },
  {
    id: 'basics-1b',
    chapterId: 'chapter-1',
    ...getLessonStrings('basics-1b'),
    completed: false,
    licenseType: 'both',
    isPremium: false,
    steps: basics1bSteps,
    quiz: shoulderCheckQuiz,
  },
  {
    id: 'basics-1a',
    chapterId: 'chapter-1',
    ...getLessonStrings('basics-1a'),
    completed: false,
    licenseType: 'both',
    isPremium: true,
    isInteractive: true,
    scenarios: vehicleCheckScenarios,
    guidedPoints: vehicleCheckGuidedPoints,
    trafficSigns: vehicleCheckVisuals,
    quiz: techQuiz,
  },
  {
    id: 'basics-2',
    chapterId: 'chapter-1',
    ...getLessonStrings('basics-2'),
    completed: false,
    manualOnly: true,
    licenseType: 'manual',
    isPremium: false,
    steps: basics2Steps,
    quiz: startStopManualQuiz,
  },
  {
    id: 'basics-2a',
    chapterId: 'chapter-1',
    ...getLessonStrings('basics-2a'),
    completed: false,
    automaticOnly: true,
    licenseType: 'automatic',
    isPremium: false,
    steps: basics2aSteps,
    quiz: startStopAutoQuiz,
  },
  {
    id: 'basics-3',
    chapterId: 'chapter-1',
    ...getLessonStrings('basics-3'),
    completed: false,
    manualOnly: true,
    licenseType: 'manual',
    isPremium: true,
    quiz: basicsQuiz,
  },
  {
    id: 'basics-3a',
    chapterId: 'chapter-1',
    ...getLessonStrings('basics-3a'),
    completed: false,
    automaticOnly: true,
    licenseType: 'automatic',
    isPremium: true,
    quiz: basicsQuiz,
  },
  {
    id: 'basics-4',
    chapterId: 'chapter-1',
    ...getLessonStrings('basics-4'),
    completed: false,
    licenseType: 'both',
    isPremium: true,
    quiz: basicsQuiz,
  },
  {
    id: 'basics-5',
    chapterId: 'chapter-1',
    ...getLessonStrings('basics-5'),
    completed: false,
    manualOnly: true,
    licenseType: 'manual',
    isPremium: true,
  },
  {
    id: 'basics-5a',
    chapterId: 'chapter-1',
    ...getLessonStrings('basics-5a'),
    completed: false,
    automaticOnly: true,
    licenseType: 'automatic',
    isPremium: true,
  },
];

const maneuverLessons: Lesson[] = [
  {
    id: 'maneuver-1',
    chapterId: 'chapter-2',
    ...getLessonStrings('maneuver-1'),
    completed: false,
    isPremium: false,
    isInteractive: true,
    steps: parallelParkingSteps,
    guidedPoints: parkingGuidedPoints,
    scenarios: parkingScenarios,
    trafficSigns: [signParking, signNoStopping],
    quiz: maneuverQuiz,
  },
  {
    id: 'maneuver-2',
    chapterId: 'chapter-2',
    ...getLessonStrings('maneuver-2'),
    completed: false,
    isPremium: true,
    steps: reverseParkingSteps,
    guidedPoints: parkingGuidedPoints,
    scenarios: parkingScenarios,
    trafficSigns: [signParking, signNoStopping],
    quiz: maneuverQuiz,
  },
  {
    id: 'maneuver-3',
    chapterId: 'chapter-2',
    ...getLessonStrings('maneuver-3'),
    completed: false,
    isPremium: true,
    steps: threePointTurnSteps,
    guidedPoints: wendenGuidedPoints,
    quiz: maneuverQuiz,
  },
  {
    id: 'maneuver-4',
    chapterId: 'chapter-2',
    ...getLessonStrings('maneuver-4'),
    completed: false,
    manualOnly: true,
    licenseType: 'manual',
    isPremium: true,
    isInteractive: true,
    steps: emergencyBrakingStepsManual,
    quiz: emergencyBrakeQuiz,
  },
  {
    id: 'maneuver-4a',
    chapterId: 'chapter-2',
    ...getLessonStrings('maneuver-4a'),
    completed: false,
    automaticOnly: true,
    licenseType: 'automatic',
    isPremium: true,
    isInteractive: true,
    steps: emergencyBrakingStepsAutomatic,
    quiz: emergencyBrakeQuiz,
  },
];

const cityLessons: Lesson[] = [
  {
    id: 'city-1',
    chapterId: 'chapter-3',
    ...getLessonStrings('city-1'),
    completed: false,
    isPremium: false,
    isInteractive: true,
    simulatorScenario: {
      id: 'rvl-default',
      factKey: 'rvl',
      cars: [
        { id: 'blue-car', color: 'blue', positionKey: 'right', order: 0, labelKey: 'blueCar' },
        { id: 'red-car', color: 'red', positionKey: 'bottom', order: 1, labelKey: 'redCar' },
      ]
    },
    guidedPoints: rightBeforeLeftGuidedPoints,
    scenarios: [
      getScenario('rvl-hidden-right'),
    ],
    quiz: cityQuiz,
  },
  {
    id: 'city-2',
    chapterId: 'chapter-3',
    ...getLessonStrings('city-2'),
    completed: false,
    isPremium: false,
    isInteractive: true,
    simulatorScenario: {
      id: 'bending-priority',
      factKey: 'bending',
      bendingConfig: { path: 'bottom-left' },
      signs: [
        { type: 'bending-priority', position: 'bottom' },
        { type: 'yield', position: 'right' }
      ],
      cars: [
        { id: 'blue-car', color: 'blue', positionKey: 'bottom', order: 0, labelKey: 'blueCar' },
        { id: 'red-car', color: 'red', positionKey: 'right', order: 1, labelKey: 'redCar' },
      ]
    },
    guidedPoints: leftTurnGuidedPoints,
    scenarios: leftTurnScenarios,
    trafficSigns: [signPriorityRoadBending, signGreenArrow, signGreenArrowSignal],
    quiz: priorityQuiz,
  },
  {
    id: 'city-3',
    chapterId: 'chapter-3',
    ...getLessonStrings('city-3'),
    completed: false,
    isPremium: true,
    isInteractive: true,
    guidedPoints: roundaboutGuidedPoints,
    scenarios: roundaboutScenarios,
    trafficSigns: [signRoundabout, signYield],
    quiz: roundaboutQuiz,
  },
  {
    id: 'city-4',
    chapterId: 'chapter-3',
    ...getLessonStrings('city-4'),
    completed: false,
    isPremium: true,
    guidedPoints: zebraGuidedPoints,
    scenarios: zebraScenarios,
    trafficSigns: [signPedestrianCrossing],
    quiz: pedestrianQuiz,
  },
  {
    id: 'city-5',
    chapterId: 'chapter-3',
    ...getLessonStrings('city-5'),
    completed: false,
    isPremium: true,
    isInteractive: true,
    guidedPoints: rightTurnGuidedPoints,
    scenarios: rightTurnScenarios,
    trafficSigns: [signPedestrianCrossing],
    quiz: mirrorQuiz,
  },
  {
    id: 'city-5a',
    chapterId: 'chapter-3',
    ...getLessonStrings('city-5a'),
    completed: false,
    learningPath: 'both',
    isPremium: true,
    quiz: cityQuiz,
  },
  {
    id: 'city-5b',
    chapterId: 'chapter-3',
    ...getLessonStrings('city-5b'),
    completed: false,
    isPremium: true,
    quiz: cityQuiz,
  },
  {
    id: 'city-5c',
    chapterId: 'chapter-3',
    ...getLessonStrings('city-5c'),
    completed: false,
    isPremium: true,
    quiz: cityQuiz,
  },
  {
    id: 'city-6',
    chapterId: 'chapter-3',
    ...getLessonStrings('city-6'),
    completed: false,
    isPremium: true,
    isInteractive: true,
    guidedPoints: laneChangeGuidedPoints,
    scenarios: [getScenario('city-lane-change-dense')],
    quiz: mirrorQuiz,
  },
  {
    id: 'city-7',
    chapterId: 'chapter-3',
    ...getLessonStrings('city-7'),
    completed: false,
    isPremium: true,
  },
  {
    id: 'city-8',
    chapterId: 'chapter-3',
    ...getLessonStrings('city-8'),
    completed: false,
    isPremium: true,
  },
  {
    id: 'city-9',
    chapterId: 'chapter-3',
    ...getLessonStrings('city-9'),
    completed: false,
    isPremium: true,
    quiz: cityQuiz,
  },
  {
    id: 'city-10',
    chapterId: 'chapter-3',
    ...getLessonStrings('city-10'),
    completed: false,
    isPremium: true,
    quiz: cityQuiz,
  },
  {
    id: 'city-11',
    chapterId: 'chapter-3',
    ...getLessonStrings('city-11'),
    completed: false,
    isPremium: true,
  },
  {
    id: 'city-12',
    chapterId: 'chapter-3',
    ...getLessonStrings('city-12'),
    completed: false,
    isPremium: false,
    isInteractive: true,
    simulatorScenario: {
      id: 'stop-standard',
      factKey: 'stop',
      signs: [
        { type: 'stop', position: 'bottom' },
        { type: 'priority', position: 'left' }
      ],
      cars: [
        { id: 'blue-car', color: 'blue', positionKey: 'bottom', order: 1, labelKey: 'blueCar' },
        { id: 'red-car', color: 'red', positionKey: 'left', order: 0, labelKey: 'redCar' },
      ]
    },
    simulatorScenarios: [
      {
        id: 'bending-follow',
        factKey: 'bending',
        bendingConfig: { path: 'bottom-left' },
        signs: [
          { type: 'bending-priority', position: 'bottom', variant: 'bottom-left' },
          { type: 'yield', position: 'right', variant: 'priority-top-left' }
        ],
        cars: [
          { id: 'blue-car', color: 'blue', positionKey: 'bottom', order: 0, labelKey: 'blueCar', turn: 'left' },
          { id: 'red-car', color: 'red', positionKey: 'right', order: 1, labelKey: 'redCar', turn: 'straight' },
        ]
      },
      {
        id: 'bending-leave',
        factKey: 'bending',
        bendingConfig: { path: 'bottom-right' },
        signs: [
          { type: 'bending-priority', position: 'bottom', variant: 'bottom-right' },
          { type: 'bending-priority', position: 'right', variant: 'bottom-left' }
        ],
        cars: [
          { id: 'blue-car', color: 'blue', positionKey: 'bottom', order: 1, labelKey: 'blueCar', turn: 'straight' },
          { id: 'red-car', color: 'red', positionKey: 'right', order: 0, labelKey: 'redCar', turn: 'left' },
        ]
      },
      {
        // Blue (bottom) follows the bend left = stays on priority road → goes first
        // Red (left) goes straight (exits right) = LEAVES the priority road → must yield
        id: 'bending-tie-priority',
        factKey: 'bending',
        bendingConfig: { path: 'bottom-left' },
        signs: [
          { type: 'bending-priority', position: 'bottom', variant: 'bottom-left' },
          { type: 'yield',            position: 'left'  }
        ],
        cars: [
          { id: 'blue-car', color: 'blue', positionKey: 'bottom', order: 0, labelKey: 'blueCar', turn: 'left'     },
          { id: 'red-car',  color: 'red',  positionKey: 'left',   order: 1, labelKey: 'redCar',  turn: 'straight' },
        ]
      },
      {
        id: 'bending-tie-secondary',
        factKey: 'bending',
        bendingConfig: { path: 'top-left' },
        signs: [
          { type: 'yield-bending', position: 'bottom', variant: 'priority-top-left' },
          { type: 'yield-bending', position: 'right', variant: 'priority-top-right' }
        ],
        cars: [
          { id: 'blue-car', color: 'blue', positionKey: 'bottom', order: 1, labelKey: 'blueCar', turn: 'straight' },
          { id: 'red-car', color: 'red', positionKey: 'right', order: 0, labelKey: 'redCar', turn: 'straight' },
        ]
      },
      {
        // Priority road bends bottom→left.
        // Blue (bottom) follows bend → exits left. FIRST: on priority road.
        // Red (left) follows bend → exits bottom (turn 'left' from east-facing = south). SECOND:
        //   also on priority road but its path crosses oncoming Blue → yields to Blue.
        // Yellow (right) on secondary road, yield sign. THIRD: yields to all.
        id: 'bending-complex',
        factKey: 'bending',
        bendingConfig: { path: 'bottom-left' },
        signs: [
          { type: 'bending-priority', position: 'bottom', variant: 'bottom-left' },
          { type: 'bending-priority', position: 'left',   variant: 'bottom-right' },
          { type: 'yield',            position: 'right' }
        ],
        cars: [
          { id: 'blue-car',   color: 'blue',   positionKey: 'bottom', order: 0, labelKey: 'blueCar',   turn: 'left'     },
          { id: 'red-car',    color: 'red',    positionKey: 'left',   order: 1, labelKey: 'redCar',    turn: 'left'     },
          { id: 'yellow-car', color: 'yellow', positionKey: 'right',  order: 2, labelKey: 'yellowCar', turn: 'right'    },
        ]
      }
    ],
    guidedPoints: getGuidedPoints('priority', 'prio-gp'),
    scenarios: [
      getScenario('left-turn-bending-priority-follow'),
      getScenario('left-turn-bending-priority-leave'),
      getScenario('bending-priority-entry'),
      getScenario('bending-priority-right-turn'),
    ],
    trafficSigns: [signStop, signYield, signPriorityRoadBending, signStopBending, signYieldBending],
    quiz: priorityQuiz,
  },
  {
    id: 'city-13',
    chapterId: 'chapter-3',
    ...getLessonStrings('city-13'),
    completed: false,
    isPremium: true,
    trafficSigns: [signOneWay, signNoEntry, signCyclistsAllowed],
    quiz: specialRulesQuiz,
  },
];

const specialLessons: Lesson[] = [
  {
    id: 'special-1',
    chapterId: 'chapter-4',
    ...getLessonStrings('special-1'),
    scenarios: countryRoadScenarios,
    quiz: countryRoadQuiz,
  },
  {
    id: 'special-2',
    chapterId: 'chapter-4',
    ...getLessonStrings('special-2'),
    completed: false,
    isPremium: true,
    trafficSigns: [signMotorway],
    scenarios: highwayMergeScenarios,
    quiz: highwayQuiz,
  },
  {
    id: 'special-2a',
    chapterId: 'chapter-4',
    ...getLessonStrings('special-2a'),
    completed: false,
    isPremium: true,
    quiz: highwayQuiz,
  },
  {
    id: 'special-3',
    chapterId: 'chapter-4',
    ...getLessonStrings('special-3'),
    completed: false,
    isPremium: true,
    guidedPoints: nightDrivingGuidedPoints,
    scenarios: [getScenario('night-pedestrian')],
    quiz: countryRoadQuiz,
  },
  {
    id: 'special-4',
    chapterId: 'chapter-4',
    ...getLessonStrings('special-4'),
    completed: false,
    isPremium: true,
    quiz: countryRoadQuiz,
  },
];

const examLessons: Lesson[] = [
  {
    id: 'exam-1',
    chapterId: 'chapter-5',
    ...getLessonStrings('exam-1'),
    completed: false,
    isPremium: true,
    quiz: examPrepQuiz,
  },
  {
    id: 'exam-1a',
    chapterId: 'chapter-5',
    ...getLessonStrings('exam-1a'),
    completed: false,
    isPremium: true,
    quiz: mirrorQuiz,
  },
  {
    id: 'exam-2',
    chapterId: 'chapter-5',
    ...getLessonStrings('exam-2'),
    completed: false,
    isPremium: true,
    quiz: examPrepQuiz,
  },
  {
    id: 'exam-2a',
    chapterId: 'chapter-5',
    ...getLessonStrings('exam-2a'),
    completed: false,
    isPremium: true,
    quiz: examPrepQuiz,
  },
  {
    id: 'exam-3',
    chapterId: 'chapter-5',
    ...getLessonStrings('exam-3'),
    completed: false,
    isPremium: true,
    quiz: examPrepQuiz,
  },
  {
    id: 'exam-sim',
    chapterId: 'chapter-5',
    ...getLessonStrings('exam-sim'),
    completed: false,
    isPremium: true,
    isInteractive: true,
  },
];

// Chapters Data
export const chapters: Chapter[] = [
  {
    id: 'chapter-1',
    titleDe: 'Grundstufe',
    titleEn: 'Basics',
    descriptionDe: 'Deutschland-Schnellstart, Schulterblick, Fahrzeugcheck und (je nach Pfad) Fahrzeugbedienung',
    descriptionEn: 'Germany quick start, shoulder checks, vehicle check, and, depending on the path, vehicle operation',
    icon: 'Car',
    lessons: basicsLessons,
    progress: 0,
  },
  {
    id: 'chapter-2',
    titleDe: 'Grundfahraufgaben',
    titleEn: 'Basic Maneuvers',
    descriptionDe: 'Einparken, Wenden und Gefahrenbremsung',
    descriptionEn: 'Parking, turning and emergency braking',
    icon: 'ParkingSquare',
    lessons: maneuverLessons,
    progress: 0,
  },
  {
    id: 'chapter-3',
    titleDe: 'Aufbaustufe',
    titleEn: 'City Driving',
    descriptionDe: 'Vorfahrtsregeln, Ampeln, Kreisverkehr, Fußgänger',
    descriptionEn: 'Right-of-way, traffic lights, roundabouts, pedestrians',
    icon: 'Building2',
    lessons: cityLessons,
    progress: 0,
  },
  {
    id: 'chapter-4',
    titleDe: 'Sonderfahrten',
    titleEn: 'Special Drives',
    descriptionDe: 'Überland, Autobahn und Nachtfahrten',
    descriptionEn: 'Country roads, highway and night driving',
    icon: 'Route',
    lessons: specialLessons,
    progress: 0,
  },
  {
    id: 'chapter-5',
    titleDe: 'Reifestufe & Prüfung',
    titleEn: 'Exam Preparation',
    descriptionDe: 'Umweltbewusstes Fahren und Prüfungsvorbereitung',
    descriptionEn: 'Eco-driving and exam preparation',
    icon: 'Trophy',
    lessons: examLessons,
    progress: 0,
  },
];

export const getAllLessons = (): Lesson[] => {
  return chapters.flatMap((chapter) => chapter.lessons);
};

export const getLessonById = (lessonId: string): Lesson | undefined => {
  return getAllLessons().find((lesson) => lesson.id === lessonId);
};

export const getChapterById = (chapterId: string): Chapter | undefined => {
  return chapters.find((chapter) => chapter.id === chapterId);
};
