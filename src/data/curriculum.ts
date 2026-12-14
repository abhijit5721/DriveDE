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

// City / country lesson steps
const city1Steps: ManeuverStep[] = getSteps(
  'city1Steps',
  ['Search', 'Gauge', 'Eye', 'ArrowRight', 'AlertTriangle', 'Circle'],
  [false, true, true, false, true, false]
);

const city2Steps: ManeuverStep[] = getSteps(
  'city2Steps',
  ['ArrowLeft', 'AlignCenter', 'AlertTriangle', 'Square', 'CornerDownRight', 'Eye'],
  [false, true, true, false, false, true]
);

const city12Steps: ManeuverStep[] = getSteps(
  'city12Steps',
  ['Search', 'Target', 'Square', 'Eye', 'CheckCircle'],
  [false, true, true, false, false]
);

const special1Steps: ManeuverStep[] = getSteps(
  'special1Steps',
  ['Gauge', 'Eye', 'ArrowRight', 'Activity', 'ArrowUp', 'Circle'],
  [false, true, false, false, true, false]
);

const city11Steps: ManeuverStep[] = getSteps(
  'city11Steps',
  ['AlertTriangle', 'Target', 'Search', 'Eye', 'AlertTriangle', 'ArrowRight'],
  [false, true, false, false, true, false]
);

const basics0Steps: ManeuverStep[] = getSteps(
  'basics0Steps',
  ['ArrowRight', 'AlertTriangle', 'Gauge', 'Lock', 'Circle', 'Target'],
  [false, true, false, true, false, false]
);

const city8Steps: ManeuverStep[] = getSteps(
  'city8Steps',
  ['Search', 'ArrowRight', 'Gauge', 'AlertTriangle', 'CornerDownRight'],
  [false, false, true, true, false]
);

const city9Steps: ManeuverStep[] = getSteps(
  'city9Steps',
  ['Search', 'Gauge', 'Square', 'AlertTriangle', 'Lock', 'AlertTriangle'],
  [false, false, true, true, false, true]
);

const city10Steps: ManeuverStep[] = getSteps(
  'city10Steps',
  ['AlertTriangle', 'Eye', 'ArrowRight', 'AlignCenter', 'AlertTriangle'],
  [true, false, false, false, true]
);

const special4Steps: ManeuverStep[] = getSteps(
  'special4Steps',
  ['AlertTriangle', 'Eye', 'AlertTriangle', 'ArrowUp', 'Gauge', 'Activity'],
  [false, false, true, false, false, false]
);

const exam1aSteps: ManeuverStep[] = getSteps(
  'exam1aSteps',
  ['Lock', 'Eye', 'RotateCw', 'Search', 'AlertTriangle'],
  [false, false, true, false, true]
);

const exam2aSteps: ManeuverStep[] = getSteps(
  'exam2aSteps',
  ['Activity', 'AlertTriangle', 'Eye', 'Gauge', 'Square'],
  [false, true, false, false, true]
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
// city-1: keeps the shared city question, adds four more
const rightBeforeLeftQuiz: QuizQuestion[] = [...cityQuiz,
  makeQuiz(
    'quiz-rvl-farm',
    'Ein Auto kommt von rechts aus einem Feldweg. Wer hat Vorfahrt?',
    'A car comes from a farm track on your right. Who has priority?',
    [['Das Auto aus dem Feldweg', 'The car from the track'], ['Du', 'You'], ['Wer zuerst da ist', 'Whoever is there first']],
    'b',
    'Wer aus einem Feldweg kommt, muss allen anderen Vorrang gewähren.',
    'Anyone coming out of a farm track must give way to everyone else.'
  ),
  makeQuiz(
    'quiz-rvl-zone30',
    'Tempo-30-Zone ohne Schilder. Was gilt an der Kreuzung?',
    'Tempo 30 zone, no signs. What applies at the junction?',
    [['Rechts vor links', 'Right before left'], ['Die breitere Straße hat Vorfahrt', 'The wider road has priority'], ['Links vor rechts', 'Left before right']],
    'a',
    'Ohne Schilder und Ampeln gilt rechts vor links, auch in Tempo-30-Zonen.',
    'Without signs or lights, right before left applies, in Tempo 30 zones too.'
  ),
  makeQuiz(
    'quiz-rvl-calmed',
    'Du verlässt einen verkehrsberuhigten Bereich. Was gilt?',
    'You leave a traffic-calmed area. What applies?',
    [['Rechts vor links', 'Right before left'], ['Du musst allen Vorrang gewähren', 'You must give way to everyone'], ['Du hast Vorfahrt', 'You have priority']],
    'b',
    'Beim Verlassen eines verkehrsberuhigten Bereichs gilt § 10 StVO: Du wartest.',
    'When leaving a traffic-calmed area, § 10 StVO applies: you wait.'
  ),
  makeQuiz(
    'quiz-rvl-allfour',
    'Vier Autos kommen gleichzeitig an eine Kreuzung ohne Schilder. Was tust du?',
    'Four cars arrive at once at an unsigned junction. What do you do?',
    [['Wer zuerst da war, fährt', 'First to arrive goes'], ['Verständigung, zum Beispiel per Handzeichen', 'Agree, for example by hand signal'], ['Hupen und fahren', 'Honk and go']],
    'b',
    'Kommt von allen Seiten jemand, verständigt ihr euch.',
    'If cars arrive from every side, you agree among yourselves.'
  ),
];

// city-2: own question set (the stop-sign questions stay on city-12)
const leftTurnQuiz: QuizQuestion[] = [
  makeQuiz(
    'quiz-lt-oncoming',
    'Du willst links abbiegen. Der Gegenverkehr fährt geradeaus. Wer fährt zuerst?',
    'You want to turn left, oncoming traffic goes straight. Who goes first?',
    [['Du', 'You'], ['Der Gegenverkehr', 'Oncoming'], ['Wer zuerst blinkt', 'Whoever signals first']],
    'b',
    'Der Gegenverkehr, der geradeaus fährt, hat Vorrang vor dem Linksabbieger.',
    'Oncoming traffic going straight has priority over a left-turner.'
  ),
  makeQuiz(
    'quiz-lt-position',
    'Wie ordnest du dich auf einer Straße mit Gegenverkehr zum Linksabbiegen ein?',
    'How do you position to turn left on a two-way road?',
    [['Ganz rechts', 'Far right'], ['Bis zur Fahrbahnmitte', 'Up to the centre of the road'], ['Auf der Gegenfahrbahn', 'In the oncoming lane']],
    'b',
    'Zum Linksabbiegen ordnest du dich bis zur Fahrbahnmitte ein.',
    'To turn left you move to the centre of the road.'
  ),
  makeQuiz(
    'quiz-lt-tangent',
    'Zwei Autos biegen sich gegenüber links ab, keine Markierung. Wie fahren sie normalerweise?',
    'Two cars turn left facing each other, no markings. How do they normally turn?',
    [['Voreinander', 'In front of each other'], ['Hintereinander, umeinander herum', 'Around each other'], ['Wer schneller ist', 'Whoever is faster']],
    'a',
    'Ohne andere Markierungen oder Vorgaben fahren sie in der Regel voreinander ab.',
    'Without other markings or instructions they normally pass in front of each other.'
  ),
  makeQuiz(
    'quiz-lt-tram',
    'Eine Straßenbahn kommt dir entgegen, während du links abbiegen willst.',
    'A tram comes towards you while you want to turn left.',
    [['Du lässt sie durch', 'You let it pass'], ['Du darfst vor ihr abbiegen, wenn du schneller bist', 'You may turn first if you\'re faster'], ['Sie muss warten', 'It has to wait']],
    'a',
    'Entgegenkommende Straßenbahnen lässt du beim Linksabbiegen zuerst durch.',
    'You let oncoming trams go first when turning left.'
  ),
  makeQuiz(
    'quiz-lt-pedestrians',
    'Fußgänger überqueren die Straße, in die du abbiegst.',
    'Pedestrians are crossing the street you turn into.',
    [['Kurz hupen und fahren', 'Honk and go'], ['Warten, bis sie drüben sind', 'Wait until they\'ve crossed'], ['Sie müssen warten, du hast Grün', 'They must wait, you have green']],
    'b',
    'Fußgänger, die die Straße überqueren, in die du abbiegst, lässt du zuerst gehen.',
    'You let pedestrians crossing the street you turn into go first.'
  ),
];

// city-12: keeps the three shared priority questions, adds two more
const stopSignQuiz: QuizQuestion[] = [...priorityQuiz,
  makeQuiz(
    'quiz-stop-light-sign',
    'Die Ampel zeigt Grün, an der Kreuzung steht aber ‚Vorfahrt gewähren‘. Was gilt?',
    'The light is green but there is a give-way sign. What applies?',
    [['Das Schild', 'The sign'], ['Die Ampel', 'The light'], ['Rechts vor links', 'Right before left']],
    'b',
    'Ampeln gehen vor Schildern.',
    'Traffic lights override signs.'
  ),
  makeQuiz(
    'quiz-giveway-stop',
    '‚Vorfahrt gewähren‘ (Dreieck auf der Spitze): Musst du immer anhalten?',
    'Give-way sign (inverted triangle): must you always stop?',
    [['Ja, immer', 'Yes, always'], ['Nur wenn nötig, um Vorfahrt zu gewähren', 'Only if needed to give way'], ['Nein, du hast Vorfahrt', 'No, you have priority']],
    'b',
    'Du hältst nur an, wenn es nötig ist, um Vorfahrt zu gewähren.',
    'You stop only if needed to give way.'
  ),
];

// special-1: keeps the shared country-road question, adds four more
const countryRoadLessonQuiz: QuizQuestion[] = [...countryRoadQuiz,
  makeQuiz(
    'quiz-cr-speed',
    'Höchstgeschwindigkeit für Pkw außerorts ohne Schild?',
    'Maximum speed for cars outside towns without a sign?',
    [['80', '80'], ['100', '100'], ['120 km/h', '120 km/h']],
    'b',
    'Außerorts gilt für Pkw ohne Schild höchstens 100 km/h.',
    'Outside towns, cars may go at most 100 km/h unless a sign says otherwise.'
  ),
  makeQuiz(
    'quiz-cr-cyclist',
    'Mindestabstand beim Überholen eines Radfahrers außerorts?',
    'Minimum distance when overtaking a cyclist outside towns?',
    [['1 m', '1 m'], ['1,5 m', '1.5 m'], ['2 m', '2 m']],
    'c',
    'Außerorts gilt beim Überholen von Radfahrern mindestens 2 m Abstand.',
    'Outside towns, keep at least 2 m when overtaking cyclists.'
  ),
  makeQuiz(
    'quiz-cr-highbeam',
    'Darfst du auf einer durchgehend beleuchteten Landstraße Fernlicht nutzen?',
    'May you use high beam on a continuously lit country road?',
    [['Ja', 'Yes'], ['Nein', 'No'], ['Nur über 80 km/h', 'Only above 80 km/h']],
    'b',
    'Auf durchgehend beleuchteten Straßen ist Fernlicht nicht erlaubt.',
    'High beam is not allowed on continuously lit roads.'
  ),
  makeQuiz(
    'quiz-cr-keepright',
    'Wann gilt das Rechtsfahrgebot?',
    'When does the keep-right rule apply?',
    [['Nur bei Gegenverkehr', 'Only with oncoming traffic'], ['Immer, auch in Kurven', 'Always, in bends too'], ['Nur auf Autobahnen', 'Only on motorways']],
    'b',
    'Das Rechtsfahrgebot gilt immer, besonders in Kurven.',
    'The keep-right rule always applies, especially in bends.'
  ),
];

// city-11: five questions
const roadworksQuiz: QuizQuestion[] = [
  makeQuiz(
    'quiz-rw-obstacle',
    'Das Hindernis steht auf deiner Seite, kein Schild. Wer fährt zuerst?',
    'The obstacle is on your side, no sign. Who goes first?',
    [['Du', 'You'], ['Der Gegenverkehr', 'Oncoming traffic'], ['Das größere Fahrzeug', 'The larger vehicle']],
    'b',
    'Liegt das Hindernis auf deiner Seite, hat der Gegenverkehr Vorrang.',
    'If the obstacle is on your side, oncoming traffic has priority.'
  ),
  makeQuiz(
    'quiz-rw-arrows',
    'Rote und schwarze Pfeile auf dem Schild vor der Engstelle bedeuten:',
    'Red and black arrows on the sign before the bottleneck mean:',
    [['Du hast Vorrang', 'You have priority'], ['Gegenverkehr hat Vorrang', 'Oncoming traffic has priority'], ['Einbahnstraße', 'One-way street']],
    'b',
    'Rot und schwarz heißt: Gegenverkehr hat Vorrang.',
    'Red and black means oncoming traffic has priority.'
  ),
  makeQuiz(
    'quiz-rw-yellow',
    'Gelbe und weiße Markierungen sind beide sichtbar. Welche gelten?',
    'Yellow and white markings are both visible. Which apply?',
    [['Weiße', 'White'], ['Gelbe', 'Yellow'], ['Keine', 'Neither']],
    'b',
    'Gelbe Baustellenmarkierungen gelten vor den weißen.',
    'Yellow roadwork markings override white ones.'
  ),
  makeQuiz(
    'quiz-rw-zip',
    'Wo fädelst du beim Reißverschluss ein?',
    'Where do you merge in a zip merge?',
    [['So früh wie möglich', 'As early as possible'], ['Unmittelbar am Beginn der Verengung', 'Right at the start of the narrowing'], ['Erst nach der Baustelle', 'Only after the roadworks']],
    'b',
    'Du fährst bis zum Beginn der Verengung und fädelst dort abwechselnd ein.',
    'You drive up to where it narrows and merge alternately there.'
  ),
  makeQuiz(
    'quiz-rw-width',
    'Die Breitenangabe auf dem Schild gilt:',
    'The width on the sign applies:',
    [['Ohne Spiegel', 'Without mirrors'], ['Inklusive Spiegel', 'Including mirrors'], ['Nur für Lkw', 'Only for trucks']],
    'b',
    'Die Breitenangabe meint die tatsächliche Breite inklusive Spiegel.',
    'The width means the real width including mirrors.'
  ),
];

// basics-0: keeps the shared Rechts-vor-Links question, adds four more
const basics0Quiz: QuizQuestion[] = [...cityQuiz,
  makeQuiz(
    'quiz-b0-probation',
    'Wie lange dauert die Probezeit?',
    'How long is the probation period?',
    [['1 Jahr', '1 year'], ['2 Jahre', '2 years'], ['3 Jahre', '3 years']],
    'b',
    'Neue Führerscheine haben zwei Jahre Probezeit.',
    'New licences come with a two-year probation period.'
  ),
  makeQuiz(
    'quiz-b0-greenarrow',
    'Grünes Pfeilschild an roter Ampel:',
    'Green arrow sign at a red light:',
    [['Durchfahren ohne Halt', 'Drive through without stopping'], ['Erst anhalten, dann vorsichtig rechts abbiegen', 'Stop first, then turn right carefully'], ['Links abbiegen erlaubt', 'Turning left is allowed']],
    'b',
    'Mit dem grünen Pfeilschild darfst du erst nach vollständigem Halt rechts abbiegen.',
    'With the green arrow sign you may only turn right after a full stop.'
  ),
  makeQuiz(
    'quiz-b0-phone',
    'Darfst du an der roten Ampel das Handy in die Hand nehmen, wenn der Motor läuft?',
    'May you pick up your phone at a red light while the engine is running?',
    [['Ja', 'Yes'], ['Nein', 'No'], ['Nur zum Telefonieren', 'Only to make a call']],
    'b',
    'Das Handy in der Hand ist verboten, auch an der roten Ampel.',
    'Holding your phone is banned, even at a red light.'
  ),
  makeQuiz(
    'quiz-b0-lane',
    'Wo bildest du auf einer dreispurigen Autobahn die Rettungsgasse?',
    'Where do you form the emergency lane on a three-lane motorway?',
    [['Rechts neben dem rechten Fahrstreifen', 'To the right of the right-hand lane'], ['Zwischen linkem und mittlerem Fahrstreifen', 'Between the left and middle lanes'], ['Zwischen mittlerem und rechtem', 'Between the middle and right lanes']],
    'b',
    'Die Rettungsgasse entsteht zwischen dem linken und dem nächsten Fahrstreifen.',
    'The emergency lane forms between the far-left lane and the next one.'
  ),
];

// city-8: own question set
const propertyExitQuiz: QuizQuestion[] = [
  makeQuiz(
    'quiz-pe-priority',
    'Du fährst aus einer Grundstücksausfahrt. Wer hat Vorrang?',
    'You are leaving a driveway. Who has priority?',
    [['Du, wenn du von rechts kommst', 'You, if you come from the right'], ['Alle anderen auf der Straße', 'Everyone else on the road'], ['Wer zuerst da ist', 'Whoever is there first']],
    'b',
    'Wer aus einer Einfahrt kommt, hat keine Vorfahrt (§ 10 StVO).',
    'Anyone coming out of a driveway has no priority (§ 10 StVO).'
  ),
  makeQuiz(
    'quiz-pe-kerb',
    'Du fährst über einen abgesenkten Bordstein auf die Straße. Was gilt?',
    'You drive over a lowered kerb onto the road. What applies?',
    [['Rechts vor links', 'Right before left'], ['Du musst allen Vorrang gewähren', 'You must give way to everyone'], ['Du hast Vorfahrt', 'You have priority']],
    'b',
    'Über einen abgesenkten Bordstein hast du keine Vorfahrt (§ 10 StVO).',
    'Over a lowered kerb you have no priority (§ 10 StVO).'
  ),
  makeQuiz(
    'quiz-pe-signal',
    'Musst du beim Ausfahren blinken?',
    'Do you have to indicate when pulling out?',
    [['Nein', 'No'], ['Ja, rechtzeitig und deutlich', 'Yes, early and clearly'], ['Nur wenn Verkehr kommt', 'Only if traffic is coming']],
    'b',
    'Du blinkst rechtzeitig und deutlich.',
    'You indicate early and clearly.'
  ),
  makeQuiz(
    'quiz-pe-blind',
    'Du siehst beim Ausfahren die Straße nicht. Was tust du?',
    'You cannot see the road when pulling out. What do you do?',
    [['Zügig rausfahren', 'Pull out quickly'], ['Langsam vortasten oder einweisen lassen', 'Edge forward slowly or have someone guide you'], ['Hupen und fahren', 'Honk and go']],
    'b',
    'Du tastest dich langsam vor oder lässt dich einweisen, wenn du nicht genug siehst.',
    'You edge forward slowly or have someone guide you if you cannot see enough.'
  ),
  makeQuiz(
    'quiz-pe-pedestrian',
    'Ein Fußgänger geht auf dem Gehweg vor deiner Ausfahrt.',
    'A pedestrian is walking on the pavement in front of your exit.',
    [['Er muss warten', 'He has to wait'], ['Du wartest', 'You wait'], ['Kurz hupen', 'Honk briefly']],
    'b',
    'Du darfst beim Ausfahren niemanden gefährden.',
    'You must not put anyone at risk when pulling out.'
  ),
];

// city-9: own question set
const railCrossingQuiz: QuizQuestion[] = [
  makeQuiz(
    'quiz-rail-post',
    'Eine Bake mit drei Streifen bedeutet:',
    'A countdown post with three stripes means:',
    [['80 m', '80 m'], ['160 m', '160 m'], ['etwa 240 m bis zum Übergang', 'about 240 m to the crossing']],
    'c',
    'Baken mit drei Streifen kündigen den Übergang etwa 240 m vorher an.',
    'Posts with three stripes announce the crossing about 240 m ahead.'
  ),
  makeQuiz(
    'quiz-rail-approach',
    'Wie fährst du an einen Bahnübergang heran?',
    'How do you approach a level crossing?',
    [['Zügig, um schnell drüber zu sein', 'Quickly, to get across fast'], ['Mit mäßiger Geschwindigkeit', 'At a moderate speed'], ['Schrittgeschwindigkeit, immer', 'Walking pace, always']],
    'b',
    'Du fährst mit mäßiger Geschwindigkeit heran.',
    'You approach at a moderate speed.'
  ),
  makeQuiz(
    'quiz-rail-light',
    'Die Schranken öffnen sich, das rote Licht blinkt aber noch.',
    'The barriers are opening, but the red light is still flashing.',
    [['Fahren', 'Go'], ['Warten', 'Wait'], ['Vorsichtig fahren', 'Drive carefully']],
    'b',
    'Du wartest vor dem Andreaskreuz bei rotem Blinklicht.',
    'You wait before the St Andrew\'s cross when the red light is flashing.'
  ),
  makeQuiz(
    'quiz-rail-overtake',
    'Darfst du zwischen der ersten Bake und dem Übergang ein Auto überholen?',
    'May you overtake a car between the first post and the crossing?',
    [['Ja', 'Yes'], ['Nein', 'No'], ['Nur Radfahrer', 'Only cyclists']],
    'b',
    'Ab den Baken darfst du nicht überholen.',
    'From the countdown posts on, you must not overtake.'
  ),
  makeQuiz(
    'quiz-rail-stuck',
    'Dein Auto bleibt auf den Gleisen stehen. Was zuerst?',
    'Your car stalls on the tracks. What first?',
    [['Motor neu starten', 'Restart the engine'], ['Aussteigen und den Bereich verlassen', 'Get out and leave the area'], ['Warnblinker an und warten', 'Hazard lights on and wait']],
    'b',
    'Bleibst du auf den Gleisen stehen, steigst du sofort aus und gehst weg vom Übergang.',
    'If you get stuck on the tracks, you get out at once and move away from the crossing.'
  ),
];

// city-10: own question set
const emergencyVehicleQuiz: QuizQuestion[] = [
  makeQuiz(
    'quiz-ev-both',
    'Blaulicht und Martinshorn hinter dir. Was tust du?',
    'Blue light and siren behind you. What do you do?',
    [['Weiterfahren', 'Keep driving'], ['Sofort freie Bahn schaffen', 'Clear the way immediately'], ['Schneller fahren', 'Drive faster']],
    'b',
    'Blaulicht und Martinshorn zusammen heißen: sofort freie Bahn schaffen (§ 38 StVO).',
    'Blue light and siren together mean: clear the way immediately (§ 38 StVO).'
  ),
  makeQuiz(
    'quiz-ev-light',
    'Nur Blaulicht, kein Horn. Was bedeutet das?',
    'Blue light only, no siren. What does that mean?',
    [['Sofort rechts ran', 'Pull over to the right at once'], ['Warnung, vorsichtig fahren', 'A warning, drive carefully'], ['Nichts', 'Nothing']],
    'b',
    'Blaulicht ohne Horn ist eine Warnung, du fährst langsam und vorsichtig vorbei.',
    'Blue light without siren is a warning, you pass slowly and carefully.'
  ),
  makeQuiz(
    'quiz-ev-lane',
    'Wo bildest du auf einer zweispurigen Autobahn die Rettungsgasse?',
    'Where do you form the emergency lane on a two-lane motorway?',
    [['Links fahren alle nach links, rechts nach rechts', 'Left lane moves left, right lane moves right'], ['Alle auf den Standstreifen', 'Everyone onto the hard shoulder'], ['Nur bei Stillstand', 'Only when stopped']],
    'a',
    'Die Gasse entsteht zwischen dem linken und dem nächsten Fahrstreifen, schon bei stockendem Verkehr.',
    'The lane forms between the far-left lane and the next one, as soon as traffic slows.'
  ),
  makeQuiz(
    'quiz-ev-bus',
    'Ein Schulbus steht mit Warnblinker an der Haltestelle.',
    'A school bus is stopped at a stop with hazard lights on.',
    [['Normal vorbeifahren', 'Drive past normally'], ['Nur mit Schrittgeschwindigkeit vorbei', 'Pass only at walking pace'], ['Hupen', 'Honk']],
    'b',
    'An einem Bus mit Warnblinker fährst du nur mit Schrittgeschwindigkeit vorbei.',
    'You pass a bus with hazard lights on only at walking pace.'
  ),
  makeQuiz(
    'quiz-ev-oncoming',
    'Gilt das auch im Gegenverkehr?',
    'Does that apply to oncoming traffic too?',
    [['Ja', 'Yes'], ['Nein', 'No'], ['Nur innerorts', 'Only in towns']],
    'a',
    'Auch im Gegenverkehr fährst du nur mit Schrittgeschwindigkeit vorbei.',
    'Oncoming traffic must pass at walking pace too.'
  ),
];

// special-4: own question set (the wild-animal question stays on the country road lessons)
const hazardQuiz: QuizQuestion[] = [
  makeQuiz(
    'quiz-haz-stop',
    'Anhalteweg bei 50 km/h nach Faustformel?',
    'Stopping distance at 50 km/h by rule of thumb?',
    [['25 m', '25 m'], ['40 m', '40 m'], ['60 m', '60 m']],
    'b',
    'Bei 50 km/h sind es rund 40 m.',
    'At 50 km/h it is about 40 m.'
  ),
  makeQuiz(
    'quiz-haz-parts',
    'Woraus besteht der Anhalteweg?',
    'What makes up the stopping distance?',
    [['Nur Bremsweg', 'Braking distance only'], ['Reaktionsweg plus Bremsweg', 'Reaction distance plus braking distance'], ['Bremsweg mal zwei', 'Braking distance times two']],
    'b',
    'Anhalteweg ist Reaktionsweg plus Bremsweg.',
    'Stopping distance is reaction distance plus braking distance.'
  ),
  makeQuiz(
    'quiz-haz-elderly',
    'Ein älterer Mensch steht am Fahrbahnrand. Was verlangt die StVO?',
    'An elderly person stands at the roadside. What does the StVO require?',
    [['Hupen', 'Honk'], ['Langsamer werden und bremsbereit sein', 'Slow down and be ready to brake'], ['Nichts, er muss warten', 'Nothing, he has to wait']],
    'b',
    'Siehst du Kinder, Ältere oder Hilfsbedürftige, verringerst du die Geschwindigkeit und bist bremsbereit (§ 3 Abs. 2a StVO).',
    'When you see children, elderly people or people in need of help, you slow down and are ready to brake (§ 3 Abs. 2a StVO).'
  ),
  makeQuiz(
    'quiz-haz-gap',
    'Wie groß muss der Abstand zum Vordermann sein?',
    'How big must the gap to the car ahead be?',
    [['Mindestens 10 m', 'At least 10 m'], ['So groß, dass du anhalten kannst, wenn er bremst', 'Big enough that you can stop if he brakes'], ['Eine Autolänge', 'One car length']],
    'b',
    'Der Abstand muss reichen, um anzuhalten, wenn der Vordermann bremst.',
    'The distance must be enough to stop if the car ahead brakes.'
  ),
  makeQuiz(
    'quiz-haz-ball',
    'Ein Ball rollt auf die Straße. Was erwartest du?',
    'A ball rolls onto the road. What do you expect?',
    [['Nichts', 'Nothing'], ['Ein Kind könnte folgen', 'A child might follow'], ['Der Ball ist leer', 'The ball is empty']],
    'b',
    'Ein Ball auf der Straße ist ein Hinweis auf eine mögliche Gefahr, auf die du vorbereitet sein musst.',
    'A ball on the road is a hint of a possible hazard you must be ready for.'
  ),
];

// exam-1a: own question set (the shoulder-check question stays on its other lessons)
const exitVehicleQuiz: QuizQuestion[] = [
  makeQuiz(
    'quiz-exit-hand',
    'Mit welcher Hand öffnest du die Fahrertür beim Holländischen Griff?',
    'Which hand do you use to open the driver\'s door with the Dutch Reach?',
    [['Links', 'Left'], ['Rechts', 'Right'], ['Egal', 'Either']],
    'b',
    'Du öffnest die Fahrertür mit der rechten Hand.',
    'You open the driver\'s door with your right hand.'
  ),
  makeQuiz(
    'quiz-exit-why',
    'Warum?',
    'Why?',
    [['Es ist bequemer', 'It is more comfortable'], ['Du drehst dich mit und schaust nach hinten', 'You turn with it and look back'], ['Die Tür geht leichter auf', 'The door opens more easily']],
    'b',
    'Dein Oberkörper dreht sich mit, und du schaust automatisch nach hinten.',
    'Your upper body turns with it and you look back automatically.'
  ),
  makeQuiz(
    'quiz-exit-who',
    'Wer ist beim Türöffnen besonders gefährdet?',
    'Who is at particular risk when you open the door?',
    [['Fußgänger auf dem Gehweg', 'Pedestrians on the pavement'], ['Radfahrer von hinten', 'Cyclists coming from behind'], ['Gegenverkehr', 'Oncoming traffic']],
    'b',
    'Du prüfst die Spiegel, ob jemand von hinten kommt, vor allem Radfahrer.',
    'You check the mirrors for anyone coming from behind, especially cyclists.'
  ),
  makeQuiz(
    'quiz-exit-passenger',
    'Gilt die Pflicht zur Vorsicht auch für Beifahrer?',
    'Does the duty of care apply to passengers too?',
    [['Ja', 'Yes'], ['Nein', 'No'], ['Nur auf der Fahrbahnseite', 'Only on the traffic side']],
    'a',
    'Beim Aussteigen muss eine Gefährdung anderer ausgeschlossen sein, das gilt auch für Beifahrer (§ 14 StVO).',
    'Getting out must not put anyone at risk, and that applies to passengers too (§ 14 StVO).'
  ),
  makeQuiz(
    'quiz-exit-before',
    'Was tust du vor dem Aussteigen?',
    'What do you do before getting out?',
    [['Nur Motor aus', 'Only switch the engine off'], ['Sichern, Spiegel prüfen, Tür erst einen Spalt öffnen', 'Secure the car, check mirrors, open the door a crack first'], ['Warnblinker an', 'Hazard lights on']],
    'b',
    'Du sicherst das Fahrzeug, prüfst die Spiegel und öffnest die Tür zuerst nur einen Spalt.',
    'You secure the car, check the mirrors and open the door just a crack first.'
  ),
];

// exam-2a: reworded copy of the shared exam question (examPrepQuiz stays unchanged), plus four more
const examFailReasonsQuiz: QuizQuestion[] = [
  {
    ...examPrepQuiz[0],
    id: 'quiz-exam-fail-reasons',
    questionDe: 'Was führt in der Prüfung in der Regel zum Abbruch?',
    questionEn: 'What usually ends the exam early?',
    explanationDe: 'Gefährdung und Rotlichtverstöße sind schwere Fehler und führen in der Regel zum Abbruch der Prüfung.',
    explanationEn: 'Endangering others and running a red light are serious errors and usually end the exam.',
  },
  makeQuiz(
    'quiz-fail-rate',
    'Wie viele sind 2025 durch die praktische Prüfung Klasse B gefallen?',
    'How many failed the Class B practical exam in 2025?',
    [['17 %', '17%'], ['37 %', '37%'], ['57 %', '57%']],
    'b',
    '2025 haben 37 % die praktische Prüfung Klasse B nicht bestanden.',
    'In 2025, 37% failed the Class B practical exam.'
  ),
  makeQuiz(
    'quiz-first-try',
    'Wie viele bestehen die Praxisprüfung im ersten Versuch?',
    'How many pass the practical exam at the first attempt?',
    [['35 %', '35%'], ['50 %', '50%'], ['65 %', '65%']],
    'c',
    '65 % bestehen im ersten Versuch (TÜV-Verband, Februar 2026).',
    '65% pass at the first attempt (TÜV-Verband, February 2026).'
  ),
  makeQuiz(
    'quiz-worse-error',
    'Was ist schwerer?',
    'Which is worse?',
    [['Zu vorsichtig an einer Kreuzung', 'Being too cautious at a junction'], ['Vorfahrt missachten', 'Ignoring priority'], ['Einmal falsch geschaltet', 'Changing gear wrongly once']],
    'b',
    'Wie schwer ein Fehler wiegt, hängt vor allem davon ab, ob jemand gefährdet wurde.',
    'How serious an error is depends mainly on whether anyone was put at risk.'
  ),
  makeQuiz(
    'quiz-stop-roll',
    'Am Stoppschild langsam durchrollen:',
    'Rolling slowly through a stop sign:',
    [['Erlaubt, wenn frei', 'Allowed if clear'], ['Schwerer Fehler', 'A serious error'], ['Nur ein leichter Fehler', 'Only a minor error']],
    'b',
    'Am Stoppschild nicht vollständig anzuhalten ist ein schwerer Fehler.',
    'Not stopping fully at a stop sign is a serious error.'
  ),
];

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
    steps: basics0Steps,
    quiz: basics0Quiz,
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
    steps: city1Steps,
    quiz: rightBeforeLeftQuiz,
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
    steps: city2Steps,
    quiz: leftTurnQuiz,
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
    steps: city8Steps,
    quiz: propertyExitQuiz,
  },
  {
    id: 'city-9',
    chapterId: 'chapter-3',
    ...getLessonStrings('city-9'),
    completed: false,
    isPremium: true,
    steps: city9Steps,
    quiz: railCrossingQuiz,
  },
  {
    id: 'city-10',
    chapterId: 'chapter-3',
    ...getLessonStrings('city-10'),
    completed: false,
    isPremium: true,
    steps: city10Steps,
    quiz: emergencyVehicleQuiz,
  },
  {
    id: 'city-11',
    chapterId: 'chapter-3',
    ...getLessonStrings('city-11'),
    completed: false,
    isPremium: true,
    steps: city11Steps,
    quiz: roadworksQuiz,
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
    steps: city12Steps,
    quiz: stopSignQuiz,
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
    steps: special1Steps,
    quiz: countryRoadLessonQuiz,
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
    steps: special4Steps,
    quiz: hazardQuiz,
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
    steps: exam1aSteps,
    quiz: exitVehicleQuiz,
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
    steps: exam2aSteps,
    quiz: examFailReasonsQuiz,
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
