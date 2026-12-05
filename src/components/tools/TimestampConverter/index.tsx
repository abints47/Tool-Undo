"use client";

import { useState } from "react";
import { AlertCircle, Clock } from "lucide-react";
import CopyButton from "../CopyButton";
import { inputClass, labelClass, cardClass } from "../ui";

function toLocalInput(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

function relative(date: Date): string {
  const diff = date.getTime() - Date.now();
  const absolute = Math.abs(diff);
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ["year", 31_536_000_000],
    ["month", 2_592_000_000],
    ["day", 86_400_000],
    ["hour", 3_600_000],
    ["minute", 60_000],
    ["second", 1000],
  ];
  const formatter = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" });
  for (const [unit, milliseconds] of units) {
    if (absolute >= milliseconds || unit === "second") {
      return formatter.format(Math.round(diff / milliseconds), unit);
    }
  }
  return "now";
}

export default function TimestampConverter() {
  const [now] = useState(() => new Date());
  const [timestamp, setTimestamp] = useState(() => String(Math.floor(now.getTime() / 1000)));
  const [localInput, setLocalInput] = useState(() => toLocalInput(now));

  const trimmed = timestamp.trim();
  const numeric = Number(trimmed);
  const isNumber = trimmed !== "" && Number.isFinite(numeric);
  const milliseconds = isNumber
    ? Math.abs(numeric) < 100_000_000_000
      ? numeric * 1000
      : numeric
    : Number.NaN;
  const date = new Date(milliseconds);
  const valid = isNumber && !Number.isNaN(date.getTime());

  const localDate = localInput ? new Date(localInput) : null;
  const localValid = localDate !== null && !Number.isNaN(localDate.getTime());

  const useNow = () => {
    const current = new Date();
    setTimestamp(String(Math.floor(current.getTime() / 1000)));
    setLocalInput(toLocalInput(current));
  };

  return (
    <div className="space-y-5">
      <div className={cardClass}>
        <div className="mb-3 flex items-center justify-between">
          <label className={labelClass} htmlFor="timestamp-input">
            Unix timestamp (seconds or milliseconds)
          </label>
          <button onClick={useNow} className="text-xs font-semibold text-accent hover:text-accent-hover">
            Use current time
          </button>
        </div>
        <input
          id="timestamp-input"
          type="text"
          inputMode="numeric"
          value={timestamp}
          onChange={(event) => setTimestamp(event.target.value)}
          placeholder="1764950400"
          className={`${inputClass} font-mono`}
        />
        <p className="mt-2 text-xs text-ink-faint">
          {isNumber
            ? Math.abs(numeric) < 100_000_000_000
              ? "Detected as seconds — converted to milliseconds automatically."
              : "Detected as milliseconds."
            : "Enter a numeric Unix timestamp."}
        </p>
      </div>

      {!valid ? (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle size={18} />
          That timestamp is not a valid date.
        </div>
      ) : (
        <div className={cardClass}>
          <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-ink">
            <Clock size={16} className="text-accent" /> Readable date
          </h2>
          <ul className="space-y-2">
            {[
              ["Local time", date.toLocaleString()],
              ["UTC", date.toUTCString()],
              ["ISO 8601", date.toISOString()],
              ["Unix seconds", String(Math.floor(date.getTime() / 1000))],
              ["Unix milliseconds", String(date.getTime())],
              ["Relative", relative(date)],
            ].map(([label, value]) => (
              <li
                key={label}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-warm-50/60 px-3.5 py-2.5"
              >
                <span className="text-xs text-ink-muted">{label}</span>
                <div className="flex items-center gap-2">
                  <span className="break-all font-mono text-sm font-semibold text-ink">
                    {value}
                  </span>
                  <CopyButton value={value} label="Copy" />
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className={cardClass}>
        <label className={labelClass} htmlFor="timestamp-local">
          Date and time → Unix timestamp
        </label>
        <input
          id="timestamp-local"
          type="datetime-local"
          value={localInput}
          onChange={(event) => setLocalInput(event.target.value)}
          className={inputClass}
        />
        {localValid && localDate ? (
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {[
              ["Unix seconds", String(Math.floor(localDate.getTime() / 1000))],
              ["Unix milliseconds", String(localDate.getTime())],
            ].map(([label, value]) => (
              <div
                key={label}
                className="flex items-center justify-between gap-2 rounded-xl border border-border bg-warm-50/60 px-3.5 py-2.5"
              >
                <span className="text-xs text-ink-muted">{label}</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-semibold text-ink">{value}</span>
                  <CopyButton value={value} label="Copy" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-2 text-xs text-ink-faint">Pick a date and time above.</p>
        )}
      </div>
    </div>
  );
}
