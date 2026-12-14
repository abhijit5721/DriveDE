import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ProtectedContent } from './ProtectedContent';

describe('ProtectedContent', () => {
  it('blurs on window blur and unblurs on focus', () => {
    render(<ProtectedContent><p>Secret lesson</p></ProtectedContent>);
    const text = screen.getByText('Secret lesson');
    fireEvent.blur(window);
    expect(text.parentElement?.className).toContain('protected-content__blurred');
    fireEvent.focus(window);
    expect(text.parentElement?.className).not.toContain('protected-content__blurred');
  });

  it('blocks context menu except in form fields', () => {
    render(
      <ProtectedContent>
        <p>Secret lesson</p>
        <input aria-label="note" />
      </ProtectedContent>,
    );
    expect(fireEvent.contextMenu(screen.getByText('Secret lesson'))).toBe(false);
    expect(fireEvent.contextMenu(screen.getByLabelText('note'))).toBe(true);
  });

  it('makes obscured content inert and unblurs for print on export screens', () => {
    render(<ProtectedContent allowPrint><button>Export</button></ProtectedContent>);
    const btn = screen.getByText('Export');
    fireEvent.blur(window);
    expect(btn.parentElement?.className).toContain('protected-content__blurred');
    expect(btn.parentElement?.hasAttribute('inert')).toBe(true);
    fireEvent(window, new Event('beforeprint'));
    expect(btn.parentElement?.className).not.toContain('protected-content__blurred');
  });

  it('blocks drag start outside form fields', () => {
    render(<ProtectedContent><p>Secret lesson</p></ProtectedContent>);
    expect(fireEvent.dragStart(screen.getByText('Secret lesson'))).toBe(false);
  });

  it('blocks Ctrl+P unless allowPrint', () => {
    const { unmount } = render(<ProtectedContent><p>a</p></ProtectedContent>);
    expect(fireEvent.keyDown(document, { key: 'p', ctrlKey: true })).toBe(false);
    unmount();
    render(<ProtectedContent allowPrint><p>b</p></ProtectedContent>);
    expect(fireEvent.keyDown(document, { key: 'p', ctrlKey: true })).toBe(true);
    expect(fireEvent.keyDown(document, { key: 's', ctrlKey: true })).toBe(false);
  });
});
