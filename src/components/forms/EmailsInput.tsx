"use client";

import React, { useMemo, useRef, useState } from "react";

export type EmailsInputProps = {
  value: string[];
  onChange: (v: string[]) => void;
  placeholder?: string;
  max?: number;
  disabled?: boolean;
  suggestions?: string[];
  label?: string;
  description?: string;
};

function isValidEmail(email: string) {
  const s = email.trim().toLowerCase();
  // Basic practical validation, not strict RFC
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
}

export default function EmailsInput({ value, onChange, placeholder, max = 50, disabled, suggestions, label, description }: EmailsInputProps) {
  const [input, setInput] = useState("");
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const normalized = useMemo(() => Array.from(new Set((value || []).map(v => v.trim().toLowerCase()).filter(Boolean))), [value]);
  const invalids = useMemo(() => normalized.filter(v => !isValidEmail(v)), [normalized]);

  const parseTokens = (raw: string) => raw.split(/[\s,;\n]+/g).map(s => s.trim()).filter(Boolean);

  const addFromInput = () => {
    if (!input) return;
    const tokens = parseTokens(input);
    if (tokens.length === 0) return;
    let next = [...normalized];
    for (const t of tokens) {
      if (next.length >= max) break;
      const email = t.toLowerCase();
      if (!next.includes(email)) next.push(email);
    }
    onChange(next);
    setInput("");
  };

  const onKeyDown: React.KeyboardEventHandler<HTMLInputElement> = (e) => {
    if (e.key === "Enter" || e.key === "," || e.key === " ") {
      e.preventDefault();
      addFromInput();
    } else if (e.key === "Backspace" && !input && normalized.length > 0) {
      const next = normalized.slice(0, -1);
      onChange(next);
    }
  };

  const onPaste: React.ClipboardEventHandler<HTMLInputElement> = (e) => {
    const text = e.clipboardData.getData("text");
    const tokens = parseTokens(text);
    if (tokens.length) {
      e.preventDefault();
      let next = [...normalized];
      for (const t of tokens) {
        if (next.length >= max) break;
        const email = t.toLowerCase();
        if (!next.includes(email)) next.push(email);
      }
      onChange(next);
    }
  };

  const removeAt = (idx: number) => {
    const next = normalized.filter((_, i) => i !== idx);
    onChange(next);
  };

  return (
    <div>
      {label && <label className="block text-sm text-gray-700 mb-1">{label}</label>}
      {description && <div className="text-xs text-gray-500 mb-1">{description}</div>}
      <div className={`min-h-[42px] w-full rounded border px-2 py-1 flex flex-wrap gap-1 ${focused ? "border-blue-600 ring-2 ring-blue-300" : "border-gray-400"} ${disabled ? "bg-gray-50 opacity-80" : "bg-white"}`} onClick={() => inputRef.current?.focus()}>
        {normalized.map((email, idx) => {
          const invalid = !isValidEmail(email);
          return (
            <span key={email+idx} className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs border ${invalid ? "bg-red-200 border-red-600 text-red-900" : "bg-gray-200 border-gray-500 text-gray-900"}`}>
              <span className="inline-flex items-center justify-center h-5 w-5 rounded-full bg-white border text-[10px] uppercase">{email[0]}</span>
              <span>{email}</span>
              {!disabled && (
                <button type="button" className="ml-1 text-gray-700 hover:text-gray-900" onClick={(e) => { e.stopPropagation(); removeAt(idx); }} aria-label={`Remove ${email}`}>
                  ×
                </button>
              )}
            </span>
          );
        })}
        {!disabled && (
          <input
            ref={inputRef}
            className="flex-1 min-w-[160px] outline-none text-sm py-1 placeholder:text-gray-600"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            onPaste={onPaste}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder={placeholder || "adauga email si apasa Enter"}
          />
        )}
      </div>
      <div className="mt-1 flex items-center justify-between text-xs">
        <div className={invalids.length ? "text-red-700" : "text-gray-700"}>
          {invalids.length ? `${invalids.length} invalid` : `${normalized.length}/${max}`}
        </div>
      </div>
    </div>
  );
}
