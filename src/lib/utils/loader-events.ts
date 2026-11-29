/**
 * Dispatches global loading events for non-React utilities.
 */
export function triggerGlobalLoading(active: boolean, message?: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent("kiddiequick:loader", {
      detail: { active, message },
    }),
  );
}
