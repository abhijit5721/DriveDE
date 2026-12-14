/**
 * (c) 2026 DriveDE. All rights reserved.
 * This source code is proprietary and protected under international copyright law.
 */

import type { Chapter, Lesson, ManeuverStep, QuizQuestion, GuidedPoint, LessonScenario, TrafficSign } from '../types';
import { CURRICULUM_DATA } from './curriculumData';
import { lessonMeta } from './lessonIndex';

// Helper to map scenarios from translations
const getScenario = (id: string, arrayName: 'scenarios' | 'vehicleCheckScenarios' = 'scenarios'): LessonScenario => {
  const deArray = (CURRICULUM_DATA.de[arrayName] || []) as any[];
  const enArray = (CURRICULUM_DATA.en[arrayName] || []) as any[];
  
  let de = deArray?.find(s => s.id === id);
  let en = enArray?.find(s => s.id === id);

  if (!de) {
    const deLessons = (CURRICULUM_DATA.de as any).lessons;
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
    const enLessons = (CURRICULUM_DATA.en as any).lessons;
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
const getGuidedPoints = (key: keyof typeof CURRICULUM_DATA.de.guidedPoints, prefix: string): GuidedPoint[] => {
  const dePoints = (CURRICULUM_DATA.de.guidedPoints?.[key] || []) as any[];
  const enPoints = (CURRICULUM_DATA.en.guidedPoints?.[key] || []) as any[];
  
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
  let de = (CURRICULUM_DATA.de.trafficSigns as any)?.[id];
  let en = (CURRICULUM_DATA.en.trafficSigns as any)?.[id];

  if (!de) {
    const deLessons = (CURRICULUM_DATA.de as any).lessons;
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
      const deVCV = (CURRICULUM_DATA.de as any).vehicleCheckVisuals;
      if (deVCV) {
        const found = deVCV.find((s: any) => s.id === id);
        if (found) de = found;
      }
    }
  }

  if (!en) {
    const enLessons = (CURRICULUM_DATA.en as any).lessons;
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
      const enVCV = (CURRICULUM_DATA.en as any).vehicleCheckVisuals;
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
  const de = (CURRICULUM_DATA.de as any).lessons[id];
  const en = (CURRICULUM_DATA.en as any).lessons[id];
  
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
  arrayName: keyof typeof CURRICULUM_DATA.de,
  mapper: (de: any, en: any, index: number) => T
): T[] => {
  const de = CURRICULUM_DATA.de[arrayName] as any[];
  const en = CURRICULUM_DATA.en[arrayName] as any[];
  if (!de || !en) return [];
  return de.map((item, index) => mapper(item, en[index], index));
};

// Helper to map steps from curriculumData
const getSteps = (
  arrayName: keyof typeof CURRICULUM_DATA.de,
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

const basics3Steps: ManeuverStep[] = getSteps(
  'basics3Steps',
  ['Square', 'RefreshCw', 'Gauge', 'ArrowUp', 'Activity', 'AlertTriangle'],
  [true, false, false, false, false, false]
);

const basics3aSteps: ManeuverStep[] = getSteps(
  'basics3aSteps',
  ['Circle', 'Lock', 'Gauge', 'Activity', 'Square'],
  [false, true, false, false, false]
);

const basics4Steps: ManeuverStep[] = getSteps(
  'basics4Steps',
  ['Target', 'AlertTriangle', 'Search', 'Activity', 'Eye'],
  [true, false, false, false, false]
);

const basics5Steps: ManeuverStep[] = getSteps(
  'basics5Steps',
  ['Lock', 'Gauge', 'Target', 'ArrowUp', 'Activity', 'Square'],
  [false, false, true, false, false, true]
);

const basics5aSteps: ManeuverStep[] = getSteps(
  'basics5aSteps',
  ['Square', 'Gauge', 'Circle', 'Lock', 'Square'],
  [false, true, false, false, true]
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

const city3Steps: ManeuverStep[] = getSteps(
  'city3Steps',
  ['Search', 'ArrowRight', 'RotateCw', 'Square', 'ArrowRight', 'AlertTriangle'],
  [false, true, false, false, true, false]
);

const city4Steps: ManeuverStep[] = getSteps(
  'city4Steps',
  ['Eye', 'Gauge', 'AlertTriangle', 'Square', 'Activity'],
  [false, true, false, false, false]
);

const city5Steps: ManeuverStep[] = getSteps(
  'city5Steps',
  ['ArrowRight', 'AlignCenter', 'Eye', 'AlertTriangle', 'Square'],
  [false, false, true, true, false]
);

const city5aSteps: ManeuverStep[] = getSteps(
  'city5aSteps',
  ['Search', 'Gauge', 'AlertTriangle', 'ArrowRight', 'Circle', 'CheckCircle'],
  [false, true, false, true, false, false]
);

const city5bSteps: ManeuverStep[] = getSteps(
  'city5bSteps',
  ['Search', 'Target', 'ArrowRight', 'Circle', 'Eye'],
  [false, false, true, false, false]
);

const city5cSteps: ManeuverStep[] = getSteps(
  'city5cSteps',
  ['AlertTriangle', 'AlertTriangle', 'Gauge', 'Eye', 'ArrowRight', 'Square'],
  [true, true, false, false, false, false]
);

const city6Steps: ManeuverStep[] = getSteps(
  'city6Steps',
  ['Search', 'Eye', 'ArrowRight', 'AlertTriangle', 'AlertTriangle', 'AlignCenter'],
  [false, false, false, true, true, false]
);

const city7Steps: ManeuverStep[] = getSteps(
  'city7Steps',
  ['Square', 'AlertTriangle', 'Gauge', 'Search', 'ArrowRight', 'Lock'],
  [false, true, false, true, false, false]
);

const city13Steps: ManeuverStep[] = getSteps(
  'city13Steps',
  ['ArrowRight', 'AlertTriangle', 'ArrowLeft', 'ArrowRight', 'Square', 'Eye'],
  [false, true, true, false, false, false]
);

const special2Steps: ManeuverStep[] = getSteps(
  'special2Steps',
  ['Gauge', 'Eye', 'ArrowUp', 'AlertTriangle', 'CornerDownRight', 'Search'],
  [false, true, false, true, false, false]
);

const special2aSteps: ManeuverStep[] = getSteps(
  'special2aSteps',
  ['AlertTriangle', 'AlignCenter', 'Activity', 'AlertTriangle', 'Lock', 'Eye'],
  [true, false, false, true, false, false]
);

const special3Steps: ManeuverStep[] = getSteps(
  'special3Steps',
  ['Circle', 'Gauge', 'Eye', 'AlertTriangle', 'Eye', 'AlertTriangle'],
  [false, true, false, true, false, false]
);

const exam1Steps: ManeuverStep[] = getSteps(
  'exam1Steps',
  ['CheckCircle', 'Gauge', 'Target', 'Search', 'AlignCenter', 'Activity'],
  [true, false, false, false, false, false]
);

const exam2Steps: ManeuverStep[] = getSteps(
  'exam2Steps',
  ['Target', 'Circle', 'Search', 'Activity', 'CheckCircle', 'Activity'],
  [false, false, false, false, true, false]
);

const exam3Steps: ManeuverStep[] = getSteps(
  'exam3Steps',
  ['ArrowUp', 'Gauge', 'Activity', 'Square', 'Circle', 'Gauge'],
  [false, false, true, false, false, false]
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









const wendenGuidedPoints: GuidedPoint[] = (CURRICULUM_DATA.de.wendenGuidedPoints || []).map((item, index) => ({
  id: `wenden-gp${index + 1}`,
  titleDe: item.title,
  titleEn: CURRICULUM_DATA.en.wendenGuidedPoints?.[index]?.title || item.title,
  contentDe: item.content,
  contentEn: CURRICULUM_DATA.en.wendenGuidedPoints?.[index]?.content || item.content,
  emphasis: (['exam', 'look', 'safety', 'exam', 'safety', 'priority', 'exam'] as const)[index],
}));

const leftTurnGuidedPoints: GuidedPoint[] = (CURRICULUM_DATA.de.leftTurnGuidedPoints || []).map((item, index) => ({
  id: `left-turn-gp${index + 1}`,
  titleDe: item.title,
  titleEn: CURRICULUM_DATA.en.leftTurnGuidedPoints?.[index]?.title || item.title,
  contentDe: item.content,
  contentEn: CURRICULUM_DATA.en.leftTurnGuidedPoints?.[index]?.content || item.content,
  emphasis: (['safety', 'look', 'priority', 'exam', 'priority', 'safety', 'exam'] as const)[index],
}));

const germanRoadGlossary = (CURRICULUM_DATA.de.glossary || []).map((item, index) => ({
  id: `glossary-${item.term.toLowerCase().replace(/[^a-z]/g, '-')}`,
  german: item.term,
  english: CURRICULUM_DATA.en.glossary?.[index]?.term || item.term,
  noteDe: item.note,
  noteEn: CURRICULUM_DATA.en.glossary?.[index]?.note || item.note,
}));

const examinerCommandsCore = (CURRICULUM_DATA.de.examinerCommands || []).map((item, index) => ({
  id: `cmd-${index}`,
  commandDe: item.command,
  commandEn: CURRICULUM_DATA.en.examinerCommands?.[index]?.command || item.command,
  noteDe: item.note,
  noteEn: CURRICULUM_DATA.en.examinerCommands?.[index]?.note || item.note,
}));

const signGreenArrow: TrafficSign = {
  id: 'sign-green-arrow',
  code: 'Zeichen 720',
  titleDe: CURRICULUM_DATA.de.trafficSigns.greenArrow.title,
  titleEn: CURRICULUM_DATA.en.trafficSigns.greenArrow.title,
  descriptionDe: CURRICULUM_DATA.de.trafficSigns.greenArrow.description,
  descriptionEn: CURRICULUM_DATA.en.trafficSigns.greenArrow.description,
  category: 'traffic-light',
};

const signGreenArrowSignal: TrafficSign = {
  id: 'sign-green-arrow-signal',
  code: 'Lichtzeichen',
  titleDe: CURRICULUM_DATA.de.trafficSigns.greenArrowSignal.title,
  titleEn: CURRICULUM_DATA.en.trafficSigns.greenArrowSignal.title,
  descriptionDe: CURRICULUM_DATA.de.trafficSigns.greenArrowSignal.description,
  descriptionEn: CURRICULUM_DATA.en.trafficSigns.greenArrowSignal.description,
  category: 'traffic-light',
  variant: 'left', // Protected left-turn arrow signal, matches "Turning (Left)" lesson context
};

const leftTurnScenarios: LessonScenario[] = CURRICULUM_DATA.de.scenarios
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
  descriptionDe: 'Du fährst nur in Pfeilrichtung. Parken ist rechts und links erlaubt, wenn kein Schild etwas anderes sagt (§ 12 Abs. 4 StVO).',
  descriptionEn: 'You drive only in the arrow\'s direction. Parking is allowed on the right and left unless a sign says otherwise (§ 12 Abs. 4 StVO).',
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

// maneuver-2: the tight parallel parking gap does not belong to bay parking
const reverseParkingScenarios: LessonScenario[] = [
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

// city-5c: own question set
const busQuiz: QuizQuestion[] = [
  makeQuiz(
    'quiz-bus-approach',
    'Ein Linienbus fährt mit Warnblinklicht an die Haltestelle heran.',
    'A service bus approaches the stop with hazard lights on.',
    [['Zügig überholen', 'Overtake quickly'], ['Nicht überholen', 'Do not overtake'], ['Hupen', 'Honk']],
    'b',
    'Einen Linienbus, der mit Warnblinklicht an die Haltestelle heranfährt, darfst du nicht überholen (§ 20 Abs. 3 StVO).',
    'You must not overtake a service bus that approaches a stop with hazard lights on (§ 20 Abs. 3 StVO).'
  ),
  makeQuiz(
    'quiz-bus-pass',
    'Der Bus steht mit Warnblinklicht. Wie fährst du vorbei?',
    'The bus is stopped with hazard lights on. How do you pass?',
    [['Mit 30 km/h', 'At 30 km/h'], ['Mit Schrittgeschwindigkeit', 'At walking pace'], ['Gar nicht, nie', 'Never']],
    'b',
    'Am haltenden Bus mit Warnblinklicht fährst du nur mit Schrittgeschwindigkeit vorbei (§ 20 Abs. 4 StVO).',
    'You pass a stopped bus with hazard lights only at walking pace (§ 20 Abs. 4 StVO).'
  ),
  makeQuiz(
    'quiz-bus-oncoming',
    'Gilt das auch für den Gegenverkehr?',
    'Does this also apply to oncoming traffic?',
    [['Ja', 'Yes'], ['Nein', 'No'], ['Nur innerorts', 'Only in towns']],
    'a',
    'Die Schrittgeschwindigkeit gilt auch für den Gegenverkehr (§ 20 Abs. 4 StVO).',
    'The walking-pace rule also applies to oncoming traffic (§ 20 Abs. 4 StVO).'
  ),
  makeQuiz(
    'quiz-bus-leave',
    'Der Bus blinkt und will von der Haltestelle abfahren.',
    'The bus is indicating and wants to pull away from the stop.',
    [['Du lässt ihn abfahren, wenn nötig wartest du', 'You let it go, waiting if necessary'], ['Du hast Vorrang', 'You have priority'], ['Du überholst schnell', 'You overtake quickly']],
    'a',
    'Will der Bus abfahren, lässt du ihn. Wenn nötig, wartest du (§ 20 Abs. 5 StVO).',
    'If the bus wants to pull away, you let it. You wait if necessary (§ 20 Abs. 5 StVO).'
  ),
  makeQuiz(
    'quiz-bus-park',
    'Wie weit vor und hinter dem Haltestellenschild ist Parken verboten?',
    'How far before and after the bus stop sign is parking banned?',
    [['5 m', '5 m'], ['15 m', '15 m'], ['30 m', '30 m']],
    'b',
    'Bis je 15 m vor und hinter dem Haltestellenschild darfst du nicht parken.',
    'You must not park within 15 m before or after the bus stop sign.'
  ),
];

// city-6: keeps the shared shoulder-check question, adds four more
const laneChangeQuiz: QuizQuestion[] = [
  makeQuiz(
    'quiz-lane-when',
    'Wann darfst du den Fahrstreifen wechseln?',
    'When may you change lanes?',
    [['Wenn du blinkst', 'When you indicate'], ['Wenn eine Gefährdung anderer ausgeschlossen ist', 'When any danger to others is ruled out'], ['Wenn du schneller bist', 'When you are faster']],
    'b',
    'Du wechselst nur, wenn eine Gefährdung anderer ausgeschlossen ist. Blinken allein reicht nicht.',
    'You change only if any danger to others is ruled out. Indicating alone is not enough.'
  ),
  makeQuiz(
    'quiz-lane-signal',
    'Musst du jeden Fahrstreifenwechsel ankündigen?',
    'Must you announce every lane change?',
    [['Ja, rechtzeitig und deutlich mit Blinker', 'Yes, early and clearly with the indicator'], ['Nur auf der Autobahn', 'Only on the motorway'], ['Nur bei dichtem Verkehr', 'Only in heavy traffic']],
    'a',
    'Jeden Fahrstreifenwechsel kündigst du rechtzeitig und deutlich mit dem Blinker an (§ 7 Abs. 5 StVO).',
    'You signal every lane change early and clearly with the indicator (§ 7 Abs. 5 StVO).'
  ),
  makeQuiz(
    'quiz-lane-solid',
    'Zwischen den Fahrstreifen ist eine durchgezogene Linie.',
    'There is a solid line between the lanes.',
    [['Du darfst sie nicht überfahren', 'You must not cross it'], ['Kurz überfahren ist erlaubt', 'Crossing briefly is allowed'], ['Nur mit Blinker erlaubt', 'Allowed with the indicator']],
    'a',
    'Eine durchgezogene Linie zwischen Fahrstreifen darfst du nicht überfahren.',
    'You must not cross a solid line between lanes.'
  ),
  makeQuiz(
    'quiz-lane-choice',
    'Innerorts, mehrere markierte Fahrstreifen, du fährst Pkw.',
    'In town, several marked lanes, you drive a car.',
    [['Du darfst den Fahrstreifen frei wählen', 'You may choose your lane freely'], ['Immer ganz rechts', 'Always the far right'], ['Immer links', 'Always the left']],
    'a',
    'Innerorts darfst du bei mehreren markierten Fahrstreifen den Fahrstreifen frei wählen.',
    'In town with several marked lanes you may choose your lane freely.'
  ),
];

// city-7: own question set
const stopParkQuiz: QuizQuestion[] = [
  makeQuiz(
    'quiz-sp-parking',
    'Ab wann parkst du?',
    'When are you parking?',
    [['Ab 1 Minute', 'From 1 minute'], ['Wenn du länger als 3 Minuten hältst oder das Auto verlässt', 'When you stop for more than 3 minutes or leave the car'], ['Erst ab 10 Minuten', 'Only from 10 minutes']],
    'b',
    'Wer sein Auto verlässt oder länger als 3 Minuten hält, parkt (§ 12 Abs. 2 StVO).',
    'If you leave your car or stop for more than 3 minutes, you are parking (§ 12 Abs. 2 StVO).'
  ),
  makeQuiz(
    'quiz-sp-absolute',
    'Was bedeutet das absolute Haltverbot?',
    'What does the no-stopping sign mean?',
    [['Halten bis 3 Minuten', 'Stopping up to 3 minutes'], ['Kein Halten', 'No stopping'], ['Nur Parken verboten', 'Only parking banned']],
    'b',
    'Am absoluten Haltverbot darfst du nicht halten.',
    'You must not stop at a no-stopping sign.'
  ),
  makeQuiz(
    'quiz-sp-restricted',
    'Eingeschränktes Haltverbot: Was ist erlaubt?',
    'Restricted stopping: what is allowed?',
    [['Parken bis 1 Stunde', 'Parking up to 1 hour'], ['Bis 3 Minuten halten, Ein- und Aussteigen, Be- und Entladen', 'Stopping up to 3 minutes, letting people in or out, loading and unloading'], ['Nichts', 'Nothing']],
    'b',
    'Beim eingeschränkten Haltverbot darfst du höchstens 3 Minuten halten, außerdem zum Ein- und Aussteigen oder Be- und Entladen.',
    'With restricted stopping you may stop for at most 3 minutes, plus to let people in or out or to load and unload.'
  ),
  makeQuiz(
    'quiz-sp-junction',
    'Wie weit vor einer Kreuzung ohne Radweg darfst du nicht parken?',
    'How far before a junction without a cycle path may you not park?',
    [['3 m', '3 m'], ['5 m', '5 m'], ['10 m', '10 m']],
    'b',
    'Bis 5 m vor und hinter Kreuzungen und Einmündungen darfst du nicht parken (§ 12 Abs. 3 StVO).',
    'No parking within 5 m before or after junctions (§ 12 Abs. 3 StVO).'
  ),
  makeQuiz(
    'quiz-sp-side',
    'Auf welcher Seite parkst du in einer Straße mit Gegenverkehr?',
    'Which side do you park on in a street with oncoming traffic?',
    [['Am rechten Fahrbahnrand', 'At the right edge of the road'], ['Wo Platz ist', 'Wherever there is room'], ['Links', 'On the left']],
    'a',
    'Du hältst und parkst am rechten Fahrbahnrand (§ 12 Abs. 4 StVO).',
    'You stop and park at the right edge of the road (§ 12 Abs. 4 StVO).'
  ),
];

// city-13: keeps the shared one-way left-turn question, adds four more
const oneWayLessonQuiz: QuizQuestion[] = [
  makeQuiz(
    'quiz-ow-noentry',
    'Was bedeutet das rote runde Schild mit weißem Balken?',
    'What does the round red sign with a white bar mean?',
    [['Einbahnstraße', 'One-way street'], ['Verbot der Einfahrt', 'No entry'], ['Halteverbot', 'No stopping']],
    'b',
    'Das rote runde Schild mit weißem Balken ist das Verbot der Einfahrt.',
    'The round red sign with a white bar is the no entry sign.'
  ),
  makeQuiz(
    'quiz-ow-park',
    'Wo darfst du in einer Einbahnstraße parken?',
    'Where may you park in a one-way street?',
    [['Nur rechts', 'Only on the right'], ['Rechts und links, wenn kein Schild es verbietet', 'Right and left, unless a sign forbids it'], ['Nur links', 'Only on the left']],
    'b',
    'Parken ist rechts und links erlaubt, wenn kein Schild etwas anderes sagt (§ 12 Abs. 4 StVO).',
    'Parking is allowed on the right and left unless a sign says otherwise (§ 12 Abs. 4 StVO).'
  ),
  makeQuiz(
    'quiz-ow-cyclists',
    'Zusatzzeichen Radfahrer frei. Was heißt das?',
    'Plate "cyclists allowed". What does it mean?',
    [['Radfahrer dürfen entgegen der Einbahnrichtung fahren', 'Cyclists may ride against the one-way direction'], ['Radfahrer sind verboten', 'Cyclists are banned'], ['Radfahrer haben immer Vorfahrt', 'Cyclists always have priority']],
    'a',
    'Mit dem Zusatzzeichen kommen dir Radfahrer entgegen. Lass ihnen genug Platz.',
    'With the plate, cyclists may come towards you. Give them enough room.'
  ),
  makeQuiz(
    'quiz-ow-reverse',
    'Darfst du ein Stück entgegen der Fahrtrichtung fahren, um einen Parkplatz zu erreichen?',
    'May you drive a short way against the direction of travel to reach a parking space?',
    [['Ja, kurz', 'Yes, briefly'], ['Nein', 'No'], ['Nur rückwärts', 'Only in reverse']],
    'b',
    'Du fährst nur in Pfeilrichtung.',
    'You drive only in the arrow\'s direction.'
  ),
];

// special-2: keeps the shared merge question, adds four more
const motorwayLessonQuiz: QuizQuestion[] = [
  makeQuiz(
    'quiz-hwy-priority',
    'Wer hat beim Auffahren Vorfahrt?',
    'Who has priority when joining?',
    [['Wer auffährt', 'The one joining'], ['Der Verkehr auf der Autobahn', 'Traffic on the motorway'], ['Wer schneller ist', 'Whoever is faster']],
    'b',
    'Der Verkehr auf der Autobahn hat Vorfahrt (§ 18 Abs. 3 StVO).',
    'Traffic on the motorway has priority (§ 18 Abs. 3 StVO).'
  ),
  makeQuiz(
    'quiz-hwy-recspeed',
    'Wie hoch ist die Richtgeschwindigkeit?',
    'What is the recommended speed?',
    [['120 km/h', '120 km/h'], ['130 km/h', '130 km/h'], ['150 km/h', '150 km/h']],
    'b',
    'Ohne Tempolimit gilt auf der Autobahn die Richtgeschwindigkeit 130 km/h.',
    'Where there is no limit, the recommended speed on the motorway is 130 km/h.'
  ),
  makeQuiz(
    'quiz-hwy-missed',
    'Du hast die Ausfahrt verpasst.',
    'You missed your exit.',
    [['Auf dem Seitenstreifen zurücksetzen', 'Reverse on the hard shoulder'], ['Bis zur nächsten Ausfahrt weiterfahren', 'Carry on to the next exit'], ['Wenden', 'Turn round']],
    'b',
    'Wenden und Rückwärtsfahren sind auf der Autobahn verboten. Fahr ruhig weiter bis zur nächsten Ausfahrt.',
    'Turning round and reversing are banned on the motorway. Calmly continue to the next exit.'
  ),
  makeQuiz(
    'quiz-hwy-brake',
    'Wo bremst du zum Ausfahren?',
    'Where do you brake to exit?',
    [['Auf der rechten Spur', 'In the right lane'], ['Auf dem Ausfädelungsstreifen', 'On the exit lane'], ['Schon auf der linken Spur', 'Already in the left lane']],
    'b',
    'Bremsen erst auf dem Ausfädelungsstreifen.',
    'Brake only once you are on the exit lane.'
  ),
];

// special-2a: keeps the shared merge question, adds four more
const motorwayRulesQuiz: QuizQuestion[] = [
  makeQuiz(
    'quiz-rg-when',
    'Wann bildest du die Rettungsgasse?',
    'When do you form the emergency corridor?',
    [['Wenn du Blaulicht siehst', 'When you see blue lights'], ['Sobald der Verkehr Schritttempo fährt oder steht', 'As soon as traffic is at walking pace or stopped'], ['Nur auf Anweisung', 'Only when told to']],
    'b',
    'Sobald der Verkehr nur noch Schrittgeschwindigkeit fährt oder steht, bildest du die Rettungsgasse (§ 11 Abs. 2 StVO).',
    'As soon as traffic is at walking pace or stopped, you form the emergency corridor (§ 11 Abs. 2 StVO).'
  ),
  makeQuiz(
    'quiz-rg-where',
    'Drei Fahrstreifen. Wo entsteht die Rettungsgasse?',
    'Three lanes. Where does the emergency corridor form?',
    [['Zwischen linkem und mittlerem Fahrstreifen', 'Between the left and middle lanes'], ['Zwischen mittlerem und rechtem', 'Between the middle and right lanes'], ['Auf dem Seitenstreifen', 'On the hard shoulder']],
    'a',
    'Die Gasse liegt zwischen dem ganz linken und dem Fahrstreifen daneben.',
    'The corridor lies between the far left lane and the lane next to it.'
  ),
  makeQuiz(
    'quiz-rg-triangle',
    'Wie weit hinter dem Auto stellst du das Warndreieck auf der Autobahn auf?',
    'How far behind the car do you place the warning triangle on the motorway?',
    [['50 m', '50 m'], ['Mindestens 150 m', 'At least 150 m'], ['10 m', '10 m']],
    'b',
    'Auf der Autobahn stellst du das Warndreieck mindestens 150 m hinter dem Auto auf (ADAC).',
    'On the motorway you place the warning triangle at least 150 m behind the car (ADAC).'
  ),
  makeQuiz(
    'quiz-rg-shoulder',
    'Darfst du auf dem Seitenstreifen fahren?',
    'May you drive on the hard shoulder?',
    [['Zum Überholen ja', 'Yes, to overtake'], ['Nur wenn Schilder ihn freigeben', 'Only when signs open it'], ['Im Stau immer', 'Always in a traffic jam']],
    'b',
    'Der Seitenstreifen ist kein Fahrstreifen. Du fährst nur darauf, wenn Schilder ihn freigeben.',
    'The hard shoulder is not a lane. You drive on it only when signs open it.'
  ),
];

// special-3: keeps the shared wildlife question, adds four more
const nightQuiz: QuizQuestion[] = [
  makeQuiz(
    'quiz-night-sidelights',
    'Darfst du nur mit Standlicht fahren?',
    'May you drive on sidelights only?',
    [['Ja, innerorts', 'Yes, in town'], ['Nein', 'No'], ['Bei Vollmond', 'In full moon']],
    'b',
    'Nur mit Standlicht darfst du nicht fahren (§ 17 Abs. 2 StVO).',
    'Driving on sidelights alone is not allowed (§ 17 Abs. 2 StVO).'
  ),
  makeQuiz(
    'quiz-night-highbeam',
    'Wo ist Fernlicht verboten?',
    'Where is high beam banned?',
    [['Außerorts', 'Outside towns'], ['Auf durchgehend ausreichend beleuchteten Straßen', 'On continuously and adequately lit roads'], ['Nirgends', 'Nowhere']],
    'b',
    'Auf durchgehend ausreichend beleuchteten Straßen ist Fernlicht verboten (§ 17 Abs. 2 StVO).',
    'High beam is banned on continuously and adequately lit roads (§ 17 Abs. 2 StVO).'
  ),
  makeQuiz(
    'quiz-night-dip',
    'Wann blendest du ab?',
    'When do you dip your lights?',
    [['Bei Gegenverkehr oder wenn jemand dicht vor dir fährt', 'With oncoming traffic or when someone drives close ahead'], ['Nur innerorts', 'Only in town'], ['Nur bei Regen', 'Only in rain']],
    'a',
    'Du blendest rechtzeitig ab, wenn jemand entgegenkommt oder dicht vor dir fährt.',
    'You dip in good time when someone comes towards you or drives close ahead.'
  ),
  makeQuiz(
    'quiz-night-speed',
    'Wie schnell darfst du nachts fahren?',
    'How fast may you drive at night?',
    [['So schnell wie erlaubt', 'As fast as allowed'], ['So, dass du innerhalb der überblickbaren Strecke anhalten kannst', 'So that you can stop within the distance you can see'], ['Immer 30 km/h weniger', 'Always 30 km/h less']],
    'b',
    'Du fährst nur so schnell, dass du innerhalb der überblickbaren Strecke anhalten kannst (§ 3 Abs. 1 StVO).',
    'You drive only as fast as lets you stop within the distance you can see (§ 3 Abs. 1 StVO).'
  ),
];

// exam-1: own question set
const examChecklistQuiz: QuizQuestion[] = [
  makeQuiz(
    'quiz-exam1-bring',
    'Was musst du zur Prüfung mitbringen?',
    'What must you bring to the test?',
    [['Amtlichen Ausweis', 'Official ID'], ['Fahrzeugschein', 'Vehicle registration'], ['Nichts', 'Nothing']],
    'a',
    'Du brauchst einen amtlichen Ausweis, Personalausweis oder Reisepass.',
    'You need official ID, an ID card or passport.'
  ),
  makeQuiz(
    'quiz-exam1-duration',
    'Wie lange dauert die Prüfung Klasse B mindestens?',
    'How long does the class B test last at least?',
    [['30 Minuten', '30 minutes'], ['55 Minuten', '55 minutes'], ['90 Minuten', '90 minutes']],
    'b',
    'Die Prüfung dauert mindestens 55 Minuten, davon mindestens 30 Minuten reine Fahrzeit.',
    'The test lasts at least 55 minutes, with at least 30 minutes of actual driving.'
  ),
  makeQuiz(
    'quiz-exam1-count',
    'Wie viele Grundfahraufgaben werden geprüft?',
    'How many basic manoeuvres are tested?',
    [['1', '1'], ['3', '3'], ['5', '5']],
    'b',
    'In der Prüfung sind drei Grundfahraufgaben dabei.',
    'The test includes three basic manoeuvres.'
  ),
  makeQuiz(
    'quiz-exam1-basic',
    'Welche ist eine Grundfahraufgabe?',
    'Which is a basic manoeuvre?',
    [['Gefahrbremsung', 'Emergency stop'], ['Anfahren am Berg', 'Hill start'], ['Tanken', 'Refuelling']],
    'a',
    'Die Gefahrbremsung gehört zu den möglichen Grundfahraufgaben.',
    'The emergency stop is one of the possible basic manoeuvres.'
  ),
  makeQuiz(
    'quiz-exam1-motorway',
    'Wie viele Sonderfahrten auf der Autobahn brauchst du?',
    'How many special drives on the motorway do you need?',
    [['2', '2'], ['4', '4'], ['6', '6']],
    'b',
    'Vor der Prüfung brauchst du 12 Sonderfahrten: 5 Überland, 4 Autobahn, 3 bei Dunkelheit.',
    'Before the test you need 12 special drives: 5 country road, 4 motorway, 3 in the dark.'
  ),
];

// exam-2: own question set
const examNervesQuiz: QuizQuestion[] = [
  makeQuiz(
    'quiz-exam2-mistake',
    'Dir ist ein kleiner Fehler passiert.',
    'You made a small mistake.',
    [['Ruhig weiterfahren und auf die nächste Situation achten', 'Keep calm and focus on the next situation'], ['Abbrechen', 'Give up'], ['Sich lange entschuldigen', 'Apologise at length']],
    'a',
    'Hak den Fehler ab und konzentrier dich auf die nächste Situation.',
    'Let the mistake go and focus on the next situation.'
  ),
  makeQuiz(
    'quiz-exam2-ask',
    'Du hast eine Anweisung nicht verstanden.',
    'You did not understand an instruction.',
    [['Raten', 'Guess'], ['Nachfragen', 'Ask'], ['Einfach geradeaus fahren', 'Just drive straight on']],
    'b',
    'Nachfragen ist kein Fehler.',
    'Asking is not a mistake.'
  ),
  makeQuiz(
    'quiz-exam2-calm',
    'Was hilft gegen Nervosität im Auto?',
    'What helps against nerves in the car?',
    [['Langsam ausatmen', 'Breathe out slowly'], ['Radio laut', 'Loud radio'], ['Schneller fahren', 'Drive faster']],
    'a',
    'Langsames Ausatmen beruhigt den Puls.',
    'Breathing out slowly calms your pulse.'
  ),
  makeQuiz(
    'quiz-exam2-evening',
    'Was tust du am Abend vorher?',
    'What do you do the evening before?',
    [['Bis spät lernen', 'Study late'], ['Früh schlafen', 'Sleep early'], ['Viel Kaffee', 'Drink lots of coffee']],
    'b',
    'Geh früh ins Bett und trink wenig Kaffee.',
    'Go to bed early and keep coffee low.'
  ),
  makeQuiz(
    'quiz-exam2-prepare',
    'Wie bereitest du dich am besten vor?',
    'What is the best way to prepare?',
    [['Probeprüfung mit dem Fahrlehrer', 'A mock test with your instructor'], ['Gar nicht', 'Not at all'], ['Nur Videos schauen', 'Only watch videos']],
    'a',
    'Eine Probeprüfung unter echten Bedingungen macht Bekanntes weniger beängstigend.',
    'A mock test under real conditions makes things less scary.'
  ),
];

// exam-3: own question set
const ecoDrivingQuiz: QuizQuestion[] = [
  makeQuiz(
    'quiz-exam3-shift',
    'Wann schaltest du hoch?',
    'When do you shift up?',
    [['Bei etwa 2000 U/min', 'At about 2000 rpm'], ['Bei 4000 U/min', 'At 4000 rpm'], ['Erst wenn der Motor laut ist', 'Only when the engine is loud']],
    'a',
    'Früh hochschalten, etwa bei 2000 U/min (ADAC).',
    'Shift up early, at about 2000 rpm (ADAC).'
  ),
  makeQuiz(
    'quiz-exam3-redlight',
    'Rote Ampel voraus.',
    'Red light ahead.',
    [['Gas bis zur Ampel, dann bremsen', 'Gas until the light, then brake'], ['Früh vom Gas, im Gang rollen lassen', 'Lift off early and roll in gear'], ['Leerlauf und rollen', 'Neutral and coast']],
    'b',
    'Früh vom Gas und im Gang rollen lassen. Dann spritzt der Motor keinen Kraftstoff ein.',
    'Lift off early and roll in gear. The engine then injects no fuel.'
  ),
  makeQuiz(
    'quiz-exam3-warmup',
    'Darfst du den Motor im Stand warmlaufen lassen?',
    'May you let the engine warm up while parked?',
    [['Ja, im Winter', 'Yes, in winter'], ['Nein', 'No'], ['Bis 10 Minuten', 'Up to 10 minutes']],
    'b',
    'Der Motor soll nicht unnötig laufen, auch nicht zum Warmlaufen im Stand (§ 30 Abs. 1 StVO).',
    'The engine must not run unnecessarily, not even to warm up while parked (§ 30 Abs. 1 StVO).'
  ),
  makeQuiz(
    'quiz-exam3-fuelcut',
    'Was passiert beim Rollen im Gang ohne Gas?',
    'What happens when you roll in gear without gas?',
    [['Der Motor spritzt keinen Kraftstoff ein', 'The engine injects no fuel'], ['Er verbraucht mehr', 'It uses more fuel'], ['Der Motor geht aus', 'The engine stops']],
    'a',
    'Beim Rollen im Gang ohne Gas spritzt der Motor keinen Kraftstoff ein.',
    'When rolling in gear without gas, the engine injects no fuel.'
  ),
  makeQuiz(
    'quiz-exam3-tyres',
    'Was bewirkt zu niedriger Reifendruck?',
    'What does too low tyre pressure do?',
    [['Weniger Verbrauch', 'Lower consumption'], ['Mehr Verbrauch', 'Higher consumption'], ['Nichts', 'Nothing']],
    'b',
    'Richtiger Reifendruck spart Kraftstoff, zu niedriger erhöht den Verbrauch.',
    'Correct tyre pressure saves fuel, too low raises consumption.'
  ),
];

// maneuver-1 and maneuver-2 share this question
const correctionMoveQuiz: QuizQuestion[] = [
  makeQuiz(
    'quiz-corr-move',
    'Was ist ein Korrekturzug?',
    'What is a correction move?',
    [['Ein zusätzliches Vor- oder Zurückfahren, um die Position zu verbessern', 'An extra forward or backward move to improve your position'], ['Ein Blick in den Spiegel', 'A look in the mirror'], ['Das Blinken beim Einparken', 'Indicating while parking']],
    'a',
    'Ein Korrekturzug ist ein zusätzliches Vor- oder Zurückfahren, um die Position zu verbessern.',
    'A correction move is an extra forward or backward move to improve your position.'
  ),
];

// maneuver-1: own parking questions
const parallelParkQuestions: QuizQuestion[] = [
  makeQuiz(
    'quiz-pp-look',
    'Was machst du vor dem ersten Rückwärtsrollen?',
    'What do you do before the first reverse roll?',
    [['Rundum-Blick', 'An all-round check'], ['Hupen', 'Honk'], ['Nichts, Spiegel reicht', 'Nothing, the mirror is enough']],
    'a',
    'Vor dem Rückwärtsfahren machst du einen Rundum-Blick.',
    'Before reversing you do an all-round check.'
  ),
  makeQuiz(
    'quiz-pp-shoulder',
    'Wann zeigst du den rechten Schulterblick?',
    'When do you show the right shoulder check?',
    [['Unmittelbar vor dem Einlenken in die Lücke', 'Right before steering into the space'], ['Erst wenn du stehst', 'Only once you have stopped'], ['Gar nicht', 'Not at all']],
    'a',
    'Den rechten Schulterblick zeigst du unmittelbar vor dem Einlenken in die Lücke.',
    'You show the right shoulder check right before steering into the space.'
  ),
  makeQuiz(
    'quiz-pp-kerb',
    'Wie weit darfst du am Ende vom Bordstein entfernt sein?',
    'How far from the kerb may you end up?',
    [['Höchstens etwa 30 cm', 'At most about 30 cm'], ['1 m', '1 m'], ['Egal', 'It does not matter']],
    'a',
    'Beim Längsparken stehst du höchstens etwa 30 cm vom Bordstein entfernt.',
    'When parallel parking you end up at most about 30 cm from the kerb.'
  ),
  makeQuiz(
    'quiz-pp-forward',
    'Du korrigierst vorwärts. Welcher Schulterblick?',
    'You correct forwards. Which shoulder check?',
    [['Links', 'Left'], ['Rechts', 'Right'], ['Keiner', 'None']],
    'a',
    'Beim Vorwärtsfahren zum Korrigieren zeigst du den linken Schulterblick.',
    'When you correct by moving forward you show the left shoulder check.'
  ),
];

// maneuver-2: own bay parking questions
const reverseParkQuestions: QuizQuestion[] = [
  makeQuiz(
    'quiz-rp-mirrors',
    'Wie kontrollierst du die Position in der Box?',
    'How do you check your position in the bay?',
    [['Beide Seitenlinien in den Außenspiegeln', 'Both side lines in the door mirrors'], ['Nur über den Innenspiegel', 'Only via the interior mirror'], ['Gar nicht', 'Not at all']],
    'a',
    'Du kontrollierst die Position über beide Seitenlinien in den Außenspiegeln.',
    'You check your position using both side lines in the door mirrors.'
  ),
  makeQuiz(
    'quiz-rp-straight',
    'Wann stellst du das Lenkrad gerade?',
    'When do you straighten the steering wheel?',
    [['Wenn das Auto nahezu parallel zu den Linien steht', 'When the car is nearly parallel to the lines'], ['Sofort nach dem Einlenken', 'Right after steering in'], ['Erst am Ende', 'Only at the end']],
    'a',
    'Das Lenkrad stellst du gerade, wenn das Auto nahezu parallel zu den Linien steht.',
    'You straighten the wheel when the car is nearly parallel to the lines.'
  ),
  makeQuiz(
    'quiz-rp-final',
    'Wie soll das Auto am Ende stehen?',
    'How should the car end up?',
    [['Gerade, mittig, ohne herauszuragen', 'Straight, centred, not sticking out'], ['Schräg, Hauptsache drin', 'Crooked, as long as it is in'], ['Auf einer Linie', 'On a line']],
    'a',
    'Am Ende steht das Auto gerade, mittig und ragt nicht heraus.',
    'In the end the car stands straight, centred and does not stick out.'
  ),
  makeQuiz(
    'quiz-rp-speed',
    'Wie schnell fährst du rückwärts in die Box?',
    'How fast do you reverse into the bay?',
    [['Sehr langsam, jederzeit anhaltebereit', 'Very slowly, ready to stop at any time'], ['Zügig', 'Briskly'], ['Mit Schwung', 'With momentum']],
    'a',
    'Du fährst sehr langsam und bist jederzeit anhaltebereit.',
    'You drive very slowly and are ready to stop at any time.'
  ),
];

// maneuver-3: own question set
const turnQuiz: QuizQuestion[] = [
  makeQuiz(
    'quiz-turn-method',
    'Der Prüfer sagt "Bitte wenden". Welche Art wählst du?',
    'The examiner says "Please turn around". Which method do you choose?',
    [['Die sicherste, die die Situation erlaubt', 'The safest one the situation allows'], ['Immer in drei Zügen', 'Always in three moves'], ['Die schnellste', 'The fastest']],
    'a',
    'Welche Art du wählst, gehört zur Aufgabe: Wähle die sicherste, die die Situation erlaubt.',
    'Which method you pick is part of the task: choose the safest one the situation allows.'
  ),
  makeQuiz(
    'quiz-turn-sign',
    'Was bedeutet das Schild mit dem durchgestrichenen Wendepfeil?',
    'What does the sign with the crossed-out U-turn arrow mean?',
    [['Hier nicht wenden', 'No turning here'], ['Wenden empfohlen', 'Turning recommended'], ['Nur Busse wenden', 'Only buses turn']],
    'a',
    'Das Schild verbietet das Wenden an dieser Stelle.',
    'The sign bans turning around at this spot.'
  ),
  makeQuiz(
    'quiz-turn-motorway',
    'Wo ist Wenden immer verboten?',
    'Where is turning round always banned?',
    [['Auf der Autobahn', 'On the motorway'], ['In der Tempo-30-Zone', 'In a Tempo 30 zone'], ['Im Wohngebiet', 'In a residential area']],
    'a',
    'Auf der Autobahn sind Wenden und Rückwärtsfahren verboten (§ 18 StVO).',
    'Turning round and reversing are banned on the motorway (§ 18 StVO).'
  ),
  makeQuiz(
    'quiz-turn-start',
    'Bevor du zum Wenden losfährst:',
    'Before you set off to turn round:',
    [['Spiegel, Blinker links, Schulterblick links', 'Mirror, left indicator, left shoulder check'], ['Nur Blinker', 'Only the indicator'], ['Hupen', 'Honk']],
    'a',
    'Vor dem Losfahren: Spiegel, Blinker links, Schulterblick links.',
    'Before setting off: mirror, left indicator, left shoulder check.'
  ),
  makeQuiz(
    'quiz-turn-reverse',
    'Vor dem Rückwärtsteil beim Wenden in drei Zügen:',
    'Before the reversing part of a three-point turn:',
    [['Rundum-Blick', 'An all-round check'], ['Nichts', 'Nothing'], ['Nur Innenspiegel', 'Only the interior mirror']],
    'a',
    'Vor jedem Rückwärtsfahren machst du einen Rundum-Blick.',
    'Before every reverse movement you do an all-round check.'
  ),
];

// maneuver-4 and maneuver-4a share these questions
const emergencyBrakeShared: QuizQuestion[] = [
  makeQuiz(
    'quiz-eb-full',
    'Was ist das Wichtigste?',
    'What matters most?',
    [['Sanft bremsen', 'Brake gently'], ['Sofort mit voller Kraft bremsen', 'Brake at once with full force'], ['Erst Schulterblick', 'Shoulder check first']],
    'b',
    'Du bremst sofort mit voller Kraft. Der Fahrlehrer sichert nach hinten ab.',
    'You brake at once with full force. The instructor secures the area behind.'
  ),
  makeQuiz(
    'quiz-eb-shoulder',
    'Schulterblick vor der Bremsung?',
    'Shoulder check before braking?',
    [['Nein, der Fahrlehrer sichert nach hinten ab', 'No, the instructor secures the area behind'], ['Ja, immer', 'Yes, always'], ['Nur in der Stadt', 'Only in town']],
    'a',
    'Vor der Bremsung machst du keinen Schulterblick, der Fahrlehrer sichert nach hinten ab.',
    'You do not shoulder check before braking, the instructor secures the area behind.'
  ),
  makeQuiz(
    'quiz-eb-abs',
    'Das Bremspedal pulsiert.',
    'The brake pedal pulses.',
    [['Druck halten, das ABS arbeitet', 'Keep the pressure, the ABS is working'], ['Bremse lösen', 'Release the brake'], ['Pumpen', 'Pump the pedal']],
    'a',
    'Wenn das Pedal pulsiert, arbeitet das ABS. Den Bremsdruck nicht lösen.',
    'If the pedal pulses, the ABS is working. Do not reduce the braking pressure.'
  ),
  makeQuiz(
    'quiz-eb-moveoff',
    'Nach dem Stillstand, vor dem Anfahren:',
    'After stopping, before moving off:',
    [['Spiegel und linker Schulterblick', 'Mirrors and left shoulder check'], ['Sofort losfahren', 'Move off at once'], ['Hupen', 'Honk']],
    'a',
    'Vor dem erneuten Anfahren prüfst du die Spiegel und machst den linken Schulterblick.',
    'Before moving off again you check the mirrors and do a left shoulder check.'
  ),
];

// maneuver-4 only (manual): clutch question
const emergencyBrakeClutch: QuizQuestion[] = [
  makeQuiz(
    'quiz-eb-clutch',
    'Warum trittst du die Kupplung?',
    'Why do you press the clutch?',
    [['Damit der Motor nicht abstirbt', 'So the engine does not stall'], ['Damit das Auto schneller hält', 'So the car stops faster'], ['Gar nicht nötig', 'It is not needed']],
    'a',
    'Du trittst die Kupplung, damit der Motor nicht abstirbt.',
    'You press the clutch so the engine does not stall.'
  ),
];

// maneuver-4a only (automatic): ABS steering question
const emergencyBrakeAbsSteer: QuizQuestion[] = [
  makeQuiz(
    'quiz-eb-abs-steer',
    'Warum kannst du mit ABS während der Vollbremsung noch lenken?',
    'Why can you still steer with ABS during full braking?',
    [['Die Räder blockieren nicht', 'The wheels do not lock'], ['Der Motor hilft', 'The engine helps'], ['Gar nicht', 'You cannot']],
    'a',
    'Mit ABS blockieren die Räder nicht, deshalb bleibt das Auto lenkbar.',
    'With ABS the wheels do not lock, so the car stays steerable.'
  ),
];

// city-6: shared shoulder-check question first, then four lane change questions
const laneChangeLessonQuiz: QuizQuestion[] = [...mirrorQuiz, ...laneChangeQuiz];

// city-13, special-2, special-2a, special-3: shared first question plus own questions
const oneWayQuiz: QuizQuestion[] = [...specialRulesQuiz, ...oneWayLessonQuiz];
const motorwayQuiz: QuizQuestion[] = [...highwayQuiz, ...motorwayLessonQuiz];
const motorwayRulesLessonQuiz: QuizQuestion[] = [...highwayQuiz, ...motorwayRulesQuiz];
const nightLessonQuiz: QuizQuestion[] = [...countryRoadQuiz, ...nightQuiz];

// maneuver lessons
const parallelParkingQuiz: QuizQuestion[] = [...correctionMoveQuiz, ...parallelParkQuestions];
const reverseParkingQuiz: QuizQuestion[] = [...correctionMoveQuiz, ...reverseParkQuestions];
const emergencyBrakeManualQuiz: QuizQuestion[] = [
  emergencyBrakeShared[0],
  emergencyBrakeShared[1],
  ...emergencyBrakeClutch,
  emergencyBrakeShared[2],
  emergencyBrakeShared[3],
];
const emergencyBrakeAutoQuiz: QuizQuestion[] = [
  emergencyBrakeShared[0],
  emergencyBrakeShared[1],
  ...emergencyBrakeAbsSteer,
  emergencyBrakeShared[2],
  emergencyBrakeShared[3],
];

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

// city-3: keeps the shared indicator question, adds four more
const roundaboutLessonQuiz: QuizQuestion[] = [
  ...roundaboutQuiz,
  makeQuiz(
    'quiz-round-priority',
    'Wer hat im beschilderten Kreisverkehr Vorfahrt?',
    'Who has priority in a signed roundabout?',
    [['Wer einfährt', 'Whoever is entering'], ['Der Verkehr im Kreis', 'Traffic on the circle'], ['Rechts vor links', 'Right before left']],
    'b',
    'Mit Kreisverkehrszeichen und Vorfahrt gewähren hat der Verkehr im Kreis Vorfahrt.',
    'With the roundabout sign and a give-way sign, traffic on the circle has priority.'
  ),
  makeQuiz(
    'quiz-round-island',
    'Wer darf die Mittelinsel überfahren?',
    'Who may drive over the central island?',
    [['Jeder, wenn frei', 'Anyone, if it is clear'], ['Nur Fahrzeuge, die sonst nicht herumkommen', 'Only vehicles that otherwise cannot get round'], ['Niemand, auch keine Lkw', 'Nobody, not even trucks']],
    'b',
    'Die Mittelinsel darfst du nicht überfahren, nur Fahrzeuge, die sonst nicht herumkommen, dürfen es.',
    'You must not drive over the central island, only vehicles that otherwise cannot get round may.'
  ),
  makeQuiz(
    'quiz-round-stop',
    'Darfst du im Kreisverkehr auf der Fahrbahn halten?',
    'May you stop on the carriageway in a roundabout?',
    [['Ja, kurz', 'Yes, briefly'], ['Nein', 'No'], ['Nur mit Warnblinker', 'Only with hazard lights']],
    'b',
    'Im Kreisverkehr darfst du auf der Fahrbahn nicht halten.',
    'You must not stop on the roundabout carriageway.'
  ),
  makeQuiz(
    'quiz-round-pedestrians',
    'Fußgänger wollen an der Ausfahrt die Straße überqueren.',
    'Pedestrians want to cross the road at the exit.',
    [['Du hast Vorrang', 'You have priority'], ['Sie haben Vorrang', 'They have priority'], ['Wer zuerst da ist', 'Whoever gets there first']],
    'b',
    'Fußgänger an der Ausfahrt haben Vorrang vor dir, wenn du ausfährst.',
    'Pedestrians at the exit have priority over you as you leave.'
  ),
];

// city-4: keeps the shared zebra question, adds four more
const zebraLessonQuiz: QuizQuestion[] = [
  ...pedestrianQuiz,
  makeQuiz(
    'quiz-zebra-allow',
    'Wem musst du das Überqueren ermöglichen?',
    'Who must you allow to cross?',
    [['Jedem am Bordstein', 'Anyone at the kerb'], ['Wer erkennbar hinüber will', 'Anyone who clearly wants to cross'], ['Nur wer die Hand hebt', 'Only someone who raises a hand']],
    'b',
    'Wer erkennbar über den Zebrastreifen will, muss ihn überqueren können.',
    'Anyone who clearly wants to cross the zebra crossing must be able to.'
  ),
  makeQuiz(
    'quiz-zebra-stopban',
    'Bis wie weit vor dem Zebrastreifen ist Halten verboten?',
    'How far before the zebra crossing is stopping banned?',
    [['5 m', '5 m'], ['10 m', '10 m'], ['Nur auf dem Streifen', 'Only on the crossing itself']],
    'a',
    'Halten ist auf dem Zebrastreifen und bis 5 m davor verboten.',
    'Stopping is banned on the zebra crossing and up to 5 m before it.'
  ),
  makeQuiz(
    'quiz-zebra-overtake',
    'Darfst du am Zebrastreifen überholen?',
    'May you overtake at a zebra crossing?',
    [['Ja, wenn frei', 'Yes, if it is clear'], ['Nein', 'No'], ['Nur Radfahrer', 'Only cyclists']],
    'b',
    'An Zebrastreifen darfst du nicht überholen.',
    'You must not overtake at zebra crossings.'
  ),
  makeQuiz(
    'quiz-zebra-cyclist',
    'Ein Radfahrer fährt über den Zebrastreifen. Hat er Vorrang?',
    'A cyclist rides across the zebra crossing. Does he have priority?',
    [['Ja', 'Yes'], ['Nein, nur wenn er schiebt', 'No, only if he pushes his bike'], ['Nur nachts', 'Only at night']],
    'b',
    'Radfahrer haben am Zebrastreifen nur Vorrang, wenn sie schieben.',
    'Cyclists only have priority at a zebra crossing when they push their bike.'
  ),
];

// city-5: own question set
const rightTurnQuiz: QuizQuestion[] = [
  makeQuiz(
    'quiz-rt-position',
    'Wie ordnest du dich zum Rechtsabbiegen ein?',
    'How do you position yourself to turn right?',
    [['Mitte der Fahrbahn', 'Middle of the road'], ['Möglichst weit rechts', 'As far to the right as possible'], ['Links', 'On the left']],
    'b',
    'Zum Rechtsabbiegen ordnest du dich möglichst weit rechts ein.',
    'To turn right you move as far to the right as possible.'
  ),
  makeQuiz(
    'quiz-rt-look',
    'Wann achtest du auf den Verkehr hinter dir?',
    'When do you check the traffic behind you?',
    [['Nur vor dem Einordnen', 'Only before moving over'], ['Vor dem Einordnen und noch einmal vor dem Abbiegen', 'Before moving over and again just before turning'], ['Gar nicht', 'Not at all']],
    'b',
    'Du schaust vor dem Einordnen und noch einmal vor dem Abbiegen nach hinten (§ 9 Abs. 1 StVO).',
    'You check behind you before moving over and again just before turning (§ 9 Abs. 1 StVO).'
  ),
  makeQuiz(
    'quiz-rt-cyclist',
    'Ein Radfahrer fährt rechts neben dir geradeaus.',
    'A cyclist rides straight ahead on your right.',
    [['Du hast Vorrang', 'You have priority'], ['Er hat Vorrang', 'He has priority'], ['Wer schneller ist', 'Whoever is faster']],
    'b',
    'Radfahrer, die geradeaus fahren, haben Vorrang.',
    'Cyclists going straight ahead have priority.'
  ),
  makeQuiz(
    'quiz-rt-arrow',
    'Grünes Pfeilschild an der roten Ampel:',
    'Green arrow sign at a red light:',
    [['Ohne Halt abbiegen', 'Turn without stopping'], ['Erst anhalten, dann vorsichtig abbiegen', 'Stop first, then turn carefully'], ['Nur Radfahrer dürfen', 'Only cyclists may']],
    'b',
    'Mit dem grünen Pfeilschild darfst du bei Rot rechts abbiegen, aber erst nach einem vollständigen Halt.',
    'With the green arrow sign you may turn right on red, but only after a full stop.'
  ),
  makeQuiz(
    'quiz-rt-heavy',
    'Wer muss beim Rechtsabbiegen innerorts Schrittgeschwindigkeit fahren, wenn Radfahrer möglich sind?',
    'Who must drive at walking pace when turning right in town if cyclists are possible?',
    [['Jeder Pkw', 'Every car'], ['Kfz über 3,5 t', 'Motor vehicles over 3.5 t'], ['Nur Busse', 'Only buses']],
    'b',
    'Für Kraftfahrzeuge über 3,5 t gilt beim Rechtsabbiegen innerorts Schrittgeschwindigkeit, wenn Radfahrer möglich sind.',
    'Motor vehicles over 3.5 t must drive at walking pace when turning right in town if cyclists are possible.'
  ),
];

// city-5a: own question set
const calmedZoneQuiz: QuizQuestion[] = [
  makeQuiz(
    'quiz-calmed-speed',
    'Wie schnell darfst du im verkehrsberuhigten Bereich fahren?',
    'How fast may you drive in a traffic-calmed area?',
    [['30 km/h', '30 km/h'], ['20 km/h', '20 km/h'], ['Schrittgeschwindigkeit', 'Walking pace']],
    'c',
    'Im verkehrsberuhigten Bereich gilt Schrittgeschwindigkeit.',
    'In a traffic-calmed area walking pace applies.'
  ),
  makeQuiz(
    'quiz-calmed-pedestrians',
    'Dürfen Fußgänger dort die ganze Straße nutzen?',
    'May pedestrians use the whole street there?',
    [['Ja', 'Yes'], ['Nein', 'No'], ['Nur Kinder', 'Only children']],
    'a',
    'Fußgänger dürfen die ganze Straße nutzen, Kinder dürfen überall spielen.',
    'Pedestrians may use the whole street and children may play anywhere.'
  ),
  makeQuiz(
    'quiz-calmed-leave',
    'Du verlässt den verkehrsberuhigten Bereich. Was gilt?',
    'You are leaving the traffic-calmed area. What applies?',
    [['Rechts vor links', 'Right before left'], ['Du gewährst allen Vorrang', 'You give way to everyone'], ['Du hast Vorfahrt', 'You have priority']],
    'b',
    'Beim Verlassen des Bereichs musst du allen Vorrang gewähren (§ 10 StVO).',
    'When you leave the area, you give way to everyone (§ 10 StVO).'
  ),
  makeQuiz(
    'quiz-calmed-zone30',
    'Welche Vorfahrtsregel gilt in einer Tempo-30-Zone grundsätzlich?',
    'Which priority rule applies in a 30 km/h zone in principle?',
    [['Rechts vor links', 'Right before left'], ['Die breitere Straße', 'The wider road'], ['Ampeln', 'Traffic lights']],
    'a',
    'In der Tempo-30-Zone gilt grundsätzlich rechts vor links.',
    'In a 30 km/h zone right before left applies in principle.'
  ),
  makeQuiz(
    'quiz-calmed-park',
    'Wo darfst du im verkehrsberuhigten Bereich parken?',
    'Where may you park in a traffic-calmed area?',
    [['Überall', 'Anywhere'], ['Nur auf markierten Flächen', 'Only in marked spaces'], ['Am Straßenrand', 'At the roadside']],
    'b',
    'Parken ist im verkehrsberuhigten Bereich nur auf markierten Flächen erlaubt.',
    'Parking in a traffic-calmed area is only allowed in marked spaces.'
  ),
];

// city-5b: own question set
const zipperQuiz: QuizQuestion[] = [
  makeQuiz(
    'quiz-zip-where',
    'Wo fädelst du beim Reißverschluss ein?',
    'Where do you merge in a zipper merge?',
    [['So früh wie möglich', 'As early as possible'], ['Unmittelbar vor der Verengung', 'Right before the narrowing'], ['Nach der Baustelle', 'After the roadworks']],
    'b',
    'Eingefädelt wird unmittelbar vor der Verengung (§ 7 Abs. 4 StVO).',
    'You merge right before the narrowing (§ 7 Abs. 4 StVO).'
  ),
  makeQuiz(
    'quiz-zip-early',
    'Ist frühes Einfädeln verboten?',
    'Is merging early forbidden?',
    [['Ja', 'Yes'], ['Nein, aber unnötig', 'No, but unnecessary'], ['Nur auf der Autobahn', 'Only on the motorway']],
    'b',
    'Früh einfädeln ist nicht verboten, aber unnötig.',
    'Merging early is not forbidden, just unnecessary.'
  ),
  makeQuiz(
    'quiz-zip-through',
    'Was tust du auf dem durchgehenden Fahrstreifen?',
    'What do you do in the continuing lane?',
    [['Lücke schließen', 'Close the gap'], ['Ein Auto vor dir einfädeln lassen', 'Let one car merge in front of you'], ['Hupen', 'Honk']],
    'b',
    'Auf dem durchgehenden Fahrstreifen lässt du ein Auto vor dir einfädeln.',
    'In the continuing lane you let one car merge in front of you.'
  ),
  makeQuiz(
    'quiz-zip-drive-up',
    'Wer bis zur Engstelle vorfährt, ist:',
    'Someone who drives up to the narrowing is:',
    [['Ein Drängler', 'A tailgater'], ['Richtig unterwegs', 'Doing it correctly'], ['Ordnungswidrig', 'Committing an offence']],
    'b',
    'Wer bis zur Engstelle fährt, macht es richtig.',
    'Driving up to the narrowing is the correct way.'
  ),
  makeQuiz(
    'quiz-zip-force',
    'Darfst du das Einfädeln erzwingen?',
    'May you force the merge?',
    [['Ja, du hast Vorrang', 'Yes, you have priority'], ['Nein', 'No'], ['Nur mit Blinker', 'Only with the indicator']],
    'b',
    'Einfädeln darfst du nur, wenn Platz ist, nicht erzwingen.',
    'You merge only when there is room, you do not force it.'
  ),
];

// basics-3: own question set
const shiftingQuiz: QuizQuestion[] = [
  makeQuiz(
    'quiz-shift-rpm',
    'Wann schaltest du beim sparsamen Fahren hoch?',
    'When do you shift up for economical driving?',
    [['Bei etwa 1000 U/min', 'At about 1000 rpm'], ['Bei etwa 2000 bis 2500 U/min', 'At about 2000 to 2500 rpm'], ['Bei etwa 4000 U/min', 'At about 4000 rpm']],
    'b',
    'Für sparsames Fahren schaltest du früh hoch, bei etwa 2000 bis 2500 U/min.',
    'For economical driving you shift up early, at around 2000 to 2500 rpm.'
  ),
  makeQuiz(
    'quiz-shift-skip',
    'Darfst du von 2 direkt in 4 schalten?',
    'May you shift from 2 straight into 4?',
    [['Nein, nie', 'No, never'], ['Ja', 'Yes'], ['Nur auf der Autobahn', 'Only on the motorway']],
    'b',
    'Beim Hochschalten darfst du Gänge überspringen.',
    'You may skip gears when shifting up.'
  ),
  makeQuiz(
    'quiz-shift-clutch',
    'Wie weit trittst du beim Schalten die Kupplung?',
    'How far do you press the clutch when changing gear?',
    [['Halb', 'Halfway'], ['Ganz durch', 'All the way down'], ['Bis zum Schleifpunkt', 'To the biting point']],
    'b',
    'Zum Schalten trittst du die Kupplung immer ganz durch.',
    'You always press the clutch all the way down to change gear.'
  ),
  makeQuiz(
    'quiz-shift-downhill',
    'Was nutzt du auf langen Gefällstrecken?',
    'What do you use on long downhill stretches?',
    [['Nur die Bremse', 'Only the brake'], ['Die Motorbremse im passenden Gang', 'Engine braking in a suitable gear'], ['Leerlauf', 'Neutral']],
    'b',
    'Bergab bleibst du im Gang und nutzt die Motorbremse.',
    'Downhill you stay in gear and use engine braking.'
  ),
  makeQuiz(
    'quiz-shift-foot',
    'Was passiert, wenn der Fuß dauernd auf der Kupplung liegt?',
    'What happens if your foot keeps resting on the clutch?',
    [['Nichts', 'Nothing'], ['Die Kupplung verschleißt', 'The clutch wears out'], ['Der Motor wird leiser', 'The engine gets quieter']],
    'b',
    'Ein Fuß, der auf der Kupplung ruht, verschleißt sie.',
    'A foot resting on the clutch wears it out.'
  ),
];

// basics-3a: own question set
const driveModesQuiz: QuizQuestion[] = [
  makeQuiz(
    'quiz-mode-kickdown',
    'Was löst der Kickdown aus?',
    'What does kickdown trigger?',
    [['Eine Vollbremsung', 'Full braking'], ['Zurückschalten und kräftiges Beschleunigen', 'Shifting down and strong acceleration'], ['Den Sportmodus dauerhaft', 'Sport mode permanently']],
    'b',
    'Der Kickdown lässt das Getriebe zurückschalten und kräftig beschleunigen.',
    'Kickdown makes the gearbox shift down and accelerate strongly.'
  ),
  makeQuiz(
    'quiz-mode-dr',
    'Wann darfst du von D auf R schalten?',
    'When may you shift from D to R?',
    [['Bei langsamer Fahrt', 'At slow speed'], ['Nur im Stand', 'Only when stationary'], ['Jederzeit', 'Any time']],
    'b',
    'Zwischen D und R schaltest du nur, wenn das Auto steht.',
    'You switch between D and R only when the car is stationary.'
  ),
  makeQuiz(
    'quiz-mode-downhill',
    'Was tust du auf einer langen Gefällstrecke mit Automatik?',
    'What do you do on a long downhill stretch in an automatic?',
    [['N einlegen', 'Select N'], ['Einen kleineren Gang wählen', 'Pick a lower gear'], ['Nur bremsen', 'Only brake']],
    'b',
    'Mit einem kleineren Gang bremst der Motor mit.',
    'With a lower gear the engine helps you brake.'
  ),
  makeQuiz(
    'quiz-mode-n',
    'Wofür steht N?',
    'What does N stand for?',
    [['Normal', 'Normal'], ['Neutral', 'Neutral'], ['Nacht', 'Night']],
    'b',
    'N steht für Neutral.',
    'N stands for neutral.'
  ),
  makeQuiz(
    'quiz-mode-light',
    'Du stehst an der Ampel in D. Was empfiehlt der ADAC?',
    'You are stopped at a light in D. What does the ADAC recommend?',
    [['Fuß von der Bremse, kriechen lassen', 'Foot off the brake, let the car creep'], ['Auf der Bremse bleiben', 'Stay on the brake'], ['Auf P schalten', 'Shift to P']],
    'b',
    'An der Ampel bleibst du in D und auf der Bremse.',
    'At the light you stay in D with your foot on the brake.'
  ),
];

// basics-4: own question set (the shared seat question stays on basics-1)
const steeringQuiz: QuizQuestion[] = [
  makeQuiz(
    'quiz-steer-hands',
    'Wo sind deine Hände am Lenkrad?',
    'Where are your hands on the wheel?',
    [['10 und 2', '10 and 2'], ['9 und 3', '9 and 3'], ['Eine Hand auf 12', 'One hand at 12']],
    'b',
    'Beide Hände auf 9 und 3 Uhr geben dir die beste Kontrolle.',
    'Both hands at 9 and 3 give you the best control.'
  ),
  makeQuiz(
    'quiz-steer-airbag',
    'Warum nicht oben auf 12 Uhr greifen?',
    'Why not grip at the top, at 12 o\'clock?',
    [['Unbequem', 'Uncomfortable'], ['Der Airbag kann den Arm ins Gesicht schlagen', 'The airbag can throw your arm into your face'], ['Das Lenkrad dreht schwerer', 'The wheel turns harder']],
    'b',
    'Beim Auslösen kann der Airbag deinen Arm ins Gesicht schlagen.',
    'When it deploys, the airbag can throw your arm into your face.'
  ),
  makeQuiz(
    'quiz-steer-distance',
    'Wie viel Abstand zwischen Brust und Lenkrad?',
    'How much distance between your chest and the wheel?',
    [['10 cm', '10 cm'], ['25 bis 30 cm', '25 to 30 cm'], ['50 cm', '50 cm']],
    'b',
    'Zwischen Brust und Lenkrad sind etwa 25 bis 30 cm richtig.',
    'About 25 to 30 cm between your chest and the wheel is right.'
  ),
  makeQuiz(
    'quiz-steer-look',
    'Wohin schaust du in einer Kurve?',
    'Where do you look in a bend?',
    [['Auf die Motorhaube', 'At the bonnet'], ['Dorthin, wo du hinfahren willst', 'Where you want to go'], ['Auf den Mittelstreifen', 'At the centre line']],
    'b',
    'Du schaust dorthin, wo du hinfahren willst, die Hände folgen dem Blick.',
    'You look where you want to go and your hands follow your eyes.'
  ),
  makeQuiz(
    'quiz-steer-shift',
    'Wie lenkst du beim Schalten?',
    'How do you steer while changing gear?',
    [['Gar nicht', 'Not at all'], ['Kurz mit einer Hand, dann wieder mit beiden', 'Briefly with one hand, then with both again'], ['Mit dem Knie', 'With your knee']],
    'b',
    'Beim Schalten lenkt eine Hand kurz allein, danach sofort wieder beide Hände ans Lenkrad.',
    'When shifting, one hand steers briefly, then both hands go straight back on the wheel.'
  ),
];

// basics-5: own question set
const hillStartManualQuiz: QuizQuestion[] = [
  makeQuiz(
    'quiz-hill-release',
    'Wann löst du am Berg die Handbremse?',
    'When do you release the handbrake on a hill?',
    [['Vor dem Gang einlegen', 'Before selecting gear'], ['Wenn das Auto am Schleifpunkt zieht', 'When the car pulls at the biting point'], ['Wenn das Auto zurückrollt', 'When the car rolls back']],
    'b',
    'Erst wenn das Auto am Schleifpunkt zieht, löst du die Handbremse.',
    'You release the handbrake only once the car pulls at the biting point.'
  ),
  makeQuiz(
    'quiz-hill-gas',
    'Brauchst du am Berg mehr Gas als in der Ebene?',
    'Do you need more gas on a hill than on the flat?',
    [['Nein', 'No'], ['Ja, etwas mehr', 'Yes, a little more'], ['Nur bei Automatik', 'Only in an automatic']],
    'b',
    'Am Berg gibst du etwas mehr Gas als in der Ebene.',
    'On a hill you give a little more gas than on the flat.'
  ),
  makeQuiz(
    'quiz-hill-assist',
    'Ersetzt die Berganfahrhilfe die Handbremse beim Parken?',
    'Does hill-start assist replace the handbrake when parking?',
    [['Ja', 'Yes'], ['Nein, sie hält nur wenige Sekunden', 'No, it only holds for a few seconds'], ['Nur nachts', 'Only at night']],
    'b',
    'Die Berganfahrhilfe hält nur wenige Sekunden und ersetzt die Handbremse nicht.',
    'Hill-start assist only holds for a few seconds and does not replace the handbrake.'
  ),
  makeQuiz(
    'quiz-hill-wheels',
    'Du parkst bergab mit der Front nach unten. Wie drehst du die Räder?',
    'You park facing downhill with the front pointing down. How do you turn the wheels?',
    [['Gerade', 'Straight'], ['Zum Bordstein', 'Towards the kerb'], ['Vom Bordstein weg', 'Away from the kerb']],
    'b',
    'Zeigt die Front bergab, drehst du die Räder zum Bordstein.',
    'With the front pointing downhill, you turn the wheels towards the kerb.'
  ),
  makeQuiz(
    'quiz-hill-exam',
    'Ist Anfahren am Berg eine eigene Grundfahraufgabe in der Prüfung?',
    'Is a hill start a separate basic manoeuvre in the exam?',
    [['Ja', 'Yes'], ['Nein, aber es kann auf der Prüfungsstrecke vorkommen', 'No, but it can come up on the exam route'], ['Nur bei Automatik', 'Only in an automatic']],
    'b',
    'Anfahren am Berg ist keine eigene Grundfahraufgabe, kann aber auf der Prüfungsstrecke vorkommen.',
    'A hill start is not a separate basic manoeuvre, but it can come up on the exam route.'
  ),
];

// basics-5a: own question set
const hillStartAutoQuiz: QuizQuestion[] = [
  makeQuiz(
    'quiz-hillauto-rollback',
    'Wie verhinderst du am Berg das Zurückrollen ohne Auto Hold?',
    'How do you prevent rolling back on a hill without Auto Hold?',
    [['In N warten', 'Wait in N'], ['Zügig von Bremse auf Gas wechseln', 'Move from brake to gas without hesitating'], ['Kriechen lassen', 'Let it creep']],
    'b',
    'Ohne Auto Hold wechselst du zügig von der Bremse aufs Gas.',
    'Without Auto Hold you move from brake to gas without hesitating.'
  ),
  makeQuiz(
    'quiz-hillauto-hold',
    'Was macht Auto Hold?',
    'What does Auto Hold do?',
    [['Hält das Auto, bis du Gas gibst', 'Holds the car until you press the gas'], ['Bremst automatisch vor Hindernissen', 'Brakes automatically for obstacles'], ['Schaltet in P', 'Shifts into P']],
    'a',
    'Mit Auto Hold hält das Auto von selbst und fährt los, sobald du Gas gibst.',
    'With Auto Hold the car holds itself and moves off as soon as you press the gas.'
  ),
  makeQuiz(
    'quiz-hillauto-secure',
    'Wie sicherst du das Automatikauto am Berg?',
    'How do you secure an automatic on a hill?',
    [['N und Fuß weg', 'N and feet off'], ['P und Feststellbremse', 'P and parking brake'], ['D und Motor aus', 'D and engine off']],
    'b',
    'Du schaltest auf P und ziehst die Feststellbremse an.',
    'You shift to P and set the parking brake.'
  ),
  makeQuiz(
    'quiz-hillauto-creep',
    'Reicht die Kriechfunktion an einem steilen Berg?',
    'Is creep enough on a steep hill?',
    [['Immer', 'Always'], ['Oft nicht', 'Often not'], ['Nur rückwärts', 'Only in reverse']],
    'b',
    'An steilen Stellen reicht die Kriechfunktion allein oft nicht.',
    'On steep slopes creep alone is often not enough.'
  ),
  makeQuiz(
    'quiz-hillauto-foot',
    'Mit welchem Fuß bremst und gibst du Gas?',
    'Which foot do you use to brake and to press the gas?',
    [['Links bremsen, rechts Gas', 'Left to brake, right for gas'], ['Nur rechts', 'Right foot only'], ['Egal', 'Either']],
    'b',
    'Gas und Bremse bedienst du nur mit dem rechten Fuß.',
    'You work gas and brake with your right foot only.'
  ),
];

const basicsLessons: Lesson[] = [
  {
    ...lessonMeta('basics-0'),
    ...getLessonStrings('basics-0'),
    completed: false,
    glossary: [...germanRoadGlossary],
    examinerCommands: [...examinerCommandsCore],
    steps: basics0Steps,
    quiz: basics0Quiz,
  },
  {
    ...lessonMeta('basics-1'),
    ...getLessonStrings('basics-1'),
    completed: false,
    steps: basics1Steps,
    quiz: seatingQuiz,
  },
  {
    ...lessonMeta('basics-1b'),
    ...getLessonStrings('basics-1b'),
    completed: false,
    steps: basics1bSteps,
    quiz: shoulderCheckQuiz,
  },
  {
    ...lessonMeta('basics-1a'),
    ...getLessonStrings('basics-1a'),
    completed: false,
    scenarios: vehicleCheckScenarios,
    guidedPoints: vehicleCheckGuidedPoints,
    trafficSigns: vehicleCheckVisuals,
    quiz: techQuiz,
  },
  {
    ...lessonMeta('basics-2'),
    ...getLessonStrings('basics-2'),
    completed: false,
    steps: basics2Steps,
    quiz: startStopManualQuiz,
  },
  {
    ...lessonMeta('basics-2a'),
    ...getLessonStrings('basics-2a'),
    completed: false,
    steps: basics2aSteps,
    quiz: startStopAutoQuiz,
  },
  {
    ...lessonMeta('basics-3'),
    ...getLessonStrings('basics-3'),
    completed: false,
    steps: basics3Steps,
    quiz: shiftingQuiz,
  },
  {
    ...lessonMeta('basics-3a'),
    ...getLessonStrings('basics-3a'),
    completed: false,
    steps: basics3aSteps,
    quiz: driveModesQuiz,
  },
  {
    ...lessonMeta('basics-4'),
    ...getLessonStrings('basics-4'),
    completed: false,
    steps: basics4Steps,
    quiz: steeringQuiz,
  },
  {
    ...lessonMeta('basics-5'),
    ...getLessonStrings('basics-5'),
    completed: false,
    steps: basics5Steps,
    quiz: hillStartManualQuiz,
  },
  {
    ...lessonMeta('basics-5a'),
    ...getLessonStrings('basics-5a'),
    completed: false,
    steps: basics5aSteps,
    quiz: hillStartAutoQuiz,
  },
];

const maneuverLessons: Lesson[] = [
  {
    ...lessonMeta('maneuver-1'),
    ...getLessonStrings('maneuver-1'),
    completed: false,
    steps: parallelParkingSteps,
    guidedPoints: parkingGuidedPoints,
    scenarios: parkingScenarios,
    trafficSigns: [signParking, signNoStopping],
    quiz: parallelParkingQuiz,
  },
  {
    ...lessonMeta('maneuver-2'),
    ...getLessonStrings('maneuver-2'),
    completed: false,
    steps: reverseParkingSteps,
    guidedPoints: parkingGuidedPoints,
    scenarios: reverseParkingScenarios,
    trafficSigns: [signParking, signNoStopping],
    quiz: reverseParkingQuiz,
  },
  {
    ...lessonMeta('maneuver-3'),
    ...getLessonStrings('maneuver-3'),
    completed: false,
    steps: threePointTurnSteps,
    guidedPoints: wendenGuidedPoints,
    quiz: turnQuiz,
  },
  {
    ...lessonMeta('maneuver-4'),
    ...getLessonStrings('maneuver-4'),
    completed: false,
    steps: emergencyBrakingStepsManual,
    quiz: emergencyBrakeManualQuiz,
  },
  {
    ...lessonMeta('maneuver-4a'),
    ...getLessonStrings('maneuver-4a'),
    completed: false,
    steps: emergencyBrakingStepsAutomatic,
    quiz: emergencyBrakeAutoQuiz,
  },
];

const cityLessons: Lesson[] = [
  {
    ...lessonMeta('city-1'),
    ...getLessonStrings('city-1'),
    completed: false,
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
    ...lessonMeta('city-2'),
    ...getLessonStrings('city-2'),
    completed: false,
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
    ...lessonMeta('city-3'),
    ...getLessonStrings('city-3'),
    completed: false,
    guidedPoints: roundaboutGuidedPoints,
    scenarios: roundaboutScenarios,
    trafficSigns: [signRoundabout, signYield],
    steps: city3Steps,
    quiz: roundaboutLessonQuiz,
  },
  {
    ...lessonMeta('city-4'),
    ...getLessonStrings('city-4'),
    completed: false,
    guidedPoints: zebraGuidedPoints,
    scenarios: zebraScenarios,
    trafficSigns: [signPedestrianCrossing],
    steps: city4Steps,
    quiz: zebraLessonQuiz,
  },
  {
    ...lessonMeta('city-5'),
    ...getLessonStrings('city-5'),
    completed: false,
    guidedPoints: rightTurnGuidedPoints,
    scenarios: rightTurnScenarios,
    trafficSigns: [signPedestrianCrossing],
    steps: city5Steps,
    quiz: rightTurnQuiz,
  },
  {
    ...lessonMeta('city-5a'),
    ...getLessonStrings('city-5a'),
    completed: false,
    steps: city5aSteps,
    quiz: calmedZoneQuiz,
  },
  {
    ...lessonMeta('city-5b'),
    ...getLessonStrings('city-5b'),
    completed: false,
    steps: city5bSteps,
    quiz: zipperQuiz,
  },
  {
    ...lessonMeta('city-5c'),
    ...getLessonStrings('city-5c'),
    completed: false,
    steps: city5cSteps,
    quiz: busQuiz,
  },
  {
    ...lessonMeta('city-6'),
    ...getLessonStrings('city-6'),
    completed: false,
    guidedPoints: laneChangeGuidedPoints,
    scenarios: [getScenario('city-lane-change-dense')],
    steps: city6Steps,
    quiz: laneChangeLessonQuiz,
  },
  {
    ...lessonMeta('city-7'),
    ...getLessonStrings('city-7'),
    completed: false,
    steps: city7Steps,
    quiz: stopParkQuiz,
  },
  {
    ...lessonMeta('city-8'),
    ...getLessonStrings('city-8'),
    completed: false,
    steps: city8Steps,
    quiz: propertyExitQuiz,
  },
  {
    ...lessonMeta('city-9'),
    ...getLessonStrings('city-9'),
    completed: false,
    steps: city9Steps,
    quiz: railCrossingQuiz,
  },
  {
    ...lessonMeta('city-10'),
    ...getLessonStrings('city-10'),
    completed: false,
    steps: city10Steps,
    quiz: emergencyVehicleQuiz,
  },
  {
    ...lessonMeta('city-11'),
    ...getLessonStrings('city-11'),
    completed: false,
    steps: city11Steps,
    quiz: roadworksQuiz,
  },
  {
    ...lessonMeta('city-12'),
    ...getLessonStrings('city-12'),
    completed: false,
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
    ...lessonMeta('city-13'),
    ...getLessonStrings('city-13'),
    completed: false,
    trafficSigns: [signOneWay, signNoEntry, signCyclistsAllowed],
    steps: city13Steps,
    quiz: oneWayQuiz,
  },
];

const specialLessons: Lesson[] = [
  {
    ...lessonMeta('special-1'),
    ...getLessonStrings('special-1'),
    scenarios: countryRoadScenarios,
    steps: special1Steps,
    quiz: countryRoadLessonQuiz,
  },
  {
    ...lessonMeta('special-2'),
    ...getLessonStrings('special-2'),
    completed: false,
    trafficSigns: [signMotorway],
    scenarios: highwayMergeScenarios,
    steps: special2Steps,
    quiz: motorwayQuiz,
  },
  {
    ...lessonMeta('special-2a'),
    ...getLessonStrings('special-2a'),
    completed: false,
    steps: special2aSteps,
    quiz: motorwayRulesLessonQuiz,
  },
  {
    ...lessonMeta('special-3'),
    ...getLessonStrings('special-3'),
    completed: false,
    guidedPoints: nightDrivingGuidedPoints,
    scenarios: [getScenario('night-pedestrian')],
    steps: special3Steps,
    quiz: nightLessonQuiz,
  },
  {
    ...lessonMeta('special-4'),
    ...getLessonStrings('special-4'),
    completed: false,
    steps: special4Steps,
    quiz: hazardQuiz,
  },
];

const examLessons: Lesson[] = [
  {
    ...lessonMeta('exam-1'),
    ...getLessonStrings('exam-1'),
    completed: false,
    steps: exam1Steps,
    quiz: examChecklistQuiz,
  },
  {
    ...lessonMeta('exam-1a'),
    ...getLessonStrings('exam-1a'),
    completed: false,
    steps: exam1aSteps,
    quiz: exitVehicleQuiz,
  },
  {
    ...lessonMeta('exam-2'),
    ...getLessonStrings('exam-2'),
    completed: false,
    steps: exam2Steps,
    quiz: examNervesQuiz,
  },
  {
    ...lessonMeta('exam-2a'),
    ...getLessonStrings('exam-2a'),
    completed: false,
    steps: exam2aSteps,
    quiz: examFailReasonsQuiz,
  },
  {
    ...lessonMeta('exam-3'),
    ...getLessonStrings('exam-3'),
    completed: false,
    steps: exam3Steps,
    quiz: ecoDrivingQuiz,
  },
  {
    ...lessonMeta('exam-sim'),
    ...getLessonStrings('exam-sim'),
    completed: false,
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
