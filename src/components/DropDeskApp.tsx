"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  Braces,
  Crop,
  EyeOff,
  FileImage,
  FilePlus2,
  FileSpreadsheet,
  FileText,
  GitCompare,
  Hash,
  Image as ImageIcon,
  KeyRound,
  LockKeyhole,
  PenTool,
  Pilcrow,
  QrCode,
  RotateCw,
  Scissors,
  Search,
  ShieldAlert,
  Stamp,
  UploadCloud,
  Zap,
} from "lucide-react";
import { FollowGateShell } from "@/components/FollowGateShell";
import { checkFileSize } from "@/lib/security";
import {
  ImagesToPdfTool,
  PdfMergeTool,
  PdfRotateWatermarkTool,
  PdfSignTool,
  PdfSplitTool,
} from "@/components/tools/PdfTools";
import {
  ExifStripperTool,
  ImageCompressTool,
  ImageResizeTool,
  ImageRotateFlipTool,
  QrStudioTool,
} from "@/components/tools/ImageTools";
import {
  CsvViewerTool,
  DiffCheckerTool,
  MarkdownTool,
  WordCounterTool,
} from "@/components/tools/TextDataTools";
import {
  HashBase64Tool,
  JsonTool,
  JwtTool,
  PasswordGenTool,
} from "@/components/tools/DevTools";

type ToolCategory = "PDF" | "Images" | "Text & Data" | "Developer";

type ToolId =
  | "pdf-merge"
  | "pdf-split"
  | "pdf-rotate"
  | "images-to-pdf"
  | "pdf-sign"
  | "img-compress"
  | "img-resize"
  | "img-rotate"
  | "exif-strip"
  | "qr-studio"
  | "word-counter"
  | "markdown-editor"
  | "diff-checker"
  | "csv-viewer"
  | "json-format"
  | "jwt-decode"
  | "hash-b64"
  | "pass-gen";

interface DeskTool {
  id: ToolId;
  name: string;
  category: ToolCategory;
  desc: string;
  formatTag: string;
  icon: React.ComponentType<{ className?: string }>;
}

const TOOLS: DeskTool[] = [
  {
    id: "pdf-merge",
    name: "Merge PDFs",
    category: "PDF",
    desc: "Combine multiple PDFs in custom order.",
    formatTag: "PDF",
    icon: FilePlus2,
  },
  {
    id: "pdf-split",
    name: "Split & Extract PDF",
    category: "PDF",
    desc: "Extract specific pages or split all pages into a ZIP.",
    formatTag: "PDF / ZIP",
    icon: Scissors,
  },
  {
    id: "pdf-rotate",
    name: "Rotate & Watermark PDF",
    category: "PDF",
    desc: "Fix sideways pages and add optional diagonal watermarks.",
    formatTag: "PDF",
    icon: Stamp,
  },
  {
    id: "images-to-pdf",
    name: "Images to PDF",
    category: "PDF",
    desc: "Pack PNG, JPG, or WebP images into a single PDF.",
    formatTag: "IMG → PDF",
    icon: FileImage,
  },
  {
    id: "pdf-sign",
    name: "Sign & Stamp PDF",
    category: "PDF",
    desc: "Draw a signature or place a text stamp on any page.",
    formatTag: "PDF",
    icon: PenTool,
  },
  {
    id: "img-compress",
    name: "Compress & Convert",
    category: "Images",
    desc: "Convert PNG, JPG, and WebP with live preview and quality slider.",
    formatTag: "WebP / JPG / PNG",
    icon: ImageIcon,
  },
  {
    id: "img-resize",
    name: "Resize & Crop",
    category: "Images",
    desc: "Crop to X banner, square, 16:9, 9:16, or custom px with preview.",
    formatTag: "PNG",
    icon: Crop,
  },
  {
    id: "img-rotate",
    name: "Rotate & Flip Image",
    category: "Images",
    desc: "Rotate 90°, 180°, 270° or flip horizontally/vertically live.",
    formatTag: "PNG",
    icon: RotateCw,
  },
  {
    id: "exif-strip",
    name: "EXIF Stripper",
    category: "Images",
    desc: "Remove GPS coordinates and camera info from photos.",
    formatTag: "Clean JPG",
    icon: EyeOff,
  },
  {
    id: "qr-studio",
    name: "QR Generator",
    category: "Images",
    desc: "Create direct PNG or SVG QR codes with custom colors.",
    formatTag: "PNG / SVG",
    icon: QrCode,
  },
  {
    id: "word-counter",
    name: "Word Counter & Case",
    category: "Text & Data",
    desc: "Count words, characters, sentences, read time, and change case.",
    formatTag: "Text",
    icon: Pilcrow,
  },
  {
    id: "markdown-editor",
    name: "Markdown Editor",
    category: "Text & Data",
    desc: "Write Markdown with live preview and export to .md or .html.",
    formatTag: "MD / HTML",
    icon: FileText,
  },
  {
    id: "diff-checker",
    name: "Diff Checker",
    category: "Text & Data",
    desc: "Compare two drafts or code snippets line-by-line.",
    formatTag: "Diff",
    icon: GitCompare,
  },
  {
    id: "csv-viewer",
    name: "CSV Viewer & JSON",
    category: "Text & Data",
    desc: "Inspect CSV files as a clean table and export to JSON.",
    formatTag: "CSV → JSON",
    icon: FileSpreadsheet,
  },
  {
    id: "json-format",
    name: "JSON Formatter",
    category: "Developer",
    desc: "Format, validate, and minify JSON.",
    formatTag: "JSON",
    icon: Braces,
  },
  {
    id: "jwt-decode",
    name: "JWT Decoder",
    category: "Developer",
    desc: "Inspect JWT header and payload locally.",
    formatTag: "JWT",
    icon: ShieldAlert,
  },
  {
    id: "hash-b64",
    name: "SHA-256 & Base64",
    category: "Developer",
    desc: "Generate SHA-256 hashes and encode or decode Base64.",
    formatTag: "Crypto",
    icon: Hash,
  },
  {
    id: "pass-gen",
    name: "Password Generator",
    category: "Developer",
    desc: "Create random passwords using browser crypto.",
    formatTag: "Offline",
    icon: KeyRound,
  },
];

const CATEGORIES: ("All" | ToolCategory)[] = ["All", "PDF", "Images", "Text & Data", "Developer"];

export function DropDeskApp() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<"All" | ToolCategory>("All");
  const [activeToolId, setActiveToolId] = useState<ToolId | null>(null);
  const [droppedFiles, setDroppedFiles] = useState<File[]>([]);
  const [dropError, setDropError] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return TOOLS.filter((t) => {
      if (category !== "All" && t.category !== category) return false;
      if (!q) return true;
      return `${t.name} ${t.category} ${t.desc} ${t.formatTag}`.toLowerCase().includes(q);
    });
  }, [search, category]);

  const activeTool = TOOLS.find((t) => t.id === activeToolId) ?? null;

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
      setActiveToolId(list.length > 1 ? "pdf-merge" : "pdf-split");
    } else if (first.type.startsWith("image/")) {
      setActiveToolId(list.length > 1 ? "images-to-pdf" : "img-compress");
    } else if (first.name.toLowerCase().endsWith(".csv") || first.type === "text/csv") {
      setActiveToolId("csv-viewer");
    }
  }

  function renderToolBody(id: ToolId) {
    switch (id) {
      case "pdf-merge":
        return <PdfMergeTool initialFiles={droppedFiles} />;
      case "pdf-split":
        return <PdfSplitTool initialFiles={droppedFiles} />;
      case "pdf-rotate":
        return <PdfRotateWatermarkTool initialFiles={droppedFiles} />;
      case "images-to-pdf":
        return <ImagesToPdfTool initialFiles={droppedFiles} />;
      case "pdf-sign":
        return <PdfSignTool initialFiles={droppedFiles} />;
      case "img-compress":
        return <ImageCompressTool initialFiles={droppedFiles} />;
      case "img-resize":
        return <ImageResizeTool initialFiles={droppedFiles} />;
      case "img-rotate":
        return <ImageRotateFlipTool initialFiles={droppedFiles} />;
      case "exif-strip":
        return <ExifStripperTool initialFiles={droppedFiles} />;
      case "qr-studio":
        return <QrStudioTool />;
      case "word-counter":
        return <WordCounterTool />;
      case "markdown-editor":
        return <MarkdownTool />;
      case "diff-checker":
        return <DiffCheckerTool />;
      case "csv-viewer":
        return <CsvViewerTool initialFiles={droppedFiles} />;
      case "json-format":
        return <JsonTool />;
      case "jwt-decode":
        return <JwtTool />;
      case "hash-b64":
        return <HashBase64Tool />;
      case "pass-gen":
        return <PasswordGenTool />;
    }
  }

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
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#181410] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#ea580c]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>All Tools</span>
          </button>
        ) : null
      }
    >
      <div className="mx-auto max-w-6xl px-4 py-9 sm:px-6">
        {!activeTool ? (
          <>
            {/* Hero + Dropzone */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.25fr_1fr] lg:items-center">
              <div>
                <h1 className="text-3xl font-extrabold tracking-tight text-[#181410] sm:text-5xl sm:leading-[1.08]">
                  Fast file, study &amp; dev tools in your browser.
                </h1>
                <p className="mt-3.5 max-w-xl text-base leading-relaxed text-[#5c5248]">
                  Merge, rotate, or sign PDFs, edit images with live previews, count essay words, compare drafts, inspect CSVs, and format JSON without signing in.
                </p>

                <div className="mt-5 grid grid-cols-3 gap-3 max-w-md">
                  <div className="rounded-lg border border-[#e6ddd0] bg-white px-3.5 py-2.5">
                    <p className="text-lg font-extrabold text-[#d97706]">{TOOLS.length}</p>
                    <p className="text-xs font-medium text-[#5c5248]">Browser Tools</p>
                  </div>
                  <div className="rounded-lg border border-[#e6ddd0] bg-white px-3.5 py-2.5">
                    <p className="text-lg font-extrabold text-[#181410]">0</p>
                    <p className="text-xs font-medium text-[#5c5248]">Server Uploads</p>
                  </div>
                  <div className="rounded-lg border border-[#e6ddd0] bg-white px-3.5 py-2.5">
                    <p className="text-lg font-extrabold text-[#ea580c]">Free</p>
                    <p className="text-xs font-medium text-[#5c5248]">No Sign-up</p>
                  </div>
                </div>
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
                className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
                  isDragging
                    ? "border-[#ea580c] bg-[#ea580c]/5"
                    : "border-[#e6ddd0] bg-white hover:border-[#ea580c]"
                }`}
              >
                <UploadCloud className="h-8 w-8 text-[#ea580c]" />
                <p className="mt-3 text-sm font-bold text-[#181410]">
                  Drop a PDF, image, or CSV here
                </p>
                <p className="mt-1 text-xs text-[#5c5248]">
                  Opens the matching tool automatically (max 50 MB)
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

            {/* Category Tabs & Search */}
            <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => {
                  const active = category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`rounded-lg border px-3.5 py-2 text-sm font-semibold transition-colors ${
                        active
                          ? "border-[#181410] bg-[#181410] text-white"
                          : "border-[#e6ddd0] bg-white text-[#5c5248] hover:border-[#ea580c] hover:text-[#181410]"
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full sm:w-80">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5c5248]" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search 18 tools..."
                  className="w-full rounded-lg border border-[#e6ddd0] bg-white py-2.5 pl-10 pr-3 text-sm text-[#181410] placeholder-[#5c5248] focus:border-[#ea580c] focus:outline-none"
                />
              </div>
            </div>

            {/* 3-Column Tool Cards */}
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((tool) => {
                const Icon = tool.icon;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => {
                      setDroppedFiles([]);
                      setActiveToolId(tool.id);
                    }}
                    className="kit-card flex flex-col p-5 text-left"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#d97706]/30 bg-amber-50 text-[#b45309]">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="rounded border border-[#e6ddd0] bg-[#faf7f0] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#5c5248]">
                        {tool.category}
                      </span>
                    </div>

                    <h2 className="mt-4 text-base font-bold text-[#181410]">{tool.name}</h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#5c5248]">{tool.desc}</p>

                    <div className="mt-auto pt-4 flex items-center justify-between border-t border-[#e6ddd0]/70 text-xs font-semibold">
                      <span className="text-[#5c5248]">{tool.formatTag}</span>
                      <span className="text-[#ea580c]">Open &rarr;</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Structured Info Band */}
            <section className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="rounded-xl border border-[#e6ddd0] bg-white p-5">
                <div className="flex items-center gap-2.5 text-sm font-bold text-[#181410]">
                  <LockKeyhole className="h-4 w-4 text-[#059669]" />
                  <span>Private by Default</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[#5c5248]">
                  PDFs, photos, and tokens stay in your browser memory. Nothing is uploaded to external storage.
                </p>
              </div>
              <div className="rounded-xl border border-[#e6ddd0] bg-white p-5">
                <div className="flex items-center gap-2.5 text-sm font-bold text-[#181410]">
                  <Zap className="h-4 w-4 text-[#ea580c]" />
                  <span>Built for Students &amp; Devs</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[#5c5248]">
                  Handle lecture PDFs, essay word counts, CSV lab data, image resizing, and JWT checks in one tab.
                </p>
              </div>
              <div className="rounded-xl border border-[#e6ddd0] bg-white p-5">
                <div className="flex items-center gap-2.5 text-sm font-bold text-[#181410]">
                  <FileText className="h-4 w-4 text-[#181410]" />
                  <span>No Account Walls</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[#5c5248]">
                  No Google sign-in prompts, daily credit counters, or forced watermarks on exported files.
                </p>
              </div>
            </section>
          </>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[260px_1fr]">
            <aside className="hidden lg:block rounded-xl border border-[#e6ddd0] bg-white p-3.5 h-fit">
              <p className="px-2 pb-2 text-xs font-bold uppercase tracking-wider text-[#5c5248]">
                All Tools
              </p>
              <div className="space-y-1">
                {TOOLS.map((t) => {
                  const Icon = t.icon;
                  const active = t.id === activeTool.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setDroppedFiles([]);
                        setActiveToolId(t.id);
                      }}
                      className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-semibold transition-colors ${
                        active
                          ? "bg-[#ea580c] text-white"
                          : "text-[#5c5248] hover:bg-[#faf7f0] hover:text-[#181410]"
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{t.name}</span>
                    </button>
                  );
                })}
              </div>
            </aside>

            <section className="rounded-xl border border-[#e6ddd0] bg-white p-6">
              {/* Mobile tool switcher */}
              <div className="mb-4 lg:hidden">
                <select
                  value={activeTool.id}
                  onChange={(e) => {
                    setDroppedFiles([]);
                    setActiveToolId(e.target.value as ToolId);
                  }}
                  className="w-full rounded-lg border border-[#e6ddd0] bg-[#faf7f0] px-3 py-2.5 text-sm font-semibold text-[#181410]"
                >
                  {TOOLS.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.category}: {t.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e6ddd0] pb-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#e6ddd0] bg-[#faf7f0] text-[#ea580c]">
                    <FileText className="h-5 w-5" />
                  </span>
                  <div>
                    <h1 className="text-xl font-bold text-[#181410]">{activeTool.name}</h1>
                    <p className="text-sm text-[#5c5248]">{activeTool.desc}</p>
                  </div>
                </div>
                <span className="rounded border border-[#059669]/30 bg-[#059669]/10 px-2.5 py-1 text-xs font-semibold text-[#059669]">
                  Local only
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
