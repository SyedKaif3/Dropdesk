"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Search, Star, UploadCloud } from "lucide-react";
import { FollowGateShell } from "@/components/FollowGateShell";
import { checkFileSize } from "@/lib/security";
import { TOOL_CATALOG, TOOL_CATEGORIES, ToolCategory } from "@/data/toolCatalog";
import {
  ImagesToPdfTool,
  PdfCompressTool,
  PdfMergeTool,
  PdfMetadataTool,
  PdfPageNumbersTool,
  PdfRemovePagesTool,
  PdfRotateWatermarkTool,
  PdfSignTool,
  PdfSplitTool,
  TextToPdfTool,
} from "@/components/tools/PdfTools";
import {
  AspectRatioCalcTool,
  CssGradientTool,
  ExifStripperTool,
  FaviconPackTool,
  ImageBlurTool,
  ImageColorPickerTool,
  ImageCompressTool,
  ImageFiltersTool,
  ImageResizeTool,
  ImageRotateFlipTool,
  MemeMakerTool,
  PlaceholderGenTool,
  QrStudioTool,
  SvgToPngTool,
} from "@/components/tools/ImageTools";
import {
  CsvViewerTool,
  DataUtilitySuite,
  DiffCheckerTool,
  MarkdownTool,
  TextUtilitySuite,
  WordCounterTool,
} from "@/components/tools/TextDataTools";
import {
  DevUtilitySuite,
  HashBase64Tool,
  JsonTool,
  JwtTool,
  PasswordGenTool,
} from "@/components/tools/DevTools";
import {
  BaseConverterTool,
  DateDiffTool,
  DiscountTaxTool,
  EmailSigTool,
  EmiCalcTool,
  GpaCalcTool,
  HabitStreakTool,
  HashtagCleanerTool,
  InvoicePdfTool,
  MarginMarkupTool,
  PercentageCalcTool,
  PomodoroTool,
  RandomPickerTool,
  ReadingPlannerTool,
  SciCalcTool,
  SocialCounterTool,
  StudyChecklistTool,
  TimezoneTool,
  TipSplitTool,
  TypingTestTool,
  UnitConverterTool,
  UtmBuilderTool,
} from "@/components/tools/StudentBusinessTools";

const FILTER_TABS: ("All" | ToolCategory)[] = ["All", ...TOOL_CATEGORIES];

export function DropDeskApp() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<"All" | ToolCategory>("All");
  const [activeToolId, setActiveToolId] = useState<string | null>(null);
  const [droppedFiles, setDroppedFiles] = useState<File[]>([]);
  const [dropError, setDropError] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [recents, setRecents] = useState<string[]>([]);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA" &&
        !activeToolId
      ) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeToolId]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return TOOL_CATALOG.filter((t) => {
      if (category !== "All" && t.category !== category) return false;
      if (!q) return true;
      return `${t.name} ${t.category} ${t.desc} ${t.formatTag}`.toLowerCase().includes(q);
    });
  }, [search, category]);

  const activeTool = TOOL_CATALOG.find((t) => t.id === activeToolId) ?? null;

  function openTool(id: string) {
    const nextTool = TOOL_CATALOG.find((t) => t.id === id);
    if (activeTool && nextTool && activeTool.category !== nextTool.category) {
      setDroppedFiles([]);
    }
    setActiveToolId(id);
    setRecents((prev) => [id, ...prev.filter((x) => x !== id)].slice(0, 6));
  }

  function toggleFav(id: string, e: React.MouseEvent) {
    e.stopPropagation();
    setFavorites((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev]));
  }

  function handleUniversalDrop(files: FileList | null) {
    if (!files || !files.length) return;
    const list = Array.from(files);
    const errFile = list.find((f) => checkFileSize(f));
    if (errFile) {
      setDropError(checkFileSize(errFile) ?? "File exceeds 50 MB limit.");
      return;
    }
    setDropError("");
    setDroppedFiles(list);
    const first = list[0];
    if (first.type === "application/pdf" || first.name.toLowerCase().endsWith(".pdf")) {
      openTool(list.length > 1 ? "pdf-merge" : "pdf-split");
    } else if (first.type.startsWith("image/")) {
      openTool(list.length > 1 ? "images-to-pdf" : "img-compress");
    } else if (first.name.toLowerCase().endsWith(".csv") || first.type === "text/csv") {
      openTool("csv-viewer");
    }
  }

  function renderToolBody(id: string) {
    switch (id) {
      // PDF (10)
      case "pdf-merge": return <PdfMergeTool initialFiles={droppedFiles} />;
      case "pdf-split": return <PdfSplitTool initialFiles={droppedFiles} />;
      case "pdf-compress": return <PdfCompressTool initialFiles={droppedFiles} />;
      case "pdf-rotate": return <PdfRotateWatermarkTool initialFiles={droppedFiles} />;
      case "images-to-pdf": return <ImagesToPdfTool initialFiles={droppedFiles} />;
      case "text-to-pdf": return <TextToPdfTool />;
      case "pdf-sign": return <PdfSignTool initialFiles={droppedFiles} />;
      case "pdf-remove-pages": return <PdfRemovePagesTool initialFiles={droppedFiles} />;
      case "pdf-page-numbers": return <PdfPageNumbersTool initialFiles={droppedFiles} />;
      case "pdf-metadata": return <PdfMetadataTool initialFiles={droppedFiles} />;

      // Images & Design (14)
      case "img-compress": return <ImageCompressTool initialFiles={droppedFiles} />;
      case "img-resize": return <ImageResizeTool initialFiles={droppedFiles} />;
      case "img-rotate": return <ImageRotateFlipTool initialFiles={droppedFiles} />;
      case "img-blur": return <ImageBlurTool initialFiles={droppedFiles} />;
      case "exif-strip": return <ExifStripperTool initialFiles={droppedFiles} />;
      case "qr-studio": return <QrStudioTool />;
      case "img-filters": return <ImageFiltersTool initialFiles={droppedFiles} />;
      case "img-color-picker": return <ImageColorPickerTool initialFiles={droppedFiles} />;
      case "favicon-pack": return <FaviconPackTool initialFiles={droppedFiles} />;
      case "svg-to-png": return <SvgToPngTool />;
      case "meme-maker": return <MemeMakerTool initialFiles={droppedFiles} />;
      case "placeholder-gen": return <PlaceholderGenTool />;
      case "css-gradient": return <CssGradientTool />;
      case "aspect-ratio": return <AspectRatioCalcTool />;

      // Text & Writing (14)
      case "word-counter": return <WordCounterTool />;
      case "markdown-editor": return <MarkdownTool />;
      case "diff-checker": return <DiffCheckerTool />;
      case "dedupe-lines":
      case "sort-lines":
      case "find-replace":
      case "text-cleaner":
      case "case-dev":
      case "lorem-gen":
      case "text-reverse":
      case "list-comma":
      case "char-freq":
      case "morse-code":
      case "upside-down":
        return <TextUtilitySuite key={id} toolId={id} />;

      // Data & CSV (10)
      case "csv-viewer": return <CsvViewerTool initialFiles={droppedFiles} />;
      case "json-format": return <JsonTool />;
      case "json-to-csv":
      case "json-keys":
      case "tsv-csv":
      case "xml-format":
      case "yaml-json":
      case "sql-format":
      case "mock-data":
      case "csv-column-extract":
        return <DataUtilitySuite key={id} toolId={id} />;

      // Developer (14)
      case "jwt-decode": return <JwtTool />;
      case "hash-b64": return <HashBase64Tool />;
      case "pass-gen": return <PasswordGenTool />;
      case "url-encode":
      case "html-entities":
      case "uuid-gen":
      case "regex-tester":
      case "unix-time":
      case "cron-helper":
      case "http-status":
      case "css-minify":
      case "color-convert":
      case "ip-subnet":
      case "env-parser":
        return <DevUtilitySuite key={id} toolId={id} />;

      // Student & Math (14)
      case "gpa-calc": return <GpaCalcTool />;
      case "percent-calc": return <PercentageCalcTool />;
      case "pomodoro": return <PomodoroTool />;
      case "sci-calc": return <SciCalcTool />;
      case "unit-convert": return <UnitConverterTool />;
      case "date-diff": return <DateDiffTool />;
      case "timezone-conv": return <TimezoneTool />;
      case "discount-tax": return <DiscountTaxTool />;
      case "margin-markup": return <MarginMarkupTool />;
      case "emi-calc": return <EmiCalcTool />;
      case "tip-split": return <TipSplitTool />;
      case "typing-test": return <TypingTestTool />;
      case "base-convert": return <BaseConverterTool />;
      case "random-picker": return <RandomPickerTool />;

      // Business & Creator (8)
      case "invoice-gen": return <InvoicePdfTool />;
      case "utm-builder": return <UtmBuilderTool />;
      case "social-counter": return <SocialCounterTool />;
      case "hashtag-clean": return <HashtagCleanerTool />;
      case "study-checklist": return <StudyChecklistTool />;
      case "email-sig": return <EmailSigTool />;
      case "habit-counter": return <HabitStreakTool />;
      case "read-time-plan": return <ReadingPlannerTool />;

      default:
        return null;
    }
  }

  const pinnedTools = useMemo(
    () => favorites.map((id) => TOOL_CATALOG.find((t) => t.id === id)).filter(Boolean) as typeof TOOL_CATALOG,
    [favorites]
  );

  const recentTools = useMemo(
    () => recents.map((id) => TOOL_CATALOG.find((t) => t.id === id)).filter(Boolean) as typeof TOOL_CATALOG,
    [recents]
  );

  return (
    <FollowGateShell
      headerRight={
        activeTool ? (
          <button
            type="button"
            onClick={() => {
              setActiveToolId(null);
              setDroppedFiles([]);
            }}
            className="inline-flex items-center gap-1.5 rounded-md bg-black px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#ea580c]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>All {TOOL_CATALOG.length} tools</span>
          </button>
        ) : null
      }
    >
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        {!activeTool ? (
          <>
            {/* Editorial Hero + Drop Box */}
            <div className="grid grid-cols-1 gap-8 border-b border-[#ded6c6] pb-9 lg:grid-cols-[1.25fr_1fr] lg:items-center">
              <div className="max-w-xl">
                <h1 className="text-4xl font-extrabold tracking-tight text-black sm:text-5xl sm:leading-[1.06]">
                  {TOOL_CATALOG.length} tools that run in your tab.
                </h1>
                <p className="mt-4 text-base leading-relaxed text-[#433d35]">
                  PDFs, images, text, spreadsheets, math, and developer utilities processed locally in your browser with no sign-up.
                </p>
              </div>

              <label
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  handleUniversalDrop(e.dataTransfer.files);
                }}
                className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed px-6 py-9 text-center transition-colors ${
                  isDragging
                    ? "border-[#ea580c] bg-amber-50"
                    : "border-[#d97706]/70 bg-white hover:border-[#ea580c]"
                }`}
              >
                <UploadCloud className="h-8 w-8 text-[#ea580c]" />
                <p className="mt-2.5 text-base font-bold text-black">
                  Drop a PDF, image, or CSV
                </p>
                <p className="mt-1 text-sm text-[#433d35]">
                  Opens the matching tool automatically (up to 50 MB)
                </p>
                {dropError && <p className="mt-2 text-xs font-semibold text-[#dc2626]">{dropError}</p>}
                <input
                  type="file"
                  multiple
                  accept=".pdf,application/pdf,image/*,.csv,text/csv"
                  onChange={(e) => handleUniversalDrop(e.target.files)}
                  className="hidden"
                />
              </label>
            </div>

            {/* Pinned & Recent Bar */}
            {(pinnedTools.length > 0 || recentTools.length > 0) && (
              <div className="mt-6 flex flex-wrap items-center gap-2 border-b border-[#ded6c6] pb-5 text-xs">
                {pinnedTools.length > 0 && (
                  <>
                    <span className="font-bold text-[#d97706]">Pinned:</span>
                    {pinnedTools.map((t) => (
                      <button
                        key={`fav-${t.id}`}
                        type="button"
                        onClick={() => openTool(t.id)}
                        className="rounded-md border border-[#d97706]/40 bg-amber-50 px-2.5 py-1 font-semibold text-[#b45309] hover:border-[#ea580c]"
                      >
                        {t.name}
                      </button>
                    ))}
                  </>
                )}
                {recentTools.length > 0 && (
                  <>
                    <span className="font-bold text-[#433d35] ml-1">Recent:</span>
                    {recentTools.map((t) => (
                      <button
                        key={`rec-${t.id}`}
                        type="button"
                        onClick={() => openTool(t.id)}
                        className="rounded-md border border-[#ded6c6] bg-white px-2.5 py-1 font-semibold text-black hover:border-[#ea580c]"
                      >
                        {t.name}
                      </button>
                    ))}
                  </>
                )}
              </div>
            )}

            {/* Filter & Search Bar */}
            <div className="mt-7 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap gap-1.5">
                {FILTER_TABS.map((cat) => {
                  const active = category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors ${
                        active
                          ? "border-[#ea580c] bg-[#ea580c] text-white"
                          : "border-[#ded6c6] bg-white text-[#433d35] hover:border-[#d97706] hover:text-black"
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full lg:w-72">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#433d35]" />
                <input
                  ref={searchRef}
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={`Search ${TOOL_CATALOG.length} tools (press /)...`}
                  className="w-full rounded-md border border-[#ded6c6] bg-white py-2 pl-9 pr-3 text-sm text-black placeholder-[#433d35] focus:border-[#ea580c] focus:outline-none"
                />
              </div>
            </div>

            {/* 7 Properly Aligned Sections */}
            <div className="mt-8 space-y-10">
              {TOOL_CATEGORIES.filter((cat) => category === "All" || category === cat).map((cat) => {
                const items = filtered.filter((t) => t.category === cat);
                if (!items.length) return null;
                return (
                  <section key={cat}>
                    <div className="flex items-baseline justify-between border-b-2 border-[#d97706] pb-2">
                      <h2 className="text-xl font-extrabold tracking-tight text-black">
                        {cat}
                      </h2>
                      <span className="text-xs font-semibold text-[#433d35]">
                        {items.length} tools
                      </span>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {items.map((tool) => {
                        const isFav = favorites.includes(tool.id);
                        return (
                          <div
                            key={tool.id}
                            onClick={() => openTool(tool.id)}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                openTool(tool.id);
                              }
                            }}
                            className="tool-cell cursor-pointer p-4 flex flex-col justify-between"
                          >
                            <div>
                              <div className="flex items-start justify-between gap-2">
                                <h3 className="text-sm font-bold text-black">
                                  {tool.name}
                                </h3>
                                <button
                                  type="button"
                                  onClick={(e) => toggleFav(tool.id, e)}
                                  aria-label={isFav ? "Unpin tool" : "Pin tool"}
                                  className={`shrink-0 rounded p-0.5 ${
                                    isFav ? "text-[#d97706]" : "text-[#433d35]/50 hover:text-[#d97706]"
                                  }`}
                                >
                                  <Star className="h-3.5 w-3.5" fill={isFav ? "currentColor" : "none"} />
                                </button>
                              </div>
                              <p className="mt-1.5 text-xs leading-relaxed text-[#433d35]">
                                {tool.desc}
                              </p>
                            </div>
                            <p className="mt-3 text-[11px] font-semibold text-[#b45309]">
                              {tool.formatTag}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                );
              })}

              {filtered.length === 0 && (
                <div className="rounded-lg border border-[#ded6c6] bg-white p-8 text-center">
                  <p className="text-sm font-semibold text-black">
                    No tools matched &ldquo;{search}&rdquo;.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setCategory("All");
                    }}
                    className="mt-3 rounded-md bg-[#ea580c] px-4 py-2 text-xs font-semibold text-white hover:bg-[#c2410c]"
                  >
                    Show all tools
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[270px_1fr]">
            <aside className="hidden lg:block rounded-lg border border-[#ded6c6] bg-white p-3 h-fit max-h-[80vh] overflow-y-auto">
              <p className="px-2 pb-2 text-xs font-bold text-[#433d35]">
                {activeTool.category} tools
              </p>
              <div className="space-y-1">
                {TOOL_CATALOG.filter((t) => t.category === activeTool.category).map((t) => {
                  const active = t.id === activeTool.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => openTool(t.id)}
                      className={`flex w-full items-center rounded-md px-3 py-2 text-left text-xs font-semibold transition-colors ${
                        active
                          ? "bg-[#ea580c] text-white"
                          : "text-[#433d35] hover:bg-[#f4efe4] hover:text-black"
                      }`}
                    >
                      <span className="truncate">{t.name}</span>
                    </button>
                  );
                })}
              </div>
            </aside>

            <section className="rounded-lg border border-[#ded6c6] bg-white p-6">
              <div className="mb-4 lg:hidden">
                <select
                  value={activeTool.id}
                  onChange={(e) => openTool(e.target.value)}
                  className="w-full rounded-md border border-[#ded6c6] bg-[#faf7f0] px-3 py-2.5 text-sm font-semibold text-black"
                >
                  {TOOL_CATALOG.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.category}: {t.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ded6c6] pb-4">
                <div>
                  <h1 className="text-2xl font-extrabold tracking-tight text-black">{activeTool.name}</h1>
                  <p className="mt-1 text-sm text-[#433d35]">{activeTool.desc}</p>
                </div>
                <span className="rounded border border-[#d97706]/30 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-[#b45309]">
                  {activeTool.category}
                </span>
              </div>

              <div className="mt-6">{renderToolBody(activeTool.id)}</div>
            </section>
          </div>
        )}
      </div>
    </FollowGateShell>
  );
}
