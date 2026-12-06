"use client";

import React, { useState } from "react";
import { Copy, Check, RefreshCw } from "lucide-react";

function CopyBtn({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(value);
        setCopied(true);
        setTimeout(() => setCopied(false), 1200);
      }}
      className="inline-flex items-center gap-1 rounded-lg border border-[#e6ddd0] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#181410] hover:border-[#ea580c]"
    >
      {copied ? <Check className="h-3 w-3 text-[#059669]" /> : <Copy className="h-3 w-3" />}
      <span>{copied ? "Copied" : "Copy"}</span>
    </button>
  );
}

/* 9. JSON Formatter & Minifier */
export function JsonTool() {
  const [input, setInput] = useState('{"project":"DropDesk","local":true,"loginRequired":false}');
  const [error, setError] = useState("");

  function format(spaces: number) {
    try {
      const parsed = JSON.parse(input);
      setInput(JSON.stringify(parsed, null, spaces));
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Invalid JSON");
    }
  }

  return (
    <div className="space-y-3">
      <textarea
        rows={7}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        className="w-full rounded-lg border border-[#e6ddd0] bg-[#faf7f0] p-3 font-mono text-xs text-[#181410] focus:border-[#ea580c] focus:bg-white focus:outline-none"
      />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-2">
          <button type="button" onClick={() => format(2)} className="rounded-lg bg-[#ea580c] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#c2410c]">
            Format (2 spaces)
          </button>
          <button type="button" onClick={() => format(0)} className="rounded-lg border border-[#e6ddd0] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#181410] hover:border-[#ea580c]">
            Minify
          </button>
        </div>
        <CopyBtn value={input} />
      </div>
      {error && <p className="text-xs font-semibold text-[#dc2626]">{error}</p>}
    </div>
  );
}

/* 10. Local JWT Inspector */
export function JwtTool() {
  const [token, setToken] = useState(
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6Ik5JTkpBIiwicm9sZSI6ImNyZWF0b3IifQ.signature"
  );

  function decodePart(part: string) {
    try {
      const b64 = part.replace(/-/g, "+").replace(/_/g, "/");
      return JSON.stringify(JSON.parse(atob(b64)), null, 2);
    } catch {
      return "Invalid segment";
    }
  }

  const parts = token.trim().split(".");

  return (
    <div className="space-y-3">
      <textarea
        rows={3}
        value={token}
        onChange={(e) => setToken(e.target.value)}
        placeholder="Paste JWT here (never leaves your browser)"
        className="w-full rounded-lg border border-[#e6ddd0] bg-[#faf7f0] p-3 font-mono text-xs text-[#181410] focus:border-[#ea580c] focus:bg-white focus:outline-none"
      />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-[#e6ddd0] bg-[#faf7f0] p-3">
          <p className="text-[10px] font-bold uppercase tracking-wider text-[#5c5248]">Header</p>
          <pre className="mt-1.5 overflow-x-auto font-mono text-[11px] text-[#181410]">
            {parts[0] ? decodePart(parts[0]) : "—"}
          </pre>
        </div>
        <div className="rounded-lg border border-[#e6ddd0] bg-[#faf7f0] p-3">
          <p className="text-[10px] font-bold uppercase tracking-wider text-[#5c5248]">Payload</p>
          <pre className="mt-1.5 overflow-x-auto font-mono text-[11px] text-[#181410]">
            {parts[1] ? decodePart(parts[1]) : "—"}
          </pre>
        </div>
      </div>
    </div>
  );
}

/* 11. Hash & Base64 Tool */
export function HashBase64Tool() {
  const [text, setText] = useState("DropDesk");
  const [sha256, setSha256] = useState("");
  const [b64, setB64] = useState("");
  const [decoded, setDecoded] = useState("");

  async function compute(val: string) {
    setText(val);
    try {
      setB64(btoa(unescape(encodeURIComponent(val))));
    } catch {
      setB64("—");
    }
    try {
      setDecoded(decodeURIComponent(escape(atob(val.trim()))));
    } catch {
      setDecoded("");
    }
    if (typeof crypto !== "undefined" && crypto.subtle) {
      const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(val));
      const hex = Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
      setSha256(hex);
    }
  }

  return (
    <div className="space-y-3">
      <textarea
        rows={3}
        value={text}
        onChange={(e) => compute(e.target.value)}
        className="w-full rounded-lg border border-[#e6ddd0] bg-[#faf7f0] p-3 text-xs text-[#181410] focus:border-[#ea580c] focus:bg-white focus:outline-none"
      />
      <button type="button" onClick={() => compute(text)} className="rounded-lg bg-[#ea580c] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#c2410c]">
        Compute SHA-256 &amp; Base64
      </button>
      {sha256 && (
        <div className="space-y-2 rounded-lg border border-[#e6ddd0] bg-[#faf7f0] p-3 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-[#5c5248]">SHA-256</span>
            <CopyBtn value={sha256} />
          </div>
          <p className="break-all font-mono text-[11px] text-[#181410]">{sha256}</p>
          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="font-bold text-[#5c5248]">Base64 Encoded</span>
            <CopyBtn value={b64} />
          </div>
          <p className="break-all font-mono text-[11px] text-[#181410]">{b64}</p>
          {decoded && (
            <>
              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="font-bold text-[#5c5248]">Base64 Decoded</span>
                <CopyBtn value={decoded} />
              </div>
              <p className="break-all font-mono text-[11px] text-[#181410]">{decoded}</p>
            </>
          )}
        </div>
      )}
    </div>
  );
}

/* 12. Secure Password & Key Generator */
function generateSecret(length: number, symbols: boolean) {
  const chars =
    "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789" +
    (symbols ? "!@#$%^&*-_+=" : "");
  const arr = new Uint32Array(length);
  crypto.getRandomValues(arr);
  return Array.from(arr, (n) => chars[n % chars.length]).join("");
}

export function PasswordGenTool() {
  const [length, setLength] = useState(20);
  const [symbols, setSymbols] = useState(true);
  const [secret, setSecret] = useState("x9K#m2Pq!7vR4@zL8wN3");

  function regenerate(len = length, sym = symbols) {
    setSecret(generateSecret(len, sym));
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 rounded-lg border border-[#e6ddd0] bg-[#faf7f0] px-3.5 py-3">
        <code className="break-all font-mono text-sm font-bold text-[#181410]">{secret}</code>
        <CopyBtn value={secret} />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="flex items-center gap-2 text-xs font-semibold text-[#181410]">
          <span>Length ({length}):</span>
          <input
            type="range"
            min={8}
            max={48}
            value={length}
            onChange={(e) => {
              const v = Number(e.target.value);
              setLength(v);
              regenerate(v, symbols);
            }}
            className="accent-[#ea580c]"
          />
        </label>
        <label className="flex items-center gap-1.5 text-xs font-semibold text-[#181410]">
          <input
            type="checkbox"
            checked={symbols}
            onChange={(e) => {
              setSymbols(e.target.checked);
              regenerate(length, e.target.checked);
            }}
          />
          <span>Symbols</span>
        </label>
        <button
          type="button"
          onClick={() => regenerate()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#ea580c] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#c2410c]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Generate</span>
        </button>
      </div>
    </div>
  );
}

/* 5. Parameterized Developer Utility Suite (11 Dev tools) */
const HTTP_CODES = [
  ["200", "OK — Request succeeded"],
  ["201", "Created — New resource created"],
  ["204", "No Content — Success, empty body"],
  ["301", "Moved Permanently — Permanent redirect"],
  ["304", "Not Modified — Cached version valid"],
  ["400", "Bad Request — Invalid syntax or payload"],
  ["401", "Unauthorized — Authentication required"],
  ["403", "Forbidden — Insufficient permissions"],
  ["404", "Not Found — Resource does not exist"],
  ["429", "Too Many Requests — Rate limited"],
  ["500", "Internal Server Error — Server failure"],
  ["502", "Bad Gateway — Invalid upstream response"],
  ["503", "Service Unavailable — Server overloaded"],
];

export function DevUtilitySuite({ toolId }: { toolId: string }) {
  const [input, setInput] = useState(
    toolId === "url-encode"
      ? "https://dropdesk.pages.dev/?q=pdf merge&tab=tools"
      : toolId === "regex-tester"
      ? "Order #1024 shipped to user@example.com on 2026-12-06"
      : toolId === "unix-time"
      ? "1796550000"
      : toolId === "cron-helper"
      ? "*/15 * * * *"
      : toolId === "color-convert"
      ? "#ea580c"
      : toolId === "ip-subnet"
      ? "192.168.1.0/24"
      : toolId === "env-parser"
      ? "NEXT_PUBLIC_APP=DropDesk\nPORT=3000"
      : "body { color: #181410; /* main text */ margin: 0px; }"
  );
  const [pattern, setPattern] = useState("[a-z0-9._%+-]+@[a-z0-9.-]+\\.[a-z]{2,}");
  const [uuids, setUuids] = useState<string[]>([
    "550e8400-e29b-41d4-a716-446655440000",
    "6ba7b810-9dad-11d1-80b4-00c04fd430c8",
  ]);

  const output = (() => {
    try {
      switch (toolId) {
        case "url-encode":
          return `Encoded:\n${encodeURIComponent(input)}\n\nDecoded:\n${decodeURIComponent(input)}`;
        case "html-entities":
          return input.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
        case "regex-tester": {
          const rx = new RegExp(pattern, "gi");
          const matches = input.match(rx) ?? [];
          return matches.length ? `Matches (${matches.length}):\n${matches.join("\n")}` : "No matches found.";
        }
        case "unix-time": {
          const n = Number(input.trim());
          if (isNaN(n)) return "Enter a Unix timestamp in seconds.";
          const d = new Date(n * 1000);
          return `UTC: ${d.toUTCString()}\nISO: ${d.toISOString()}\nLocal: ${d.toLocaleString()}`;
        }
        case "cron-helper": {
          const parts = input.trim().split(/\s+/);
          if (parts.length !== 5) return "Enter a 5-field cron (min hour day month weekday).";
          return `Minute: ${parts[0]}\nHour: ${parts[1]}\nDay of Month: ${parts[2]}\nMonth: ${parts[3]}\nDay of Week: ${parts[4]}`;
        }
        case "http-status": {
          const q = input.trim().toLowerCase();
          return HTTP_CODES.filter(([c, d]) => !q || c.includes(q) || d.toLowerCase().includes(q)).map(([c, d]) => `${c} — ${d}`).join("\n");
        }
        case "css-minify":
          return input.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s+/g, " ").replace(/\s*([{}:;,])\s*/g, "$1").trim();
        case "color-convert": {
          const hex = input.trim().replace(/^#/, "");
          if (hex.length !== 6) return "Enter a 6-digit hex color like #ea580c";
          const r = parseInt(hex.slice(0, 2), 16);
          const g = parseInt(hex.slice(2, 4), 16);
          const b = parseInt(hex.slice(4, 6), 16);
          return `HEX: #${hex.toUpperCase()}\nRGB: rgb(${r}, ${g}, ${b})`;
        }
        case "ip-subnet": {
          const [ip, maskStr] = input.trim().split("/");
          const mask = Number(maskStr);
          if (!ip || isNaN(mask) || mask < 0 || mask > 32) return "Enter CIDR like 192.168.1.0/24";
          const hosts = mask >= 31 ? (mask === 32 ? 1 : 2) : Math.pow(2, 32 - mask) - 2;
          return `IP: ${ip}\nPrefix: /${mask}\nUsable Hosts: ${hosts.toLocaleString()}`;
        }
        case "env-parser": {
          const obj: Record<string, string> = {};
          input.split(/\r?\n/).forEach((l) => {
            const idx = l.indexOf("=");
            if (idx > 0 && !l.trim().startsWith("#")) obj[l.slice(0, idx).trim()] = l.slice(idx + 1).trim();
          });
          return JSON.stringify(obj, null, 2);
        }
        default:
          return input;
      }
    } catch (e) {
      return `Error: ${e instanceof Error ? e.message : "Invalid input"}`;
    }
  })();

  if (toolId === "uuid-gen") {
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => setUuids(Array.from({ length: 5 }, () => crypto.randomUUID()))}
          className="rounded-md bg-[#ea580c] px-4 py-2 text-xs font-semibold text-white"
        >
          Generate 5 UUIDs
        </button>
        <div className="space-y-2">
          {uuids.map((u) => (
            <div key={u} className="flex items-center justify-between rounded-md border border-[#e6ddd0] bg-[#faf7f0] px-3 py-2 font-mono text-xs">
              <span>{u}</span>
              <CopyBtn value={u} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {toolId === "regex-tester" && (
        <input type="text" value={pattern} onChange={(e) => setPattern(e.target.value)} placeholder="Regex pattern" className="w-full rounded-md border border-[#e6ddd0] bg-white px-3 py-2 font-mono text-xs" />
      )}
      <textarea
        rows={4}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder={toolId === "http-status" ? "Filter status code (e.g. 404 or rate)..." : "Input..."}
        className="w-full rounded-md border border-[#e6ddd0] bg-[#faf7f0] p-3 font-mono text-xs"
      />
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-[#5c5248]">Output</span>
        <CopyBtn value={output} />
      </div>
      <pre className="max-h-64 overflow-auto whitespace-pre-wrap rounded-md border border-[#e6ddd0] bg-[#faf7f0] p-3 font-mono text-xs text-[#181410]">{output}</pre>
    </div>
  );
}
