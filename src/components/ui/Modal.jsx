import { useEffect, useRef, useState } from "react";

const FOCUSABLE = "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])";

/** Controlled modal built on daisyUI classes. Closes on Escape and backdrop click. */
export function Modal({ open, onClose, title, children, actions, wide = false }) {
  const box = useRef(null);

  // Move focus in on open, keep Tab inside, and hand focus back on close.
  useEffect(() => {
    if (!open) return undefined;
    const opener = document.activeElement;
    const node = box.current;
    if (!node.contains(opener)) (node.querySelector("input, textarea, select") || node).focus();
    const onTab = (e) => {
      if (e.key !== "Tab") return;
      const items = [...node.querySelectorAll(FOCUSABLE)];
      if (!items.length) return;
      const edge = e.shiftKey ? items[0] : items.at(-1);
      if (document.activeElement === edge || (e.shiftKey && document.activeElement === node)) {
        e.preventDefault();
        (e.shiftKey ? items.at(-1) : items[0]).focus();
      }
    };
    node.addEventListener("keydown", onTab);
    return () => {
      node.removeEventListener("keydown", onTab);
      opener?.focus?.();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && onClose?.();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="modal modal-open modal-bottom sm:modal-middle" role="dialog" aria-modal="true" aria-label={title}>
      <div ref={box} tabIndex={-1} className={`modal-box outline-none ${wide ? "sm:max-w-3xl" : ""}`}>
        <div className="flex items-start justify-between gap-4">
          <h3 className="text-lg font-bold">{title}</h3>
          <button className="btn btn-sm btn-circle btn-ghost" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>
        <div className="mt-4">{children}</div>
        {actions ? <div className="modal-action">{actions}</div> : null}
      </div>
      <div className="modal-backdrop" onClick={onClose} />
    </div>
  );
}

/**
 * Confirmation dialog with an optional text field (e.g. cancellation reason).
 * onConfirm receives the text; return a promise to show a spinner.
 */
export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = "Confirm",
  tone = "btn-primary",
  inputLabel,
  inputPlaceholder,
}) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);

  // onConfirm reports its own errors; a rejection just keeps the dialog open.
  const handleConfirm = async () => {
    setBusy(true);
    try {
      await onConfirm(text.trim());
      setText("");
      onClose();
    } catch {
      // stay open so the user can retry or go back
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={busy ? undefined : onClose}
      title={title}
      actions={
        <>
          <button className="btn btn-ghost" onClick={onClose} disabled={busy}>
            Back
          </button>
          <button className={`btn ${tone}`} onClick={handleConfirm} disabled={busy}>
            {busy ? <span className="loading loading-spinner loading-sm" /> : null}
            {confirmLabel}
          </button>
        </>
      }
    >
      {message ? <p className="text-base-content/80">{message}</p> : null}
      {inputLabel ? (
        <label className="mt-4 block">
          <span className="text-sm font-semibold">{inputLabel}</span>
          <textarea
            className="textarea mt-1 w-full"
            rows={3}
            maxLength={1000}
            placeholder={inputPlaceholder}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </label>
      ) : null}
    </Modal>
  );
}
