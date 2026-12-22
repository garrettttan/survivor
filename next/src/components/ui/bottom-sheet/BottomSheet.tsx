import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { Button } from '../button/Button';
import './BottomSheet.css';

export interface BottomSheetProps {
  /** Names the sheet for screen readers, e.g. "Amie". */
  'aria-label': string;
  /** Names the close button for screen readers, e.g. "Close team sheet". */
  closeLabel: string;
  /** Called once the sheet has closed. Stop rendering it in response. */
  onClose: () => void;
  children: ReactNode;
}

// Slides up over the page. Open for as long as it is rendered.
export function BottomSheet({ 'aria-label': ariaLabel, closeLabel, onClose, children }: BottomSheetProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  // showModal, unlike the `open` attribute, traps focus and closes on Escape
  useLayoutEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  // Every way out goes through the dialog's own close(), which puts focus back on whatever opened the sheet
  const close = () => dialogRef.current?.close();

  return (
    <dialog
      ref={dialogRef}
      aria-label={ariaLabel}
      className="bottom-sheet"
      onClose={onClose}
      // The content covers the whole dialog, so a click on the dialog itself is on the backdrop
      onClick={event => { if (event.target === event.currentTarget) close(); }}
    >
      <div className="bottom-sheet-content">
        <Button
          variant="secondary"
          icon="close"
          aria-label={closeLabel}
          className="bottom-sheet-close"
          onClick={close}
        />
        {children}
      </div>
    </dialog>
  );
}
