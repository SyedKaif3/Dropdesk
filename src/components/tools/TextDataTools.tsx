"use client";

import React, { useMemo, useState } from "react";
import { ArrowLeftRight, Check, Copy, Download } from "lucide-react";
import { runWithFollowGate } from "@/lib/exportGate";
import { safeFileName } from "@/lib/security";

function downloadText(content: string, filename: string, mime = "text/plain") {
  runWithFollowGate(() => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = safeFileName(filename, "dropdesk-export.txt");
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
}

function CopyAction({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(value);
        setCopied(true);
        setTimeout(() => setCopied(false), 1200);
      }}
      className="inline-flex items-center gap-1.5 rounded-lg border border-[#e6ddd0] bg-white px-3 py-2 text-xs font-semibold text-[#181410] hover:border-[#ea580c]"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-[#059669]" /> : <Copy className="h-3.5 w-3.5" />}
      <span>{copied ? "Copied" : label}</span>
    </button>
  );
}

/* 1. Word Counter & Case Converter */
export function WordCounterTool() {
  const [text, setText] = useState(
    "Paste your essay, notes, or assignment here to count words, characters, sentences, and reading time."
  );

  const stats = useMemo(() => {
    const trimmed = text.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    const chars = text.length;
    const charsNoSpaces = text.replace(/\s/g, "").length;
    const sentences = trimmed ? trimmed.split(/[.!?]+/).filter((s) => s.trim()).length : 0;
    const paragraphs = trimmed ? trimmed.split(/\n\s*\n/).filter((p) => p.trim()).length : 0;
    const readMins = Math.max(1, Math.ceil(words / 200));
    return { words, chars, charsNoSpaces, sentences, paragraphs, readMins };
  }, [text]);

  function toTitleCase(str: string) {
    return str.replace(/\w\S*/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {[
          ["Words", stats.words],
          ["Characters", stats.chars],
          ["No Spaces", stats.charsNoSpaces],
          ["Sentences", stats.sentences],
          ["Paragraphs", stats.paragraphs],
          ["Read Time", `${stats.readMins} min`],
        ].map(([label, val]) => (
          <div key={label as string} className="rounded-lg border border-[#e6ddd0] bg-[#faf7f0] p-2.5 text-center">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#5c5248]">{label}</p>
            <p className="mt-0.5 text-sm font-extrabold text-[#181410]">{val}</p>
          </div>
        ))}
      </div>

      <textarea
        rows={7}
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="w-full rounded-lg border border-[#e6ddd0] bg-[#faf7f0] p-3 text-xs leading-relaxed text-[#181410] focus:border-[#ea580c] focus:bg-white focus:outline-none"
      />

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setText((t) => t.toUpperCase())} className="rounded-lg border border-[#e6ddd0] bg-white px-3 py-1.5 text-xs font-semibold hover:border-[#ea580c]">
          UPPERCASE
        </button>
        <button type="button" onClick={() => setText((t) => t.toLowerCase())} className="rounded-lg border border-[#e6ddd0] bg-white px-3 py-1.5 text-xs font-semibold hover:border-[#ea580c]">
          lowercase
        </button>
        <button type="button" onClick={() => setText((t) => toTitleCase(t))} className="rounded-lg border border-[#e6ddd0] bg-white px-3 py-1.5 text-xs font-semibold hover:border-[#ea580c]">
          Title Case
        </button>
        <button type="button" onClick={() => setText("")} className="rounded-lg border border-[#e6ddd0] bg-white px-3 py-1.5 text-xs font-semibold text-[#dc2626] hover:border-[#dc2626]">
          Clear
        </button>
      </div>
    </div>
  );
}

/* 2. Markdown Editor & Live Safe React Preview (no dangerouslySetInnerHTML) */
function renderInlineTokens(text: string): React.ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
  return tokens.map((tok, i) => {
    if (tok.startsWith("**") && tok.endsWith("**") && tok.length > 4) {
      return <strong key={i}>{tok.slice(2, -2)}</strong>;
    }
    if (tok.startsWith("*") && tok.endsWith("*") && tok.length > 2) {
      return <em key={i}>{tok.slice(1, -1)}</em>;
    }
    if (tok.startsWith("`") && tok.endsWith("`") && tok.length > 2) {
      return (
        <code key={i} className="rounded bg-[#e2e8f0] px-1 py-0.5 font-mono text-[11px]">
          {tok.slice(1, -1)}
        </code>
      );
    }
    return tok;
  });
}

function escapeHtml(str: string) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function markdownToExportHtml(md: string) {
  return escapeHtml(md)
    .split("\n")
    .map((line) => {
      if (line.startsWith("### ")) return `<h3>${line.slice(4)}</h3>`;
      if (line.startsWith("## ")) return `<h2>${line.slice(3)}</h2>`;
      if (line.startsWith("# ")) return `<h1>${line.slice(2)}</h1>`;
      if (line.startsWith("- ")) return `<li>${line.slice(2)}</li>`;
      if (!line.trim()) return `<br/>`;
      return `<p>${line
        .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
        .replace(/\*(.+?)\*/g, "<em>$1</em>")
        .replace(/`(.+?)`/g, "<code>$1</code>")}</p>`;
    })
    .join("");
}

export function MarkdownTool() {
  const [md, setMd] = useState(
    "# Lecture Notes\n\n## Key Points\n- **Client-side** tools run in your browser\n- Supports `inline code` and *italics*\n\nWrite Markdown on the left and preview it live on the right."
  );

  const lines = useMemo(() => md.split("\n"), [md]);

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <textarea
          rows={11}
          value={md}
          onChange={(e) => setMd(e.target.value)}
          className="w-full rounded-lg border border-[#e6ddd0] bg-[#faf7f0] p-3 font-mono text-xs text-[#181410] focus:border-[#ea580c] focus:bg-white focus:outline-none"
        />
        <div className="h-64 md:h-auto overflow-y-auto rounded-lg border border-[#e6ddd0] bg-white p-4 text-xs leading-relaxed text-[#181410]">
          {lines.map((line, idx) => {
            if (line.startsWith("### ")) {
              return <h3 key={idx} className="text-sm font-bold mt-3 mb-1">{renderInlineTokens(line.slice(4))}</h3>;
            }
            if (line.startsWith("## ")) {
              return <h2 key={idx} className="text-base font-bold mt-4 mb-1">{renderInlineTokens(line.slice(3))}</h2>;
            }
            if (line.startsWith("# ")) {
              return <h1 key={idx} className="text-lg font-extrabold mt-2 mb-2">{renderInlineTokens(line.slice(2))}</h1>;
            }
            if (line.startsWith("- ")) {
              return <li key={idx} className="ml-4 list-disc">{renderInlineTokens(line.slice(2))}</li>;
            }
            if (!line.trim()) return <br key={idx} />;
            return <p key={idx} className="mb-1.5">{renderInlineTokens(line)}</p>;
          })}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => downloadText(md, "notes.md", "text/markdown")}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#ea580c] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#c2410c]"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Download .md</span>
        </button>
        <button
          type="button"
          onClick={() =>
            downloadText(
              `<!doctype html><html><head><meta charset="utf-8"><title>Notes</title></head><body style="font-family:sans-serif;max-width:720px;margin:2rem auto">${markdownToExportHtml(md)}</body></html>`,
              "notes.html",
              "text/html"
            )
          }
          className="rounded-lg border border-[#e6ddd0] bg-white px-3.5 py-2 text-xs font-semibold text-[#181410] hover:border-[#ea580c]"
        >
          Export .html
        </button>
        <CopyAction label="Copy Markdown" value={md} />
        <CopyAction label="Copy HTML" value={markdownToExportHtml(md)} />
      </div>
    </div>
  );
}

/* 3. Line Diff Checker */
export function DiffCheckerTool() {
  const [left, setLeft] = useState("Line 1: Introduction\nLine 2: Draft paragraph\nLine 3: Conclusion");
  const [right, setRight] = useState("Line 1: Introduction\nLine 2: Final edited paragraph\nLine 3: Conclusion\nLine 4: References");

  const diffRows = useMemo(() => {
    const a = left.split("\n");
    const b = right.split("\n");
    const max = Math.max(a.length, b.length);
    const rows: { line: number; type: "same" | "changed" | "added" | "removed"; aText: string; bText: string }[] = [];
    for (let i = 0; i < max; i++) {
      const aLine = a[i];
      const bLine = b[i];
      if (aLine === bLine) rows.push({ line: i + 1, type: "same", aText: aLine ?? "", bText: bLine ?? "" });
      else if (aLine === undefined) rows.push({ line: i + 1, type: "added", aText: "", bText: bLine });
      else if (bLine === undefined) rows.push({ line: i + 1, type: "removed", aText: aLine, bText: "" });
      else rows.push({ line: i + 1, type: "changed", aText: aLine, bText: bLine });
    }
    return rows;
  }, [left, right]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setLeft(right);
            setRight(left);
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#e6ddd0] bg-white px-3 py-1.5 text-xs font-semibold text-[#181410] hover:border-[#ea580c]"
        >
          <ArrowLeftRight className="h-3.5 w-3.5" />
          <span>Swap</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setLeft("");
            setRight("");
          }}
          className="rounded-lg border border-[#e6ddd0] bg-white px-3 py-1.5 text-xs font-semibold text-[#dc2626] hover:border-[#dc2626]"
        >
          Clear both
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <label className="block text-xs font-semibold text-[#181410]">
          Original Text:
          <textarea
            rows={5}
            value={left}
            onChange={(e) => setLeft(e.target.value)}
            className="mt-1 w-full rounded-lg border border-[#e6ddd0] bg-[#faf7f0] p-2.5 font-mono text-xs focus:border-[#ea580c] focus:bg-white focus:outline-none"
          />
        </label>
        <label className="block text-xs font-semibold text-[#181410]">
          Modified Text:
          <textarea
            rows={5}
            value={right}
            onChange={(e) => setRight(e.target.value)}
            className="mt-1 w-full rounded-lg border border-[#e6ddd0] bg-[#faf7f0] p-2.5 font-mono text-xs focus:border-[#ea580c] focus:bg-white focus:outline-none"
          />
        </label>
      </div>

      <div className="overflow-x-auto rounded-lg border border-[#e6ddd0]">
        <table className="w-full text-left font-mono text-[11px] border-collapse">
          <tbody className="divide-y divide-[#e6ddd0]">
            {diffRows.map((r) => (
              <tr
                key={r.line}
                className={
                  r.type === "added"
                    ? "bg-emerald-50"
                    : r.type === "removed"
                    ? "bg-red-50"
                    : r.type === "changed"
                    ? "bg-amber-50"
                    : "bg-white"
                }
              >
                <td className="w-8 px-2 py-1.5 text-[#5c5248] border-r border-[#e6ddd0]">{r.line}</td>
                <td className="w-1/2 px-2.5 py-1.5 text-[#181410] border-r border-[#e6ddd0]">{r.aText}</td>
                <td className="w-1/2 px-2.5 py-1.5 text-[#181410]">{r.bText}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* 4. CSV Table Viewer & JSON Converter */
function parseCsvRows(raw: string): string[][] {
  return raw
    .trim()
    .split(/\r?\n/)
    .filter((line) => line.trim())
    .map((line) => {
      const cells: string[] = [];
      let cur = "";
      let inQuotes = false;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"') inQuotes = !inQuotes;
        else if (ch === "," && !inQuotes) {
          cells.push(cur.trim());
          cur = "";
        } else {
          cur += ch;
        }
      }
      cells.push(cur.trim());
      return cells;
    });
}

export function CsvViewerTool({ initialFiles }: { initialFiles?: File[] }) {
  const [csv, setCsv] = useState("Name,Subject,Score,Grade\nAli,Physics,92,A\nSara,Calculus,88,B+\nZain,CS,96,A+");

  React.useEffect(() => {
    const f = initialFiles?.[0];
    if (f && (f.name.endsWith(".csv") || f.type === "text/csv")) {
      f.text().then(setCsv).catch(() => {});
    }
  }, [initialFiles]);

  const rows = useMemo(() => parseCsvRows(csv), [csv]);
  const headers = rows[0] ?? [];
  const body = rows.slice(1);

  function exportJson() {
    const json = body.map((r) =>
      Object.fromEntries(headers.map((h, i) => [h || `col_${i + 1}`, r[i] ?? ""]))
    );
    downloadText(JSON.stringify(json, null, 2), "dropdesk-data.json", "application/json");
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="cursor-pointer rounded-lg border border-[#e6ddd0] bg-[#faf7f0] px-3 py-1.5 text-xs font-semibold text-[#181410] hover:border-[#ea580c]">
          <span>Load .csv file</span>
          <input
            type="file"
            accept=".csv,text/csv"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) f.text().then(setCsv);
            }}
            className="hidden"
          />
        </label>
        <div className="flex items-center gap-3 text-xs text-[#5c5248]">
          <span>{body.length} rows &bull; {headers.length} columns</span>
          <button
            type="button"
            disabled={!body.length}
            onClick={exportJson}
            className="rounded-lg bg-[#ea580c] px-3 py-1.5 font-semibold text-white hover:bg-[#c2410c] disabled:opacity-40"
          >
            Export JSON
          </button>
        </div>
      </div>

      <textarea
        rows={4}
        value={csv}
        onChange={(e) => setCsv(e.target.value)}
        className="w-full rounded-lg border border-[#e6ddd0] bg-[#faf7f0] p-2.5 font-mono text-xs focus:border-[#ea580c] focus:bg-white focus:outline-none"
      />

      {headers.length > 0 && (
        <div className="overflow-x-auto rounded-lg border border-[#e6ddd0]">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-[#faf7f0] border-b border-[#e6ddd0]">
              <tr>
                {headers.map((h, i) => (
                  <th key={i} className="px-3 py-2 font-bold text-[#181410]">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e6ddd0]">
              {body.map((row, rIdx) => (
                <tr key={rIdx} className="bg-white">
                  {headers.map((_, cIdx) => (
                    <td key={cIdx} className="px-3 py-2 text-[#5c5248]">
                      {row[cIdx] ?? ""}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
