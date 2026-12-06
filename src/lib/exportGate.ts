"use client";

export const FOLLOW_STORAGE_KEY = "dropDeskFollowed";

let pendingAction: (() => void) | null = null;

export function isFollowUnlocked(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem(FOLLOW_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

/**
 * Runs `action` immediately if the user has already unlocked once in this browser.
 * Otherwise stores `action` and opens the Follow Gate so the download/export runs
 * automatically right after they follow.
 */
export function runWithFollowGate(action: () => void) {
  if (isFollowUnlocked()) {
    action();
    return;
  }
  pendingAction = action;
  window.dispatchEvent(new Event("dropdesk-request-follow"));
}

export function completeFollowGateAndRunPending() {
  try {
    localStorage.setItem(FOLLOW_STORAGE_KEY, "1");
  } catch {
    // ignore storage errors
  }
  const fn = pendingAction;
  pendingAction = null;
  window.dispatchEvent(new Event("dropdesk-unlock"));
  if (fn) fn();
}

export function clearPendingFollowAction() {
  pendingAction = null;
}
