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

  it('blocks Ctrl+P unless allowPrint', () => {
    const { unmount } = render(<ProtectedContent><p>a</p></ProtectedContent>);
    expect(fireEvent.keyDown(document, { key: 'p', ctrlKey: true })).toBe(false);
    unmount();
    render(<ProtectedContent allowPrint><p>b</p></ProtectedContent>);
    expect(fireEvent.keyDown(document, { key: 'p', ctrlKey: true })).toBe(true);
    expect(fireEvent.keyDown(document, { key: 's', ctrlKey: true })).toBe(false);
  });
});
