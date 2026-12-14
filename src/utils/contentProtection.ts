export interface ShortcutLike {
  key: string;
  ctrlKey?: boolean;
  metaKey?: boolean;
  altKey?: boolean;
  shiftKey?: boolean;
}

/** Print (p), save-page (s) and view-source (u) with Ctrl/Cmd. Print can be
 * allowed for legitimate export screens (Instructor Review). */
export function isBlockedShortcut(e: ShortcutLike, allowPrint = false): boolean {
  if (!e.ctrlKey && !e.metaKey) return false;
  // Shift combos are different commands (e.g. Ctrl+Shift+P private window).
  if (e.altKey || e.shiftKey) return false;
  const key = e.key.toLowerCase();
  if (key === 'p') return !allowPrint;
  return key === 's' || key === 'u';
}

/** Form fields keep normal selection / context-menu behaviour. */
export function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return !!target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])');
}
