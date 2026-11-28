"use client";

import { useEffect, useId, useRef, useState } from "react";

export type GoldSelectOption = { value: string; label: string };
export type GoldSelectGroup = { label: string; options: GoldSelectOption[] };

export function GoldSelect({
  name,
  value,
  defaultValue = "",
  onChange,
  options = [],
  groups,
  placeholder = "Select",
  className = "",
}: {
  name: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  options?: GoldSelectOption[];
  groups?: GoldSelectGroup[];
  placeholder?: string;
  className?: string;
}) {
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [internal, setInternal] = useState(defaultValue);
  const current = value ?? internal;
  const rows = groups?.length ? groups : [{ label: "", options }];
  const selected = rows.flatMap((row) => row.options).find((opt) => opt.value === current);

  useEffect(() => {
    const close = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const pick = (next: string) => {
    if (value === undefined) setInternal(next);
    onChange?.(next);
    setOpen(false);
  };

  return (
    <div
      ref={rootRef}
      className={`relative w-full ${open ? "z-50" : "z-0"} ${className}`}
    >
      <input type="hidden" name={name} value={current} />
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((v) => !v)}
        className={`flex w-full items-center justify-between gap-3 rounded-[0.9rem] border bg-[rgba(2,6,23,0.7)] px-4 py-3 text-left outline-none transition ${
          open
            ? "border-gold shadow-[0_0_0_3px_rgba(212,175,55,0.15)]"
            : "border-gold/25"
        }`}
      >
        <span className={selected ? "text-ink" : "text-muted"}>
          {selected?.label || placeholder}
        </span>
        <svg
          className={`shrink-0 text-gold-light transition ${open ? "rotate-180" : ""}`}
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden
        >
          <path
            d="M6 9l6 6 6-6"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      {open ? (
        <ul
          id={listId}
          role="listbox"
          className="absolute top-[calc(100%+0.4rem)] right-0 left-0 z-50 max-h-72 overflow-auto rounded-2xl border border-gold/35 bg-navy-2 p-1.5 shadow-[0_18px_50px_rgba(0,0,0,0.5)]"
        >
          {rows.map((group) => (
            <li key={group.label || "options"}>
              {group.label ? (
                <p className="px-3 pt-2 pb-1 text-[10px] tracking-[0.18em] text-gold uppercase">
                  {group.label}
                </p>
              ) : null}
              {group.options.map((opt) => (
                <button
                  key={opt.value || "empty"}
                  type="button"
                  role="option"
                  aria-selected={opt.value === current}
                  className={`block w-full rounded-xl px-3 py-2.5 text-left transition ${
                    opt.value === current
                      ? "bg-gold/20 text-gold-light"
                      : "text-ink hover:bg-gold/10 hover:text-gold-light"
                  }`}
                  onClick={() => pick(opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
