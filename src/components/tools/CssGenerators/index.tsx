"use client";

import { useState } from "react";
import { Palette } from "lucide-react";
import CopyButton from "../CopyButton";
import { cardClass, labelClass } from "../ui";

type Tab = "shadow" | "radius" | "glass";

function hexToRgb(hex: string): [number, number, number] {
  const value = hex.replace("#", "");
  const full =
    value.length === 3
      ? value
          .split("")
          .map((char) => char + char)
          .join("")
      : value.padEnd(6, "0").slice(0, 6);
  const number = Number.parseInt(full, 16);
  return [(number >> 16) & 255, (number >> 8) & 255, number & 255];
}

function Slider({
  id,
  label,
  value,
  min,
  max,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  return (
    <div>
      <label className={labelClass} htmlFor={id}>
        {label} — {value}px
      </label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="w-full accent-accent"
      />
    </div>
  );
}

export default function CssGenerators() {
  const [tab, setTab] = useState<Tab>("shadow");

  const [shadow, setShadow] = useState({
    x: 0,
    y: 12,
    blur: 32,
    spread: -6,
    color: "#c2410c",
    opacity: 22,
    inset: false,
  });
  const [radius, setRadius] = useState({ tl: 24, tr: 24, br: 24, bl: 24 });
  const [glass, setGlass] = useState({
    blur: 16,
    transparency: 30,
    tint: "#ffffff",
    border: 25,
    radius: 24,
  });

  const shadowRgb = hexToRgb(shadow.color);
  const shadowCss = `box-shadow: ${shadow.inset ? "inset " : ""}${shadow.x}px ${shadow.y}px ${shadow.blur}px ${shadow.spread}px rgba(${shadowRgb.join(", ")}, ${(shadow.opacity / 100).toFixed(2)});`;

  const radiusCss = `border-radius: ${radius.tl}px ${radius.tr}px ${radius.br}px ${radius.bl}px;`;

  const glassRgb = hexToRgb(glass.tint);
  const glassCss = `background: rgba(${glassRgb.join(", ")}, ${(glass.transparency / 100).toFixed(2)});\nbackdrop-filter: blur(${glass.blur}px);\n-webkit-backdrop-filter: blur(${glass.blur}px);\nborder: 1px solid rgba(${glassRgb.join(", ")}, ${(glass.border / 100).toFixed(2)});\nborder-radius: ${glass.radius}px;`;

  const css = tab === "shadow" ? shadowCss : tab === "radius" ? radiusCss : glassCss;

  return (
    <div className="space-y-5">
      <div className="inline-flex flex-wrap rounded-full border border-border bg-warm-white p-1">
        {(
          [
            ["shadow", "Box Shadow"],
            ["radius", "Border Radius"],
            ["glass", "Glassmorphism"],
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

      <div className="grid gap-5 lg:grid-cols-2">
        <div className={cardClass}>
          {tab === "shadow" && (
            <div className="space-y-4">
              <Slider id="shadow-x" label="X offset" value={shadow.x} min={-60} max={60} onChange={(value) => setShadow({ ...shadow, x: value })} />
              <Slider id="shadow-y" label="Y offset" value={shadow.y} min={-60} max={60} onChange={(value) => setShadow({ ...shadow, y: value })} />
              <Slider id="shadow-blur" label="Blur" value={shadow.blur} min={0} max={100} onChange={(value) => setShadow({ ...shadow, blur: value })} />
              <Slider id="shadow-spread" label="Spread" value={shadow.spread} min={-40} max={40} onChange={(value) => setShadow({ ...shadow, spread: value })} />
              <Slider id="shadow-opacity" label="Opacity %" value={shadow.opacity} min={0} max={100} onChange={(value) => setShadow({ ...shadow, opacity: value })} />
              <div>
                <label className={labelClass} htmlFor="shadow-color">
                  Shadow colour
                </label>
                <input
                  id="shadow-color"
                  type="color"
                  value={shadow.color}
                  onChange={(event) => setShadow({ ...shadow, color: event.target.value })}
                  className="h-11 w-full cursor-pointer rounded-xl border border-border bg-warm-white p-1"
                />
              </div>
              <label className="flex items-center gap-2 text-sm text-ink-muted">
                <input
                  type="checkbox"
                  checked={shadow.inset}
                  onChange={(event) => setShadow({ ...shadow, inset: event.target.checked })}
                  className="h-4 w-4 accent-accent"
                />
                Inset shadow
              </label>
            </div>
          )}

          {tab === "radius" && (
            <div className="space-y-4">
              <Slider id="radius-tl" label="Top left" value={radius.tl} min={0} max={120} onChange={(value) => setRadius({ ...radius, tl: value })} />
              <Slider id="radius-tr" label="Top right" value={radius.tr} min={0} max={120} onChange={(value) => setRadius({ ...radius, tr: value })} />
              <Slider id="radius-br" label="Bottom right" value={radius.br} min={0} max={120} onChange={(value) => setRadius({ ...radius, br: value })} />
              <Slider id="radius-bl" label="Bottom left" value={radius.bl} min={0} max={120} onChange={(value) => setRadius({ ...radius, bl: value })} />
            </div>
          )}

          {tab === "glass" && (
            <div className="space-y-4">
              <Slider id="glass-blur" label="Backdrop blur" value={glass.blur} min={0} max={40} onChange={(value) => setGlass({ ...glass, blur: value })} />
              <Slider id="glass-transparency" label="Tint opacity %" value={glass.transparency} min={0} max={100} onChange={(value) => setGlass({ ...glass, transparency: value })} />
              <Slider id="glass-border" label="Border opacity %" value={glass.border} min={0} max={100} onChange={(value) => setGlass({ ...glass, border: value })} />
              <Slider id="glass-radius" label="Border radius" value={glass.radius} min={0} max={60} onChange={(value) => setGlass({ ...glass, radius: value })} />
              <div>
                <label className={labelClass} htmlFor="glass-tint">
                  Tint colour
                </label>
                <input
                  id="glass-tint"
                  type="color"
                  value={glass.tint}
                  onChange={(event) => setGlass({ ...glass, tint: event.target.value })}
                  className="h-11 w-full cursor-pointer rounded-xl border border-border bg-warm-white p-1"
                />
              </div>
            </div>
          )}
        </div>

        <div className="space-y-5">
          <div className="flex min-h-64 items-center justify-center rounded-2xl border border-border bg-linear-to-br from-orange-200 via-amber-200 to-rose-300 p-8">
            <div
              className="flex h-36 w-48 items-center justify-center bg-white text-center text-xs font-semibold text-ink-muted"
              style={
                tab === "shadow"
                  ? { boxShadow: shadowCss.replace("box-shadow: ", "").replace(";", ""), borderRadius: 18 }
                  : tab === "radius"
                    ? { borderRadius: `${radius.tl}px ${radius.tr}px ${radius.br}px ${radius.bl}px` }
                    : {
                        background: `rgba(${glassRgb.join(", ")}, ${(glass.transparency / 100).toFixed(2)})`,
                        backdropFilter: `blur(${glass.blur}px)`,
                        WebkitBackdropFilter: `blur(${glass.blur}px)`,
                        border: `1px solid rgba(${glassRgb.join(", ")}, ${(glass.border / 100).toFixed(2)})`,
                        borderRadius: `${glass.radius}px`,
                      }
              }
            >
              Live preview
            </div>
          </div>

          <div className={cardClass}>
            <div className="mb-2 flex items-center gap-2 text-sm font-bold text-ink">
              <Palette size={16} className="text-accent" /> Generated CSS
            </div>
            <pre className="overflow-x-auto whitespace-pre-wrap break-all rounded-xl bg-warm-50 p-4 font-mono text-xs text-ink">
              {css}
            </pre>
            <div className="mt-3">
              <CopyButton value={css} label="Copy CSS" />
            </div>
          </div>
        </div>
      </div>

      <p className="text-xs text-ink-faint">
        Tip: the glass effect needs a colourful background behind it to be visible — the
        preview above uses a gradient.
      </p>
    </div>
  );
}
