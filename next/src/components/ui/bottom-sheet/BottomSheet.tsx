import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { Button } from '../button/Button';
import './BottomSheet.css';

export interface BottomSheetProps {
  /** Names the sheet for screen readers, e.g. "Amie". */
  'aria-label': string;
  /** Shown as a heading beside the close button. Leave it out when the content has its own header. */
  title?: string;
  /** Names the close button for screen readers, e.g. "Close team sheet". */
  closeLabel: string;
  /** Called once the sheet has slid closed. Stop rendering it in response. */
  onClose: () => void;
  children: ReactNode;
}

// Slides up over the page. Open for as long as it is rendered.
export function BottomSheet({ 'aria-label': ariaLabel, title, closeLabel, onClose, children }: BottomSheetProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  // showModal, unlike the `open` attribute, traps focus and closes on Escape
  useLayoutEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  // Every way out goes through the dialog's own close(), which puts focus back on whatever opened the sheet
  const close = () => dialogRef.current?.close();

  // Calling onClose right away would remove the sheet before it could slide down
  const waitForExit = async () => {
    const animations = dialogRef.current?.getAnimations() ?? [];
    // allSettled because the browser can cancel the slide, and the sheet still has to report that it closed
    await Promise.allSettled(animations.map(animation => animation.finished));
    // The ref is empty if the parent already removed the sheet, and it may have opened another one since
    if (dialogRef.current) onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      aria-label={ariaLabel}
      className="bottom-sheet"
      onClose={waitForExit}
      // The content covers the whole dialog, so a click on the dialog itself is on the backdrop
      onClick={event => { if (event.target === event.currentTarget) close(); }}
    >
      <div className="bottom-sheet-content">
        <div className={title ? 'bottom-sheet-header bottom-sheet-header-with-title' : 'bottom-sheet-header'}>
          {title && <h2 className="bottom-sheet-title">{title}</h2>}
          <Button
            variant="secondary"
            icon="close"
            aria-label={closeLabel}
            className="bottom-sheet-close"
            onClick={close}
          />
        </div>
        {children}
      </div>
    </dialog>
  );
}
