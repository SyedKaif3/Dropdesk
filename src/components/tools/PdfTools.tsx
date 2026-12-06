"use client";

import React, { useEffect, useRef, useState } from "react";
import { PDFDocument, degrees, rgb, StandardFonts } from "pdf-lib";
import JSZip from "jszip";
import { Download, FilePlus2, Trash2, ArrowUp, ArrowDown } from "lucide-react";
import { checkFileSize, safeFileName } from "@/lib/security";
import { runWithFollowGate } from "@/lib/exportGate";

function triggerDownload(bytes: Uint8Array | Blob, filename: string, mime = "application/pdf") {
  runWithFollowGate(() => {
    const blob = bytes instanceof Blob ? bytes : new Blob([new Uint8Array(bytes)], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = safeFileName(filename, "dropdesk-output.pdf");
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
}

/* 1. Merge PDFs */
export function PdfMergeTool({ initialFiles }: { initialFiles?: File[] }) {
  const [files, setFiles] = useState<File[]>(() => initialFiles ?? []);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string>("");

  function onAdd(e: React.ChangeEvent<HTMLInputElement>) {
    const picked = Array.from(e.target.files ?? []).filter((f) => f.type === "application/pdf" || f.name.endsWith(".pdf"));
    const tooBig = picked.find((f) => checkFileSize(f));
    if (tooBig) {
      setStatus(checkFileSize(tooBig) ?? "File too large.");
      e.target.value = "";
      return;
    }
    if (picked.length) setFiles((prev) => [...prev, ...picked]);
    e.target.value = "";
  }

  function move(idx: number, dir: -1 | 1) {
    setFiles((prev) => {
      const next = [...prev];
      const target = idx + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  }

  async function handleMerge() {
    if (files.length < 2) return;
    setBusy(true);
    setStatus("Merging locally in browser...");
    try {
      const merged = await PDFDocument.create();
      for (const file of files) {
        const buf = await file.arrayBuffer();
        const doc = await PDFDocument.load(buf);
        const pages = await merged.copyPages(doc, doc.getPageIndices());
        pages.forEach((p) => merged.addPage(p));
      }
      const out = await merged.save();
      triggerDownload(out, "dropdesk-merged.pdf");
      setStatus(`Merged ${files.length} PDFs (${(out.byteLength / 1024).toFixed(1)} KB).`);
    } catch (err) {
      setStatus(`Error: ${err instanceof Error ? err.message : "Failed to merge PDFs"}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-[#e6ddd0] bg-[#faf7f0] px-4 py-8 text-center transition-colors hover:border-[#ea580c]">
        <FilePlus2 className="h-6 w-6 text-[#ea580c]" />
        <span className="mt-2 text-xs font-semibold text-[#181410]">Select 2 or more PDF files</span>
        <span className="mt-0.5 text-[11px] text-[#5c5248]">Processed 100% on your device</span>
        <input type="file" accept=".pdf,application/pdf" multiple onChange={onAdd} className="hidden" />
      </label>

      {files.length > 0 && (
        <ul className="divide-y divide-[#e6ddd0] rounded-lg border border-[#e6ddd0] bg-white">
          {files.map((f, i) => (
            <li key={`${f.name}-${i}`} className="flex items-center justify-between gap-2 px-3 py-2 text-xs">
              <span className="truncate font-medium text-[#181410]">
                {i + 1}. {f.name} <span className="text-[#5c5248]">({(f.size / 1024).toFixed(0)} KB)</span>
              </span>
              <div className="flex items-center gap-1 shrink-0">
                <button type="button" onClick={() => move(i, -1)} aria-label="Move up" className="rounded p-1 text-[#5c5248] hover:bg-[#faf7f0]">
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button type="button" onClick={() => move(i, 1)} aria-label="Move down" className="rounded p-1 text-[#5c5248] hover:bg-[#faf7f0]">
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button type="button" onClick={() => setFiles((p) => p.filter((_, idx) => idx !== i))} aria-label="Remove" className="rounded p-1 text-[#dc2626] hover:bg-red-50">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          disabled={files.length < 2 || busy}
          onClick={handleMerge}
          className="inline-flex items-center gap-2 rounded-lg bg-[#ea580c] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#c2410c] disabled:opacity-40"
        >
          <Download className="h-3.5 w-3.5" />
          <span>{busy ? "Merging..." : "Merge & Download PDF"}</span>
        </button>
        {status && <p className="text-xs font-medium text-[#059669]">{status}</p>}
      </div>
    </div>
  );
}

/* 2. Split / Extract PDF */
export function PdfSplitTool({ initialFiles }: { initialFiles?: File[] }) {
  const [file, setFile] = useState<File | null>(() => initialFiles?.[0] ?? null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [range, setRange] = useState("1");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!file) return;
    file.arrayBuffer().then(async (buf) => {
      try {
        const doc = await PDFDocument.load(buf);
        setPageCount(doc.getPageCount());
        setRange(doc.getPageCount() > 1 ? `1-${doc.getPageCount()}` : "1");
      } catch {
        setStatus("Invalid PDF file.");
      }
    });
  }, [file]);

  function parsePages(input: string, max: number): number[] {
    const out = new Set<number>();
    input.split(",").forEach((part) => {
      const trimmed = part.trim();
      if (!trimmed) return;
      if (trimmed.includes("-")) {
        const [a, b] = trimmed.split("-").map((n) => parseInt(n.trim(), 10));
        if (!isNaN(a) && !isNaN(b)) {
          for (let i = Math.max(1, a); i <= Math.min(max, b); i++) out.add(i - 1);
        }
      } else {
        const n = parseInt(trimmed, 10);
        if (!isNaN(n) && n >= 1 && n <= max) out.add(n - 1);
      }
    });
    return Array.from(out).sort((a, b) => a - b);
  }

  async function extractSinglePdf() {
    if (!file) return;
    setBusy(true);
    try {
      const src = await PDFDocument.load(await file.arrayBuffer());
      const indices = parsePages(range, src.getPageCount());
      if (!indices.length) {
        setStatus("Enter valid page numbers (e.g. 1-3, 5).");
        return;
      }
      const outDoc = await PDFDocument.create();
      const copied = await outDoc.copyPages(src, indices);
      copied.forEach((p) => outDoc.addPage(p));
      const bytes = await outDoc.save();
      triggerDownload(bytes, `extracted-${file.name}`);
      setStatus(`Extracted ${indices.length} page(s) into PDF.`);
    } finally {
      setBusy(false);
    }
  }

  async function splitAllToZip() {
    if (!file) return;
    setBusy(true);
    try {
      const src = await PDFDocument.load(await file.arrayBuffer());
      const zip = new JSZip();
      for (let i = 0; i < src.getPageCount(); i++) {
        const single = await PDFDocument.create();
        const [page] = await single.copyPages(src, [i]);
        single.addPage(page);
        zip.file(`page-${i + 1}.pdf`, await single.save());
      }
      const blob = await zip.generateAsync({ type: "blob" });
      triggerDownload(blob, `split-pages.zip`, "application/zip");
      setStatus(`Split ${src.getPageCount()} pages into split-pages.zip.`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-[#e6ddd0] bg-[#faf7f0] px-4 py-7 text-center transition-colors hover:border-[#ea580c]">
        <span className="text-xs font-semibold text-[#181410]">
          {file ? `${file.name} (${pageCount} pages)` : "Choose a PDF file to split or extract"}
        </span>
        <input
          type="file"
          accept=".pdf,application/pdf"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          className="hidden"
        />
      </label>

      {file && pageCount > 0 && (
        <div className="space-y-3 rounded-lg border border-[#e6ddd0] bg-[#faf7f0] p-4">
          <label className="block text-xs font-semibold text-[#181410]">
            Pages to extract (e.g. 1-3, 5):
            <input
              type="text"
              value={range}
              onChange={(e) => setRange(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#e6ddd0] bg-white px-3 py-2 font-mono text-xs text-[#181410] focus:border-[#ea580c] focus:outline-none"
            />
          </label>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={extractSinglePdf}
              className="rounded-lg bg-[#ea580c] px-4 py-2 text-xs font-semibold text-white hover:bg-[#c2410c]"
            >
              Extract Selected to PDF
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={splitAllToZip}
              className="rounded-lg border border-[#e6ddd0] bg-white px-4 py-2 text-xs font-semibold text-[#181410] hover:border-[#ea580c]"
            >
              Split Every Page (.zip)
            </button>
          </div>
        </div>
      )}

      {status && <p className="text-xs font-medium text-[#059669]">{status}</p>}
    </div>
  );
}

/* 3. Images -> PDF */
export function ImagesToPdfTool({ initialFiles }: { initialFiles?: File[] }) {
  const [files, setFiles] = useState<File[]>(() => initialFiles ?? []);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function convert() {
    if (!files.length) return;
    setBusy(true);
    try {
      const pdf = await PDFDocument.create();
      for (const file of files) {
        const bytes = await file.arrayBuffer();
        const isPng = file.type === "image/png" || file.name.toLowerCase().endsWith(".png");
        let img;
        if (isPng) {
          img = await pdf.embedPng(bytes);
        } else if (file.type === "image/jpeg" || /\.(jpg|jpeg)$/i.test(file.name)) {
          img = await pdf.embedJpg(bytes);
        } else {
          // Convert WebP/other via canvas to PNG
          const bmp = await createImageBitmap(file);
          const canvas = document.createElement("canvas");
          canvas.width = bmp.width;
          canvas.height = bmp.height;
          canvas.getContext("2d")?.drawImage(bmp, 0, 0);
          const pngBlob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/png"));
          if (!pngBlob) continue;
          img = await pdf.embedPng(await pngBlob.arrayBuffer());
        }
        const page = pdf.addPage([img.width, img.height]);
        page.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
      }
      const out = await pdf.save();
      triggerDownload(out, "dropdesk-images.pdf");
      setStatus(`Created PDF with ${files.length} page(s).`);
    } catch (err) {
      setStatus(`Error: ${err instanceof Error ? err.message : "Failed to build PDF"}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-[#e6ddd0] bg-[#faf7f0] px-4 py-7 text-center transition-colors hover:border-[#ea580c]">
        <span className="text-xs font-semibold text-[#181410]">
          Select PNG, JPG, or WebP images ({files.length} selected)
        </span>
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => setFiles(Array.from(e.target.files ?? []))}
          className="hidden"
        />
      </label>

      <div className="flex items-center justify-between">
        <button
          type="button"
          disabled={!files.length || busy}
          onClick={convert}
          className="rounded-lg bg-[#ea580c] px-4 py-2 text-xs font-semibold text-white hover:bg-[#c2410c] disabled:opacity-40"
        >
          {busy ? "Building PDF..." : "Convert & Download PDF"}
        </button>
        {status && <p className="text-xs font-medium text-[#059669]">{status}</p>}
      </div>
    </div>
  );
}

/* 4. Sign / Stamp PDF */
export function PdfSignTool({ initialFiles }: { initialFiles?: File[] }) {
  const [file, setFile] = useState<File | null>(() => initialFiles?.[0] ?? null);
  const [sigText, setSigText] = useState("Signed by NINJA");
  const [pageNum, setPageNum] = useState(1);
  const [status, setStatus] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);

  function startDraw(e: React.PointerEvent<HTMLCanvasElement>) {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx || !canvasRef.current) return;
    drawingRef.current = true;
    const r = canvasRef.current.getBoundingClientRect();
    ctx.beginPath();
    ctx.moveTo(e.clientX - r.left, e.clientY - r.top);
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#181410";
  }

  function moveDraw(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext("2d");
    if (!ctx) return;
    const r = canvasRef.current.getBoundingClientRect();
    ctx.lineTo(e.clientX - r.left, e.clientY - r.top);
    ctx.stroke();
  }

  function clearCanvas() {
    const c = canvasRef.current;
    if (c) c.getContext("2d")?.clearRect(0, 0, c.width, c.height);
  }

  async function applyStamp() {
    if (!file) return;
    try {
      const doc = await PDFDocument.load(await file.arrayBuffer());
      const pages = doc.getPages();
      const target = pages[Math.min(Math.max(1, pageNum), pages.length) - 1];
      const font = await doc.embedFont(StandardFonts.HelveticaBold);

      const c = canvasRef.current;
      let hasDrawing = false;
      if (c) {
        const data = c.getContext("2d")?.getImageData(0, 0, c.width, c.height).data;
        hasDrawing = Boolean(data && data.some((v, idx) => idx % 4 === 3 && v > 0));
      }

      if (hasDrawing && c) {
        const pngBlob = await new Promise<Blob | null>((res) => c.toBlob(res, "image/png"));
        if (pngBlob) {
          const png = await doc.embedPng(await pngBlob.arrayBuffer());
          target.drawImage(png, { x: target.getWidth() - 210, y: 36, width: 170, height: 68 });
        }
      } else if (sigText.trim()) {
        target.drawText(sigText.trim(), {
          x: target.getWidth() - 220,
          y: 48,
          size: 14,
          font,
          color: rgb(0.04, 0.07, 0.13),
        });
      }

      const out = await doc.save();
      triggerDownload(out, `signed-${file.name}`);
      setStatus(`Stamped page ${Math.min(Math.max(1, pageNum), pages.length)} and downloaded.`);
    } catch (err) {
      setStatus(`Error: ${err instanceof Error ? err.message : "Could not sign PDF"}`);
    }
  }

  return (
    <div className="space-y-4">
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-[#e6ddd0] bg-[#faf7f0] px-4 py-6 text-center hover:border-[#ea580c]">
        <span className="text-xs font-semibold text-[#181410]">
          {file ? file.name : "Select a PDF to sign or stamp"}
        </span>
        <input type="file" accept=".pdf,application/pdf" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="hidden" />
      </label>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <div className="flex items-center justify-between text-xs font-semibold text-[#181410]">
            <span>Draw Signature</span>
            <button type="button" onClick={clearCanvas} className="text-[#ea580c] hover:underline">
              Clear
            </button>
          </div>
          <canvas
            ref={canvasRef}
            width={280}
            height={100}
            onPointerDown={startDraw}
            onPointerMove={moveDraw}
            onPointerUp={() => {
              drawingRef.current = false;
            }}
            onPointerLeave={() => {
              drawingRef.current = false;
            }}
            className="mt-1.5 w-full touch-none rounded-lg border border-[#e6ddd0] bg-white cursor-crosshair"
          />
        </div>

        <div className="space-y-2.5">
          <label className="block text-xs font-semibold text-[#181410]">
            Or Text Stamp:
            <input
              type="text"
              value={sigText}
              onChange={(e) => setSigText(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#e6ddd0] bg-white px-3 py-2 text-xs"
            />
          </label>
          <label className="block text-xs font-semibold text-[#181410]">
            Target Page #:
            <input
              type="number"
              min={1}
              value={pageNum}
              onChange={(e) => setPageNum(Number(e.target.value) || 1)}
              className="mt-1 w-full rounded-lg border border-[#e6ddd0] bg-white px-3 py-2 text-xs"
            />
          </label>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <button
          type="button"
          disabled={!file}
          onClick={applyStamp}
          className="rounded-lg bg-[#ea580c] px-4 py-2 text-xs font-semibold text-white hover:bg-[#c2410c] disabled:opacity-40"
        >
          Sign &amp; Download PDF
        </button>
        {status && <p className="text-xs font-medium text-[#059669]">{status}</p>}
      </div>
    </div>
  );
}

/* 5. Rotate & Watermark PDF */
export function PdfRotateWatermarkTool({ initialFiles }: { initialFiles?: File[] }) {
  const [file, setFile] = useState<File | null>(() => initialFiles?.[0] ?? null);
  const [angle, setAngle] = useState<90 | 180 | 270 | 0>(90);
  const [watermark, setWatermark] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function processPdf() {
    if (!file) return;
    setBusy(true);
    try {
      const doc = await PDFDocument.load(await file.arrayBuffer());
      const font = await doc.embedFont(StandardFonts.HelveticaBold);
      const pages = doc.getPages();

      pages.forEach((page) => {
        if (angle !== 0) {
          const current = page.getRotation().angle;
          page.setRotation(degrees((current + angle) % 360));
        }
        if (watermark.trim()) {
          const { width, height } = page.getSize();
          page.drawText(watermark.trim(), {
            x: width * 0.2,
            y: height * 0.5,
            size: 36,
            font,
            color: rgb(0.45, 0.48, 0.55),
            opacity: 0.25,
            rotate: degrees(30),
          });
        }
      });

      const out = await doc.save();
      triggerDownload(out, `updated-${file.name}`);
      setStatus(`Updated ${pages.length} page(s) and downloaded.`);
    } catch (err) {
      setStatus(`Error: ${err instanceof Error ? err.message : "Failed to update PDF"}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-[#e6ddd0] bg-[#faf7f0] px-4 py-6 text-center hover:border-[#ea580c]">
        <span className="text-xs font-semibold text-[#181410]">
          {file ? file.name : "Choose a PDF to rotate or watermark"}
        </span>
        <input type="file" accept=".pdf,application/pdf" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="hidden" />
      </label>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="block text-xs font-semibold text-[#181410]">
          Rotate All Pages:
          <select
            value={angle}
            onChange={(e) => setAngle(Number(e.target.value) as 90 | 180 | 270 | 0)}
            className="mt-1 w-full rounded-lg border border-[#e6ddd0] bg-white px-3 py-2 text-xs"
          >
            <option value={90}>90° Clockwise</option>
            <option value={180}>180° Flip</option>
            <option value={270}>270° Counter-clockwise</option>
            <option value={0}>No rotation (watermark only)</option>
          </select>
        </label>

        <label className="block text-xs font-semibold text-[#181410]">
          Optional Watermark Text:
          <input
            type="text"
            value={watermark}
            onChange={(e) => setWatermark(e.target.value)}
            placeholder="e.g. DRAFT or CONFIDENTIAL"
            className="mt-1 w-full rounded-lg border border-[#e6ddd0] bg-white px-3 py-2 text-xs"
          />
        </label>
      </div>

      <div className="flex items-center justify-between">
        <button
          type="button"
          disabled={!file || busy}
          onClick={processPdf}
          className="rounded-lg bg-[#ea580c] px-4 py-2 text-xs font-semibold text-white hover:bg-[#c2410c] disabled:opacity-40"
        >
          {busy ? "Processing..." : "Apply & Download PDF"}
        </button>
        {status && <p className="text-xs font-medium text-[#059669]">{status}</p>}
      </div>
    </div>
  );
}

/* 6. Compress & Optimize PDF */
export function PdfCompressTool({ initialFiles }: { initialFiles?: File[] }) {
  const [file, setFile] = useState<File | null>(() => initialFiles?.[0] ?? null);
  const [stripMeta, setStripMeta] = useState(true);
  const [result, setResult] = useState<{ bytes: Uint8Array; origKb: number; outKb: number } | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function optimizePdf() {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const srcBytes = await file.arrayBuffer();
      const doc = await PDFDocument.load(srcBytes, { ignoreEncryption: true });
      if (stripMeta) {
        doc.setTitle("");
        doc.setAuthor("");
        doc.setSubject("");
        doc.setKeywords([]);
        doc.setProducer("DropDesk");
        doc.setCreator("DropDesk");
      }
      const out = await doc.save({ useObjectStreams: true, addDefaultPage: false });
      setResult({
        bytes: out,
        origKb: file.size / 1024,
        outKb: out.byteLength / 1024,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not process this PDF.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-[#e6ddd0] bg-[#faf7f0] px-4 py-7 text-center hover:border-[#ea580c]">
        <span className="text-sm font-semibold text-[#181410]">
          {file ? `${file.name} (${(file.size / 1024).toFixed(1)} KB)` : "Choose a PDF to optimize and strip metadata"}
        </span>
        <input
          type="file"
          accept=".pdf,application/pdf"
          onChange={(e) => {
            setResult(null);
            setFile(e.target.files?.[0] ?? null);
          }}
          className="hidden"
        />
      </label>

      <label className="flex items-center gap-2 text-xs font-semibold text-[#181410]">
        <input type="checkbox" checked={stripMeta} onChange={(e) => setStripMeta(e.target.checked)} />
        <span>Strip author, title &amp; editor metadata</span>
      </label>

      <button
        type="button"
        disabled={!file || busy}
        onClick={optimizePdf}
        className="rounded-lg bg-[#ea580c] px-4 py-2 text-xs font-semibold text-white hover:bg-[#c2410c] disabled:opacity-40"
      >
        {busy ? "Optimizing..." : "Optimize PDF"}
      </button>

      {error && <p className="text-xs font-semibold text-[#dc2626]">{error}</p>}

      {result && file && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#e6ddd0] bg-[#faf7f0] p-4 text-xs">
          <div>
            <p className="font-bold text-[#181410]">
              {result.origKb.toFixed(1)} KB &rarr; {result.outKb.toFixed(1)} KB
            </p>
            <p className="text-[#059669] font-semibold">
              {result.outKb < result.origKb
                ? `Reduced by ${Math.max(1, Math.round((1 - result.outKb / result.origKb) * 100))}%`
                : "Re-packed with object streams and clean metadata"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => triggerDownload(result.bytes, `optimized-${file.name}`)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#ea580c] px-3.5 py-2 font-semibold text-white hover:bg-[#c2410c]"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download PDF</span>
          </button>
        </div>
      )}
    </div>
  );
}

/* 7. Text / Notes to PDF */
export function TextToPdfTool() {
  const [title, setTitle] = useState("Study Notes");
  const [body, setBody] = useState(
    "Write or paste your notes, assignment, or essay here.\n\nEach paragraph wraps automatically onto clean A4 PDF pages right in your browser."
  );
  const [status, setStatus] = useState("");

  async function buildPdf() {
    const doc = await PDFDocument.create();
    const font = await doc.embedFont(StandardFonts.Helvetica);
    const bold = await doc.embedFont(StandardFonts.HelveticaBold);
    const pageW = 595;
    const pageH = 842;
    const margin = 52;
    const maxW = pageW - margin * 2;
    const lineH = 17;

    let page = doc.addPage([pageW, pageH]);
    let y = pageH - margin;

    if (title.trim()) {
      page.drawText(title.trim(), { x: margin, y, size: 18, font: bold, color: rgb(0, 0, 0) });
      y -= 28;
    }

    const paragraphs = body.split("\n");
    for (const para of paragraphs) {
      if (!para.trim()) {
        y -= lineH * 0.7;
        continue;
      }
      const words = para.split(/\s+/);
      let line = "";
      for (const word of words) {
        const test = line ? `${line} ${word}` : word;
        if (font.widthOfTextAtSize(test, 11.5) > maxW && line) {
          if (y < margin + lineH) {
            page = doc.addPage([pageW, pageH]);
            y = pageH - margin;
          }
          page.drawText(line, { x: margin, y, size: 11.5, font, color: rgb(0.1, 0.1, 0.1) });
          y -= lineH;
          line = word;
        } else {
          line = test;
        }
      }
      if (line) {
        if (y < margin + lineH) {
          page = doc.addPage([pageW, pageH]);
          y = pageH - margin;
        }
        page.drawText(line, { x: margin, y, size: 11.5, font, color: rgb(0.1, 0.1, 0.1) });
        y -= lineH;
      }
    }

    const bytes = await doc.save();
    setStatus(`Built ${doc.getPageCount()}-page A4 PDF (${(bytes.byteLength / 1024).toFixed(1)} KB).`);
    triggerDownload(bytes, `${title.trim() || "notes"}.pdf`);
  }

  return (
    <div className="space-y-4">
      <label className="block text-xs font-semibold text-[#181410]">
        Document Title
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="mt-1 w-full rounded-lg border border-[#e6ddd0] bg-white px-3 py-2 text-sm"
        />
      </label>
      <textarea
        rows={8}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        className="w-full rounded-lg border border-[#e6ddd0] bg-[#faf7f0] p-3 text-sm leading-relaxed text-[#181410] focus:border-[#ea580c] focus:bg-white focus:outline-none"
      />
      <div className="flex items-center justify-between">
        <button
          type="button"
          disabled={!body.trim()}
          onClick={buildPdf}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#ea580c] px-4 py-2 text-xs font-semibold text-white hover:bg-[#c2410c] disabled:opacity-40"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Export A4 PDF</span>
        </button>
        {status && <p className="text-xs font-medium text-[#059669]">{status}</p>}
      </div>
    </div>
  );
}

/* 8. Remove PDF Pages */
export function PdfRemovePagesTool({ initialFiles }: { initialFiles?: File[] }) {
  const [file, setFile] = useState<File | null>(() => initialFiles?.[0] ?? null);
  const [removeInput, setRemoveInput] = useState("1");
  const [status, setStatus] = useState("");

  async function removeAndSave() {
    if (!file) return;
    const doc = await PDFDocument.load(await file.arrayBuffer());
    const toRemove = new Set(
      removeInput
        .split(",")
        .map((n) => parseInt(n.trim(), 10) - 1)
        .filter((n) => !isNaN(n) && n >= 0 && n < doc.getPageCount())
    );
    const keep = doc.getPageIndices().filter((i) => !toRemove.has(i));
    if (!keep.length) {
      setStatus("Cannot remove all pages.");
      return;
    }
    const outDoc = await PDFDocument.create();
    const copied = await outDoc.copyPages(doc, keep);
    copied.forEach((p) => outDoc.addPage(p));
    triggerDownload(await outDoc.save(), `trimmed-${file.name}`);
    setStatus(`Removed ${toRemove.size} page(s); ${keep.length} remaining.`);
  }

  return (
    <div className="space-y-4">
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-[#e6ddd0] bg-[#faf7f0] px-4 py-6 text-center hover:border-[#ea580c]">
        <span className="text-sm font-semibold text-[#181410]">{file ? file.name : "Choose a PDF"}</span>
        <input type="file" accept=".pdf,application/pdf" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="hidden" />
      </label>
      <label className="block text-xs font-semibold text-[#181410]">
        Page numbers to remove (comma-separated, e.g. 1, 3):
        <input type="text" value={removeInput} onChange={(e) => setRemoveInput(e.target.value)} className="mt-1 w-full rounded-md border border-[#e6ddd0] bg-white px-3 py-2 text-sm" />
      </label>
      <div className="flex items-center justify-between">
        <button type="button" disabled={!file} onClick={removeAndSave} className="rounded-md bg-[#ea580c] px-4 py-2 text-xs font-semibold text-white disabled:opacity-40">Remove &amp; Download</button>
        {status && <p className="text-xs font-medium text-[#059669]">{status}</p>}
      </div>
    </div>
  );
}

/* 9. Add PDF Page Numbers */
export function PdfPageNumbersTool({ initialFiles }: { initialFiles?: File[] }) {
  const [file, setFile] = useState<File | null>(() => initialFiles?.[0] ?? null);
  const [status, setStatus] = useState("");

  async function addNumbers() {
    if (!file) return;
    const doc = await PDFDocument.load(await file.arrayBuffer());
    const font = await doc.embedFont(StandardFonts.Helvetica);
    const pages = doc.getPages();
    pages.forEach((p, idx) => {
      const { width } = p.getSize();
      p.drawText(`${idx + 1} / ${pages.length}`, {
        x: width / 2 - 14,
        y: 22,
        size: 10,
        font,
        color: rgb(0.25, 0.25, 0.25),
      });
    });
    triggerDownload(await doc.save(), `numbered-${file.name}`);
    setStatus(`Added page numbers to ${pages.length} page(s).`);
  }

  return (
    <div className="space-y-4">
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-[#e6ddd0] bg-[#faf7f0] px-4 py-6 text-center hover:border-[#ea580c]">
        <span className="text-sm font-semibold text-[#181410]">{file ? file.name : "Choose a PDF to number"}</span>
        <input type="file" accept=".pdf,application/pdf" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="hidden" />
      </label>
      <div className="flex items-center justify-between">
        <button type="button" disabled={!file} onClick={addNumbers} className="rounded-md bg-[#ea580c] px-4 py-2 text-xs font-semibold text-white disabled:opacity-40">Add Numbers &amp; Download</button>
        {status && <p className="text-xs font-medium text-[#059669]">{status}</p>}
      </div>
    </div>
  );
}

/* 10. PDF Metadata Inspector */
export function PdfMetadataTool({ initialFiles }: { initialFiles?: File[] }) {
  const [file, setFile] = useState<File | null>(() => initialFiles?.[0] ?? null);
  const [info, setInfo] = useState<Record<string, string> | null>(null);

  useEffect(() => {
    if (!file) return;
    file.arrayBuffer().then(async (buf) => {
      try {
        const doc = await PDFDocument.load(buf, { ignoreEncryption: true });
        const p0 = doc.getPages()[0]?.getSize();
        setInfo({
          Pages: String(doc.getPageCount()),
          "First Page Size": p0 ? `${Math.round(p0.width)} × ${Math.round(p0.height)} pt` : "—",
          Title: doc.getTitle() || "—",
          Author: doc.getAuthor() || "—",
          Creator: doc.getCreator() || "—",
          Producer: doc.getProducer() || "—",
        });
      } catch {
        setInfo({ Error: "Could not read PDF metadata" });
      }
    });
  }, [file]);

  return (
    <div className="space-y-4">
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-[#e6ddd0] bg-[#faf7f0] px-4 py-6 text-center hover:border-[#ea580c]">
        <span className="text-sm font-semibold text-[#181410]">{file ? file.name : "Choose a PDF to inspect"}</span>
        <input type="file" accept=".pdf,application/pdf" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="hidden" />
      </label>
      {info && (
        <dl className="grid grid-cols-2 gap-3 rounded-lg border border-[#e6ddd0] bg-[#faf7f0] p-4 text-xs">
          {Object.entries(info).map(([k, v]) => (
            <div key={k}><dt className="font-semibold text-[#5c5248]">{k}</dt><dd className="mt-0.5 font-bold text-[#181410]">{v}</dd></div>
          ))}
        </dl>
      )}
    </div>
  );
}
