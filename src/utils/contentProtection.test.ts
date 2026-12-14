import { describe, expect, it } from 'vitest';
import { isBlockedShortcut, isEditableTarget } from './contentProtection';

describe('isBlockedShortcut', () => {
  it('blocks Ctrl/Cmd+P/S/U', () => {
    for (const key of ['p', 's', 'u', 'P', 'S', 'U']) {
      expect(isBlockedShortcut({ key, ctrlKey: true })).toBe(true);
      expect(isBlockedShortcut({ key, metaKey: true })).toBe(true);
    }
  });
  it('allows print for export screens but still blocks save/view-source', () => {
    expect(isBlockedShortcut({ key: 'p', ctrlKey: true }, true)).toBe(false);
    expect(isBlockedShortcut({ key: 's', ctrlKey: true }, true)).toBe(true);
    expect(isBlockedShortcut({ key: 'u', metaKey: true }, true)).toBe(true);
  });
  it('ignores plain keys and Alt combos', () => {
    expect(isBlockedShortcut({ key: 'p' })).toBe(false);
    expect(isBlockedShortcut({ key: 'a', ctrlKey: true })).toBe(false);
    expect(isBlockedShortcut({ key: 'p', ctrlKey: true, altKey: true })).toBe(false);
    // Ctrl+Shift+P is private-window, not print.
    expect(isBlockedShortcut({ key: 'P', ctrlKey: true, shiftKey: true })).toBe(false);
  });
});

describe('isEditableTarget', () => {
  it('exempts form fields', () => {
    const input = document.createElement('input');
    const div = document.createElement('div');
    div.appendChild(input);
    expect(isEditableTarget(input)).toBe(true);
    expect(isEditableTarget(div)).toBe(false);
    expect(isEditableTarget(null)).toBe(false);
    const editable = document.createElement('div');
    editable.setAttribute('contenteditable', '');
    expect(isEditableTarget(editable)).toBe(true);
    editable.setAttribute('contenteditable', 'false');
    expect(isEditableTarget(editable)).toBe(false);
  });
});
