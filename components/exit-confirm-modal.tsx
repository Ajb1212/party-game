"use client";
import React from "react";
import { Button } from "@/components/ui/button";

export function ExitConfirmModal({
  open,
  onClose,
  onConfirm,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[200] flex items-end justify-center pointer-events-auto">
      <button
        type="button"
        aria-label="Close"
        className="exit-sheet-backdrop absolute inset-0 bg-zinc-950/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        className="exit-sheet-panel relative w-full max-w-md rounded-t-3xl bg-zinc-900 border border-b-0 border-zinc-800 shadow-2xl flex flex-col max-h-[50vh] min-h-[200px]"
        style={{ height: "50vh" }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="exit-modal-title"
        aria-describedby="exit-modal-desc"
      >
        <div className="flex-1 px-6 py-6 flex flex-col justify-center gap-6">
          <div>
            <h2 id="exit-modal-title" className="text-xl font-semibold text-zinc-50">
              Leave game?
            </h2>
            <p id="exit-modal-desc" className="mt-2 text-sm text-zinc-300">
              Are you sure you want to leave? Your progress may be lost.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <Button
              className="w-full rounded-2xl bg-zinc-50 text-zinc-950 hover:bg-zinc-200"
              onClick={onConfirm}
            >
              Leave
            </Button>
            <Button
              type="button"
              className="w-full rounded-2xl border border-zinc-700 bg-transparent text-zinc-100 hover:bg-zinc-800"
              onClick={onClose}
            >
              Stay
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
