"use client";

import { useMemo, useState } from "react";
import { AlertCircle, CheckCircle2, Clock, ShieldAlert } from "lucide-react";
import CopyButton from "../CopyButton";
import { cardClass, labelClass, textareaClass } from "../ui";

function decodeBase64Url(value: string): string {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

type Decoded = {
  header: unknown;
  payload: Record<string, unknown>;
  signature: string;
  error?: string;
};

function decode(token: string): Decoded | null {
  const trimmed = token.trim();
  if (!trimmed) return null;
  const parts = trimmed.split(".");
  if (parts.length < 2) {
    return { header: null, payload: {}, signature: "", error: "A JWT needs at least a header and payload separated by dots." };
  }
  try {
    const header = JSON.parse(decodeBase64Url(parts[0]));
    const payload = JSON.parse(decodeBase64Url(parts[1]));
    return {
      header,
      payload,
      signature: parts[2] ?? "",
    };
  } catch {
    return { header: null, payload: {}, signature: "", error: "Could not decode this token — it is not valid Base64URL JSON." };
  }
}

export default function JwtDecoder() {
  const [token, setToken] = useState("");
  const [now] = useState(() => Date.now());

  const decoded = useMemo(() => decode(token), [token]);

  const expiry = useMemo(() => {
    const exp = decoded?.payload?.exp;
    if (typeof exp !== "number") return null;
    return new Date(exp * 1000);
  }, [decoded]);

  const expired = expiry && now > 0 ? expiry.getTime() < now : false;

  return (
    <div className="space-y-5">
      <div className={cardClass}>
        <label className={labelClass} htmlFor="jwt-token">
          JSON Web Token
        </label>
        <textarea
          id="jwt-token"
          value={token}
          onChange={(event) => setToken(event.target.value)}
          placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.signature"
          className={textareaClass}
          spellCheck={false}
        />
        <p className="mt-3 flex items-center gap-2 text-xs text-ink-faint">
          <ShieldAlert size={14} />
          Decoding is local and does not verify the signature. Never paste production
          secrets into any website.
        </p>
      </div>

      {decoded?.error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle size={18} />
          {decoded.error}
        </div>
      )}

      {decoded && !decoded.error && (
        <>
          <div className={cardClass}>
            <div className="mb-2 flex items-center justify-between gap-3">
              <h2 className="text-sm font-bold text-ink">Header</h2>
              <CopyButton value={JSON.stringify(decoded.header, null, 2)} />
            </div>
            <pre className="overflow-x-auto rounded-xl bg-warm-50 p-4 font-mono text-xs text-ink">
              {JSON.stringify(decoded.header, null, 2)}
            </pre>
          </div>

          <div className={cardClass}>
            <div className="mb-2 flex items-center justify-between gap-3">
              <h2 className="text-sm font-bold text-ink">Payload</h2>
              <CopyButton value={JSON.stringify(decoded.payload, null, 2)} />
            </div>
            <pre className="overflow-x-auto rounded-xl bg-warm-50 p-4 font-mono text-xs text-ink">
              {JSON.stringify(decoded.payload, null, 2)}
            </pre>

            {expiry && (
              <div
                className={`mt-4 flex items-center gap-3 rounded-xl border px-4 py-3 text-sm ${
                  expired
                    ? "border-red-200 bg-red-50 text-red-700"
                    : "border-emerald-200 bg-emerald-50 text-emerald-700"
                }`}
              >
                {expired ? <AlertCircle size={17} /> : <CheckCircle2 size={17} />}
                <span>
                  {expired ? "Token expired" : "Token valid until"} —{" "}
                  {expiry.toLocaleString()} ({expiry.toISOString()})
                </span>
              </div>
            )}

            {!expiry && decoded.payload.iat !== undefined && (
              <p className="mt-3 flex items-center gap-2 text-xs text-ink-muted">
                <Clock size={14} /> No <code>exp</code> claim in this token.
              </p>
            )}
          </div>

          <div className={cardClass}>
            <h2 className="mb-2 text-sm font-bold text-ink">Signature</h2>
            <p className="break-all font-mono text-xs text-ink-muted">
              {decoded.signature || "—"}
            </p>
          </div>
        </>
      )}
    </div>
  );
}
