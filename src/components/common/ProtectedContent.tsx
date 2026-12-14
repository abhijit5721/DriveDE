import { useEffect, useState, type ReactNode, type SyntheticEvent } from 'react';
import { isBlockedShortcut, isEditableTarget } from '../../utils/contentProtection';

/**
 * Web deterrents for lesson/exam/Pro screens. A browser cannot block
 * screenshots or recording; this only raises the effort: content blurs when
 * the tab/window loses focus, right-click/selection/image-drag are disabled
 * (form fields exempt), print/save/view-source shortcuts are blocked and
 * protected content is hidden in print CSS.
 * `allowPrint` preserves legitimate export (Instructor Review PDF/print).
 * Landing, legal and form screens are not wrapped, so they stay unaffected.
 */
export function ProtectedContent({ children, allowPrint = false }: { children: ReactNode; allowPrint?: boolean }) {
  const [obscured, setObscured] = useState(() => typeof document !== 'undefined' && document.hidden);

  useEffect(() => {
    const hide = () => setObscured(true);
    const show = () => { if (!document.hidden) setObscured(false); };
    const onVisibility = () => (document.hidden ? hide() : show());
    const onKeyDown = (e: KeyboardEvent) => {
      if (isBlockedShortcut(e, allowPrint)) e.preventDefault();
    };
    document.addEventListener('visibilitychange', onVisibility);
    document.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('blur', hide);
    window.addEventListener('focus', show);
    window.addEventListener('pagehide', hide);
    window.addEventListener('pageshow', show);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      document.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('blur', hide);
      window.removeEventListener('focus', show);
      window.removeEventListener('pagehide', hide);
      window.removeEventListener('pageshow', show);
    };
  }, [allowPrint]);

  const guard = (e: SyntheticEvent) => {
    if (!isEditableTarget(e.target)) e.preventDefault();
  };

  return (
    <>
      <div
        data-protected-content=""
        className={`protected-content${allowPrint ? ' protected-content--allow-print' : ''}`}
        onContextMenu={guard}
        onDragStart={guard}
      >
        <div className={obscured ? 'protected-content__blurred' : undefined} aria-hidden={obscured || undefined}>
          {children}
        </div>
        {obscured && <div className="protected-content__veil" aria-hidden="true" />}
      </div>
      {!allowPrint && <p className="protected-print-notice">DriveDE content cannot be printed.</p>}
    </>
  );
}
