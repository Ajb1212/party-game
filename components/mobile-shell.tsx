import React from "react";

export function MobileShell({
  children,
  bg = "bg-zinc-950",
  fg = "text-zinc-50",
}: {
  children: React.ReactNode;
  bg?: string;
  fg?: string;
}) {
  return (
    <div className="h-dvh w-full bg-zinc-900 flex justify-center">
      <div className={`relative h-dvh w-full max-w-md ${bg} ${fg} flex flex-col overflow-hidden`}>
        {children}
      </div>
    </div>
  );
}
