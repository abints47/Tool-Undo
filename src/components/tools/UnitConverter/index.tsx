"use client";

import { useMemo, useState } from "react";
import { Ruler } from "lucide-react";
import { inputClass, labelClass, cardClass } from "../ui";

type Unit = { id: string; label: string; factor: number };
type Category = { id: string; label: string; units: Unit[] };

const CATEGORIES: Category[] = [
  {
    id: "length",
    label: "Length",
    units: [
      { id: "mm", label: "Millimetre (mm)", factor: 0.001 },
      { id: "cm", label: "Centimetre (cm)", factor: 0.01 },
      { id: "m", label: "Metre (m)", factor: 1 },
      { id: "km", label: "Kilometre (km)", factor: 1000 },
      { id: "in", label: "Inch (in)", factor: 0.0254 },
      { id: "ft", label: "Foot (ft)", factor: 0.3048 },
      { id: "yd", label: "Yard (yd)", factor: 0.9144 },
      { id: "mi", label: "Mile (mi)", factor: 1609.344 },
      { id: "nmi", label: "Nautical mile (nmi)", factor: 1852 },
    ],
  },
  {
    id: "weight",
    label: "Weight",
    units: [
      { id: "mg", label: "Milligram (mg)", factor: 0.000001 },
      { id: "g", label: "Gram (g)", factor: 0.001 },
      { id: "kg", label: "Kilogram (kg)", factor: 1 },
      { id: "t", label: "Tonne (t)", factor: 1000 },
      { id: "oz", label: "Ounce (oz)", factor: 0.028349523125 },
      { id: "lb", label: "Pound (lb)", factor: 0.45359237 },
      { id: "st", label: "Stone (st)", factor: 6.35029318 },
    ],
  },
  {
    id: "temperature",
    label: "Temperature",
    units: [
      { id: "c", label: "Celsius (°C)", factor: 1 },
      { id: "f", label: "Fahrenheit (°F)", factor: 1 },
      { id: "k", label: "Kelvin (K)", factor: 1 },
    ],
  },
  {
    id: "area",
    label: "Area",
    units: [
      { id: "sqm", label: "Square metre (m²)", factor: 1 },
      { id: "sqcm", label: "Square centimetre (cm²)", factor: 0.0001 },
      { id: "sqkm", label: "Square kilometre (km²)", factor: 1_000_000 },
      { id: "ha", label: "Hectare (ha)", factor: 10_000 },
      { id: "acre", label: "Acre", factor: 4046.8564224 },
      { id: "sqft", label: "Square foot (ft²)", factor: 0.09290304 },
      { id: "sqin", label: "Square inch (in²)", factor: 0.00064516 },
      { id: "sqyd", label: "Square yard (yd²)", factor: 0.83612736 },
      { id: "sqmi", label: "Square mile (mi²)", factor: 2_589_988.110336 },
    ],
  },
  {
    id: "volume",
    label: "Volume",
    units: [
      { id: "ml", label: "Millilitre (ml)", factor: 0.001 },
      { id: "l", label: "Litre (l)", factor: 1 },
      { id: "m3", label: "Cubic metre (m³)", factor: 1000 },
      { id: "tsp", label: "Teaspoon (US)", factor: 0.00492892159375 },
      { id: "tbsp", label: "Tablespoon (US)", factor: 0.01478676478125 },
      { id: "floz", label: "Fluid ounce (US)", factor: 0.0295735295625 },
      { id: "cup", label: "Cup (US)", factor: 0.2365882365 },
      { id: "pt", label: "Pint (US)", factor: 0.473176473 },
      { id: "qt", label: "Quart (US)", factor: 0.946352946 },
      { id: "gal", label: "Gallon (US)", factor: 3.785411784 },
    ],
  },
  {
    id: "speed",
    label: "Speed",
    units: [
      { id: "mps", label: "Metres/second (m/s)", factor: 1 },
      { id: "kph", label: "Kilometres/hour (km/h)", factor: 0.2777777778 },
      { id: "mph", label: "Miles/hour (mph)", factor: 0.44704 },
      { id: "knot", label: "Knot (kn)", factor: 0.5144444444 },
    ],
  },
  {
    id: "time",
    label: "Time",
    units: [
      { id: "ms", label: "Millisecond (ms)", factor: 0.001 },
      { id: "s", label: "Second (s)", factor: 1 },
      { id: "min", label: "Minute (min)", factor: 60 },
      { id: "h", label: "Hour (h)", factor: 3600 },
      { id: "d", label: "Day", factor: 86400 },
      { id: "wk", label: "Week", factor: 604800 },
    ],
  },
  {
    id: "data",
    label: "Data",
    units: [
      { id: "bit", label: "Bit", factor: 0.125 },
      { id: "b", label: "Byte", factor: 1 },
      { id: "kb", label: "Kilobyte (KB)", factor: 1024 },
      { id: "mb", label: "Megabyte (MB)", factor: 1024 ** 2 },
      { id: "gb", label: "Gigabyte (GB)", factor: 1024 ** 3 },
      { id: "tb", label: "Terabyte (TB)", factor: 1024 ** 4 },
    ],
  },
];

function convertTemperature(value: number, from: string, to: string): number {
  let celsius = value;
  if (from === "f") celsius = ((value - 32) * 5) / 9;
  if (from === "k") celsius = value - 273.15;

  if (to === "f") return (celsius * 9) / 5 + 32;
  if (to === "k") return celsius + 273.15;
  return celsius;
}

function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return "—";
  if (value === 0) return "0";
  const absolute = Math.abs(value);
  if (absolute >= 1e12 || (absolute < 1e-6 && absolute > 0)) {
    return value.toExponential(4);
  }
  return Number(value.toPrecision(10)).toLocaleString(undefined, {
    maximumFractionDigits: 6,
  });
}

export default function UnitConverter() {
  const [categoryId, setCategoryId] = useState("length");
  const [unitId, setUnitId] = useState("m");
  const [value, setValue] = useState("1");

  const category = CATEGORIES.find((item) => item.id === categoryId) ?? CATEGORIES[0];
  const unit = category.units.find((item) => item.id === unitId) ?? category.units[0];

  const parsed = Number(value);

  const results = useMemo(
    () =>
      category.units.map((target) => {
        if (!Number.isFinite(parsed)) return { ...target, value: "—" };
        const converted =
          category.id === "temperature"
            ? convertTemperature(parsed, unit.id, target.id)
            : (parsed * unit.factor) / target.factor;
        return { ...target, value: formatNumber(converted) };
      }),
    [category, parsed, unit]
  );

  const changeCategory = (nextId: string) => {
    const next = CATEGORIES.find((item) => item.id === nextId) ?? CATEGORIES[0];
    setCategoryId(next.id);
    setUnitId(next.units[0].id);
  };

  return (
    <div className="space-y-5">
      <div className={cardClass}>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className={labelClass} htmlFor="unit-category">
              Category
            </label>
            <select
              id="unit-category"
              value={categoryId}
              onChange={(event) => changeCategory(event.target.value)}
              className={inputClass}
            >
              {CATEGORIES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass} htmlFor="unit-value">
              Value
            </label>
            <input
              id="unit-value"
              type="number"
              value={value}
              onChange={(event) => setValue(event.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="unit-from">
              From unit
            </label>
            <select
              id="unit-from"
              value={unitId}
              onChange={(event) => setUnitId(event.target.value)}
              className={inputClass}
            >
              {category.units.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className={cardClass}>
        <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-ink">
          <Ruler size={16} className="text-accent" /> Converted values
        </h2>
        <ul className="grid gap-2 sm:grid-cols-2">
          {results.map((result) => (
            <li
              key={result.id}
              className="flex items-baseline justify-between gap-3 rounded-xl border border-border bg-warm-50/60 px-3.5 py-2.5"
            >
              <span className="text-xs text-ink-muted">{result.label}</span>
              <span className="break-all text-right font-mono text-sm font-semibold text-ink">
                {result.value}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
