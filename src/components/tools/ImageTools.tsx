"use client";

import React, { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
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
