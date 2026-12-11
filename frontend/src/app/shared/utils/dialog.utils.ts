/**
 * Opens a native `<dialog>` as a modal when `showModal()` is supported,
 * falling back to the `open` attribute in test/SSR environments without top-layer support.
 */
export function openNativeDialog(dialog: HTMLDialogElement | null | undefined): void {
  if (!dialog) {
    return;
  }
  if (typeof dialog.showModal === 'function') {
    if (!dialog.open) {
      dialog.showModal();
    }
    return;
  }
  dialog.setAttribute('open', '');
}

/**
 * Closes a native `<dialog>` safely across browser and jsdom environments.
 */
export function closeNativeDialog(dialog: HTMLDialogElement | null | undefined): void {
  if (!dialog) {
    return;
  }
  if (typeof dialog.close === 'function') {
    if (dialog.open) {
      dialog.close();
    }
    return;
  }
  dialog.removeAttribute('open');
}

/**
 * Fallback light-dismiss check for browsers without `<dialog closedby="any">`.
 * Verifies the click target is the `<dialog>` itself and falls outside its content bounding box.
 */
export function isBackdropClickOutsideDialog(
  event: MouseEvent,
  dialog: HTMLDialogElement | null | undefined,
): boolean {
  if (!dialog || event.target !== dialog) {
    return false;
  }
  // In jsdom or browsers where closedBy is natively handled, respect coordinates when measurable.
  const rect = dialog.getBoundingClientRect();
  if (rect.width === 0 && rect.height === 0) {
    return true;
  }
  return (
    event.clientX < rect.left ||
    event.clientX > rect.right ||
    event.clientY < rect.top ||
    event.clientY > rect.bottom
  );
}
