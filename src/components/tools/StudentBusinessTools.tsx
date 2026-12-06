"use client";

import React, { useEffect, useMemo, useState } from "react";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import { Download, Plus, Trash2 } from "lucide-react";
import { runWithFollowGate } from "@/lib/exportGate";
import { safeFileName } from "@/lib/security";

function downloadFile(content: string | Uint8Array, filename: string, mime: string) {
  runWithFollowGate(() => {
    const blob =
      content instanceof Uint8Array
        ? new Blob([new Uint8Array(content)], { type: mime })
        : new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = safeFileName(filename, "dropdesk-export");
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
}

/* --- STUDENT & MATH (14) --- */

export function GpaCalcTool() {
  const [rows, setRows] = useState([
    { name: "Calculus", credits: 3, grade: 4.0 },
    { name: "Programming", credits: 4, grade: 3.7 },
    { name: "Physics", credits: 3, grade: 3.3 },
  ]);

  const { gpa, totalCredits } = useMemo(() => {
    const tc = rows.reduce((s, r) => s + (Number(r.credits) || 0), 0);
    const pts = rows.reduce((s, r) => s + (Number(r.credits) || 0) * (Number(r.grade) || 0), 0);
    return { totalCredits: tc, gpa: tc > 0 ? (pts / tc).toFixed(2) : "0.00" };
  }, [rows]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-lg border border-[#ded6c6] bg-[#faf7f0] p-4">
        <div>
          <p className="text-xs font-semibold text-[#5c5248]">Calculated GPA</p>
          <p className="text-3xl font-extrabold text-[#ea580c]">{gpa}</p>
        </div>
        <div className="text-right">
          <p className="text-xs font-semibold text-[#5c5248]">Total Credits</p>
          <p className="text-xl font-bold text-black">{totalCredits}</p>
        </div>
      </div>

      <div className="space-y-2">
        {rows.map((r, i) => (
          <div key={i} className="grid grid-cols-[1fr_90px_110px_36px] gap-2 items-center">
            <input
              type="text"
              value={r.name}
              onChange={(e) => setRows((p) => p.map((x, idx) => (idx === i ? { ...x, name: e.target.value } : x)))}
              placeholder="Course"
              className="rounded-md border border-[#ded6c6] bg-white px-3 py-2 text-xs"
            />
            <input
              type="number"
              min={0.5}
              step={0.5}
              value={r.credits}
              onChange={(e) => setRows((p) => p.map((x, idx) => (idx === i ? { ...x, credits: Number(e.target.value) } : x)))}
              className="rounded-md border border-[#ded6c6] bg-white px-2.5 py-2 text-xs"
            />
            <select
              value={r.grade}
              onChange={(e) => setRows((p) => p.map((x, idx) => (idx === i ? { ...x, grade: Number(e.target.value) } : x)))}
              className="rounded-md border border-[#ded6c6] bg-white px-2 py-2 text-xs"
            >
              <option value={4.0}>A / A+ (4.0)</option>
              <option value={3.7}>A- (3.7)</option>
              <option value={3.3}>B+ (3.3)</option>
              <option value={3.0}>B (3.0)</option>
              <option value={2.7}>B- (2.7)</option>
              <option value={2.3}>C+ (2.3)</option>
              <option value={2.0}>C (2.0)</option>
              <option value={1.0}>D (1.0)</option>
              <option value={0.0}>F (0.0)</option>
            </select>
            <button
              type="button"
              onClick={() => setRows((p) => p.filter((_, idx) => idx !== i))}
              aria-label="Remove course"
              className="flex h-8 w-8 items-center justify-center rounded-md border border-[#ded6c6] text-[#dc2626] hover:bg-red-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => setRows((p) => [...p, { name: `Course ${p.length + 1}`, credits: 3, grade: 3.5 }])}
        className="inline-flex items-center gap-1.5 rounded-md border border-[#ded6c6] bg-white px-3.5 py-2 text-xs font-semibold text-black hover:border-[#ea580c]"
      >
        <Plus className="h-3.5 w-3.5" />
        <span>Add course</span>
      </button>
    </div>
  );
}

export function PercentageCalcTool() {
  const [obtained, setObtained] = useState(432);
  const [total, setTotal] = useState(500);
  const pct = total > 0 ? ((obtained / total) * 100).toFixed(2) : "0.00";
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <label className="text-xs font-semibold text-black">
          Marks Obtained
          <input type="number" value={obtained} onChange={(e) => setObtained(Number(e.target.value))} className="mt-1 w-full rounded-md border border-[#ded6c6] bg-white px-3 py-2 text-sm" />
        </label>
        <label className="text-xs font-semibold text-black">
          Total Marks
          <input type="number" value={total} onChange={(e) => setTotal(Number(e.target.value))} className="mt-1 w-full rounded-md border border-[#ded6c6] bg-white px-3 py-2 text-sm" />
        </label>
      </div>
      <div className="rounded-lg border border-[#ded6c6] bg-[#faf7f0] p-4">
        <p className="text-xs font-semibold text-[#5c5248]">Percentage</p>
        <p className="text-3xl font-extrabold text-[#ea580c]">{pct}%</p>
      </div>
    </div>
  );
}

export function PomodoroTool() {
  const [seconds, setSeconds] = useState(25 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSeconds((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  const mins = String(Math.floor(seconds / 60)).padStart(2, "0");
  const secs = String(seconds % 60).padStart(2, "0");

  return (
    <div className="space-y-4 text-center">
      <div className="rounded-lg border border-[#ded6c6] bg-[#faf7f0] py-10">
        <p className="font-mono text-5xl font-extrabold text-black">{mins}:{secs}</p>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <button type="button" onClick={() => setRunning((r) => !r)} className="rounded-md bg-[#ea580c] px-5 py-2 text-xs font-semibold text-white hover:bg-[#c2410c]">
          {running ? "Pause" : "Start focus"}
        </button>
        <button type="button" onClick={() => { setRunning(false); setSeconds(25 * 60); }} className="rounded-md border border-[#ded6c6] bg-white px-4 py-2 text-xs font-semibold text-black">
          25 min
        </button>
        <button type="button" onClick={() => { setRunning(false); setSeconds(5 * 60); }} className="rounded-md border border-[#ded6c6] bg-white px-4 py-2 text-xs font-semibold text-black">
          5 min break
        </button>
      </div>
    </div>
  );
}

export function SciCalcTool() {
  const [expr, setExpr] = useState("sqrt(144) + 25 * 3");
  const output = useMemo(() => {
    try {
      const cleaned = expr.replace(/[^0-9+\-*/().,%\s]|sqrt|sin|cos|tan|log|abs|pow|PI|E/g, (m) => {
        if (["sqrt", "sin", "cos", "tan", "log", "abs", "pow"].includes(m)) return `Math.${m}`;
        if (m === "PI" || m === "E") return `Math.${m}`;
        return "";
      });
      const val = Function(`"use strict"; return (${cleaned});`)();
      return String(val);
    } catch {
      return "Enter a valid expression";
    }
  }, [expr]);

  return (
    <div className="space-y-4">
      <input
        type="text"
        value={expr}
        onChange={(e) => setExpr(e.target.value)}
        placeholder="e.g. (45 + 15) * 2"
        className="w-full rounded-md border border-[#ded6c6] bg-white px-3.5 py-2.5 font-mono text-sm text-black"
      />
      <div className="rounded-lg border border-[#ded6c6] bg-[#faf7f0] p-4">
        <p className="text-xs font-semibold text-[#5c5248]">Result</p>
        <p className="mt-1 font-mono text-2xl font-extrabold text-[#ea580c]">{output}</p>
      </div>
    </div>
  );
}

export function UnitConverterTool() {
  const [val, setVal] = useState(10);
  const [kind, setKind] = useState<"km-mi" | "kg-lb" | "c-f" | "gb-mb">("km-mi");

  const converted = useMemo(() => {
    switch (kind) {
      case "km-mi": return `${val} km = ${(val * 0.621371).toFixed(3)} miles`;
      case "kg-lb": return `${val} kg = ${(val * 2.20462).toFixed(3)} lbs`;
      case "c-f": return `${val} °C = ${((val * 9) / 5 + 32).toFixed(2)} °F`;
      case "gb-mb": return `${val} GB = ${(val * 1024).toLocaleString()} MB`;
    }
  }, [val, kind]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <input type="number" value={val} onChange={(e) => setVal(Number(e.target.value))} className="rounded-md border border-[#ded6c6] bg-white px-3 py-2 text-sm" />
        <select value={kind} onChange={(e) => setKind(e.target.value as typeof kind)} className="rounded-md border border-[#ded6c6] bg-white px-3 py-2 text-sm">
          <option value="km-mi">Kilometers to Miles</option>
          <option value="kg-lb">Kilograms to Pounds</option>
          <option value="c-f">Celsius to Fahrenheit</option>
          <option value="gb-mb">Gigabytes to Megabytes</option>
        </select>
      </div>
      <div className="rounded-lg border border-[#ded6c6] bg-[#faf7f0] p-4 text-lg font-bold text-[#ea580c]">{converted}</div>
    </div>
  );
}

export function DateDiffTool() {
  const [d1, setD1] = useState("2026-01-01");
  const [d2, setD2] = useState("2026-12-31");
  const days = useMemo(() => {
    const t1 = new Date(d1).getTime();
    const t2 = new Date(d2).getTime();
    if (isNaN(t1) || isNaN(t2)) return 0;
    return Math.round(Math.abs(t2 - t1) / (1000 * 60 * 60 * 24));
  }, [d1, d2]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <label className="text-xs font-semibold text-black">Start Date <input type="date" value={d1} onChange={(e) => setD1(e.target.value)} className="mt-1 w-full rounded-md border border-[#ded6c6] bg-white px-3 py-2 text-sm" /></label>
        <label className="text-xs font-semibold text-black">End Date <input type="date" value={d2} onChange={(e) => setD2(e.target.value)} className="mt-1 w-full rounded-md border border-[#ded6c6] bg-white px-3 py-2 text-sm" /></label>
      </div>
      <div className="rounded-lg border border-[#ded6c6] bg-[#faf7f0] p-4">
        <p className="text-2xl font-extrabold text-[#ea580c]">{days} days</p>
        <p className="text-xs text-[#5c5248]">{(days / 7).toFixed(1)} weeks &bull; {(days / 30.4375).toFixed(1)} months</p>
      </div>
    </div>
  );
}

export function TimezoneTool() {
  const zones = [
    ["UTC", "UTC"],
    ["New York", "America/New_York"],
    ["London", "Europe/London"],
    ["Dubai", "Asia/Dubai"],
    ["Karachi", "Asia/Karachi"],
    ["Tokyo", "Asia/Tokyo"],
  ];
  const now = new Date();
  return (
    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
      {zones.map(([label, tz]) => (
        <div key={tz} className="flex items-center justify-between rounded-lg border border-[#ded6c6] bg-[#faf7f0] px-4 py-3 text-sm">
          <span className="font-bold text-black">{label}</span>
          <span className="font-mono font-semibold text-[#ea580c]">
            {now.toLocaleTimeString("en-US", { timeZone: tz, hour: "2-digit", minute: "2-digit" })}
          </span>
        </div>
      ))}
    </div>
  );
}

export function DiscountTaxTool() {
  const [price, setPrice] = useState(120);
  const [discount, setDiscount] = useState(20);
  const [tax, setTax] = useState(8);
  const afterDiscount = price * (1 - discount / 100);
  const finalPrice = afterDiscount * (1 + tax / 100);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        <label className="text-xs font-semibold">Price <input type="number" value={price} onChange={(e) => setPrice(Number(e.target.value))} className="mt-1 w-full rounded-md border border-[#ded6c6] bg-white px-3 py-2 text-sm" /></label>
        <label className="text-xs font-semibold">Discount % <input type="number" value={discount} onChange={(e) => setDiscount(Number(e.target.value))} className="mt-1 w-full rounded-md border border-[#ded6c6] bg-white px-3 py-2 text-sm" /></label>
        <label className="text-xs font-semibold">Tax % <input type="number" value={tax} onChange={(e) => setTax(Number(e.target.value))} className="mt-1 w-full rounded-md border border-[#ded6c6] bg-white px-3 py-2 text-sm" /></label>
      </div>
      <div className="rounded-lg border border-[#ded6c6] bg-[#faf7f0] p-4">
        <p className="text-2xl font-extrabold text-[#ea580c]">${finalPrice.toFixed(2)}</p>
        <p className="text-xs text-[#5c5248]">You save ${(price - afterDiscount).toFixed(2)} before tax</p>
      </div>
    </div>
  );
}

export function MarginMarkupTool() {
  const [cost, setCost] = useState(40);
  const [sell, setSell] = useState(75);
  const profit = sell - cost;
  const margin = sell > 0 ? ((profit / sell) * 100).toFixed(1) : "0";
  const markup = cost > 0 ? ((profit / cost) * 100).toFixed(1) : "0";

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <label className="text-xs font-semibold">Cost ($) <input type="number" value={cost} onChange={(e) => setCost(Number(e.target.value))} className="mt-1 w-full rounded-md border border-[#ded6c6] bg-white px-3 py-2 text-sm" /></label>
        <label className="text-xs font-semibold">Selling Price ($) <input type="number" value={sell} onChange={(e) => setSell(Number(e.target.value))} className="mt-1 w-full rounded-md border border-[#ded6c6] bg-white px-3 py-2 text-sm" /></label>
      </div>
      <div className="grid grid-cols-3 gap-3 rounded-lg border border-[#ded6c6] bg-[#faf7f0] p-4 text-center">
        <div><p className="text-xs text-[#5c5248]">Profit</p><p className="text-lg font-extrabold text-black">${profit.toFixed(2)}</p></div>
        <div><p className="text-xs text-[#5c5248]">Margin</p><p className="text-lg font-extrabold text-[#ea580c]">{margin}%</p></div>
        <div><p className="text-xs text-[#5c5248]">Markup</p><p className="text-lg font-extrabold text-[#d97706]">{markup}%</p></div>
      </div>
    </div>
  );
}

export function EmiCalcTool() {
  const [principal, setPrincipal] = useState(10000);
  const [rate, setRate] = useState(8);
  const [months, setMonths] = useState(24);
  const r = rate / 12 / 100;
  const emi = r === 0 ? principal / Math.max(1, months) : (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        <label className="text-xs font-semibold">Amount <input type="number" value={principal} onChange={(e) => setPrincipal(Number(e.target.value))} className="mt-1 w-full rounded-md border border-[#ded6c6] bg-white px-3 py-2 text-sm" /></label>
        <label className="text-xs font-semibold">Annual Rate % <input type="number" value={rate} onChange={(e) => setRate(Number(e.target.value))} className="mt-1 w-full rounded-md border border-[#ded6c6] bg-white px-3 py-2 text-sm" /></label>
        <label className="text-xs font-semibold">Months <input type="number" min={1} value={months} onChange={(e) => setMonths(Number(e.target.value))} className="mt-1 w-full rounded-md border border-[#ded6c6] bg-white px-3 py-2 text-sm" /></label>
      </div>
      <div className="rounded-lg border border-[#ded6c6] bg-[#faf7f0] p-4">
        <p className="text-xs text-[#5c5248]">Monthly Payment</p>
        <p className="text-2xl font-extrabold text-[#ea580c]">${isFinite(emi) ? emi.toFixed(2) : "0.00"}</p>
      </div>
    </div>
  );
}

export function TipSplitTool() {
  const [bill, setBill] = useState(85);
  const [tipPct, setTipPct] = useState(15);
  const [people, setPeople] = useState(3);
  const total = bill * (1 + tipPct / 100);
  const each = people > 0 ? total / people : total;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        <label className="text-xs font-semibold">Bill ($) <input type="number" value={bill} onChange={(e) => setBill(Number(e.target.value))} className="mt-1 w-full rounded-md border border-[#ded6c6] bg-white px-3 py-2 text-sm" /></label>
        <label className="text-xs font-semibold">Tip % <input type="number" value={tipPct} onChange={(e) => setTipPct(Number(e.target.value))} className="mt-1 w-full rounded-md border border-[#ded6c6] bg-white px-3 py-2 text-sm" /></label>
        <label className="text-xs font-semibold">People <input type="number" min={1} value={people} onChange={(e) => setPeople(Number(e.target.value))} className="mt-1 w-full rounded-md border border-[#ded6c6] bg-white px-3 py-2 text-sm" /></label>
      </div>
      <div className="rounded-lg border border-[#ded6c6] bg-[#faf7f0] p-4">
        <p className="text-2xl font-extrabold text-[#ea580c]">${each.toFixed(2)} per person</p>
        <p className="text-xs text-[#5c5248]">Total with tip: ${total.toFixed(2)}</p>
      </div>
    </div>
  );
}

export function TypingTestTool() {
  const prompt = "Tools that run inside your browser keep your files private and load in milliseconds without login walls.";
  const [typed, setTyped] = useState("");
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [nowMs, setNowMs] = useState(0);

  useEffect(() => {
    if (!startedAt) return;
    const id = setInterval(() => setNowMs(Date.now()), 250);
    return () => clearInterval(id);
  }, [startedAt]);

  const mins = startedAt && nowMs > startedAt ? (nowMs - startedAt) / 60000 : 0;
  const words = typed.trim() ? typed.trim().split(/\s+/).length : 0;
  const wpm = mins > 0.02 ? Math.round(words / mins) : 0;

  return (
    <div className="space-y-4">
      <p className="rounded-lg border border-[#ded6c6] bg-[#faf7f0] p-4 font-mono text-sm leading-relaxed text-black">{prompt}</p>
      <textarea
        rows={3}
        value={typed}
        onChange={(e) => {
          if (!startedAt) {
            setStartedAt(Date.now());
            setNowMs(Date.now());
          }
          setTyped(e.target.value);
        }}
        placeholder="Start typing the sentence above..."
        className="w-full rounded-md border border-[#ded6c6] bg-white p-3 font-mono text-sm"
      />
      <div className="flex items-center justify-between">
        <p className="text-lg font-extrabold text-[#ea580c]">{wpm} WPM</p>
        <button type="button" onClick={() => { setTyped(""); setStartedAt(null); }} className="rounded-md border border-[#ded6c6] bg-white px-3 py-1.5 text-xs font-semibold">Reset</button>
      </div>
    </div>
  );
}

export function BaseConverterTool() {
  const [dec, setDec] = useState("255");
  const n = parseInt(dec, 10);
  const valid = !isNaN(n);

  return (
    <div className="space-y-4">
      <label className="block text-xs font-semibold text-black">
        Decimal Integer
        <input type="text" value={dec} onChange={(e) => setDec(e.target.value)} className="mt-1 w-full rounded-md border border-[#ded6c6] bg-white px-3 py-2 font-mono text-sm" />
      </label>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <div className="rounded-lg border border-[#ded6c6] bg-[#faf7f0] p-3"><p className="text-xs text-[#5c5248]">Binary</p><p className="font-mono font-bold">{valid ? n.toString(2) : "—"}</p></div>
        <div className="rounded-lg border border-[#ded6c6] bg-[#faf7f0] p-3"><p className="text-xs text-[#5c5248]">Octal</p><p className="font-mono font-bold">{valid ? n.toString(8) : "—"}</p></div>
        <div className="rounded-lg border border-[#ded6c6] bg-[#faf7f0] p-3"><p className="text-xs text-[#5c5248]">Hex</p><p className="font-mono font-bold">{valid ? n.toString(16).toUpperCase() : "—"}</p></div>
      </div>
    </div>
  );
}

export function RandomPickerTool() {
  const [list, setList] = useState("Ali\nSara\nZain\nAyesha");
  const [pick, setPick] = useState("Click Pick Winner");

  function choose() {
    const items = list.split("\n").map((s) => s.trim()).filter(Boolean);
    if (!items.length) return;
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    setPick(items[arr[0] % items.length]);
  }

  return (
    <div className="space-y-4">
      <textarea rows={5} value={list} onChange={(e) => setList(e.target.value)} className="w-full rounded-md border border-[#ded6c6] bg-white p-3 text-sm" />
      <div className="flex items-center justify-between gap-3">
        <button type="button" onClick={choose} className="rounded-md bg-[#ea580c] px-4 py-2 text-xs font-semibold text-white hover:bg-[#c2410c]">Pick Random</button>
        <p className="text-lg font-extrabold text-[#d97706]">{pick}</p>
      </div>
    </div>
  );
}

/* --- BUSINESS & CREATOR (8) --- */

export function InvoicePdfTool() {
  const [from, setFrom] = useState("Studio Ninja");
  const [client, setClient] = useState("Acme Labs");
  const [item, setItem] = useState("Web Design & Development");
  const [amount, setAmount] = useState("450");

  async function buildInvoice() {
    const doc = await PDFDocument.create();
    const page = doc.addPage([595, 842]);
    const font = await doc.embedFont(StandardFonts.Helvetica);
    const bold = await doc.embedFont(StandardFonts.HelveticaBold);

    page.drawText("INVOICE", { x: 50, y: 770, size: 24, font: bold, color: rgb(0.91, 0.34, 0.05) });
    page.drawText(`From: ${from}`, { x: 50, y: 725, size: 12, font: bold });
    page.drawText(`Bill To: ${client}`, { x: 50, y: 705, size: 12, font });
    page.drawText(`Item: ${item}`, { x: 50, y: 650, size: 12, font });
    page.drawText(`Total Due: $${amount}`, { x: 50, y: 615, size: 16, font: bold });

    downloadFile(await doc.save(), "invoice.pdf", "application/pdf");
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="text-xs font-semibold">From <input type="text" value={from} onChange={(e) => setFrom(e.target.value)} className="mt-1 w-full rounded-md border border-[#ded6c6] bg-white px-3 py-2 text-sm" /></label>
        <label className="text-xs font-semibold">Client <input type="text" value={client} onChange={(e) => setClient(e.target.value)} className="mt-1 w-full rounded-md border border-[#ded6c6] bg-white px-3 py-2 text-sm" /></label>
        <label className="text-xs font-semibold">Service / Item <input type="text" value={item} onChange={(e) => setItem(e.target.value)} className="mt-1 w-full rounded-md border border-[#ded6c6] bg-white px-3 py-2 text-sm" /></label>
        <label className="text-xs font-semibold">Amount ($) <input type="text" value={amount} onChange={(e) => setAmount(e.target.value)} className="mt-1 w-full rounded-md border border-[#ded6c6] bg-white px-3 py-2 text-sm" /></label>
      </div>
      <button type="button" onClick={buildInvoice} className="inline-flex items-center gap-1.5 rounded-md bg-[#ea580c] px-4 py-2 text-xs font-semibold text-white hover:bg-[#c2410c]">
        <Download className="h-3.5 w-3.5" />
        <span>Download Invoice PDF</span>
      </button>
    </div>
  );
}

export function UtmBuilderTool() {
  const [url, setUrl] = useState("https://dropdesk.pages.dev");
  const [source, setSource] = useState("twitter");
  const [medium, setMedium] = useState("social");
  const [campaign, setCampaign] = useState("launch");

  const finalUrl = `${url}?utm_source=${encodeURIComponent(source)}&utm_medium=${encodeURIComponent(medium)}&utm_campaign=${encodeURIComponent(campaign)}`;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="text-xs font-semibold">Base URL <input type="text" value={url} onChange={(e) => setUrl(e.target.value)} className="mt-1 w-full rounded-md border border-[#ded6c6] bg-white px-3 py-2 text-sm" /></label>
        <label className="text-xs font-semibold">Source <input type="text" value={source} onChange={(e) => setSource(e.target.value)} className="mt-1 w-full rounded-md border border-[#ded6c6] bg-white px-3 py-2 text-sm" /></label>
        <label className="text-xs font-semibold">Medium <input type="text" value={medium} onChange={(e) => setMedium(e.target.value)} className="mt-1 w-full rounded-md border border-[#ded6c6] bg-white px-3 py-2 text-sm" /></label>
        <label className="text-xs font-semibold">Campaign <input type="text" value={campaign} onChange={(e) => setCampaign(e.target.value)} className="mt-1 w-full rounded-md border border-[#ded6c6] bg-white px-3 py-2 text-sm" /></label>
      </div>
      <div className="rounded-lg border border-[#ded6c6] bg-[#faf7f0] p-3 font-mono text-xs break-all text-black">{finalUrl}</div>
    </div>
  );
}

export function SocialCounterTool() {
  const [post, setPost] = useState("21 browser tools with zero login: merge PDFs, blur screenshots, strip EXIF, and format JSON.");
  const len = post.length;
  return (
    <div className="space-y-4">
      <textarea rows={4} value={post} onChange={(e) => setPost(e.target.value)} className="w-full rounded-md border border-[#ded6c6] bg-white p-3 text-sm" />
      <div className="grid grid-cols-3 gap-3 text-center text-xs">
        <div className="rounded-lg border border-[#ded6c6] bg-[#faf7f0] p-3"><p className="text-[#5c5248]">X Post (280)</p><p className={`text-base font-extrabold ${len > 280 ? "text-[#dc2626]" : "text-[#059669]"}`}>{len}/280</p></div>
        <div className="rounded-lg border border-[#ded6c6] bg-[#faf7f0] p-3"><p className="text-[#5c5248]">X Bio (160)</p><p className={`text-base font-extrabold ${len > 160 ? "text-[#dc2626]" : "text-[#059669]"}`}>{len}/160</p></div>
        <div className="rounded-lg border border-[#ded6c6] bg-[#faf7f0] p-3"><p className="text-[#5c5248]">YT Title (100)</p><p className={`text-base font-extrabold ${len > 100 ? "text-[#dc2626]" : "text-[#059669]"}`}>{len}/100</p></div>
      </div>
    </div>
  );
}

export function HashtagCleanerTool() {
  const [input, setInput] = useState("ai tools, browser tools, pdf, ai tools, webdev");
  const tags = useMemo(() => {
    const uniq = Array.from(new Set(input.split(/[\s,]+/).map((s) => s.replace(/^#+/, "").trim()).filter(Boolean)));
    return uniq.map((t) => `#${t}`).join(" ");
  }, [input]);
  return (
    <div className="space-y-3">
      <input type="text" value={input} onChange={(e) => setInput(e.target.value)} className="w-full rounded-md border border-[#ded6c6] bg-white px-3 py-2 text-sm" />
      <div className="rounded-lg border border-[#ded6c6] bg-[#faf7f0] p-3 font-mono text-sm text-[#ea580c]">{tags || "—"}</div>
    </div>
  );
}

export function StudyChecklistTool() {
  const [items, setItems] = useState([
    { text: "Review Chapter 4 notes", done: true },
    { text: "Compress assignment PDF", done: false },
  ]);
  const [draft, setDraft] = useState("");
  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <input type="text" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Add task..." className="flex-1 rounded-md border border-[#ded6c6] bg-white px-3 py-2 text-sm" />
        <button type="button" onClick={() => { if (draft.trim()) { setItems((p) => [...p, { text: draft.trim(), done: false }]); setDraft(""); } }} className="rounded-md bg-[#ea580c] px-4 py-2 text-xs font-semibold text-white">Add</button>
      </div>
      <ul className="divide-y divide-[#ded6c6] rounded-lg border border-[#ded6c6] bg-white">
        {items.map((it, i) => (
          <li key={i} className="flex items-center justify-between px-3 py-2.5 text-sm">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input type="checkbox" checked={it.done} onChange={() => setItems((p) => p.map((x, idx) => (idx === i ? { ...x, done: !x.done } : x)))} />
              <span className={it.done ? "line-through text-[#5c5248]" : "text-black"}>{it.text}</span>
            </label>
            <button type="button" onClick={() => setItems((p) => p.filter((_, idx) => idx !== i))} className="text-xs text-[#dc2626]">Remove</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function EmailSigTool() {
  const [name, setName] = useState("NINJA");
  const [role, setRole] = useState("Creator @ DropDesk");
  const [link, setLink] = useState("https://x.com/NINJA____1");
  const html = `<div><strong>${name}</strong><br/><span>${role}</span><br/><a href="${link}">${link}</a></div>`;
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="rounded-md border border-[#ded6c6] bg-white px-3 py-2 text-sm" />
        <input type="text" value={role} onChange={(e) => setRole(e.target.value)} className="rounded-md border border-[#ded6c6] bg-white px-3 py-2 text-sm" />
        <input type="text" value={link} onChange={(e) => setLink(e.target.value)} className="rounded-md border border-[#ded6c6] bg-white px-3 py-2 text-sm" />
      </div>
      <pre className="overflow-x-auto rounded-lg border border-[#ded6c6] bg-[#faf7f0] p-3 font-mono text-xs">{html}</pre>
    </div>
  );
}

export function HabitStreakTool() {
  const [streak, setStreak] = useState(5);
  return (
    <div className="flex items-center justify-between rounded-lg border border-[#ded6c6] bg-[#faf7f0] p-5">
      <div>
        <p className="text-xs font-semibold text-[#5c5248]">Current Streak</p>
        <p className="text-3xl font-extrabold text-[#ea580c]">{streak} days</p>
      </div>
      <div className="flex gap-2">
        <button type="button" onClick={() => setStreak((s) => s + 1)} className="rounded-md bg-[#ea580c] px-4 py-2 text-xs font-semibold text-white">+1 Day</button>
        <button type="button" onClick={() => setStreak(0)} className="rounded-md border border-[#ded6c6] bg-white px-3 py-2 text-xs font-semibold">Reset</button>
      </div>
    </div>
  );
}

export function ReadingPlannerTool() {
  const [pages, setPages] = useState(320);
  const [days, setDays] = useState(14);
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <label className="text-xs font-semibold">Total Pages <input type="number" value={pages} onChange={(e) => setPages(Number(e.target.value))} className="mt-1 w-full rounded-md border border-[#ded6c6] bg-white px-3 py-2 text-sm" /></label>
        <label className="text-xs font-semibold">Days Available <input type="number" min={1} value={days} onChange={(e) => setDays(Number(e.target.value))} className="mt-1 w-full rounded-md border border-[#ded6c6] bg-white px-3 py-2 text-sm" /></label>
      </div>
      <div className="rounded-lg border border-[#ded6c6] bg-[#faf7f0] p-4">
        <p className="text-2xl font-extrabold text-[#ea580c]">{Math.ceil(pages / Math.max(1, days))} pages / day</p>
      </div>
    </div>
  );
}
