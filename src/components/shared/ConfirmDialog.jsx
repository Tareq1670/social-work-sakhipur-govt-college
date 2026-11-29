"use client";

import { AlertDialog, Button } from "@heroui/react";
import "./confirm-dialog.css";

/**
 * Accessible confirmation modal for sensitive/destructive actions, built on the
 * HeroUI v3 `AlertDialog` compound API.
 *
 * Spacing/responsiveness lives in `./confirm-dialog.css`. That file is
 * deliberately unlayered and scoped under `.confirm-dialog` so it beats the
 * app's unlayered `* { margin: 0; padding: 0 }` reset in `portal.css`, which
 * would otherwise flatten the dialog's padding and header/body/footer rhythm.
 * Keep visuals there rather than reaching for Tailwind spacing utilities, which
 * the same reset overrides.
 *
 * Controlled by design: keep it mounted once per action and drive `isOpen` from
 * local state (usually the item that is about to be deleted/blocked). The parent
 * is responsible for closing the dialog when the action finishes — while
 * `isPending` is true the dialog refuses to dismiss, so a slow API call can't be
 * abandoned halfway.
 *
 * Unlike the HeroUI docs snippet, this does not wrap everything in
 * `<AlertDialog>` (a react-aria `DialogTrigger`). That root always renders a
 * `PressResponder` around its children and expects a pressable trigger child;
 * because our trigger is an external button in a table/menu, react-aria logs
 * "A PressResponder was rendered without a pressable child". Driving the
 * backdrop's own `isOpen`/`onOpenChange` is the supported standalone pattern for
 * programmatically controlled modals.
 *
 * @param {boolean} isOpen
 * @param {(open: boolean) => void} onOpenChange
 * @param {React.ReactNode} title
 * @param {React.ReactNode} description
 * @param {string} [confirmLabel]
 * @param {string} [cancelLabel]
 * @param {string} [pendingLabel]
 * @param {"default"|"accent"|"success"|"warning"|"danger"} [status]
 * @param {boolean} [isPending]
 * @param {() => void} onConfirm
 */
export default function ConfirmDialog({
  isOpen,
  onOpenChange,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  pendingLabel = "Working…",
  status = "danger",
  isPending = false,
  onConfirm,
}) {
  const close = () => {
    if (!isPending) onOpenChange?.(false);
  };

  const handleOpenChange = (nextOpen) => {
    // Ignore dismiss attempts (Escape, overlay) while the action is in flight so
    // the dialog can't be closed mid-request.
    if (!nextOpen && isPending) return;
    onOpenChange?.(nextOpen);
  };

  return (
    <AlertDialog.Backdrop
      className="confirm-dialog"
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
    >
      <AlertDialog.Container placement="center">
        <AlertDialog.Dialog>
          <AlertDialog.CloseTrigger isDisabled={isPending} onPress={close} />
          <AlertDialog.Header>
            <AlertDialog.Icon status={status} />
            <AlertDialog.Heading>{title}</AlertDialog.Heading>
          </AlertDialog.Header>
          <AlertDialog.Body>
            <p>{description}</p>
          </AlertDialog.Body>
          <AlertDialog.Footer>
            <Button variant="tertiary" isDisabled={isPending} onPress={close}>
              {cancelLabel}
            </Button>
            <Button
              variant={status === "danger" ? "danger" : "primary"}
              isPending={isPending}
              onPress={onConfirm}
            >
              {isPending ? pendingLabel : confirmLabel}
            </Button>
          </AlertDialog.Footer>
        </AlertDialog.Dialog>
      </AlertDialog.Container>
    </AlertDialog.Backdrop>
  );
}
