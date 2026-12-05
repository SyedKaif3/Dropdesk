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
