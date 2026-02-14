import React from "react";

export function Chip({
  icon: Icon,
  children,
  light,
}: {
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
  light: boolean;
}) {
  return (
    <div
      className={
        "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs " +
        (light
          ? "border-black/10 bg-white/70 text-zinc-950"
          : "border-zinc-800 bg-zinc-900/70 text-zinc-100")
      }
    >
      <Icon className="h-4 w-4" />
      <span className="font-medium">{children}</span>
    </div>
  );
}
