/**
 * (c) 2026 DriveDE. All rights reserved.
 * This source code is proprietary and protected under international copyright law.
 */

/**
 * Switch for the "Tricky exam spots" feature. Public since 2026-12-23; set EXAM_SPOTS_PUBLIC
 * to false to hide it again. While public, the ?spots=1 preview only adds the unapproved
 * draft spots, and ?spots=0 turns the preview off (it does not hide the public feature).
 * Kept apart from the spot data so App can read the URL at start without pulling the data
 * into the main bundle.
 */
export const EXAM_SPOTS_PUBLIC = true;

const PREVIEW_KEY = 'drivede_spots_preview';

// Session copy, so the preview also survives blocked storage and URL rewrites.
let previewMemory = false;

/**
 * Read ?spots=1|0 once at app start (before onboarding/login rewrites the URL) and keep
 * the choice in localStorage.
 */
export function captureExamSpotsPreview(): void {
  if (typeof window === 'undefined') return;
  let param: string | null = null;
  try {
    param = new URLSearchParams(window.location.search).get('spots');
  } catch { /* ignore */ }
  if (param === '1') {
    previewMemory = true;
    try { localStorage.setItem(PREVIEW_KEY, '1'); } catch { /* storage blocked */ }
  } else if (param === '0') {
    previewMemory = false;
    try { localStorage.removeItem(PREVIEW_KEY); } catch { /* storage blocked */ }
  }
}

export function isExamSpotsPreview(): boolean {
  if (previewMemory) return true;
  try {
    return localStorage.getItem(PREVIEW_KEY) === '1';
  } catch {
    return false;
  }
}

export function examSpotsVisible(): boolean {
  return EXAM_SPOTS_PUBLIC || isExamSpotsPreview();
}


/** App fires this on the Android back button; the exam spots view steps back one level. */
export const EXAM_SPOTS_BACK_EVENT = 'drivede:exam-spots-back';
