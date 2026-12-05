"use client";

import { useState } from "react";
import { AlertCircle, Braces, CheckCircle2, Download, RotateCcw } from "lucide-react";
import { downloadBlob } from "@/lib/client-utils";
import CopyButton from "../CopyButton";
import { cardClass, labelClass, primaryButton, secondaryButton, textareaClass } from "../ui";

export default function JsonFormatter() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [indent, setIndent] = useState(2);
  const [error, setError] = useState<string | null>(null);
  const [valid, setValid] = useState(false);

  const run = (mode: "format" | "minify") => {
    if (!input.trim()) {
      setOutput("");
      setError(null);
      setValid(false);
      return;
    }
    try {
      const parsed = JSON.parse(input);
      const spacing = mode === "minify" ? undefined : indent;
      setOutput(JSON.stringify(parsed, null, spacing));
      setError(null);
      setValid(true);
    } catch (err) {
      setOutput("");
      setValid(false);
      setError(err instanceof Error ? err.message : "Invalid JSON.");
    }
  };

  const reset = () => {
    setInput("");
    setOutput("");
    setError(null);
    setValid(false);
  };

  const download = () => {
    if (!output) return;
    downloadBlob(new Blob([output], { type: "application/json" }), "formatted.json");
  };

  return (
    <div className="space-y-5">
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <span className="break-words">{error}</span>
        </div>
      )}

      {valid && !error && (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          <CheckCircle2 size={18} />
          Valid JSON
        </div>
      )}

      <div className={cardClass}>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <label className={`${labelClass} mb-0`} htmlFor="json-input">
            JSON input
          </label>
          <label className="flex items-center gap-2 text-xs text-ink-muted">
            Indent
            <select
              value={indent}
              onChange={(event) => setIndent(Number(event.target.value))}
              className="rounded-lg border border-border bg-warm-white px-2 py-1 text-xs text-ink"
            >
              <option value={2}>2 spaces</option>
              <option value={4}>4 spaces</option>
            </select>
          </label>
        </div>
        <textarea
          id="json-input"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder='{"hello":"world"}'
          className={textareaClass}
          spellCheck={false}
        />

        <div className="mt-4 flex flex-wrap gap-3">
          <button onClick={() => run("format")} className={primaryButton}>
            <Braces size={16} /> Format
          </button>
          <button onClick={() => run("minify")} className={secondaryButton}>
            Minify
          </button>
          <button onClick={reset} className={secondaryButton}>
            <RotateCcw size={16} /> Clear
          </button>
        </div>
      </div>

      {output && (
        <div className={cardClass}>
          <label className={labelClass} htmlFor="json-output">
            Formatted output
          </label>
          <textarea
            id="json-output"
            readOnly
            value={output}
            className={textareaClass}
            spellCheck={false}
          />
          <div className="mt-3 flex flex-wrap gap-2">
            <CopyButton value={output} />
            <button onClick={download} className={secondaryButton}>
              <Download size={16} /> Download .json
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
