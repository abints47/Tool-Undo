"use client";

import { useMemo, useState } from "react";
import { AlertCircle, Regex } from "lucide-react";
import CopyButton from "../CopyButton";
import { cardClass, inputClass, labelClass, textareaClass } from "../ui";

const FLAGS = ["g", "i", "m", "s", "u", "y"] as const;
type Flag = (typeof FLAGS)[number];

type Match = {
  text: string;
  index: number;
  groups: string[];
};

type Outcome =
  | { error: string }
  | {
      matches: Match[];
      segments: { text: string; hit: boolean }[];
      truncated: boolean;
    };

function runRegex(pattern: string, flags: Flag[], text: string): Outcome {
  if (!pattern) {
    return { matches: [], segments: [{ text, hit: false }], truncated: false };
  }

  let regex: RegExp;
  try {
    regex = new RegExp(pattern, flags.join(""));
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Invalid regular expression." };
  }

  const matches: Match[] = [];
  const segments: { text: string; hit: boolean }[] = [];
  let cursor = 0;
  let truncated = false;
  let guard = 0;

  try {
    let match: RegExpExecArray | null;
    while ((match = regex.exec(text)) !== null) {
      guard += 1;
      if (guard > 5_000) {
        truncated = true;
        break;
      }
      matches.push({
        text: match[0],
        index: match.index,
        groups: match.slice(1).map((group) => (group === undefined ? "—" : group)),
      });

      if (match[0].length > 0 && match.index >= cursor) {
        if (match.index > cursor) {
          segments.push({ text: text.slice(cursor, match.index), hit: false });
        }
        segments.push({ text: match[0], hit: true });
        cursor = match.index + match[0].length;
      }

      if (!regex.global && !regex.sticky) break;
      if (match.index === regex.lastIndex) regex.lastIndex += 1;
      if (regex.lastIndex > text.length && matches.length > 0) break;
    }
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Regex execution failed." };
  }

  if (cursor < text.length) segments.push({ text: text.slice(cursor), hit: false });

  return { matches, segments, truncated };
}

export default function RegexTester() {
  const [pattern, setPattern] = useState("");
  const [flags, setFlags] = useState<Flag[]>(["g"]);
  const [text, setText] = useState("");

  const outcome = useMemo(() => runRegex(pattern, flags, text), [pattern, flags, text]);

  const toggleFlag = (flag: Flag) => {
    setFlags((previous) =>
      previous.includes(flag)
        ? previous.filter((item) => item !== flag)
        : [...previous, flag]
    );
  };

  return (
    <div className="space-y-5">
      <div className={cardClass}>
        <label className={labelClass} htmlFor="regex-pattern">
          Pattern
        </label>
        <div className="flex items-center gap-2">
          <span className="select-none font-mono text-lg text-ink-faint">/</span>
          <input
            id="regex-pattern"
            type="text"
            value={pattern}
            onChange={(event) => setPattern(event.target.value)}
            placeholder="\\b\\w+@\\w+\\.\\w+\\b"
            className={`${inputClass} font-mono`}
            spellCheck={false}
          />
          <span className="select-none font-mono text-lg text-ink-faint">
            /{flags.join("")}
          </span>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {FLAGS.map((flag) => (
            <button
              key={flag}
              onClick={() => toggleFlag(flag)}
              className={`rounded-lg border px-3 py-1 font-mono text-xs font-bold transition-colors ${
                flags.includes(flag)
                  ? "border-accent bg-accent text-white"
                  : "border-border bg-warm-white text-ink-muted hover:border-accent hover:text-accent"
              }`}
            >
              {flag}
            </button>
          ))}
          <span className="ml-auto flex items-center gap-2">
            <CopyButton value={`/${pattern}/${flags.join("")}`} label="Copy regex" />
          </span>
        </div>
      </div>

      <div className={cardClass}>
        <label className={labelClass} htmlFor="regex-text">
          Test text
        </label>
        <textarea
          id="regex-text"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Paste the text you want to test against…"
          className={textareaClass}
          spellCheck={false}
        />
      </div>

      {"error" in outcome ? (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle size={18} />
          {outcome.error}
        </div>
      ) : (
        <>
          <div className={cardClass}>
            <div className="mb-2 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-bold text-ink">
                <Regex size={16} className="text-accent" />
                {outcome.matches.length} match{outcome.matches.length === 1 ? "" : "es"}
              </h2>
              {outcome.truncated && (
                <span className="text-xs text-amber-600">Showing the first 5,000</span>
              )}
            </div>
            <div className="whitespace-pre-wrap break-words rounded-xl bg-warm-50 p-4 font-mono text-sm text-ink">
              {outcome.segments.length === 0 ? (
                <span className="text-ink-faint">Matches will be highlighted here.</span>
              ) : (
                outcome.segments.map((segment, index) =>
                  segment.hit ? (
                    <mark
                      key={index}
                      className="rounded bg-amber-200 px-0.5 text-ink"
                    >
                      {segment.text}
                    </mark>
                  ) : (
                    <span key={index}>{segment.text}</span>
                  )
                )
              )}
            </div>
          </div>

          {outcome.matches.length > 0 && (
            <div className={cardClass}>
              <h2 className="mb-3 text-sm font-bold text-ink">Matches</h2>
              <ul className="space-y-2">
                {outcome.matches.map((match, index) => (
                  <li
                    key={index}
                    className="rounded-xl border border-border bg-warm-50/60 px-3 py-2 font-mono text-xs"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="break-all text-ink">
                        {match.text || "(empty match)"}
                      </span>
                      <span className="shrink-0 text-ink-faint">@{match.index}</span>
                    </div>
                    {match.groups.length > 0 && (
                      <div className="mt-1 flex flex-wrap gap-1.5">
                        {match.groups.map((group, groupIndex) => (
                          <span
                            key={groupIndex}
                            className="rounded bg-accent/10 px-2 py-0.5 text-accent"
                          >
                            ${groupIndex + 1}: {group}
                          </span>
                        ))}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </div>
  );
}
