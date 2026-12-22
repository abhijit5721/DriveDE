/**
 * (c) 2026 DriveDE. All rights reserved.
 * This source code is proprietary and protected under international copyright law.
 */

// Types for DriveDE App

export type Language = 'de' | 'en';
export type TransmissionType = 'manual' | 'automatic' | null;
export type LearningPathType = 'standard' | 'umschreibung' | null;
export type LicenseType =
  | 'manual'
  | 'automatic'
  | 'umschreibung'
  | 'umschreibung-manual'
  | 'umschreibung-automatic'
  | null;

export interface Chapter {
  id: string;
  titleDe: string;
  titleEn: string;
  descriptionDe: string;
  descriptionEn: string;
  icon: string;
  lessons: Lesson[];
  progress: number;
}

export interface SimulatorScenario {
  id: string;
  cars: Array<{
    id: string;
    color: 'blue' | 'red' | 'yellow' | 'green' | 'white' | 'silver';
    positionKey: 'top' | 'right' | 'bottom' | 'left';
    order: number;
    labelKey: string;
    turn?: 'left' | 'right' | 'straight';
  }>;
  factKey: 'rvl' | 'bending' | 'stop' | 'yield';
  signs?: Array<{
    type: 'priority' | 'yield' | 'stop' | 'bending-priority';
    position: 'top' | 'right' | 'bottom' | 'left';
    rotation?: number;
    variant?: string;
  }>;
  bendingConfig?: {
    path: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
  };
}

/** One finished round of the priority trainer, reported by InteractiveVorfahrt (DRI-51). */
export interface TrainerRoundResult {
  /** Single scenario id, or a set id like `set-3-public-rvl` when the round auto-advanced through several. */
  scenarioId: string;
  /** How many intersections the round covered. */
  scenarios: number;
  /** Fact worth showing on the card: the first mistake's, or the last scenario's when flawless. */
  factKey: SimulatorScenario['factKey'];
  /** Cars across the round; each was tapped correctly exactly once to finish. */
  cars: number;
  wrongTaps: number;
  /** First tap of the round to the last car committed. */
  durationMs: number;
  /** Scenarios that had at least one wrong tap, in play order. */
  mistakes: Array<{ scenarioId: string; factKey: SimulatorScenario['factKey'] }>;
}

export interface Lesson {
  id: string;
  chapterId: string;
  titleDe: string;
  titleEn: string;
  descriptionDe: string;
  descriptionEn: string;
  completed: boolean;
  steps?: ManeuverStep[];
  tips?: Tip[];
  guidedPoints?: GuidedPoint[];
  scenarios?: LessonScenario[];
  scenarioSectionTitleDe?: string;
  scenarioSectionTitleEn?: string;
  scenarioSectionSubtitleDe?: string;
  scenarioSectionSubtitleEn?: string;
  trafficSigns?: TrafficSign[];
  glossary?: GlossaryTerm[];
  examinerCommands?: ExaminerCommand[];
  quiz?: QuizQuestion[];
  // License-specific content
  licenseType?: 'manual' | 'automatic' | 'both';
  learningPath?: 'standard' | 'umschreibung' | 'both';
  manualOnly?: boolean;
  automaticOnly?: boolean;
  isPremium?: boolean;
  isInteractive?: boolean;
  simulatorScenario?: SimulatorScenario;
  simulatorScenarios?: SimulatorScenario[];
}

export interface ManeuverStep {
  id: number;
  titleDe: string;
  titleEn: string;
  descriptionDe: string;
  descriptionEn: string;
  icon: string;
  critical?: boolean;
}

export interface Tip {
  id: string;
  titleDe: string;
  titleEn: string;
  contentDe: string;
  contentEn: string;
  type: 'warning' | 'info' | 'success';
}

export interface GuidedPoint {
  id: string;
  titleDe: string;
  titleEn: string;
  contentDe: string;
  contentEn: string;
  emphasis?: 'look' | 'priority' | 'speed' | 'exam' | 'safety';
}

export interface LessonScenario {
  id: string;
  titleDe: string;
  titleEn: string;
  situationDe: string;
  situationEn: string;
  steps: ManeuverStep[];
  mistakes?: Tip[];
}

export interface TrafficSign {
  id: string;
  code?: string;
  titleDe: string;
  titleEn: string;
  descriptionDe: string;
  descriptionEn: string;
  category?: 'priority' | 'warning' | 'mandatory' | 'prohibitory' | 'information' | 'pedestrian' | 'parking' | 'motorway' | 'traffic-light' | 'vehicle-check';
  variant?: string;
}

export interface GlossaryTerm {
  id: string;
  german: string;
  english: string;
  noteDe?: string;
  noteEn?: string;
}

export interface ExaminerCommand {
  id: string;
  commandDe: string;
  commandEn: string;
  noteDe?: string;
  noteEn?: string;
}

export interface QuizQuestion {
  id: string;
  questionDe: string;
  questionEn: string;
  options: QuizOption[];
  correctOptionId: string;
  explanationDe: string;
  explanationEn: string;
}

export interface QuizOption {
  id: string;
  textDe: string;
  textEn: string;
}

export interface GPSPoint {
  lat: number;
  lng: number;
  timestamp: number;
}

export interface DrivingMistake {
  type: 'speeding' | 'harsh_braking' | 'rapid_acceleration' | 'signal' | 'priority' | 'stop_sign'  | 'shoulder_check'
  | 'mirror_check'
  | 'wrong_way'
  | 'illegal_turn'
  | 'idling'
  | 'roundabout_signal'
  | 'curve_speeding'
  | 'aggressive_cornering'
  | 'right_before_left'
  | 'school_zone_speeding'
  | 'pedestrian_safety'
  | 'other';
  speed?: number;
  limit?: number;
  timestamp: number;
  location?: { lat: number; lng: number };
  status?: 'pending' | 'confirmed' | 'rejected';
  source?: 'auto' | 'manual';
}

export interface DrivingSession {
  id: string;
  date: string;
  duration: number; // in minutes
  type: 'normal' | 'ueberland' | 'autobahn' | 'nacht';
  notes: string;
  instructorName?: string;
  totalDistance?: number; // km
  route?: GPSPoint[];
  locationSummary?: string; // e.g. "Berlin, Mitte"
  mistakes?: DrivingMistake[];
  isSimulation?: boolean;
  syncStatus?: 'local' | 'synced' | 'error';
}

export interface ActiveSession {
  startTime: number | null;
  isPaused: boolean;
  pausedDuration: number;
  lastPauseTimestamp: number | null;
  currentDistance: number;
  route: GPSPoint[];
  mistakes: DrivingMistake[];
  type: DrivingSession['type'];
  isSimulation: boolean;
  targetDestination?: string;
  destinationCoords?: { lat: number; lng: number } | null;
}

export interface MistakeHotspot {
  id: string;
  lat: number;
  lng: number;
  mistake_type: DrivingMistake['type'];
  city: string | null;
  total_incidents: number;
  unique_drivers: number;
  risk_score: number;
  last_updated: string;
}

export interface UserProgress {
  completedLessons: string[];
  drivingSessions: DrivingSession[];
  quizScores: Record<string, number>;
  totalDrivingMinutes: number;
  specialDrivingMinutes: {
    ueberland: number;
    autobahn: number;
    nacht: number;
  };
  unlockedAchievements: string[];
  currentStreak: number;
  lastActivityDate: string | null;
  incorrectQuestions: string[];
  hasAcceptedPrivacy: boolean;
  hourlyRate45: number;
  fixedCosts: {
    registration: number;
    theoryExam: number;
    practicalExam: number;
    learningMaterial: number;
    firstAid: number;
    visionTest: number;
  };
}

export interface AppState {
  language: Language;
  darkMode: boolean;
  licenseType: LicenseType;
  learningPath: LearningPathType;
  transmissionType: TransmissionType;
  isPremium: boolean;
  /** Latest expiry among active passes; null for lifetime or no pass. */
  premiumExpiresAt: string | null;
  /** Earliest start among active passes (ISO); null when there is none. */
  paidSince: string | null;
  /** Which floating sheet owns the bottom of the screen right now. Not persisted. */
  promptSlot: 'secure' | 'feedback' | null;
  setPromptSlot: (slot: 'secure' | 'feedback' | null) => void;
  authEmail: string | null;
  authDisplayName: string | null;
  authUserId: string | null;
  authStatus: 'guest' | 'signed_in';
  /** DRI-60: signed in through Supabase anonymous sign-in and no email added yet. */
  authIsAnonymous: boolean;
  userProgress: UserProgress;
  activeSession: ActiveSession | null;
  hasVisited: boolean;
  hasCompletedOnboarding: boolean;
  /** Practical exam date as YYYY-MM-DD, set from the landing-page trainer or the dashboard (DRI-50). */
  examDate: string | null;
  /** City picked in the tricky exam spots feature (id from data/examSpots). Kept across sign-out like examDate. */
  examCity: string | null;
  /** The account has opted in to the exam-plan mails (server column exam_mail_opt_in_at). Not persisted locally. */
  examMailOptIn: boolean;
  /** The account ticked the marketing consent (server column marketing_opt_in_at). Not persisted locally. */
  marketingOptIn: boolean;
  activeTab: TabType;
  curriculumViewMode: 'quest' | 'list';
  setCurriculumViewMode: (mode: 'quest' | 'list') => void;
  setActiveTab: (tab: TabType) => void;
  setHasVisited: (hasVisited: boolean) => void;
  setExamDate: (date: string | null) => void;
  setExamCity: (cityId: string | null) => void;
  setExamMailOptIn: (value: boolean) => void;
  setMarketingOptIn: (value: boolean) => void;
  setHasCompletedOnboarding: (value: boolean) => void;
  setLanguage: (lang: Language) => void;
  toggleDarkMode: () => void;
  setLicenseType: (type: LicenseType) => void;
  setLearningPath: (path: LearningPathType) => void;
  setTransmissionType: (type: TransmissionType) => void;
  setPremium: (isPremium: boolean) => void;
  setAuthState: (authEmail: string | null, authStatus: 'guest' | 'signed_in', authDisplayName: string | null, authUserId: string | null, authIsAnonymous?: boolean) => void;
  unlockAchievement: (achievementId: string) => void;
  updateStreak: () => void;
  completeLesson: (lessonId: string) => void;
  addDrivingSession: (session: Omit<DrivingSession, 'id'>) => void;
  updateDrivingSession: (sessionId: string, session: Partial<DrivingSession>) => void;
  removeDrivingSession: (sessionId: string) => void;
  updateMistakeStatus: (sessionId: string, mistakeTimestamp: number, status: DrivingMistake['status']) => void;
  setQuizScore: (quizId: string, score: number) => void;
  addMistake: (questionId: string) => void;
  removeMistake: (questionId: string) => void;
  setHourlyRate45: (rate: number) => void;
  updateFixedCosts: (costs: Partial<UserProgress['fixedCosts']>) => void;
  updateFinanceSettings: (costs: Partial<UserProgress['fixedCosts']>, rate?: number) => void;
  resetProgress: () => void;
  logoutCleanup: () => void;
  clearDrivingHistory: () => void;
  enableDemoMode: () => void;
  setAcceptedPrivacy: (val: boolean) => void;
  
  // Achievement Animation State
  recentAchievements: string[];
  clearRecentAchievements: () => void;
  popAchievement: () => void;
  
  // Active Session Management
  startActiveSession: (type: DrivingSession['type'], isSimulation: boolean, targetDestination?: string, destinationCoords?: { lat: number; lng: number } | null) => void;
  pauseActiveSession: () => void;
  resumeActiveSession: () => void;
  updateActiveSession: (updates: Partial<ActiveSession>) => void;
  stopActiveSession: () => void;
  
  // Hydration & Trial State
  trialStartedAt: string | null;
  trialEndsAt: string | null;
  intendedPlan: '30-days' | '90-days' | 'lifetime' | null;
  startFreeTrial: (plan: '30-days' | '90-days' | 'lifetime') => void;
  /** Continues a trial that already ran on this device instead of starting a fresh one */
  adoptTrial: (trial: { trialStartedAt: string; trialEndsAt: string }) => void;
  setIntendedPlan: (plan: '30-days' | '90-days' | 'lifetime') => void;
  isProActive: () => boolean;
  /** True while Pro access comes from the free trial rather than a purchase */
  isOnTrial: () => boolean;
  getRemainingTrialDays: () => number;
  /** Set once the user has seen the "trial ended" moment, so it shows only once */
  trialEndedAcknowledged: boolean;
  acknowledgeTrialEnded: () => void;

  // Hydration state
  isHydrated: boolean;
  setHydrated: (val: boolean) => void;
  isPublicReportEnabled: boolean;
  setPublicReportEnabled: (enabled: boolean) => void;
  
  // Cookie Consent
  cookieSettings: CookieSettings;
  setCookieSettings: (settings: Partial<CookieSettings>) => void;
}

export interface CookieSettings {
  essential: boolean;
  analytics: boolean;
  marketing: boolean;
  hasSet: boolean;
}

export type TabType = 'home' | 'curriculum' | 'maneuvers' | 'tracker' | 'history' | 'achievements' | 'review' | 'legal' | 'account' | 'finance';

export type LegalPageType = 'privacy' | 'terms' | 'gdpr' | 'impressum' | 'disclaimer';
