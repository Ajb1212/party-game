"use client";
import React from "react";
import type { GameTag } from "@/lib/types";

export function CategorySwitch({
  value,
  onChange,
}: {
  value: GameTag;
  onChange: (v: GameTag) => void;
}) {
  const options: { key: GameTag; label: string }[] = [
    { key: "game-night", label: "Game night" },
    { key: "party", label: "Party" },
    { key: "date", label: "Date" },
  ];
  const idx = options.findIndex((o) => o.key === value);
  const activeIndex = Math.max(0, idx);

  return (
    <div className="relative w-full rounded-full border border-zinc-800 bg-zinc-900/70 p-1">
      <div
        className="absolute top-1 bottom-1 w-1/3 rounded-full bg-zinc-50 transition-transform duration-300 ease-out"
        style={{ transform: `translateX(${activeIndex * 100}%)` }}
        aria-hidden="true"
      />
      <div className="relative grid grid-cols-3">
        {options.map((o) => {
          const active = o.key === value;
          return (
            <button
              key={o.key}
              type="button"
              onClick={() => onChange(o.key)}
              className={
                "h-10 rounded-full text-sm font-medium transition-colors " +
                (active ? "text-zinc-950" : "text-zinc-200 hover:text-zinc-50")
              }
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
