"use client";

import React, { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import JSZip from "jszip";
import { Download } from "lucide-react";
import { runWithFollowGate } from "@/lib/exportGate";
import { safeFileName } from "@/lib/security";

function saveBlob(blob: Blob, filename: string) {
  runWithFollowGate(() => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = safeFileName(filename, "dropdesk-image.png");
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
}

async function createSampleImageFile(): Promise<File> {
  const c = document.createElement("canvas");
  c.width = 960;
  c.height = 540;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#faf7f0";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(60, 60, 840, 420);
    ctx.strokeStyle = "#d97706";
    ctx.lineWidth = 4;
    ctx.strokeRect(60, 60, 840, 420);
    ctx.fillStyle = "#ea580c";
    ctx.fillRect(100, 110, 220, 42);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText("Sample Screenshot", 118, 138);
    ctx.fillStyle = "#181410";
    ctx.font = "bold 28px sans-serif";
    ctx.fillText("Email: private.user@example.com", 100, 220);
    ctx.fillText("Order ID: #DD-9042-881", 100, 275);
    ctx.fillStyle = "#5c5248";
    ctx.font = "20px sans-serif";
    ctx.fillText("Drag to blur sensitive text or test compression & crop.", 100, 345);
  }
  const blob = await new Promise<Blob>((res) => c.toBlob((b) => res(b!), "image/png"));
  return new File([blob], "sample-screenshot.png", { type: "image/png" });
}

/* 5. Image Compressor & Converter with Live Preview */
export function ImageCompressTool({ initialFiles }: { initialFiles?: File[] }) {
  const [file, setFile] = useState<File | null>(() => initialFiles?.[0] ?? null);
  const [format, setFormat] = useState<"image/webp" | "image/jpeg" | "image/png">("image/webp");
  const [quality, setQuality] = useState(0.82);
  const [result, setResult] = useState<{ blob: Blob; url: string; w: number; h: number } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!file) return;
    let active = true;
    createImageBitmap(file)
      .then((bmp) => {
        const c = document.createElement("canvas");
        c.width = bmp.width;
        c.height = bmp.height;
        c.getContext("2d")?.drawImage(bmp, 0, 0);
        c.toBlob(
          (blob) => {
            if (!blob || !active) return;
            setError("");
            setResult((prev) => {
              if (prev) URL.revokeObjectURL(prev.url);
              return { blob, url: URL.createObjectURL(blob), w: bmp.width, h: bmp.height };
            });
          },
          format,
          quality
        );
      })
      .catch(() => {
        if (active) setError("Could not decode image file.");
      });
    return () => {
      active = false;
    };
  }, [file, format, quality]);

  const ext = format === "image/webp" ? "webp" : format === "image/jpeg" ? "jpg" : "png";

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <label className="flex-1 flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-[#e6ddd0] bg-[#faf7f0] px-4 py-6 text-center hover:border-[#ea580c]">
          <span className="text-sm font-semibold text-[#181410]">
            {file ? `${file.name} (${(file.size / 1024).toFixed(1)} KB)` : "Drop or pick an image (PNG, JPG, WebP)"}
          </span>
          <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="hidden" />
        </label>
        <button
          type="button"
          onClick={() => createSampleImageFile().then(setFile)}
          className="rounded-lg border border-[#e6ddd0] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#181410] hover:border-[#ea580c]"
        >
          Try sample
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block text-sm font-semibold text-[#181410]">
          Output Format
          <select
            value={format}
            onChange={(e) => setFormat(e.target.value as "image/webp" | "image/jpeg" | "image/png")}
            className="mt-1.5 w-full rounded-lg border border-[#e6ddd0] bg-white px-3 py-2.5 text-sm"
          >
            <option value="image/webp">WebP (Smallest)</option>
            <option value="image/jpeg">JPEG</option>
            <option value="image/png">PNG (Lossless)</option>
          </select>
        </label>

        <label className="block text-sm font-semibold text-[#181410]">
          Quality ({Math.round(quality * 100)}%)
          <input
            type="range"
            min={0.1}
            max={1}
            step={0.05}
            value={quality}
            onChange={(e) => setQuality(Number(e.target.value))}
            className="mt-3.5 w-full accent-[#ea580c]"
          />
        </label>
      </div>

      {error && <p className="text-sm font-medium text-[#dc2626]">{error}</p>}

      {result && file && (
        <div className="space-y-4 rounded-xl border border-[#e6ddd0] bg-[#faf7f0] p-4">
          <div className="flex justify-center rounded-lg border border-[#e6ddd0] bg-white p-3">
            <img src={result.url} alt="Compressed preview" className="max-h-72 w-auto rounded object-contain" />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
            <div>
              <p className="font-bold text-[#181410]">
                {result.w} &times; {result.h} px &bull; {(result.blob.size / 1024).toFixed(1)} KB
              </p>
              <p className="text-xs font-semibold text-[#059669]">
                {result.blob.size < file.size
                  ? `Saved ${Math.round((1 - result.blob.size / file.size) * 100)}% compared to original (${(file.size / 1024).toFixed(1)} KB)`
                  : "Converted cleanly"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => saveBlob(result.blob, `dropdesk-compressed.${ext}`)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#ea580c] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#c2410c]"
            >
              <Download className="h-4 w-4" />
              <span>Download .{ext}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* 6. Social Resize & Crop with Live Canvas Preview */
export function ImageResizeTool({ initialFiles }: { initialFiles?: File[] }) {
  const [file, setFile] = useState<File | null>(() => initialFiles?.[0] ?? null);
  const [width, setWidth] = useState(1500);
  const [height, setHeight] = useState(500);
  const [status, setStatus] = useState("");
  const previewRef = useRef<HTMLCanvasElement>(null);

  const PRESETS = [
    { label: "X Header (1500×500)", w: 1500, h: 500 },
    { label: "Square (1080×1080)", w: 1080, h: 1080 },
    { label: "HD 16:9 (1920×1080)", w: 1920, h: 1080 },
    { label: "Reel 9:16 (1080×1920)", w: 1080, h: 1920 },
  ];

  useEffect(() => {
    if (!file || !previewRef.current) return;
    let active = true;
    createImageBitmap(file)
      .then((bmp) => {
        if (!active || !previewRef.current) return;
        const c = previewRef.current;
        const maxPreview = 420;
        const ratio = Math.min(maxPreview / width, maxPreview / height, 1);
        c.width = Math.max(40, Math.round(width * ratio));
        c.height = Math.max(40, Math.round(height * ratio));
        const ctx = c.getContext("2d");
        if (!ctx) return;

        const scale = Math.max(c.width / bmp.width, c.height / bmp.height);
        const dw = bmp.width * scale;
        const dh = bmp.height * scale;
        ctx.clearRect(0, 0, c.width, c.height);
        ctx.drawImage(bmp, (c.width - dw) / 2, (c.height - dh) / 2, dw, dh);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [file, width, height]);

  async function exportResized() {
    if (!file) return;
    const bmp = await createImageBitmap(file);
    const c = document.createElement("canvas");
    c.width = width;
    c.height = height;
    const ctx = c.getContext("2d");
    if (!ctx) return;

    const scale = Math.max(width / bmp.width, height / bmp.height);
    const dw = bmp.width * scale;
    const dh = bmp.height * scale;
    ctx.drawImage(bmp, (width - dw) / 2, (height - dh) / 2, dw, dh);

    c.toBlob((blob) => {
      if (!blob) return;
      saveBlob(blob, `dropdesk-${width}x${height}.png`);
      setStatus(`Exported ${width}×${height}px PNG.`);
    }, "image/png");
  }

  return (
    <div className="space-y-5">
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-[#e6ddd0] bg-[#faf7f0] px-4 py-6 text-center hover:border-[#ea580c]">
        <span className="text-sm font-semibold text-[#181410]">
          {file ? file.name : "Select an image to resize & crop"}
        </span>
        <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="hidden" />
      </label>

      <div className="flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => {
              setWidth(p.w);
              setHeight(p.h);
            }}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
              width === p.w && height === p.h
                ? "border-[#ea580c] bg-[#ea580c] text-white"
                : "border-[#e6ddd0] bg-white text-[#5c5248] hover:border-[#ea580c]"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <label className="text-sm font-semibold text-[#181410]">
          Width (px)
          <input type="number" min={16} value={width} onChange={(e) => setWidth(Number(e.target.value) || 100)} className="mt-1.5 w-full rounded-lg border border-[#e6ddd0] bg-white px-3 py-2 text-sm" />
        </label>
        <label className="text-sm font-semibold text-[#181410]">
          Height (px)
          <input type="number" min={16} value={height} onChange={(e) => setHeight(Number(e.target.value) || 100)} className="mt-1.5 w-full rounded-lg border border-[#e6ddd0] bg-white px-3 py-2 text-sm" />
        </label>
      </div>

      {file && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-[#e6ddd0] bg-[#faf7f0] p-4">
          <p className="mb-2 text-xs font-semibold text-[#5c5248]">
            Live Crop Preview ({width} &times; {height} px)
          </p>
          <canvas ref={previewRef} className="max-h-72 rounded border border-[#e6ddd0] bg-white shadow-xs" />
        </div>
      )}

      <div className="flex items-center justify-between">
        <button
          type="button"
          disabled={!file}
          onClick={exportResized}
          className="rounded-lg bg-[#ea580c] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#c2410c] disabled:opacity-40"
        >
          Crop &amp; Download PNG
        </button>
        {status && <p className="text-sm font-medium text-[#059669]">{status}</p>}
      </div>
    </div>
  );
}

/* 7. EXIF & Metadata Stripper with Preview */
export function ExifStripperTool({ initialFiles }: { initialFiles?: File[] }) {
  const [file, setFile] = useState<File | null>(() => initialFiles?.[0] ?? null);
  const [status, setStatus] = useState("");
  const previewRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!file || !previewRef.current) return;
    let active = true;
    createImageBitmap(file)
      .then((bmp) => {
        if (!active || !previewRef.current) return;
        const c = previewRef.current;
        const scale = Math.min(420 / bmp.width, 260 / bmp.height, 1);
        c.width = Math.max(40, Math.round(bmp.width * scale));
        c.height = Math.max(40, Math.round(bmp.height * scale));
        c.getContext("2d")?.drawImage(bmp, 0, 0, c.width, c.height);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [file]);

  async function stripAndDownload() {
    if (!file) return;
    const bmp = await createImageBitmap(file);
    const c = document.createElement("canvas");
    c.width = bmp.width;
    c.height = bmp.height;
    c.getContext("2d")?.drawImage(bmp, 0, 0);
    c.toBlob((blob) => {
      if (!blob) return;
      saveBlob(blob, `clean-${file.name.replace(/\.[^.]+$/, "")}.jpg`);
      setStatus(`Stripped all EXIF/GPS/camera metadata (${bmp.width}×${bmp.height}px).`);
    }, "image/jpeg", 0.95);
  }

  return (
    <div className="space-y-5">
      <p className="text-sm text-[#5c5248]">
        Removes hidden GPS location, phone model, and EXIF timestamps locally before you post photos online.
      </p>
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-[#e6ddd0] bg-[#faf7f0] px-4 py-7 text-center hover:border-[#ea580c]">
        <span className="text-sm font-semibold text-[#181410]">
          {file ? `${file.name} (${(file.size / 1024).toFixed(1)} KB)` : "Choose a photo to scrub metadata"}
        </span>
        <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="hidden" />
      </label>

      {file && (
        <div className="flex justify-center rounded-xl border border-[#e6ddd0] bg-[#faf7f0] p-4">
          <canvas ref={previewRef} className="max-h-64 rounded border border-[#e6ddd0] bg-white shadow-xs" />
        </div>
      )}

      <div className="flex items-center justify-between">
        <button
          type="button"
          disabled={!file}
          onClick={stripAndDownload}
          className="rounded-lg bg-[#059669] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#047857] disabled:opacity-40"
        >
          Scrub EXIF &amp; Download Clean JPG
        </button>
        {status && <p className="text-sm font-medium text-[#059669]">{status}</p>}
      </div>
    </div>
  );
}

/* 8. QR Code Studio */
export function QrStudioTool() {
  const [text, setText] = useState("https://x.com/NINJA____1");
  const [darkColor, setDarkColor] = useState("#181410");
  const [dataUrl, setDataUrl] = useState("");
  const [svgStr, setSvgStr] = useState("");

  useEffect(() => {
    const val = text.trim() || "https://x.com/NINJA____1";
    QRCode.toDataURL(val, { width: 320, margin: 2, color: { dark: darkColor, light: "#ffffff" } })
      .then(setDataUrl)
      .catch(() => {});
    QRCode.toString(val, { type: "svg", margin: 2, color: { dark: darkColor, light: "#ffffff" } })
      .then(setSvgStr)
      .catch(() => {});
  }, [text, darkColor]);

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-[1fr_200px] sm:items-center">
      <div className="space-y-4">
        <label className="block text-sm font-semibold text-[#181410]">
          URL or Text (Zero Tracking Redirects)
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-[#e6ddd0] bg-white px-3 py-2.5 text-sm focus:border-[#ea580c] focus:outline-none"
          />
        </label>
        <label className="flex items-center gap-2.5 text-sm font-semibold text-[#181410]">
          <span>QR Color:</span>
          <input type="color" value={darkColor} onChange={(e) => setDarkColor(e.target.value)} className="h-8 w-12 cursor-pointer rounded border border-[#e6ddd0]" />
        </label>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={!dataUrl}
            onClick={() =>
              runWithFollowGate(() => {
                const a = document.createElement("a");
                a.href = dataUrl;
                a.download = "dropdesk-qr.png";
                a.click();
              })
            }
            className="rounded-lg bg-[#ea580c] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#c2410c]"
          >
            Download PNG
          </button>
          <button
            type="button"
            disabled={!svgStr}
            onClick={() => saveBlob(new Blob([svgStr], { type: "image/svg+xml" }), "dropdesk-qr.svg")}
            className="rounded-lg border border-[#e6ddd0] bg-white px-4 py-2.5 text-sm font-semibold text-[#181410] hover:border-[#ea580c]"
          >
            Download SVG
          </button>
        </div>
      </div>

      <div className="flex items-center justify-center rounded-xl border border-[#e6ddd0] bg-white p-4">
        {dataUrl && <img src={dataUrl} alt="Generated QR code" className="h-40 w-40 object-contain" />}
      </div>
    </div>
  );
}

/* 9. Image Rotate & Flip with Live Canvas Preview */
export function ImageRotateFlipTool({ initialFiles }: { initialFiles?: File[] }) {
  const [file, setFile] = useState<File | null>(() => initialFiles?.[0] ?? null);
  const [rotation, setRotation] = useState<0 | 90 | 180 | 270>(90);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [status, setStatus] = useState("");
  const previewRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!file || !previewRef.current) return;
    let active = true;
    createImageBitmap(file)
      .then((bmp) => {
        if (!active || !previewRef.current) return;
        const c = previewRef.current;
        const swap = rotation === 90 || rotation === 270;
        const targetW = swap ? bmp.height : bmp.width;
        const targetH = swap ? bmp.width : bmp.height;
        const scale = Math.min(420 / targetW, 300 / targetH, 1);

        c.width = Math.max(40, Math.round(targetW * scale));
        c.height = Math.max(40, Math.round(targetH * scale));
        const ctx = c.getContext("2d");
        if (!ctx) return;

        ctx.clearRect(0, 0, c.width, c.height);
        ctx.translate(c.width / 2, c.height / 2);
        ctx.rotate((rotation * Math.PI) / 180);
        ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
        ctx.drawImage(
          bmp,
          (-bmp.width * scale) / 2,
          (-bmp.height * scale) / 2,
          bmp.width * scale,
          bmp.height * scale
        );
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [file, rotation, flipH, flipV]);

  async function applyTransform() {
    if (!file) return;
    const bmp = await createImageBitmap(file);
    const swap = rotation === 90 || rotation === 270;
    const c = document.createElement("canvas");
    c.width = swap ? bmp.height : bmp.width;
    c.height = swap ? bmp.width : bmp.height;
    const ctx = c.getContext("2d");
    if (!ctx) return;

    ctx.translate(c.width / 2, c.height / 2);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
    ctx.drawImage(bmp, -bmp.width / 2, -bmp.height / 2);

    c.toBlob((blob) => {
      if (!blob) return;
      saveBlob(blob, `rotated-${file.name.replace(/\.[^.]+$/, "")}.png`);
      setStatus(`Exported ${c.width}×${c.height}px PNG.`);
    }, "image/png");
  }

  return (
    <div className="space-y-5">
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-[#e6ddd0] bg-[#faf7f0] px-4 py-6 text-center hover:border-[#ea580c]">
        <span className="text-sm font-semibold text-[#181410]">
          {file ? file.name : "Choose an image to rotate or flip"}
        </span>
        <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="hidden" />
      </label>

      <div className="flex flex-wrap items-center gap-2">
        {([0, 90, 180, 270] as const).map((deg) => (
          <button
            key={deg}
            type="button"
            onClick={() => setRotation(deg)}
            className={`rounded-lg border px-3.5 py-2 text-xs font-semibold ${
              rotation === deg
                ? "border-[#ea580c] bg-[#ea580c] text-white"
                : "border-[#e6ddd0] bg-white text-[#5c5248] hover:border-[#ea580c]"
            }`}
          >
            {deg}°
          </button>
        ))}

        <button
          type="button"
          onClick={() => setFlipH((v) => !v)}
          className={`rounded-lg border px-3.5 py-2 text-xs font-semibold ${
            flipH
              ? "border-[#181410] bg-[#181410] text-white"
              : "border-[#e6ddd0] bg-white text-[#5c5248]"
          }`}
        >
          Flip Horizontal
        </button>
        <button
          type="button"
          onClick={() => setFlipV((v) => !v)}
          className={`rounded-lg border px-3.5 py-2 text-xs font-semibold ${
            flipV
              ? "border-[#181410] bg-[#181410] text-white"
              : "border-[#e6ddd0] bg-white text-[#5c5248]"
          }`}
        >
          Flip Vertical
        </button>
      </div>

      {file && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-[#e6ddd0] bg-[#faf7f0] p-4">
          <p className="mb-2 text-xs font-semibold text-[#5c5248]">
            Live Preview ({rotation}°{flipH ? " · Flipped H" : ""}{flipV ? " · Flipped V" : ""})
          </p>
          <canvas ref={previewRef} className="max-h-72 rounded border border-[#e6ddd0] bg-white shadow-xs" />
        </div>
      )}

      <div className="flex items-center justify-between">
        <button
          type="button"
          disabled={!file}
          onClick={applyTransform}
          className="rounded-lg bg-[#ea580c] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#c2410c] disabled:opacity-40"
        >
          Apply &amp; Download PNG
        </button>
        {status && <p className="text-sm font-medium text-[#059669]">{status}</p>}
      </div>
    </div>
  );
}

/* 10. Screenshot Blur & Redact Tool */
interface RedactBox {
  x: number;
  y: number;
  w: number;
  h: number;
  mode: "blur" | "blackout";
}

export function ImageBlurTool({ initialFiles }: { initialFiles?: File[] }) {
  const [file, setFile] = useState<File | null>(() => initialFiles?.[0] ?? null);
  const [mode, setMode] = useState<"blur" | "blackout">("blur");
  const [boxes, setBoxes] = useState<RedactBox[]>([]);
  const [status, setStatus] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);
  const bmpRef = useRef<ImageBitmap | null>(null);

  useEffect(() => {
    if (!file) return;
    let active = true;
    createImageBitmap(file)
      .then((bmp) => {
        if (!active) return;
        bmpRef.current = bmp;
        const c = canvasRef.current;
        if (!c) return;
        c.width = bmp.width;
        c.height = bmp.height;
        const ctx = c.getContext("2d");
        if (!ctx) return;
        ctx.drawImage(bmp, 0, 0);
        boxes.forEach((b) => {
          if (b.mode === "blackout") {
            ctx.fillStyle = "#000000";
            ctx.fillRect(b.x, b.y, b.w, b.h);
          } else {
            ctx.save();
            ctx.beginPath();
            ctx.rect(b.x, b.y, b.w, b.h);
            ctx.clip();
            ctx.filter = "blur(14px)";
            ctx.drawImage(bmp, 0, 0);
            ctx.restore();
          }
        });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [file, boxes]);

  function toCanvasCoords(e: React.PointerEvent<HTMLCanvasElement>) {
    const c = canvasRef.current!;
    const rect = c.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * c.width,
      y: ((e.clientY - rect.top) / rect.height) * c.height,
    };
  }

  function onPointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!canvasRef.current) return;
    dragStartRef.current = toCanvasCoords(e);
  }

  function onPointerUp(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!dragStartRef.current || !canvasRef.current) return;
    const end = toCanvasCoords(e);
    const x = Math.min(dragStartRef.current.x, end.x);
    const y = Math.min(dragStartRef.current.y, end.y);
    const w = Math.abs(end.x - dragStartRef.current.x);
    const h = Math.abs(end.y - dragStartRef.current.y);
    dragStartRef.current = null;
    if (w > 6 && h > 6) {
      setBoxes((prev) => [...prev, { x, y, w, h, mode }]);
    }
  }

  function downloadRedacted() {
    const c = canvasRef.current;
    if (!c || !file) return;
    c.toBlob((blob) => {
      if (!blob) return;
      saveBlob(blob, `redacted-${file.name.replace(/\.[^.]+$/, "")}.png`);
      setStatus(`Exported PNG with ${boxes.length} redacted area(s).`);
    }, "image/png");
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <label className="flex-1 flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-[#e6ddd0] bg-[#faf7f0] px-4 py-5 text-center hover:border-[#ea580c]">
          <span className="text-sm font-semibold text-[#181410]">
            {file ? file.name : "Upload a screenshot to blur or blackout sensitive info"}
          </span>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              setBoxes([]);
              setFile(e.target.files?.[0] ?? null);
            }}
            className="hidden"
          />
        </label>
        <button
          type="button"
          onClick={() => {
            setBoxes([]);
            createSampleImageFile().then(setFile);
          }}
          className="rounded-lg border border-[#e6ddd0] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#181410] hover:border-[#ea580c]"
        >
          Try sample
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setMode("blur")}
          className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
            mode === "blur" ? "border-[#ea580c] bg-[#ea580c] text-white" : "border-[#e6ddd0] bg-white text-[#5c5248]"
          }`}
        >
          Blur Box
        </button>
        <button
          type="button"
          onClick={() => setMode("blackout")}
          className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
            mode === "blackout" ? "border-black bg-black text-white" : "border-[#e6ddd0] bg-white text-[#5c5248]"
          }`}
        >
          Blackout Box
        </button>
        <button
          type="button"
          disabled={!boxes.length}
          onClick={() => setBoxes((p) => p.slice(0, -1))}
          className="rounded-lg border border-[#e6ddd0] bg-white px-3 py-1.5 text-xs font-semibold text-[#181410] disabled:opacity-40"
        >
          Undo
        </button>
        <button
          type="button"
          disabled={!boxes.length}
          onClick={() => setBoxes([])}
          className="rounded-lg border border-[#e6ddd0] bg-white px-3 py-1.5 text-xs font-semibold text-[#dc2626] disabled:opacity-40"
        >
          Reset
        </button>
      </div>

      {file && (
        <div className="rounded-xl border border-[#e6ddd0] bg-[#faf7f0] p-3 text-center">
          <p className="mb-2 text-xs font-semibold text-[#5c5248]">
            Drag across any text, email, or face to redact ({boxes.length} applied)
          </p>
          <canvas
            ref={canvasRef}
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
            className="mx-auto max-h-80 max-w-full touch-none rounded border border-[#e6ddd0] bg-white cursor-crosshair"
          />
        </div>
      )}

      <div className="flex items-center justify-between">
        <button
          type="button"
          disabled={!file}
          onClick={downloadRedacted}
          className="rounded-lg bg-[#ea580c] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#c2410c] disabled:opacity-40"
        >
          Download Redacted PNG
        </button>
        {status && <p className="text-sm font-medium text-[#059669]">{status}</p>}
      </div>
    </div>
  );
}

/* 11. Image Filters (Brightness, Contrast, Grayscale, Sepia, Invert) */
export function ImageFiltersTool({ initialFiles }: { initialFiles?: File[] }) {
  const [file, setFile] = useState<File | null>(() => initialFiles?.[0] ?? null);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [grayscale, setGrayscale] = useState(0);
  const [sepia, setSepia] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!file || !canvasRef.current) return;
    let active = true;
    createImageBitmap(file).then((bmp) => {
      if (!active || !canvasRef.current) return;
      const c = canvasRef.current;
      c.width = bmp.width;
      c.height = bmp.height;
      const ctx = c.getContext("2d");
      if (!ctx) return;
      ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) grayscale(${grayscale}%) sepia(${sepia}%)`;
      ctx.drawImage(bmp, 0, 0);
    }).catch(() => {});
    return () => { active = false; };
  }, [file, brightness, contrast, grayscale, sepia]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <label className="flex-1 flex cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-[#e6ddd0] bg-[#faf7f0] px-4 py-5 text-sm font-semibold hover:border-[#ea580c]">
          <span>{file ? file.name : "Choose an image"}</span>
          <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="hidden" />
        </label>
        <button type="button" onClick={() => createSampleImageFile().then(setFile)} className="rounded-lg border border-[#e6ddd0] bg-white px-3.5 py-2 text-xs font-semibold">Try sample</button>
      </div>
      <div className="grid grid-cols-2 gap-3 text-xs font-semibold">
        <label>Brightness ({brightness}%) <input type="range" min={30} max={200} value={brightness} onChange={(e) => setBrightness(Number(e.target.value))} className="w-full accent-[#ea580c]" /></label>
        <label>Contrast ({contrast}%) <input type="range" min={30} max={200} value={contrast} onChange={(e) => setContrast(Number(e.target.value))} className="w-full accent-[#ea580c]" /></label>
        <label>Grayscale ({grayscale}%) <input type="range" min={0} max={100} value={grayscale} onChange={(e) => setGrayscale(Number(e.target.value))} className="w-full accent-[#ea580c]" /></label>
        <label>Sepia ({sepia}%) <input type="range" min={0} max={100} value={sepia} onChange={(e) => setSepia(Number(e.target.value))} className="w-full accent-[#ea580c]" /></label>
      </div>
      {file && <canvas ref={canvasRef} className="mx-auto max-h-64 max-w-full rounded border border-[#e6ddd0]" />}
      <button type="button" disabled={!file} onClick={() => canvasRef.current?.toBlob((b) => b && saveBlob(b, "filtered.png"))} className="rounded-lg bg-[#ea580c] px-4 py-2 text-xs font-semibold text-white disabled:opacity-40">Download PNG</button>
    </div>
  );
}

/* 12. Image Color Picker */
export function ImageColorPickerTool({ initialFiles }: { initialFiles?: File[] }) {
  const [file, setFile] = useState<File | null>(() => initialFiles?.[0] ?? null);
  const [picked, setPicked] = useState("#ea580c");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!file || !canvasRef.current) return;
    createImageBitmap(file).then((bmp) => {
      const c = canvasRef.current;
      if (!c) return;
      c.width = bmp.width;
      c.height = bmp.height;
      c.getContext("2d")?.drawImage(bmp, 0, 0);
    }).catch(() => {});
  }, [file]);

  function onPick(e: React.PointerEvent<HTMLCanvasElement>) {
    const c = canvasRef.current;
    if (!c) return;
    const r = c.getBoundingClientRect();
    const x = Math.floor(((e.clientX - r.left) / r.width) * c.width);
    const y = Math.floor(((e.clientY - r.top) / r.height) * c.height);
    const d = c.getContext("2d")?.getImageData(x, y, 1, 1).data;
    if (d) {
      const hex = `#${[d[0], d[1], d[2]].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
      setPicked(hex);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <label className="flex-1 flex cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-[#e6ddd0] bg-[#faf7f0] px-4 py-5 text-sm font-semibold">
          <span>{file ? file.name : "Choose an image to pick colors from"}</span>
          <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="hidden" />
        </label>
        <button type="button" onClick={() => createSampleImageFile().then(setFile)} className="rounded-lg border border-[#e6ddd0] bg-white px-3.5 py-2 text-xs font-semibold">Try sample</button>
      </div>
      <div className="flex items-center gap-3 rounded-lg border border-[#e6ddd0] bg-[#faf7f0] p-3">
        <span className="h-8 w-8 rounded border border-[#e6ddd0]" style={{ backgroundColor: picked }} />
        <span className="font-mono text-sm font-bold">{picked.toUpperCase()}</span>
      </div>
      {file && <canvas ref={canvasRef} onPointerDown={onPick} className="mx-auto max-h-72 max-w-full cursor-crosshair rounded border border-[#e6ddd0]" />}
    </div>
  );
}

/* 13. Favicon & App Icon Pack */
export function FaviconPackTool({ initialFiles }: { initialFiles?: File[] }) {
  const [file, setFile] = useState<File | null>(() => initialFiles?.[0] ?? null);
  const [status, setStatus] = useState("");

  async function buildPack() {
    if (!file) return;
    const bmp = await createImageBitmap(file);
    const zip = new JSZip();
    for (const sz of [16, 32, 180, 512]) {
      const c = document.createElement("canvas");
      c.width = sz;
      c.height = sz;
      c.getContext("2d")?.drawImage(bmp, 0, 0, sz, sz);
      const blob = await new Promise<Blob | null>((res) => c.toBlob(res, "image/png"));
      if (blob) zip.file(`icon-${sz}x${sz}.png`, blob);
    }
    const zBlob = await zip.generateAsync({ type: "blob" });
    saveBlob(zBlob, "dropdesk-favicons.zip");
    setStatus("Generated 16, 32, 180, and 512px icons in ZIP.");
  }

  return (
    <div className="space-y-4">
      <label className="flex cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-[#e6ddd0] bg-[#faf7f0] px-4 py-6 text-sm font-semibold">
        <span>{file ? file.name : "Select square logo image"}</span>
        <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="hidden" />
      </label>
      <div className="flex items-center justify-between">
        <button type="button" disabled={!file} onClick={buildPack} className="rounded-lg bg-[#ea580c] px-4 py-2 text-xs font-semibold text-white disabled:opacity-40">Generate Icon ZIP</button>
        {status && <p className="text-xs font-medium text-[#059669]">{status}</p>}
      </div>
    </div>
  );
}

/* 14. SVG to PNG */
export function SvgToPngTool() {
  const [svg, setSvg] = useState('<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256"><rect width="256" height="256" rx="32" fill="#ea580c"/><circle cx="128" cy="128" r="64" fill="#ffffff"/></svg>');
  const [size, setSize] = useState(512);

  function convert() {
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = size;
      c.height = size;
      c.getContext("2d")?.drawImage(img, 0, 0, size, size);
      c.toBlob((out) => out && saveBlob(out, `svg-${size}px.png`), "image/png");
      URL.revokeObjectURL(url);
    };
    img.src = url;
  }

  return (
    <div className="space-y-4">
      <textarea rows={5} value={svg} onChange={(e) => setSvg(e.target.value)} className="w-full rounded-md border border-[#e6ddd0] bg-[#faf7f0] p-3 font-mono text-xs" />
      <div className="flex items-center gap-3">
        <input type="number" min={32} max={4096} value={size} onChange={(e) => setSize(Number(e.target.value) || 512)} className="w-28 rounded-md border border-[#e6ddd0] bg-white px-3 py-2 text-xs" />
        <button type="button" onClick={convert} className="rounded-md bg-[#ea580c] px-4 py-2 text-xs font-semibold text-white">Convert to PNG</button>
      </div>
    </div>
  );
}

/* 15. Meme / Caption Maker */
export function MemeMakerTool({ initialFiles }: { initialFiles?: File[] }) {
  const [file, setFile] = useState<File | null>(() => initialFiles?.[0] ?? null);
  const [top, setTop] = useState("WHEN EVERYTHING");
  const [bottom, setBottom] = useState("RUNS IN YOUR BROWSER");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!file || !canvasRef.current) return;
    createImageBitmap(file).then((bmp) => {
      const c = canvasRef.current;
      if (!c) return;
      c.width = bmp.width;
      c.height = bmp.height;
      const ctx = c.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(bmp, 0, 0);
      const fs = Math.max(24, Math.round(c.width / 14));
      ctx.font = `900 ${fs}px sans-serif`;
      ctx.textAlign = "center";
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#000000";
      ctx.lineWidth = Math.max(3, Math.round(fs / 8));
      if (top) { ctx.strokeText(top, c.width / 2, fs + 16); ctx.fillText(top, c.width / 2, fs + 16); }
      if (bottom) { ctx.strokeText(bottom, c.width / 2, c.height - 20); ctx.fillText(bottom, c.width / 2, c.height - 20); }
    }).catch(() => {});
  }, [file, top, bottom]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <label className="flex-1 flex cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-[#e6ddd0] bg-[#faf7f0] px-4 py-5 text-sm font-semibold">
          <span>{file ? file.name : "Choose image"}</span>
          <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="hidden" />
        </label>
        <button type="button" onClick={() => createSampleImageFile().then(setFile)} className="rounded-lg border border-[#e6ddd0] bg-white px-3.5 py-2 text-xs font-semibold">Try sample</button>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <input type="text" value={top} onChange={(e) => setTop(e.target.value)} placeholder="Top caption" className="rounded-md border border-[#e6ddd0] bg-white px-3 py-2 text-xs" />
        <input type="text" value={bottom} onChange={(e) => setBottom(e.target.value)} placeholder="Bottom caption" className="rounded-md border border-[#e6ddd0] bg-white px-3 py-2 text-xs" />
      </div>
      {file && <canvas ref={canvasRef} className="mx-auto max-h-72 max-w-full rounded border border-[#e6ddd0]" />}
      <button type="button" disabled={!file} onClick={() => canvasRef.current?.toBlob((b) => b && saveBlob(b, "captioned.png"))} className="rounded-md bg-[#ea580c] px-4 py-2 text-xs font-semibold text-white disabled:opacity-40">Download PNG</button>
    </div>
  );
}

/* 16. Placeholder Image Maker */
export function PlaceholderGenTool() {
  const [w, setW] = useState(800);
  const [h, setH] = useState(450);
  const [bg, setBg] = useState("#f4efe4");
  const [fg, setFg] = useState("#181410");

  function downloadPlaceholder() {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d");
    if (ctx) {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = fg;
      ctx.font = `bold ${Math.max(18, Math.round(w / 18))}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`${w} × ${h}`, w / 2, h / 2);
    }
    c.toBlob((b) => b && saveBlob(b, `placeholder-${w}x${h}.png`));
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs font-semibold">
        <label>Width <input type="number" value={w} onChange={(e) => setW(Number(e.target.value) || 100)} className="mt-1 w-full rounded-md border border-[#e6ddd0] bg-white px-3 py-2" /></label>
        <label>Height <input type="number" value={h} onChange={(e) => setH(Number(e.target.value) || 100)} className="mt-1 w-full rounded-md border border-[#e6ddd0] bg-white px-3 py-2" /></label>
        <label>Background <input type="color" value={bg} onChange={(e) => setBg(e.target.value)} className="mt-1 h-9 w-full rounded border border-[#e6ddd0]" /></label>
        <label>Text <input type="color" value={fg} onChange={(e) => setFg(e.target.value)} className="mt-1 h-9 w-full rounded border border-[#e6ddd0]" /></label>
      </div>
      <button type="button" onClick={downloadPlaceholder} className="rounded-md bg-[#ea580c] px-4 py-2 text-xs font-semibold text-white">Download PNG</button>
    </div>
  );
}

/* 17. CSS Gradient Builder */
export function CssGradientTool() {
  const [c1, setC1] = useState("#ea580c");
  const [c2, setC2] = useState("#d97706");
  const [angle, setAngle] = useState(135);
  const css = `background: linear-gradient(${angle}deg, ${c1} 0%, ${c2} 100%);`;

  return (
    <div className="space-y-4">
      <div className="h-36 w-full rounded-lg border border-[#e6ddd0]" style={{ background: `linear-gradient(${angle}deg, ${c1}, ${c2})` }} />
      <div className="grid grid-cols-3 gap-3 text-xs font-semibold">
        <label>Color 1 <input type="color" value={c1} onChange={(e) => setC1(e.target.value)} className="mt-1 h-9 w-full rounded border border-[#e6ddd0]" /></label>
        <label>Color 2 <input type="color" value={c2} onChange={(e) => setC2(e.target.value)} className="mt-1 h-9 w-full rounded border border-[#e6ddd0]" /></label>
        <label>Angle ({angle}°) <input type="range" min={0} max={360} value={angle} onChange={(e) => setAngle(Number(e.target.value))} className="mt-3 w-full accent-[#ea580c]" /></label>
      </div>
      <pre className="rounded-md border border-[#e6ddd0] bg-[#faf7f0] p-3 font-mono text-xs">{css}</pre>
    </div>
  );
}

/* 18. Aspect Ratio Calculator */
export function AspectRatioCalcTool() {
  const [w1, setW1] = useState(1920);
  const [h1, setH1] = useState(1080);
  const [w2, setW2] = useState(1280);
  const h2 = w1 > 0 ? Math.round((w2 * h1) / w1) : 0;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 text-xs font-semibold">
        <label>Original Width <input type="number" value={w1} onChange={(e) => setW1(Number(e.target.value) || 1)} className="mt-1 w-full rounded-md border border-[#e6ddd0] bg-white px-3 py-2 text-sm" /></label>
        <label>Original Height <input type="number" value={h1} onChange={(e) => setH1(Number(e.target.value) || 1)} className="mt-1 w-full rounded-md border border-[#e6ddd0] bg-white px-3 py-2 text-sm" /></label>
      </div>
      <label className="block text-xs font-semibold">
        Target Width
        <input type="number" value={w2} onChange={(e) => setW2(Number(e.target.value) || 1)} className="mt-1 w-full rounded-md border border-[#e6ddd0] bg-white px-3 py-2 text-sm" />
      </label>
      <div className="rounded-lg border border-[#e6ddd0] bg-[#faf7f0] p-4 text-lg font-extrabold text-[#ea580c]">
        Scaled Size: {w2} &times; {h2} px
      </div>
    </div>
  );
}
