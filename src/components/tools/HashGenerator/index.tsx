"use client";

import { useEffect, useState } from "react";
import { Hash } from "lucide-react";
import { md5 } from "@/lib/md5";
import CopyButton from "../CopyButton";
import { cardClass, inputClass, labelClass, textareaClass } from "../ui";

const ALGORITHMS = ["MD5", "SHA-1", "SHA-256", "SHA-384", "SHA-512"] as const;
type Algorithm = (typeof ALGORITHMS)[number];

const SUBTLE_NAMES: Partial<Record<Algorithm, string>> = {
  "SHA-1": "SHA-1",
  "SHA-256": "SHA-256",
  "SHA-384": "SHA-384",
  "SHA-512": "SHA-512",
};

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export default function HashGenerator() {
  const [text, setText] = useState("");
  const [algorithms, setAlgorithms] = useState<Algorithm[]>([
    "MD5",
    "SHA-1",
    "SHA-256",
  ]);
  const [hashes, setHashes] = useState<Partial<Record<Algorithm, string>>>({});
  const [error, setError] = useState<string | null>(null);

  const toggle = (algorithm: Algorithm) => {
    setAlgorithms((previous) =>
      previous.includes(algorithm)
        ? previous.filter((item) => item !== algorithm)
        : [...previous, algorithm]
    );
  };

  useEffect(() => {
    let cancelled = false;

    const compute = async () => {
      if (!text) {
        setHashes({});
        setError(null);
        return;
      }
      try {
        const encoder = new TextEncoder();
        const next: Partial<Record<Algorithm, string>> = {};

        for (const algorithm of algorithms) {
          if (algorithm === "MD5") {
            next.MD5 = md5(text);
            continue;
          }
          const subtleName = SUBTLE_NAMES[algorithm];
          if (!subtleName) continue;
          const digest = await crypto.subtle.digest(subtleName, encoder.encode(text));
          next[algorithm] = toHex(digest);
        }

        if (!cancelled) {
          setHashes(next);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Could not compute hashes.");
        }
      }
    };

    void compute();
    return () => {
      cancelled = true;
    };
  }, [text, algorithms]);

  return (
    <div className="space-y-5">
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className={cardClass}>
        <label className={labelClass} htmlFor="hash-text">
          Text to hash
        </label>
        <textarea
          id="hash-text"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Type or paste any text…"
          className={textareaClass}
        />

        <div className="mt-4">
          <span className={labelClass}>Algorithms</span>
          <div className="flex flex-wrap gap-2">
            {ALGORITHMS.map((algorithm) => {
              const active = algorithms.includes(algorithm);
              return (
                <button
                  key={algorithm}
                  onClick={() => toggle(algorithm)}
                  className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? "border-accent bg-accent text-white"
                      : "border-border bg-warm-white text-ink-muted hover:border-accent hover:text-accent"
                  }`}
                >
                  {algorithm}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {algorithms.length === 0 && (
        <p className="rounded-xl border border-border bg-warm-white px-4 py-3 text-sm text-ink-muted">
          Select at least one algorithm.
        </p>
      )}

      <div className="space-y-3">
        {algorithms.map((algorithm) => {
          const value = hashes[algorithm];
          if (!value) return null;
          return (
            <div key={algorithm} className={cardClass}>
              <div className="mb-2 flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-sm font-bold text-ink">
                  <Hash size={15} className="text-accent" /> {algorithm}
                </span>
                <CopyButton value={value} />
              </div>
              <input readOnly value={value} className={`${inputClass} font-mono text-xs`} />
            </div>
          );
        })}
      </div>

      {text && algorithms.includes("MD5") && (
        <p className="text-xs text-ink-faint">
          MD5 is fast but not collision-resistant — use it for checksums, not security.
        </p>
      )}
    </div>
  );
}
