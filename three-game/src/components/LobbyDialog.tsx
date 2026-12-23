import { useEffect, useId, useRef, type ReactNode } from 'react';
import { useLocale } from '../i18n';

export default function LobbyDialog({ title, children, onClose, onCancel, onShown, accessory, toolbar, variant }: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  onCancel?: () => void;
  onShown?: (dialog: HTMLDialogElement) => void;
  accessory?: ReactNode;
  toolbar?: ReactNode;
  variant?: 'armory' | 'sheet' | 'museum' | 'tuning' | 'talents';
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const headingId = useId();
  const close = useLocale() === 'en' ? 'Close' : '关闭';
  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    const opener = document.activeElement;
    node.showModal();
    onShown?.(node);
    return () => {
      node.close();
      // React sometimes detaches the native dialog before its close can restore
      // focus. Never steal focus from a newly mounted dialog or other control.
      queueMicrotask(() => {
        if (opener instanceof HTMLElement && opener.isConnected &&
            (document.activeElement === document.body || document.activeElement === node ||
             node.contains(document.activeElement))) opener.focus({ preventScroll: true });
      });
    };
  }, []);
  return (
    <dialog
      ref={dialog}
      aria-labelledby={headingId}
      onCancel={(event) => { event.preventDefault(); (onCancel ?? onClose)(); }}
      className={variant === 'armory' || variant === 'sheet' ? "lobby-dialog sheet-drawer" : "lobby-dialog"}
      data-variant={variant}
    >
      <header className="lobby-dialog-header">
        <div className="lobby-dialog-heading">
          <h2 id={headingId}>{title}</h2>
          {accessory}
          <button type="button" onClick={onClose} className="lobby-button">{close}</button>
        </div>
        {toolbar}
      </header>
      <div className="lobby-dialog-content scroll-y">{children}</div>
    </dialog>
  );
}
