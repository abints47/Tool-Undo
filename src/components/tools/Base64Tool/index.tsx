"use client";

import { useState, type ChangeEvent } from "react";
import { AlertCircle, Download, FileUp, RotateCcw, Type } from "lucide-react";
import { downloadBlob, formatBytes, readAsDataURL } from "@/lib/client-utils";
import CopyButton from "../CopyButton";
import {
  cardClass,
  labelClass,
  primaryButton,
  secondaryButton,
  textareaClass,
} from "../ui";

function toBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunk = 0x8000;
  for (let index = 0; index < bytes.length; index += chunk) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunk));
  }
  return btoa(binary);
}

function fromBase64(value: string): Uint8Array {
  const binary = atob(value.replace(/\s+/g, ""));
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

type Mode = "text" | "file";

export default function Base64Tool() {
  const [mode, setMode] = useState<Mode>("text");
  const [text, setText] = useState("");
  const [textOutput, setTextOutput] = useState("");
  const [error, setError] = useState<string | null>(null);

  const [fileName, setFileName] = useState("");
  const [fileMime, setFileMime] = useState("application/octet-stream");
  const [fileSize, setFileSize] = useState(0);
  const [fileBase64, setFileBase64] = useState("");
  const [decodeInput, setDecodeInput] = useState("");
  const [decoded, setDecoded] = useState<{ blob: Blob; name: string; size: number } | null>(null);
  const [busy, setBusy] = useState(false);

  const encodeText = () => {
    try {
      setTextOutput(toBase64(new TextEncoder().encode(text)));
      setError(null);
    } catch {
      setError("Could not encode that text.");
    }
  };

  const decodeText = () => {
    try {
      const bytes = fromBase64(text);
      setTextOutput(new TextDecoder().decode(bytes));
      setError(null);
    } catch {
      setError("That is not valid Base64.");
    }
  };

  const onFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setError(null);
    setDecoded(null);
    try {
      const dataUrl = await readAsDataURL(file);
      const base64 = dataUrl.split(",")[1] ?? "";
      setFileName(file.name);
      setFileMime(file.type || "application/octet-stream");
      setFileSize(file.size);
      setFileBase64(base64);
    } catch {
      setError("Could not read that file.");
    } finally {
      setBusy(false);
    }
  };

  const decodeFile = () => {
    try {
      const trimmed = decodeInput.trim();
      const dataUri = /^data:([^;]+);base64,([\s\S]*)$/.exec(trimmed);
      const base64 = dataUri ? dataUri[2] : trimmed;
      const mime = dataUri ? dataUri[1] : "application/octet-stream";
      const bytes = fromBase64(base64);
      const blob = new Blob([new Uint8Array(bytes)], { type: mime });
      const extensions: Record<string, string> = {
        "image/jpeg": "jpg",
        "image/png": "png",
        "image/webp": "webp",
        "image/gif": "gif",
        "image/svg+xml": "svg",
        "application/pdf": "pdf",
        "application/json": "json",
        "text/plain": "txt",
        "text/html": "html",
      };
      const ext = extensions[mime] ?? mime.split("/")[1]?.replace("jpeg", "jpg") ?? "bin";
      setDecoded({ blob, name: `decoded.${ext}`, size: blob.size });
      setError(null);
    } catch {
      setError("That is not valid Base64 or a data URI.");
    }
  };

  const reset = () => {
    setText("");
    setTextOutput("");
    setFileName("");
    setFileMime("application/octet-stream");
    setFileSize(0);
    setFileBase64("");
    setDecodeInput("");
    setDecoded(null);
    setError(null);
  };

  return (
    <div className="space-y-5">
      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      <div className="inline-flex rounded-full border border-border bg-warm-white p-1">
        {(["text", "file"] as Mode[]).map((item) => (
          <button
            key={item}
            onClick={() => setMode(item)}
            className={`rounded-full px-5 py-2 text-sm font-semibold capitalize transition-colors ${
              mode === item ? "bg-accent text-white" : "text-ink-muted hover:text-ink"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      {mode === "text" ? (
        <div className={cardClass}>
          <label className={labelClass} htmlFor="base64-text">
            Text or Base64
          </label>
          <textarea
            id="base64-text"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Type text to encode, or paste Base64 to decode…"
            className={textareaClass}
          />

          <div className="mt-4 flex flex-wrap gap-3">
            <button onClick={encodeText} className={primaryButton}>
              <Type size={16} /> Encode
            </button>
            <button onClick={decodeText} className={secondaryButton}>
              Decode
            </button>
            <button onClick={reset} className={secondaryButton}>
              <RotateCcw size={16} /> Clear
            </button>
          </div>

          {textOutput && (
            <div className="mt-5">
              <label className={labelClass} htmlFor="base64-output">
                Output
              </label>
              <textarea
                id="base64-output"
                readOnly
                value={textOutput}
                className={textareaClass}
              />
              <div className="mt-3">
                <CopyButton value={textOutput} />
              </div>
            </div>
          )}
        </div>
      ) : (
        <>
          <div className={cardClass}>
            <h2 className="mb-3 text-sm font-bold text-ink">File → Base64</h2>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-dashed border-border px-4 py-2 text-sm font-semibold text-ink-muted transition-colors hover:border-accent hover:text-accent">
              <FileUp size={16} />
              Choose a file
              <input type="file" onChange={(event) => void onFile(event)} className="hidden" />
            </label>

            {busy && <p className="mt-3 text-sm text-ink-muted">Reading…</p>}

            {fileBase64 && (
              <div className="mt-4">
                <p className="mb-2 text-xs text-ink-faint">
                  {fileName} · {formatBytes(fileSize)} · {fileBase64.length.toLocaleString()} Base64
                  characters
                </p>
                <textarea readOnly value={fileBase64} className={textareaClass} />
                <div className="mt-3 flex flex-wrap gap-2">
                  <CopyButton value={fileBase64} label="Copy Base64" />
                  <CopyButton
                    value={`data:${fileMime};base64,${fileBase64}`}
                    label="Copy data URI"
                  />
                </div>
              </div>
            )}
          </div>

          <div className={cardClass}>
            <h2 className="mb-3 text-sm font-bold text-ink">Base64 → File</h2>
            <textarea
              value={decodeInput}
              onChange={(event) => setDecodeInput(event.target.value)}
              placeholder="Paste Base64 or a data: URI here…"
              className={textareaClass}
            />
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <button onClick={decodeFile} disabled={!decodeInput.trim()} className={primaryButton}>
                Decode file
              </button>
              {decoded && (
                <button
                  onClick={() => downloadBlob(decoded.blob, decoded.name)}
                  className={secondaryButton}
                >
                  <Download size={16} /> {decoded.name} ({formatBytes(decoded.size)})
                </button>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
