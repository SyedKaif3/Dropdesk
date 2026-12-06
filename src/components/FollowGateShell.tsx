"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import { ArrowUpRight, CheckCircle2, Lock, Monitor, Moon, Sun, X } from "lucide-react";
import {
  clearPendingFollowAction,
  completeFollowGateAndRunPending,
} from "@/lib/exportGate";

const THEME_KEY = "dropDeskTheme";

type ThemeMode = "light" | "dark" | "device";

function getStoredTheme(): ThemeMode {
  if (typeof window === "undefined") return "device";
  try {
    const val = localStorage.getItem(THEME_KEY);
    if (val === "light" || val === "dark" || val === "device") return val;
  } catch {
    // ignore
  }
  return "device";
}

function subscribeTheme(cb: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === THEME_KEY) cb();
  };
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  window.addEventListener("storage", onStorage);
  window.addEventListener("dropdesk-theme-change", cb);
  mq.addEventListener("change", cb);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("dropdesk-theme-change", cb);
    mq.removeEventListener("change", cb);
  };
}

function applyThemeToDom(mode: ThemeMode) {
  if (typeof window === "undefined") return;
  const isDark =
    mode === "dark" ||
    (mode === "device" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", isDark);
}

const SUGGESTED_CREATOR = {
  name: "Zazzy Stardust",
  handle: "@zazzy_stardust",
  avatar: "/zazzy.jpg",
  profileUrl: "https://x.com/zazzy_stardust",
  followUrl: "https://x.com/intent/follow?screen_name=zazzy_stardust",
};

export function FollowGateShell({
  children,
  headerRight,
}: {
  children: React.ReactNode;
  headerRight?: React.ReactNode;
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [hasClickedFollow, setHasClickedFollow] = useState(false);

  const theme = useSyncExternalStore<ThemeMode>(
    subscribeTheme,
    getStoredTheme,
    () => "device"
  );

  useEffect(() => {
    applyThemeToDom(theme);
  }, [theme]);

  useEffect(() => {
    const onRequestFollow = () => {
      setHasClickedFollow(false);
      setModalOpen(true);
    };
    window.addEventListener("dropdesk-request-follow", onRequestFollow);
    return () => window.removeEventListener("dropdesk-request-follow", onRequestFollow);
  }, []);

  function setTheme(next: ThemeMode) {
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // ignore
    }
    applyThemeToDom(next);
    window.dispatchEvent(new Event("dropdesk-theme-change"));
  }

  function handleFollowClick() {
    setHasClickedFollow(true);
  }

  function handleUnlockAndDownload() {
    if (!hasClickedFollow) return;
    setModalOpen(false);
    completeFollowGateAndRunPending();
  }

  function handleCloseModal() {
    setModalOpen(false);
    clearPendingFollowAction();
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#e5dec9] bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <img
              src="/pfp.jpg"
              alt="DropDesk"
              className="h-8 w-8 rounded-md border border-[#e5dec9] object-cover"
            />
            <div className="flex items-baseline gap-2.5">
              <span className="text-base font-extrabold tracking-tight text-black">
                DropDesk
              </span>
              <a
                href="https://x.com/NINJA____1"
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline text-xs font-medium text-[#5c5248] hover:text-[#ea580c]"
              >
                by @NINJA____1
              </a>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {headerRight}

            {/* Right-side Theme Switcher: Light / Dark / Device */}
            <div
              role="group"
              aria-label="Theme mode"
              className="inline-flex items-center rounded-md border border-[#e5dec9] bg-[#faf7f0] p-0.5"
            >
              {(
                [
                  { id: "light", label: "Light", icon: Sun },
                  { id: "dark", label: "Dark", icon: Moon },
                  { id: "device", label: "Device", icon: Monitor },
                ] as const
              ).map(({ id, label, icon: Icon }) => {
                const active = theme === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setTheme(id)}
                    aria-pressed={active}
                    title={`${label} mode`}
                    className={`inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-semibold transition-colors ${
                      active
                        ? "bg-white text-black shadow-xs"
                        : "text-[#5c5248] hover:text-black"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">{label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-[#e5dec9] bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="text-sm text-[#5c5248]">
            <strong className="text-black">DropDesk</strong> runs everything inside your browser with no sign-up and no uploads.
          </p>
          <div className="flex items-center gap-4 text-sm font-medium text-[#5c5248]">
            <a
              href="https://x.com/NINJA____1"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#ea580c]"
            >
              @NINJA____1
            </a>
            <a
              href={SUGGESTED_CREATOR.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#ea580c]"
            >
              {SUGGESTED_CREATOR.handle}
            </a>
          </div>
        </div>
      </footer>

      {/* One-Time-Per-Browser Export Gate (triggered on first Download/Export) */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="dropdesk-gate-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-2.5 backdrop-blur-xs"
        >
          <div className="w-full max-w-md max-h-[calc(100dvh-16px)] overflow-y-auto overscroll-contain rounded-lg border border-[#e5dec9] bg-white p-3.5 sm:p-6 text-black shadow-2xl">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <img
                  src="/pfp.jpg"
                  alt="NINJA"
                  className="h-8 w-8 sm:h-11 sm:w-11 rounded-md border border-[#e5dec9] object-cover"
                />
                <div>
                  <p className="text-xs sm:text-sm font-bold text-black">
                    NINJA{" "}
                    <a
                      href="https://x.com/NINJA____1"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#ea580c] hover:underline"
                    >
                      @NINJA____1
                    </a>
                  </p>
                  <p className="text-[11px] text-[#5c5248]">DropDesk</p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="inline-flex items-center gap-1 rounded border border-[#d97706]/30 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-[#b45309]">
                  <Lock className="h-2.5 w-2.5" />
                  One-time
                </span>
                <button
                  type="button"
                  onClick={handleCloseModal}
                  aria-label="Close"
                  className="rounded p-1 text-[#5c5248] hover:bg-[#faf7f0] hover:text-black"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <h2 id="dropdesk-gate-title" className="mt-2.5 sm:mt-4 text-sm sm:text-lg font-bold tracking-tight text-black">
              Your file is ready &mdash; follow @NINJA____1 to download
            </h2>
            <p className="hidden sm:block mt-1 text-xs leading-relaxed text-[#5c5248]">
              One-time step in this browser. Every download after this is instant.
            </p>

            <div className="mt-2.5 sm:mt-4 flex flex-col gap-1.5 sm:gap-2.5">
              <a
                href="https://x.com/intent/follow?screen_name=NINJA____1"
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleFollowClick}
                className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#ea580c] px-3 py-2 sm:py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#c2410c]"
              >
                <span>1. Follow @NINJA____1 on X</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>

              <button
                type="button"
                disabled={!hasClickedFollow}
                onClick={handleUnlockAndDownload}
                className={`inline-flex w-full items-center justify-center gap-2 rounded-md border px-3 py-2 sm:py-2.5 text-xs font-semibold transition-colors ${
                  hasClickedFollow
                    ? "border-[#059669]/40 bg-[#059669]/10 text-[#059669] hover:bg-[#059669]/20 cursor-pointer"
                    : "border-[#e5dec9] bg-[#faf7f0] text-[#9aa3b2] cursor-not-allowed"
                }`}
              >
                {hasClickedFollow && <CheckCircle2 className="h-3.5 w-3.5" />}
                <span>2. Download file now</span>
              </button>
            </div>

            {/* Suggested Creator */}
            <div className="mt-2.5 sm:mt-4 rounded-md border border-[#e5dec9] bg-[#faf7f0] p-2 sm:p-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <img
                    src={SUGGESTED_CREATOR.avatar}
                    alt={SUGGESTED_CREATOR.name}
                    className="h-7 w-7 sm:h-9 sm:w-9 shrink-0 rounded-md border border-[#e5dec9] object-cover"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-[11px] sm:text-xs font-bold text-black">
                      {SUGGESTED_CREATOR.name}
                    </p>
                    <a
                      href={SUGGESTED_CREATOR.profileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block truncate text-[10px] sm:text-[11px] font-semibold text-[#ea580c] hover:underline"
                    >
                      {SUGGESTED_CREATOR.handle}
                    </a>
                  </div>
                </div>

                <a
                  href={SUGGESTED_CREATOR.followUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 inline-flex items-center gap-1 rounded-md border border-[#e5dec9] bg-white px-2.5 py-1 text-[11px] font-semibold text-black transition-colors hover:border-[#ea580c] hover:text-[#ea580c]"
                >
                  <span>Profile</span>
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
