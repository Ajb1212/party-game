"use client";
import * as React from "react";
import { cn } from "@/lib/utils";

export function Toggle({
  pressed,
  onPressedChange,
  className,
  children,
  ...props
}: {
  pressed: boolean;
  onPressedChange: (v: boolean) => void;
  className?: string;
  children?: React.ReactNode;
} & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onChange">) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={() => onPressedChange(!pressed)}
      className={cn(
        "inline-flex items-center justify-center gap-2 transition",
        "disabled:opacity-50 disabled:pointer-events-none",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
