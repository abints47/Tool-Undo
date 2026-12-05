"use client";

import { useState } from "react";
import { KeyRound, RefreshCw } from "lucide-react";
import CopyButton from "../CopyButton";
import { cardClass, labelClass, primaryButton } from "../ui";

const SETS = {
  lower: "abcdefghijklmnopqrstuvwxyz",
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  numbers: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{};:,.?/",
};
const AMBIGUOUS = /[Il1O0o]/g;

function randomInt(max: number): number {
  if (max <= 0) return 0;
  const limit = Math.floor(0x100000000 / max) * max;
  const buffer = new Uint32Array(1);
  do {
    crypto.getRandomValues(buffer);
  } while (buffer[0] >= limit);
  return buffer[0] % max;
}

function uuidV4(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0"));
  return `${hex.slice(0, 4).join("")}-${hex.slice(4, 6).join("")}-${hex
    .slice(6, 8)
    .join("")}-${hex.slice(8, 10).join("")}-${hex.slice(10, 16).join("")}`;
}

type Options = {
  length: number;
  lower: boolean;
  upper: boolean;
  numbers: boolean;
  symbols: boolean;
  avoidAmbiguous: boolean;
};

function makePassword(options: Options): string {
  let pools: string[] = [];
  if (options.lower) pools.push(SETS.lower);
  if (options.upper) pools.push(SETS.upper);
  if (options.numbers) pools.push(SETS.numbers);
  if (options.symbols) pools.push(SETS.symbols);

  if (options.avoidAmbiguous) {
    pools = pools.map((pool) => pool.replace(AMBIGUOUS, ""));
  }
  pools = pools.filter(Boolean);
  if (pools.length === 0) return "";

  const all = pools.join("");
  const length = Math.max(options.length, pools.length);
  const chars: string[] = [];

  // Guarantee one character from every selected set.
  pools.forEach((pool) => chars.push(pool[randomInt(pool.length)]));
  while (chars.length < length) chars.push(all[randomInt(all.length)]);

  for (let index = chars.length - 1; index > 0; index -= 1) {
    const swap = randomInt(index + 1);
    [chars[index], chars[swap]] = [chars[swap], chars[index]];
  }
  return chars.join("");
}

export default function Generators() {
  const [tab, setTab] = useState<"uuid" | "password">("uuid");
  const [uuids, setUuids] = useState<string[]>([]);
  const [passwords, setPasswords] = useState<string[]>([]);
  const [options, setOptions] = useState<Options>({
    length: 20,
    lower: true,
    upper: true,
    numbers: true,
    symbols: true,
    avoidAmbiguous: false,
  });
  const [warning, setWarning] = useState<string | null>(null);

  const generateUuids = () => {
    setUuids(Array.from({ length: 5 }, () => uuidV4()));
  };

  const generatePasswords = () => {
    if (!options.lower && !options.upper && !options.numbers && !options.symbols) {
      setWarning("Pick at least one character set.");
      return;
    }
    setWarning(null);
    setPasswords(Array.from({ length: 5 }, () => makePassword(options)));
  };

  const toggleOption = (key: keyof Omit<Options, "length">) => {
    setOptions((previous) => ({ ...previous, [key]: !previous[key] }));
  };

  return (
    <div className="space-y-5">
      <div className="inline-flex rounded-full border border-border bg-warm-white p-1">
        {(["uuid", "password"] as const).map((item) => (
          <button
            key={item}
            onClick={() => setTab(item)}
            className={`rounded-full px-5 py-2 text-sm font-semibold capitalize transition-colors ${
              tab === item ? "bg-accent text-white" : "text-ink-muted hover:text-ink"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      {tab === "uuid" ? (
        <>
          <div className={cardClass}>
            <p className="text-sm text-ink-muted">
              UUID v4 values are generated with the Web Crypto API — random every time.
            </p>
            <button onClick={generateUuids} className={`${primaryButton} mt-4`}>
              <RefreshCw size={16} /> Generate 5 UUIDs
            </button>
          </div>

          {uuids.length > 0 && (
            <div className="space-y-2">
              {uuids.map((value) => (
                <div
                  key={value}
                  className="flex items-center gap-3 rounded-xl border border-border bg-warm-white px-4 py-3"
                >
                  <code className="min-w-0 flex-1 truncate font-mono text-sm text-ink">
                    {value}
                  </code>
                  <CopyButton value={value} label="Copy" />
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        <>
          <div className={cardClass}>
            <div className="mb-4">
              <label className={labelClass} htmlFor="password-length">
                Length — {options.length} characters
              </label>
              <input
                id="password-length"
                type="range"
                min={8}
                max={64}
                value={options.length}
                onChange={(event) =>
                  setOptions((previous) => ({
                    ...previous,
                    length: Number(event.target.value),
                  }))
                }
                className="w-full accent-accent"
              />
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              {(
                [
                  ["lower", "Lowercase (a-z)"],
                  ["upper", "Uppercase (A-Z)"],
                  ["numbers", "Numbers (0-9)"],
                  ["symbols", "Symbols (!@#$…)"],
                  ["avoidAmbiguous", "Avoid ambiguous (Il1O0)"],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="flex items-center gap-2 text-sm text-ink-muted">
                  <input
                    type="checkbox"
                    checked={options[key]}
                    onChange={() => toggleOption(key)}
                    className="h-4 w-4 accent-accent"
                  />
                  {label}
                </label>
              ))}
            </div>

            {warning && <p className="mt-3 text-sm text-red-600">{warning}</p>}

            <button onClick={generatePasswords} className={`${primaryButton} mt-4`}>
              <KeyRound size={16} /> Generate 5 passwords
            </button>
          </div>

          {passwords.length > 0 && (
            <div className="space-y-2">
              {passwords.map((value) => (
                <div
                  key={value}
                  className="flex items-center gap-3 rounded-xl border border-border bg-warm-white px-4 py-3"
                >
                  <code className="min-w-0 flex-1 break-all font-mono text-sm text-ink">
                    {value}
                  </code>
                  <CopyButton value={value} label="Copy" />
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
