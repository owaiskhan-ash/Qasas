/**
 * Client-side helper to sync Qasas state (progress, kept verses, saved moments,
 * playback queue, narration language, and preferences) with the PostgreSQL
 * backend (`/api/qasas/state`).
 */

export function pushStatePatch(payload: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  void fetch("/api/qasas/state", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  }).catch(() => {
    /* offline or transient failure: localStorage still holds the state */
  });
}

export function deleteStateTarget(
  target: "progress" | "kept" | "moments" | "queue" | "all"
) {
  if (typeof window === "undefined") return;
  void fetch(`/api/qasas/state?target=${target}`, {
    method: "DELETE",
  }).catch(() => {
    /* ignore */
  });
}
