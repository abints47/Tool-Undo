"use client";

import { useState } from "react";
import { CheckCircle2, Contrast, Palette, XCircle } from "lucide-react";
import CopyButton from "../CopyButton";
import { inputClass, labelClass, cardClass } from "../ui";

function normalizeHex(hex: string): string | null {
  const value = hex.trim().replace("#", "");
  if (/^[0-9a-f]{3}$/i.test(value)) {
    return `#${value
      .split("")
      .map((char) => char + char)
      .join("")
      .toLowerCase()}`;
  }
  if (/^[0-9a-f]{6}$/i.test(value)) return `#${value.toLowerCase()}`;
  return null;
}

function hexToRgb(hex: string): [number, number, number] {
  const normalized = normalizeHex(hex) ?? "#000000";
  const value = normalized.slice(1);
  const number = Number.parseInt(value, 16);
  return [(number >> 16) & 255, (number >> 8) & 255, number & 255];
}

function rgbToHsl([r, g, b]: [number, number, number]): [number, number, number] {
  const red = r / 255;
  const green = g / 255;
  const blue = b / 255;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const lightness = (max + min) / 2;
  const delta = max - min;

  if (delta === 0) return [0, 0, Math.round(lightness * 100)];

  const saturation = delta / (1 - Math.abs(2 * lightness - 1));
  let hue = 0;
  if (max === red) hue = ((green - blue) / delta) % 6;
  else if (max === green) hue = (blue - red) / delta + 2;
  else hue = (red - green) / delta + 4;

  hue = Math.round(hue * 60);
  if (hue < 0) hue += 360;

  return [hue, Math.round(saturation * 100), Math.round(lightness * 100)];
}

function luminance([r, g, b]: [number, number, number]): number {
  const channels = [r, g, b].map((channel) => {
    const value = channel / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrastRatio(a: string, b: string): number {
  const first = luminance(hexToRgb(a));
  const second = luminance(hexToRgb(b));
  const lighter = Math.max(first, second);
  const darker = Math.min(first, second);
  return (lighter + 0.05) / (darker + 0.05);
}

function Result({ pass }: { pass: boolean }) {
  return pass ? (
    <span className="inline-flex items-center gap-1 font-semibold text-emerald-600">
      <CheckCircle2 size={14} /> Pass
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 font-semibold text-red-600">
      <XCircle size={14} /> Fail
    </span>
  );
}

export default function ColorTools() {
  const [tab, setTab] = useState<"convert" | "contrast">("convert");
  const [color, setColor] = useState("#c2410c");
  const [hexInput, setHexInput] = useState("#c2410c");
  const [foreground, setForeground] = useState("#1a1613");
  const [background, setBackground] = useState("#fffcf5");

  const rgb = hexToRgb(color);
  const hsl = rgbToHsl(rgb);
  const rgbText = `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
  const hslText = `hsl(${hsl[0]}, ${hsl[1]}%, ${hsl[2]}%)`;

  const ratio = contrastRatio(foreground, background);

  const updateHex = (value: string) => {
    setHexInput(value);
    const normalized = normalizeHex(value);
    if (normalized) setColor(normalized);
  };

  return (
    <div className="space-y-5">
      <div className="inline-flex rounded-full border border-border bg-warm-white p-1">
        {(
          [
            ["convert", "Converter"],
            ["contrast", "Contrast"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            onClick={() => setTab(value)}
            className={`rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
              tab === value ? "bg-accent text-white" : "text-ink-muted hover:text-ink"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "convert" ? (
        <div className={cardClass}>
          <div className="mb-4 flex items-center gap-2 text-sm font-bold text-ink">
            <Palette size={16} className="text-accent" /> Colour converter
          </div>

          <div className="flex flex-wrap items-end gap-4">
            <div>
              <label className={labelClass} htmlFor="color-picker">
                Pick a colour
              </label>
              <input
                id="color-picker"
                type="color"
                value={color}
                onChange={(event) => {
                  setColor(event.target.value);
                  setHexInput(event.target.value);
                }}
                className="h-12 w-20 cursor-pointer rounded-xl border border-border bg-warm-white p-1"
              />
            </div>
            <div className="min-w-40 flex-1">
              <label className={labelClass} htmlFor="color-hex">
                HEX
              </label>
              <input
                id="color-hex"
                type="text"
                value={hexInput}
                onChange={(event) => updateHex(event.target.value)}
                className={`${inputClass} font-mono`}
                spellCheck={false}
              />
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {[
              ["HEX", color],
              ["RGB", rgbText],
              ["HSL", hslText],
            ].map(([label, value]) => (
              <div key={label} className="rounded-xl border border-border bg-warm-50 p-4">
                <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-ink-faint">
                  {label}
                </p>
                <p className="break-all font-mono text-sm text-ink">{value}</p>
                <div className="mt-2">
                  <CopyButton value={value} label={`Copy ${label}`} />
                </div>
              </div>
            ))}
          </div>

          <div
            className="mt-5 flex h-20 items-center justify-center rounded-xl border border-border font-semibold text-white"
            style={{ backgroundColor: color }}
          >
            # {color.slice(1)}
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <div className={cardClass}>
            <div className="mb-3 flex items-center gap-2 text-sm font-bold text-ink">
              <Contrast size={16} className="text-accent" /> WCAG contrast checker
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass} htmlFor="contrast-fg">
                  Text colour — {foreground}
                </label>
                <input
                  id="contrast-fg"
                  type="color"
                  value={foreground}
                  onChange={(event) => setForeground(event.target.value)}
                  className="h-11 w-full cursor-pointer rounded-xl border border-border bg-warm-white p-1"
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="contrast-bg">
                  Background colour — {background}
                </label>
                <input
                  id="contrast-bg"
                  type="color"
                  value={background}
                  onChange={(event) => setBackground(event.target.value)}
                  className="h-11 w-full cursor-pointer rounded-xl border border-border bg-warm-white p-1"
                />
              </div>
            </div>
          </div>

          <div
            className="rounded-2xl border border-border p-8 text-center"
            style={{ backgroundColor: background, color: foreground }}
          >
            <p className="text-2xl font-extrabold">Large heading sample</p>
            <p className="mt-2 text-sm">
              Normal paragraph text sample — check how comfortable this is to read.
            </p>
          </div>

          <div className={cardClass}>
            <div className="mb-4 flex items-baseline justify-between">
              <span className="text-sm font-bold text-ink">Contrast ratio</span>
              <span className="text-3xl font-extrabold text-ink">
                {ratio.toFixed(2)}:1
              </span>
            </div>
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs uppercase tracking-wider text-ink-faint">
                  <th className="pb-2 pr-3 font-semibold">Text size</th>
                  <th className="pb-2 pr-3 font-semibold">AA</th>
                  <th className="pb-2 font-semibold">AAA</th>
                </tr>
              </thead>
              <tbody className="text-ink">
                <tr className="border-b border-border/70">
                  <td className="py-2.5 pr-3">Normal (requires 4.5)</td>
                  <td className="py-2.5 pr-3">
                    <Result pass={ratio >= 4.5} />
                  </td>
                  <td className="py-2.5">
                    <Result pass={ratio >= 7} />
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-3">Large (requires 3)</td>
                  <td className="py-2.5 pr-3">
                    <Result pass={ratio >= 3} />
                  </td>
                  <td className="py-2.5">
                    <Result pass={ratio >= 4.5} />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
