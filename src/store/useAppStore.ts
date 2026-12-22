/**
 * (c) 2026 DriveDE. All rights reserved.
 * This source code is proprietary and protected under international copyright law.
 * 
 * useAppStore.ts
 * 
 * Central Zustand store for global application state.
 * Handles:
 * 1. User progress tracking (lessons, sessions, scores).
 * 2. App settings (Language, Dark Mode, License Type).
 * 3. Persistence via LocalStorage.
 * 4. Cloud synchronization triggers for Supabase.
 */

import { create } from 'zustand';
import { persist, createJSONStorage, StateStorage, subscribeWithSelector } from 'zustand/middleware';
import { Capacitor } from '@capacitor/core';
import { get as getIDB, set as setIDB, del as delIDB } from 'idb-keyval';
import { checkAndUnlockAchievements } from '../utils/achievements';
import type {
  AppState,
  Language,
  LicenseType,
  LearningPathType,
  TransmissionType,
  UserProgress,
  DrivingSession
} from '../types';
import {
  ensureProfileFromState,
  syncExamDate,
  syncCompletedLesson,
  syncDrivingSession,
  deleteDrivingSessionFromCloud,
  syncQuizAttempt,
  resetAllDataFromCloud,
  clearDrivingHistoryFromCloud,
} from '../services/supabaseSync';

/**
 * Helper: returns true when running on localhost (for dev testing).
 * Excludes native platforms to avoid false positives on Android/iOS.
 */
const isLocalhost = () =>
  typeof window !== 'undefined' && 
  window.location.hostname === 'localhost' && 
  !Capacitor.isNativePlatform();

/**
 * Default initial state for a new user progress tracker.
 */
const initialProgress: UserProgress = {
  completedLessons: [],
  drivingSessions: [],
  quizScores: {},
  totalDrivingMinutes: 0,
  specialDrivingMinutes: {
    ueberland: 0,
    autobahn: 0,
    nacht: 0,
  },
  unlockedAchievements: [],
  currentStreak: 0,
  lastActivityDate: null,
  incorrectQuestions: [],
  hourlyRate45: 60,
  hasAcceptedPrivacy: false,
  fixedCosts: {
    registration: 350,
    theoryExam: 25,
    practicalExam: 116,
    learningMaterial: 50,
    firstAid: 40,
    visionTest: 7,
  },
};

/**
 * Helper to derive default selection state based on license type.
 */
const deriveSelectionState = (type: LicenseType) => {
  if (type === 'manual') {
    return {
      learningPath: 'standard' as const,
      transmissionType: 'manual' as const,
    };
  }
  if (type === 'automatic') {
    return {
      learningPath: 'standard' as const,
      transmissionType: 'automatic' as const,
    };
  }
  if (type === 'umschreibung' || type === 'umschreibung-manual' || type === 'umschreibung-automatic') {
    return {
      learningPath: 'umschreibung' as const,
      transmissionType: (type === 'umschreibung-automatic' ? 'automatic' : 'manual') as TransmissionType,
    };
  }
  return {
    learningPath: null,
    transmissionType: null,
  };
};

/**
 * Custom storage for Zustand using idb-keyval (IndexedDB).
 * This allows storing larger datasets (like route coordinates) without hitting the 5MB localStorage limit.
 */
const idbStorage: StateStorage = {
  getItem: async (name: string): Promise<string | null> => {
    return (await getIDB(name)) || null;
  },
  setItem: async (name: string, value: string): Promise<void> => {
    await setIDB(name, value);
  },
  removeItem: async (name: string): Promise<void> => {
    await delIDB(name);
  },
};

/**
 * Helper to check if two dates are the same day.
 */
const isSameDay = (d1: Date, d2: Date) => {
  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  );
};

/**
 * Helper to check if date1 is exactly one day before date2.
 */
const isYesterday = (date1: Date, date2: Date) => {
  const yesterday = new Date(date2);
  yesterday.setDate(yesterday.getDate() - 1);
  return isSameDay(date1, yesterday);
};

export const useAppStore = create<AppState>()(
  subscribeWithSelector(
    persist(
    (set, get) => ({
      // First visit: follow the browser language (expats get English instead of
      // hunting for the toggle). Persisted choices and ?lang= override this.
      language: (typeof navigator !== 'undefined' && !navigator.language?.toLowerCase().startsWith('de')
        ? 'en'
        : 'de') as Language,
      darkMode: false,
      isPublicReportEnabled: true,
      examDate: null,
      examCity: null,
      examMailOptIn: false,
      marketingOptIn: false,
      licenseType: null,
      learningPath: null,
      transmissionType: null,
      isPremium: (() => {
        const isNative = Capacitor.isNativePlatform();
        const isLocal = isLocalhost();
        console.log(`[Store Init] Native: ${isNative}, Localhost: ${isLocal}`);
        // NEVER auto-grant Pro on actual mobile hardware
        if (isNative) return false;
        return isLocal;
      })(),
      premiumExpiresAt: null,
      paidSince: null,
      promptSlot: null,
      trialStartedAt: null,
      trialEndsAt: null,
      intendedPlan: null,
      authEmail: null,
      authDisplayName: null,
      authUserId: null,
      authStatus: 'guest',
      authIsAnonymous: false,
      userProgress: initialProgress,
      activeSession: null,
      hasVisited: false,
      hasCompletedOnboarding: false,
      activeTab: 'home',
      curriculumViewMode: 'quest',
      setCurriculumViewMode: (mode) => set({ curriculumViewMode: mode }),
      isHydrated: false,
      recentAchievements: [],
      cookieSettings: {
        essential: true,
        analytics: false,
        marketing: false,
        hasSet: false
      },

      startFreeTrial: (plan) => set((state) => {
        if (state.trialStartedAt) return state; // Already started
        const now = new Date();
        const end = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
        const trial = {
          trialStartedAt: now.toISOString(),
          trialEndsAt: end.toISOString(),
          intendedPlan: plan,
        };
        // Anchor the trial to the account so wiping storage or switching
        // devices can't start a second one. Server keeps the earliest start.
        import('../services/supabaseSync')
          .then(m => m.pushTrialToSupabase(trial))
          .catch(err => console.error('[Store] Trial push failed:', err));
        return trial;
      }),

      // The device already had a trial (see utils/deviceTrial): a new anonymous
      // account inherits its dates, so signing out never restarts the seven days.
      adoptTrial: (trial) => set((state) => {
        if (state.trialStartedAt && new Date(state.trialStartedAt) <= new Date(trial.trialStartedAt)) return state;
        const adopted = { trialStartedAt: trial.trialStartedAt, trialEndsAt: trial.trialEndsAt, intendedPlan: state.intendedPlan ?? '90-days' as const };
        import('../services/supabaseSync')
          .then(m => m.pushTrialToSupabase(adopted))
          .catch(err => console.error('[Store] Trial push failed:', err));
        return adopted;
      }),

      setIntendedPlan: (plan) => set({ intendedPlan: plan }),

      isProActive: () => {
        const state = get();
        if (state.isPremium) return true;
        // Trial must be explicitly started (via plan picker) to be active
        if (!state.trialEndsAt) return false;
        return new Date(state.trialEndsAt) > new Date();
      },

      trialEndedAcknowledged: false,
      acknowledgeTrialEnded: () => set({ trialEndedAcknowledged: true }),

      isOnTrial: () => {
        const state = get();
        if (state.isPremium) return false; // paid access, not a trial
        if (!state.trialEndsAt) return false;
        return new Date(state.trialEndsAt) > new Date();
      },

      getRemainingTrialDays: () => {
        const state = get();
        if (state.isPremium) return 999;
        if (!state.trialEndsAt) return 0;
        const diff = new Date(state.trialEndsAt).getTime() - new Date().getTime();
        if (diff <= 0) return 0;
        return Math.max(1, Math.ceil(diff / (1000 * 60 * 60 * 24)));
      },

      setHydrated: (val) => set({ isHydrated: val }),

      setActiveTab: (tab) => set({ activeTab: tab }),

      setHasVisited: (hasVisited: boolean) => set({ hasVisited }),

      setExamCity: (cityId: string | null) => set({ examCity: cityId }),

      setExamDate: (date: string | null) => {
        set({ examDate: date });
        // signed-in accounts keep the date on the server (exam-plan mail reads it there)
        if (get().authStatus === 'signed_in') void syncExamDate(date);
      },

      setExamMailOptIn: (value: boolean) => set({ examMailOptIn: value }),

      setMarketingOptIn: (value: boolean) => set({ marketingOptIn: value }),

      setHasCompletedOnboarding: (value: boolean) => set({ hasCompletedOnboarding: value }),

      clearRecentAchievements: () => set({ recentAchievements: [] }),

      setAcceptedPrivacy: (val: boolean) =>
        set((state) => ({
          userProgress: {
            ...state.userProgress,
            hasAcceptedPrivacy: val,
          },
        })),

      setCookieSettings: (settings) => set((state) => ({
        cookieSettings: { ...state.cookieSettings, ...settings, essential: true }
      })),

      popAchievement: () => set((state) => ({ 
        recentAchievements: state.recentAchievements.slice(1) 
      })),

      setLanguage: (lang: Language) =>
        set((state) => {
          const nextState = { ...state, language: lang };
          void ensureProfileFromState(nextState as AppState);
          return { language: lang };
        }),

      toggleDarkMode: () =>
        set((state) => {
          const nextState = { ...state, darkMode: !state.darkMode };
          console.log('Toggling dark mode to:', nextState.darkMode);
          void ensureProfileFromState(nextState as AppState);
          return { darkMode: !state.darkMode };
        }),

      setLicenseType: (type: LicenseType) =>
        set((state) => {
          const derived = deriveSelectionState(type);
          const nextState = {
            ...state,
            licenseType: type,
            hasVisited: true,
            ...derived,
          };
          void ensureProfileFromState(nextState as AppState);
          return {
            licenseType: type,
            hasVisited: true,
            ...derived,
          };
        }),

      setLearningPath: (path: LearningPathType) =>
        set((state) => {
          const nextState = {
            ...state,
            learningPath: path,
          };
          void ensureProfileFromState(nextState as AppState);
          return {
            learningPath: path,
          };
        }),

      setTransmissionType: (type: TransmissionType) =>
        set((state) => {
          const nextState = { ...state, transmissionType: type };
          void ensureProfileFromState(nextState as AppState);
          return { transmissionType: type };
        }),

      setPromptSlot: (slot) => set({ promptSlot: slot }),

      setPremium: (isPremium: boolean) => set(isPremium 
        ? { isPremium, trialStartedAt: null, trialEndsAt: null } 
        : { isPremium }),

      setAuthState: (email, status, displayName, userId, isAnonymous = false) =>
        set((state) => ({
          authEmail: email,
          authStatus: status,
          authDisplayName: displayName,
          authUserId: userId,
          authIsAnonymous: status === 'signed_in' && isAnonymous,
          // If we just signed in, we have definitely visited the app
          hasVisited: status === 'signed_in' ? true : state.hasVisited,
          isPremium: Capacitor.isNativePlatform()
            ? (status === 'signed_in' ? state.isPremium : false)
            : (isLocalhost() ? true : state.isPremium),
        })),

      unlockAchievement: (id) =>
        set((state) => {
          if (state.userProgress.unlockedAchievements.includes(id)) return state;
          return {
            userProgress: {
              ...state.userProgress,
              unlockedAchievements: [...state.userProgress.unlockedAchievements, id],
            },
          };
        }),

      updateStreak: () =>
        set((state) => {
          const now = new Date();
          const lastDate = state.userProgress.lastActivityDate
            ? new Date(state.userProgress.lastActivityDate)
            : null;

          if (!lastDate) {
            return {
              userProgress: {
                ...state.userProgress,
                currentStreak: 1,
                lastActivityDate: now.toISOString(),
              },
            };
          }

          if (isSameDay(now, lastDate)) return state;

          const newStreak = isYesterday(lastDate, now) ? state.userProgress.currentStreak + 1 : 1;

          return {
            userProgress: {
              ...state.userProgress,
              currentStreak: newStreak,
              lastActivityDate: now.toISOString(),
            },
          };
        }),

      completeLesson: (lessonId) =>
        set((state) => {
          if (state.userProgress.completedLessons.includes(lessonId)) return state;

          const nextProgress = {
            ...state.userProgress,
            completedLessons: [...state.userProgress.completedLessons, lessonId],
          };

          const nextState = {
            ...state,
            userProgress: nextProgress,
          };

          // Check for achievements
          const newlyUnlocked = checkAndUnlockAchievements(nextState as AppState);
          let recentAchievements = state.recentAchievements;
          if (newlyUnlocked.length > 0) {
            nextProgress.unlockedAchievements = [
              ...nextProgress.unlockedAchievements,
              ...newlyUnlocked,
            ];
            recentAchievements = [...state.recentAchievements, ...newlyUnlocked];
          }

          void syncCompletedLesson(lessonId);
          void ensureProfileFromState(nextState as AppState);

          return { 
            userProgress: nextProgress,
            recentAchievements
          };
        }),

      addDrivingSession: (session) =>
        set((state) => {
          const newSession: DrivingSession = {
            ...session,
            id: `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            syncStatus: 'local',
          };

          const nextProgress = {
            ...state.userProgress,
            drivingSessions: [newSession, ...state.userProgress.drivingSessions],
            totalDrivingMinutes: (Number(state.userProgress.totalDrivingMinutes) || 0) + (Number(session.duration) || 0),
          };

          if (session.type !== 'normal') {
            const key = session.type as keyof typeof state.userProgress.specialDrivingMinutes;
            nextProgress.specialDrivingMinutes = {
              ...nextProgress.specialDrivingMinutes,
              [key]: nextProgress.specialDrivingMinutes[key] + Number(session.duration),
            };
          }

          const nextState = {
            ...state,
            userProgress: nextProgress,
          };

          // Check for achievements
          const newlyUnlocked = checkAndUnlockAchievements(nextState as AppState);
          let recentAchievements = state.recentAchievements;
          if (newlyUnlocked.length > 0) {
            nextProgress.unlockedAchievements = [
              ...nextProgress.unlockedAchievements,
              ...newlyUnlocked,
            ];
            recentAchievements = [...state.recentAchievements, ...newlyUnlocked];
          }

          void syncDrivingSession(newSession, state.transmissionType);
          void ensureProfileFromState(nextState as AppState);

          return { 
            userProgress: nextProgress,
            recentAchievements
          };
        }),

      updateDrivingSession: (sessionId, updates) =>
        set((state) => {
          const sessionIndex = state.userProgress.drivingSessions.findIndex((s) => s.id === sessionId);
          if (sessionIndex === -1) return state;

          const oldSession = state.userProgress.drivingSessions[sessionIndex];
          const updatedSession = { ...oldSession, ...updates };
          const newSessions = [...state.userProgress.drivingSessions];
          newSessions[sessionIndex] = updatedSession;

          // Recalculate totals
          let totalMins = 0;
          const specialMins = { ueberland: 0, autobahn: 0, nacht: 0 };

          newSessions.forEach((s) => {
            const d = Number(s.duration) || 0;
            totalMins += d;
            if (s.type !== 'normal') {
              const key = s.type as keyof typeof specialMins;
              specialMins[key] += d;
            }
          });

          const nextProgress = {
            ...state.userProgress,
            drivingSessions: newSessions,
            totalDrivingMinutes: totalMins,
            specialDrivingMinutes: specialMins,
          };

          const nextState = {
            ...state,
            userProgress: nextProgress,
          };

          // Only sync to cloud if we're not just updating the sync status
          const hasDataUpdates = Object.keys(updates).some(key => key !== 'syncStatus');
          if (hasDataUpdates) {
            void syncDrivingSession(updatedSession, state.transmissionType);
            void ensureProfileFromState(nextState as AppState);
          }

          return { userProgress: nextProgress };
        }),

      removeDrivingSession: (sessionId) =>
        set((state) => {
          const session = state.userProgress.drivingSessions.find((s) => s.id === sessionId);
          if (!session) return state;

          const newSessions = state.userProgress.drivingSessions.filter((s) => s.id !== sessionId);

          // Recalculate totals
          let totalMins = 0;
          const specialMins = { ueberland: 0, autobahn: 0, nacht: 0 };

          newSessions.forEach((s) => {
            const d = Number(s.duration) || 0;
            totalMins += d;
            if (s.type !== 'normal') {
              const key = s.type as keyof typeof specialMins;
              specialMins[key] += d;
            }
          });

          const nextProgress = {
            ...state.userProgress,
            drivingSessions: newSessions,
            totalDrivingMinutes: totalMins,
            specialDrivingMinutes: specialMins,
          };

          const nextState = {
            ...state,
            userProgress: nextProgress,
          };

          void deleteDrivingSessionFromCloud(sessionId);
          void ensureProfileFromState(nextState as AppState);

          return { userProgress: nextProgress };
        }),

      updateMistakeStatus: (sessionId, mistakeTimestamp, status) =>
        set((state) => {
          const sessionIndex = state.userProgress.drivingSessions.findIndex((s) => s.id === sessionId);
          if (sessionIndex === -1) return state;

          const session = state.userProgress.drivingSessions[sessionIndex];
          if (!session.mistakes) return state;

          const newMistakes = session.mistakes.map((m) =>
            m.timestamp === mistakeTimestamp ? { ...m, status } : m
          );

          const updatedSession = { ...session, mistakes: newMistakes, syncStatus: 'local' as const };
          const newSessions = [...state.userProgress.drivingSessions];
          newSessions[sessionIndex] = updatedSession;

          const nextProgress = {
            ...state.userProgress,
            drivingSessions: newSessions,
          };

          const nextState = {
            ...state,
            userProgress: nextProgress,
          };

          void syncDrivingSession(updatedSession, state.transmissionType);
          void ensureProfileFromState(nextState as AppState);

          return { userProgress: nextProgress };
        }),

      setQuizScore: (quizId, score) =>
        set((state) => {
          const nextProgress = {
            ...state.userProgress,
            quizScores: {
              ...state.userProgress.quizScores,
              [quizId]: Math.max(state.userProgress.quizScores[quizId] || 0, score),
            },
          };

          const nextState = {
            ...state,
            userProgress: nextProgress,
          };

          // Check for achievements
          const newlyUnlocked = checkAndUnlockAchievements(nextState as AppState);
          let recentAchievements = state.recentAchievements;
          if (newlyUnlocked.length > 0) {
            nextProgress.unlockedAchievements = [
              ...nextProgress.unlockedAchievements,
              ...newlyUnlocked,
            ];
            recentAchievements = [...state.recentAchievements, ...newlyUnlocked];
          }

          void syncQuizAttempt(quizId, score);
          void ensureProfileFromState(nextState as AppState);

          return { 
            userProgress: nextProgress,
            recentAchievements
          };
        }),

      addMistake: (questionId) =>
        set((state) => {
          if (state.userProgress.incorrectQuestions.includes(questionId)) return state;

          const nextProgress = {
            ...state.userProgress,
            incorrectQuestions: [...state.userProgress.incorrectQuestions, questionId],
          };

          const nextState = {
            ...state,
            userProgress: nextProgress,
          };

          void ensureProfileFromState(nextState as AppState);
          return { userProgress: nextProgress };
        }),

      removeMistake: (questionId) =>
        set((state) => {
          const nextProgress = {
            ...state.userProgress,
            incorrectQuestions: state.userProgress.incorrectQuestions.filter((id) => id !== questionId),
          };

          const nextState = {
            ...state,
            userProgress: nextProgress,
          };

          void ensureProfileFromState(nextState as AppState);
          return { userProgress: nextProgress };
        }),

      setHourlyRate45: (rate) =>
        set((state) => {
          const nextProgress = {
            ...state.userProgress,
            hourlyRate45: rate,
          };

          const nextState = {
            ...state,
            userProgress: nextProgress,
          };

          void ensureProfileFromState(nextState as AppState);
          return { userProgress: nextProgress };
        }),

      updateFixedCosts: (costs) =>
        set((state) => {
          const nextProgress = {
            ...state.userProgress,
            fixedCosts: { ...state.userProgress.fixedCosts, ...costs },
          };

          const nextState = {
            ...state,
            userProgress: nextProgress,
          };

          void ensureProfileFromState(nextState as AppState);
          return { userProgress: nextProgress };
        }),

      updateFinanceSettings: (costs, rate) =>
        set((state) => {
          const nextProgress = {
            ...state.userProgress,
            fixedCosts: { ...state.userProgress.fixedCosts, ...costs },
            hourlyRate45: rate !== undefined ? rate : state.userProgress.hourlyRate45,
          };

          const nextState = {
            ...state,
            userProgress: nextProgress,
          };

          void ensureProfileFromState(nextState as AppState);
          return { userProgress: nextProgress };
        }),

      resetProgress: () => {
        // This is a DESTRUCTIVE reset (clears local AND cloud)
        // Usually triggered by the user via settings.
        resetAllDataFromCloud();
        set((state) => ({
          userProgress: initialProgress,
          licenseType: null,
          learningPath: null,
          transmissionType: null,
          isPremium: state.isPremium || isLocalhost(),
          // Preserve current tab and visited status so they stay in the app flow
          activeSession: null,
        }));
      },

      logoutCleanup: () => {
        // This is a NON-DESTRUCTIVE cleanup (clears local state only)
        // Used when a user logs out or session expires.
        set({
          userProgress: initialProgress,
          licenseType: null,
          learningPath: null,
          transmissionType: null,
          isPremium: isLocalhost(),
          premiumExpiresAt: null,
          paidSince: null,
          activeTab: 'home',
          hasVisited: false,
          activeSession: null,
          authEmail: null,
          authStatus: 'guest',
          authDisplayName: null,
          authUserId: null,
          authIsAnonymous: false,
          examMailOptIn: false,
          marketingOptIn: false,
        });
      },

      clearDrivingHistory: () =>
        set((state) => {
          const nextProgress = {
            ...state.userProgress,
            drivingSessions: [],
            totalDrivingMinutes: 0,
            specialDrivingMinutes: { ueberland: 0, autobahn: 0, nacht: 0 },
          };
          const nextState = {
            ...state,
            userProgress: nextProgress,
          };
          void ensureProfileFromState(nextState as AppState);
          // NEW: Clear cloud history as well
          clearDrivingHistoryFromCloud();
          return { userProgress: nextProgress };
        }),

      enableDemoMode: () =>
        set((state) => {
          const demoSessions = [
            {
              id: 'demo-1',
              date: new Date().toISOString(),
              duration: 90,
              type: 'ueberland' as const,
              notes: 'Demo: Perfect countryside drive.',
              instructorName: 'Demo Instructor',
              route: [
                { lat: 52.5200, lng: 13.4050, timestamp: Date.now() - 3600000 },
                { lat: 52.5210, lng: 13.4060, timestamp: Date.now() - 3300000 },
                { lat: 52.5220, lng: 13.4070, timestamp: Date.now() - 3000000 },
                { lat: 52.5230, lng: 13.4080, timestamp: Date.now() - 2700000 }
              ],
              mistakes: [],
              totalDistance: 15.5,
            },
            {
              id: 'demo-2',
              date: new Date(Date.now() - 86400000).toISOString(),
              duration: 45,
              type: 'nacht' as const,
              notes: 'Demo: Night driving practice.',
              instructorName: 'Demo Instructor',
              route: [
                { lat: 52.4200, lng: 13.3050, timestamp: Date.now() - 90000000 },
                { lat: 52.4210, lng: 13.3060, timestamp: Date.now() - 89700000 }
              ],
              mistakes: [],
              totalDistance: 8.2,
            },
          ];

          const nextProgress = {
            ...state.userProgress,
            drivingSessions: demoSessions,
            totalDrivingMinutes: 135,
            specialDrivingMinutes: {
              ueberland: 90,
              autobahn: 0,
              nacht: 45,
            },
          };

          return {
            userProgress: nextProgress,
            isPremium: true,
          };
        }),

      startActiveSession: (type, isSimulation, targetDestination, destinationCoords) =>
        set({
          activeSession: {
            startTime: Date.now(),
            isPaused: false,
            pausedDuration: 0,
            lastPauseTimestamp: null,
            currentDistance: 0,
            route: [],
            mistakes: [],
            type,
            isSimulation,
            targetDestination,
            destinationCoords,
          }
        }),

      pauseActiveSession: () =>
        set((state) => {
          if (!state.activeSession || state.activeSession.isPaused) return state;
          return {
            activeSession: {
              ...state.activeSession,
              isPaused: true,
              lastPauseTimestamp: Date.now(),
            }
          };
        }),

      resumeActiveSession: () =>
        set((state) => {
          if (!state.activeSession || !state.activeSession.isPaused || !state.activeSession.lastPauseTimestamp) return state;
          const additionalPausedTime = Date.now() - state.activeSession.lastPauseTimestamp;
          return {
            activeSession: {
              ...state.activeSession,
              isPaused: false,
              pausedDuration: state.activeSession.pausedDuration + additionalPausedTime,
              lastPauseTimestamp: null,
            }
          };
        }),

      updateActiveSession: (updates) =>
        set((state) => {
          if (!state.activeSession) return state;
          return {
            activeSession: {
              ...state.activeSession,
              ...updates,
            }
          };
        }),

      stopActiveSession: () => set({ activeSession: null }),

      setPublicReportEnabled: (enabled) => set({ isPublicReportEnabled: enabled }),
    }),
    {
      name: 'drivede-storage',
      storage: createJSONStorage(() => idbStorage),
      partialize: (state) => {
        return {
          language: state.language,
          darkMode: state.darkMode,
          authStatus: state.authStatus,
          hasCompletedOnboarding: state.hasCompletedOnboarding,
          activeTab: state.activeTab,
          curriculumViewMode: state.curriculumViewMode,
          licenseType: state.licenseType,
          examDate: state.examDate,
          examCity: state.examCity,
          learningPath: state.learningPath,
          transmissionType: state.transmissionType,
          isPremium: state.isPremium,
          premiumExpiresAt: state.premiumExpiresAt,
          paidSince: state.paidSince,
          trialStartedAt: state.trialStartedAt,
          trialEndsAt: state.trialEndsAt,
          intendedPlan: state.intendedPlan,
        trialEndedAcknowledged: state.trialEndedAcknowledged,
          authEmail: state.authEmail,
          authDisplayName: state.authDisplayName,
          authUserId: state.authUserId,
          authIsAnonymous: state.authIsAnonymous,
          userProgress: state.userProgress,
          activeSession: state.activeSession,
          isPublicReportEnabled: state.isPublicReportEnabled,
          cookieSettings: state.cookieSettings,
        };
      },
      onRehydrateStorage: () => (state, error) => {
        if (error) {
          console.error('[Store] Hydration failed (possible corruption):', error);
        }
        if (state) {
          if (typeof state.setHydrated === 'function') {
            state.setHydrated(true);
          }
          // Trial is no longer auto-started here.
          // It starts explicitly when the user picks a plan on the PlanPickerScreen.
        }
      },
    }
  )
)
);

// Dev server only (vite strips this from production builds): lets Playwright specs set
// state that takes many UI steps to reach, such as a completed lesson.
if (import.meta.env.DEV && typeof window !== 'undefined') {
  (window as unknown as { __drivedeStore?: typeof useAppStore }).__drivedeStore = useAppStore;
}
