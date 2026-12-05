"use client";

import { useMemo, useState } from "react";
import { CaseSensitive, FileText, Sparkles, Type } from "lucide-react";
import CopyButton from "../CopyButton";
import { labelClass, cardClass, primaryButton, textareaClass } from "../ui";

type Tab = "counter" | "case" | "lorem";

const LOREM_WORDS = (
  "lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor " +
  "incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud " +
  "exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute " +
  "irure in reprehenderit voluptate velit esse cillum eu fugiat nulla pariatur"
).split(" ");

function titleCase(value: string): string {
  return value
    .toLowerCase()
    .replace(/\b([a-z])/g, (match) => match.toUpperCase());
}

function sentenceCase(value: string): string {
  return value
    .toLowerCase()
    .replace(/(^\s*[a-z])|([.!?]\s+[a-z])/g, (match) => match.toUpperCase());
}

function words(value: string): string[] {
  return value
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean);
}

export default function TextTools() {
  const [tab, setTab] = useState<Tab>("counter");
  const [text, setText] = useState("");
  const [converted, setConverted] = useState("");
  const [paragraphs, setParagraphs] = useState(3);
  const [lorem, setLorem] = useState("");

  const stats = useMemo(() => {
    const trimmed = text.trim();
    const wordList = trimmed ? trimmed.split(/\s+/) : [];
    const characters = text.length;
    const charactersNoSpaces = text.replace(/\s/g, "").length;
    const sentences = trimmed ? trimmed.split(/[.!?]+(?:\s|$)/).filter((item) => item.trim()).length : 0;
    const paragraphCount = trimmed ? trimmed.split(/\n\s*\n/).filter((item) => item.trim()).length : 0;
    const readingTime = Math.max(1, Math.ceil(wordList.length / 200));
    return {
      words: wordList.length,
      characters,
      charactersNoSpaces,
      sentences,
      paragraphs: paragraphCount,
      readingTime,
    };
  }, [text]);

  const applyCase = (transform: (value: string) => string) => {
    setConverted(transform(text));
  };

  const generateLorem = () => {
    const result: string[] = [];
    for (let paragraph = 0; paragraph < paragraphs; paragraph += 1) {
      const sentenceCount = 3 + Math.floor(Math.random() * 4);
      const sentences: string[] = [];
      for (let sentence = 0; sentence < sentenceCount; sentence += 1) {
        const wordCount = 6 + Math.floor(Math.random() * 10);
        const chosen: string[] = [];
        for (let word = 0; word < wordCount; word += 1) {
          chosen.push(LOREM_WORDS[Math.floor(Math.random() * LOREM_WORDS.length)]);
        }
        const textSentence = chosen.join(" ");
        sentences.push(
          `${textSentence.charAt(0).toUpperCase()}${textSentence.slice(1)}.`
        );
      }
      result.push(sentences.join(" "));
    }
    setLorem(result.join("\n\n"));
  };

  return (
    <div className="space-y-5">
      <div className="inline-flex flex-wrap rounded-full border border-border bg-warm-white p-1">
        {(
          [
            ["counter", "Word Counter"],
            ["case", "Case Converter"],
            ["lorem", "Lorem Ipsum"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            onClick={() => setTab(value)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
              tab === value ? "bg-accent text-white" : "text-ink-muted hover:text-ink"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "counter" && (
        <>
          <div className={cardClass}>
            <label className={labelClass} htmlFor="text-counter">
              Your text
            </label>
            <textarea
              id="text-counter"
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="Paste or type your text…"
              className={`${textareaClass} min-h-52`}
            />
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {[
              ["Words", stats.words.toLocaleString()],
              ["Characters", stats.characters.toLocaleString()],
              ["No spaces", stats.charactersNoSpaces.toLocaleString()],
              ["Sentences", stats.sentences.toLocaleString()],
              ["Paragraphs", stats.paragraphs.toLocaleString()],
              ["Reading time", `${stats.readingTime} min`],
            ].map(([label, value]) => (
              <div key={label} className={`${cardClass} text-center`}>
                <div className="text-2xl font-extrabold text-ink">{value}</div>
                <div className="mt-1 text-xs text-ink-muted">{label}</div>
              </div>
            ))}
          </div>
        </>
      )}

      {tab === "case" && (
        <>
          <div className={cardClass}>
            <label className={labelClass} htmlFor="text-case">
              Text
            </label>
            <textarea
              id="text-case"
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="Type or paste text to convert…"
              className={`${textareaClass} min-h-40`}
            />
            <div className="mt-4 flex flex-wrap gap-2">
              {(
                [
                  ["UPPER CASE", (value: string) => value.toUpperCase()],
                  ["lower case", (value: string) => value.toLowerCase()],
                  ["Title Case", titleCase],
                  ["Sentence case", sentenceCase],
                  ["kebab-case", (value: string) => words(value).join("-").toLowerCase()],
                  ["snake_case", (value: string) => words(value).join("_").toLowerCase()],
                  [
                    "camelCase",
                    (value: string) =>
                      words(value)
                        .map((word, index) =>
                          index === 0
                            ? word.toLowerCase()
                            : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
                        )
                        .join(""),
                  ],
                  [
                    "PascalCase",
                    (value: string) =>
                      words(value)
                        .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
                        .join(""),
                  ],
                ] as const
              ).map(([label, transform]) => (
                <button
                  key={label}
                  onClick={() => applyCase(transform)}
                  className="rounded-full border border-border bg-warm-white px-4 py-1.5 text-xs font-semibold text-ink-muted transition-colors hover:border-accent hover:text-accent"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {converted && (
            <div className={cardClass}>
              <div className="mb-2 flex items-center gap-2 text-sm font-bold text-ink">
                <CaseSensitive size={16} className="text-accent" /> Converted
              </div>
              <textarea readOnly value={converted} className={`${textareaClass} min-h-32`} />
              <div className="mt-3">
                <CopyButton value={converted} />
              </div>
            </div>
          )}
        </>
      )}

      {tab === "lorem" && (
        <>
          <div className={cardClass}>
            <label className={labelClass} htmlFor="lorem-paragraphs">
              Paragraphs — {paragraphs}
            </label>
            <input
              id="lorem-paragraphs"
              type="range"
              min={1}
              max={10}
              value={paragraphs}
              onChange={(event) => setParagraphs(Number(event.target.value))}
              className="w-full accent-accent"
            />
            <button onClick={generateLorem} className={`${primaryButton} mt-4`}>
              <Sparkles size={16} /> Generate lorem ipsum
            </button>
            <p className="mt-3 flex items-center gap-2 text-xs text-ink-faint">
              <FileText size={14} /> Classic placeholder text, generated locally.
            </p>
          </div>

          {lorem && (
            <div className={cardClass}>
              <div className="mb-2 flex items-center gap-2 text-sm font-bold text-ink">
                <Type size={16} className="text-accent" /> Output
              </div>
              <textarea readOnly value={lorem} className={`${textareaClass} min-h-52`} />
              <div className="mt-3">
                <CopyButton value={lorem} label="Copy lorem ipsum" />
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
