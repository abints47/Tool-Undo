"use client";

import { useMemo, useState } from "react";
import { GitCompare } from "lucide-react";
import { cardClass, labelClass, textareaClass } from "../ui";

type Row = {
  type: "same" | "add" | "del";
  text: string;
  left?: number;
  right?: number;
};

function buildDiff(leftText: string, rightText: string): Row[] {
  const left = leftText.split("\n");
  const right = rightText.split("\n");
  const n = left.length;
  const m = right.length;

  if ((n + 1) * (m + 1) > 1_500_000) {
    throw new Error("That is too much text to compare line by line. Try smaller blocks.");
  }

  const dp = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
  for (let i = n - 1; i >= 0; i -= 1) {
    for (let j = m - 1; j >= 0; j -= 1) {
      dp[i][j] =
        left[i] === right[j]
          ? dp[i + 1][j + 1] + 1
          : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }

  const rows: Row[] = [];
  let i = 0;
  let j = 0;
  let leftNo = 1;
  let rightNo = 1;

  while (i < n && j < m) {
    if (left[i] === right[j]) {
      rows.push({ type: "same", text: left[i], left: leftNo, right: rightNo });
      i += 1;
      j += 1;
      leftNo += 1;
      rightNo += 1;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      rows.push({ type: "del", text: left[i], left: leftNo });
      i += 1;
      leftNo += 1;
    } else {
      rows.push({ type: "add", text: right[j], right: rightNo });
      j += 1;
      rightNo += 1;
    }
  }

  while (i < n) {
    rows.push({ type: "del", text: left[i], left: leftNo });
    i += 1;
    leftNo += 1;
  }
  while (j < m) {
    rows.push({ type: "add", text: right[j], right: rightNo });
    j += 1;
    rightNo += 1;
  }

  return rows;
}

export default function DiffChecker() {
  const [left, setLeft] = useState("");
  const [right, setRight] = useState("");

  const outcome = useMemo(() => {
    if (!left && !right) return null;
    try {
      return { rows: buildDiff(left, right) };
    } catch (error) {
      return { error: error instanceof Error ? error.message : "Could not compare." };
    }
  }, [left, right]);

  const counts = useMemo(() => {
    if (!outcome || !("rows" in outcome) || !outcome.rows) return null;
    return {
      same: outcome.rows.filter((row) => row.type === "same").length,
      add: outcome.rows.filter((row) => row.type === "add").length,
      del: outcome.rows.filter((row) => row.type === "del").length,
    };
  }, [outcome]);

  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2">
        <div className={cardClass}>
          <label className={labelClass} htmlFor="diff-left">
            Original
          </label>
          <textarea
            id="diff-left"
            value={left}
            onChange={(event) => setLeft(event.target.value)}
            placeholder="Paste the original text…"
            className={`${textareaClass} min-h-48`}
            spellCheck={false}
          />
        </div>
        <div className={cardClass}>
          <label className={labelClass} htmlFor="diff-right">
            Changed
          </label>
          <textarea
            id="diff-right"
            value={right}
            onChange={(event) => setRight(event.target.value)}
            placeholder="Paste the changed text…"
            className={`${textareaClass} min-h-48`}
            spellCheck={false}
          />
        </div>
      </div>

      {outcome && "error" in outcome && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {outcome.error}
        </div>
      )}

      {counts && (
        <div className={cardClass}>
          <div className="mb-3 flex flex-wrap items-center gap-4 text-xs font-semibold">
            <span className="flex items-center gap-1.5 text-ink-muted">
              <GitCompare size={14} /> {counts.same} unchanged
            </span>
            <span className="text-emerald-600">+{counts.add} added</span>
            <span className="text-red-600">−{counts.del} removed</span>
          </div>

          <div className="max-h-[32rem] overflow-auto rounded-xl border border-border">
            <table className="w-full border-collapse font-mono text-xs">
              <tbody>
                {outcome && "rows" in outcome && outcome.rows
                  ? outcome.rows.map((row, index) => (
                      <tr
                        key={index}
                        className={
                          row.type === "add"
                            ? "bg-emerald-50 text-emerald-800"
                            : row.type === "del"
                              ? "bg-red-50 text-red-800"
                              : "bg-warm-white text-ink-muted"
                        }
                      >
                        <td className="w-10 select-none border-r border-border px-2 py-1 text-right text-ink-faint">
                          {row.left ?? ""}
                        </td>
                        <td className="w-10 select-none border-r border-border px-2 py-1 text-right text-ink-faint">
                          {row.right ?? ""}
                        </td>
                        <td className="w-4 select-none px-1 py-1 text-center">
                          {row.type === "add" ? "+" : row.type === "del" ? "−" : ""}
                        </td>
                        <td className="whitespace-pre-wrap break-all px-2 py-1">
                          {row.text || " "}
                        </td>
                      </tr>
                    ))
                  : null}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
