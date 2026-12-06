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
  PenTool,
  Pilcrow,
  QrCode,
  RotateCw,
  Scissors,
  Search,
  ShieldAlert,
  Stamp,
  UploadCloud,
} from "lucide-react";
import { FollowGateShell } from "@/components/FollowGateShell";
import { checkFileSize } from "@/lib/security";
import {
  ImagesToPdfTool,
  PdfCompressTool,
  PdfMergeTool,
  PdfRotateWatermarkTool,
  PdfSignTool,
  PdfSplitTool,
  TextToPdfTool,
} from "@/components/tools/PdfTools";
import {
  ExifStripperTool,
  ImageBlurTool,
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
  | "pdf-compress"
  | "pdf-rotate"
  | "images-to-pdf"
  | "text-to-pdf"
  | "pdf-sign"
  | "img-compress"
  | "img-resize"
  | "img-rotate"
  | "img-blur"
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
    name: "Split & extract PDF",
    category: "PDF",
    desc: "Extract page ranges or split every page into a ZIP.",
    formatTag: "PDF, ZIP",
    icon: Scissors,
  },
  {
    id: "pdf-compress",
    name: "Compress & clean PDF",
    category: "PDF",
    desc: "Optimize PDF streams and strip editor metadata.",
    formatTag: "PDF",
    icon: FileText,
  },
  {
    id: "pdf-rotate",
    name: "Rotate & watermark PDF",
    category: "PDF",
    desc: "Fix sideways pages and add diagonal watermarks.",
    formatTag: "PDF",
    icon: Stamp,
  },
  {
    id: "images-to-pdf",
    name: "Images to PDF",
    category: "PDF",
    desc: "Pack PNG, JPG, or WebP images into one PDF.",
    formatTag: "Image to PDF",
    icon: FileImage,
  },
  {
    id: "text-to-pdf",
    name: "Notes to PDF",
    category: "PDF",
    desc: "Turn plain text or essays into a clean A4 PDF.",
    formatTag: "Text to PDF",
    icon: FileText,
  },
  {
    id: "pdf-sign",
    name: "Sign & stamp PDF",
    category: "PDF",
    desc: "Draw a signature or place a text stamp on any page.",
    formatTag: "PDF",
    icon: PenTool,
  },
  {
    id: "img-compress",
    name: "Compress & convert",
    category: "Images",
    desc: "Convert PNG, JPG, and WebP with a live preview and quality slider.",
    formatTag: "WebP, JPG, PNG",
    icon: ImageIcon,
  },
  {
    id: "img-resize",
    name: "Resize & crop",
    category: "Images",
    desc: "Crop to X banner, square, 16:9, 9:16, or custom dimensions.",
    formatTag: "PNG",
    icon: Crop,
  },
  {
    id: "img-rotate",
    name: "Rotate & flip image",
    category: "Images",
    desc: "Rotate 90°, 180°, 270° or flip horizontally and vertically.",
    formatTag: "PNG",
    icon: RotateCw,
  },
  {
    id: "img-blur",
    name: "Blur & redact screenshot",
    category: "Images",
    desc: "Drag boxes over emails, numbers, or faces to blur or blackout.",
    formatTag: "PNG",
    icon: EyeOff,
  },
  {
    id: "exif-strip",
    name: "EXIF stripper",
    category: "Images",
    desc: "Remove GPS coordinates and camera metadata from photos.",
    formatTag: "Clean JPG",
    icon: EyeOff,
  },
  {
    id: "qr-studio",
    name: "QR generator",
    category: "Images",
    desc: "Create PNG or SVG QR codes with custom colors.",
    formatTag: "PNG, SVG",
    icon: QrCode,
  },
  {
    id: "word-counter",
    name: "Word counter & case",
    category: "Text & Data",
    desc: "Count words, characters, sentences, reading time, and switch case.",
    formatTag: "Plain text",
    icon: Pilcrow,
  },
  {
    id: "markdown-editor",
    name: "Markdown editor",
    category: "Text & Data",
    desc: "Write Markdown with live preview and export to MD or HTML.",
    formatTag: "MD, HTML",
    icon: FileText,
  },
  {
    id: "diff-checker",
    name: "Diff checker",
    category: "Text & Data",
    desc: "Compare two drafts or code snippets line by line.",
    formatTag: "Text diff",
    icon: GitCompare,
  },
  {
    id: "csv-viewer",
    name: "CSV viewer & JSON",
    category: "Text & Data",
    desc: "Inspect CSV files as a table and export to JSON.",
    formatTag: "CSV to JSON",
    icon: FileSpreadsheet,
  },
  {
    id: "json-format",
    name: "JSON formatter",
    category: "Developer",
    desc: "Format, validate, and minify JSON.",
    formatTag: "JSON",
    icon: Braces,
  },
  {
    id: "jwt-decode",
    name: "JWT decoder",
    category: "Developer",
    desc: "Inspect JWT header and payload locally.",
    formatTag: "JWT",
    icon: ShieldAlert,
  },
  {
    id: "hash-b64",
    name: "SHA-256 & Base64",
    category: "Developer",
    desc: "Compute SHA-256 hashes and encode or decode Base64.",
    formatTag: "Web Crypto",
    icon: Hash,
  },
  {
    id: "pass-gen",
    name: "Password generator",
    category: "Developer",
    desc: "Generate random passwords using browser crypto.",
    formatTag: "Offline",
    icon: KeyRound,
  },
];

const CATEGORIES: ToolCategory[] = ["PDF", "Images", "Text & Data", "Developer"];
const FILTER_TABS: ("All" | ToolCategory)[] = ["All", ...CATEGORIES];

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

  function selectTool(nextId: ToolId) {
    const nextTool = TOOLS.find((t) => t.id === nextId);
    if (activeTool && nextTool && activeTool.category !== nextTool.category) {
      setDroppedFiles([]);
    }
    setActiveToolId(nextId);
  }

  function renderToolBody(id: ToolId) {
    switch (id) {
      case "pdf-merge":
        return <PdfMergeTool initialFiles={droppedFiles} />;
      case "pdf-split":
        return <PdfSplitTool initialFiles={droppedFiles} />;
      case "pdf-compress":
        return <PdfCompressTool initialFiles={droppedFiles} />;
      case "pdf-rotate":
        return <PdfRotateWatermarkTool initialFiles={droppedFiles} />;
      case "images-to-pdf":
        return <ImagesToPdfTool initialFiles={droppedFiles} />;
      case "text-to-pdf":
        return <TextToPdfTool />;
      case "pdf-sign":
        return <PdfSignTool initialFiles={droppedFiles} />;
      case "img-compress":
        return <ImageCompressTool initialFiles={droppedFiles} />;
      case "img-resize":
        return <ImageResizeTool initialFiles={droppedFiles} />;
      case "img-rotate":
        return <ImageRotateFlipTool initialFiles={droppedFiles} />;
      case "img-blur":
        return <ImageBlurTool initialFiles={droppedFiles} />;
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
            className="inline-flex items-center gap-1.5 rounded-md bg-black px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#ea580c]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to index</span>
          </button>
        ) : null
      }
    >
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        {!activeTool ? (
          <>
            {/* Editorial Hero + Signature Drop Box */}
            <div className="grid grid-cols-1 gap-8 border-b border-[#e5dec9] pb-10 lg:grid-cols-[1.2fr_1fr] lg:items-center">
              <div className="max-w-xl">
                <h1 className="text-4xl font-extrabold tracking-tight text-black sm:text-5xl sm:leading-[1.06]">
                  Tools that run in your tab.
                </h1>
                <p className="mt-4 text-base leading-relaxed text-[#5c5248]">
                  Edit PDFs, compress or crop images, strip photo metadata, count essay words, compare drafts, and inspect CSV or JSON files locally without creating an account.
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
                className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed px-6 py-10 text-center transition-colors ${
                  isDragging
                    ? "border-[#ea580c] bg-amber-50"
                    : "border-[#d97706]/60 bg-[#faf7f0] hover:border-[#ea580c]"
                }`}
              >
                <UploadCloud className="h-8 w-8 text-[#ea580c]" />
                <p className="mt-3 text-base font-bold text-black">
                  Drop a PDF, image, or CSV
                </p>
                <p className="mt-1 text-sm text-[#5c5248]">
                  Opens the matching tool right away (up to 50 MB)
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
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap gap-1.5">
                {FILTER_TABS.map((cat) => {
                  const active = category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`rounded-md border px-3.5 py-2 text-sm font-semibold transition-colors ${
                        active
                          ? "border-[#ea580c] bg-[#ea580c] text-white"
                          : "border-[#e5dec9] bg-white text-[#5c5248] hover:border-[#d97706] hover:text-black"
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
                  placeholder="Find a tool..."
                  className="w-full rounded-md border border-[#e5dec9] bg-white py-2 pl-10 pr-3 text-sm text-black placeholder-[#5c5248] focus:border-[#ea580c] focus:outline-none"
                />
              </div>
            </div>

            {/* Grouped Hairline Tool Index (Distinct from identical SaaS card grids) */}
            <div className="mt-8 space-y-10">
              {CATEGORIES.filter((cat) => category === "All" || category === cat).map((cat) => {
                const items = filtered.filter((t) => t.category === cat);
                if (!items.length) return null;
                return (
                  <section key={cat}>
                    <div className="flex items-baseline justify-between border-b-2 border-[#d97706] pb-2">
                      <h2 className="text-xl font-extrabold tracking-tight text-black">
                        {cat}
                      </h2>
                      <span className="text-xs font-semibold text-[#5c5248]">
                        {items.length} {items.length === 1 ? "tool" : "tools"}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 md:gap-x-8">
                      {items.map((tool) => {
                        const Icon = tool.icon;
                        return (
                          <button
                            key={tool.id}
                            type="button"
                            onClick={() => {
                              setDroppedFiles([]);
                              setActiveToolId(tool.id);
                            }}
                            className="tool-row group flex items-start gap-4 px-2 py-4 text-left"
                          >
                            <Icon className="mt-0.5 h-5 w-5 shrink-0 text-[#d97706] group-hover:text-[#ea580c]" />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-baseline justify-between gap-2">
                                <span className="text-base font-bold text-black group-hover:text-[#ea580c]">
                                  {tool.name}
                                </span>
                                <span className="shrink-0 text-xs font-medium text-[#5c5248]">
                                  {tool.formatTag}
                                </span>
                              </div>
                              <p className="mt-1 text-sm leading-relaxed text-[#5c5248]">
                                {tool.desc}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </section>
                );
              })}

              {filtered.length === 0 && (
                <div className="rounded-lg border border-[#e5dec9] bg-[#faf7f0] p-8 text-center">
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
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[260px_1fr]">
            <aside className="hidden lg:block rounded-lg border border-[#e5dec9] bg-[#faf7f0] p-3 h-fit">
              <p className="px-2 pb-2 text-xs font-bold text-[#5c5248]">
                Switch tool
              </p>
              <div className="space-y-1">
                {TOOLS.map((t) => {
                  const Icon = t.icon;
                  const active = t.id === activeTool.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => selectTool(t.id)}
                      className={`flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm font-semibold transition-colors ${
                        active
                          ? "bg-[#ea580c] text-white"
                          : "text-[#5c5248] hover:bg-white hover:text-black"
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{t.name}</span>
                    </button>
                  );
                })}
              </div>
            </aside>

            <section className="rounded-lg border border-[#e5dec9] bg-white p-6">
              {/* Mobile tool switcher */}
              <div className="mb-4 lg:hidden">
                <select
                  value={activeTool.id}
                  onChange={(e) => selectTool(e.target.value as ToolId)}
                  className="w-full rounded-md border border-[#e5dec9] bg-[#faf7f0] px-3 py-2.5 text-sm font-semibold text-black"
                >
                  {TOOLS.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.category}: {t.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e5dec9] pb-4">
                <div>
                  <h1 className="text-2xl font-extrabold tracking-tight text-black">{activeTool.name}</h1>
                  <p className="mt-1 text-sm text-[#5c5248]">{activeTool.desc}</p>
                </div>
                <span className="rounded border border-[#d97706]/30 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-[#b45309]">
                  Runs in browser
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
