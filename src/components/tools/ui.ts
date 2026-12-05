/** Shared class strings so every new tool looks consistent. */

export const inputClass =
  "w-full rounded-xl border border-border bg-warm-white px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-faint transition-colors focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15";

export const textareaClass = `${inputClass} min-h-40 font-mono leading-relaxed`;

export const labelClass =
  "mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-muted";

export const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50";

export const secondaryButton =
  "inline-flex items-center justify-center gap-2 rounded-full border border-border bg-warm-white px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-50";

export const cardClass =
  "rounded-2xl border border-border bg-warm-white p-5 shadow-sm md:p-6";

export const dropZoneClass =
  "flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-border bg-warm-50/60 px-6 py-12 text-center transition-colors hover:border-accent";
