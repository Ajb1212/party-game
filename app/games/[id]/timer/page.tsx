"use client";
import React, { useEffect, useRef, useState } from "react";
import { ArrowLeft, Play, RotateCcw } from "lucide-react";
import { useRouter } from "next/navigation";
import { getGame } from "@/lib/games";
import { MobileShell } from "@/components/mobile-shell";
import { Button } from "@/components/ui/button";
import { ExitConfirmModal } from "@/components/exit-confirm-modal";
import { useGameStore } from "@/components/game-store";

const SIZE = 200;
const STROKE = 10;
const R = (SIZE - STROKE) / 2;
const CX = SIZE / 2;
const CY = SIZE / 2;
const circumference = 2 * Math.PI * R;

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function TimerPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const game = getGame(params.id);
  const { getSettings } = useGameStore();

  const totalSeconds = getSettings(params.id).lengthMin * 60;
  const [remainingSeconds, setRemainingSeconds] = useState(totalSeconds);
  const [isPaused, setIsPaused] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (isPaused || remainingSeconds <= 0) return;
    intervalRef.current = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isPaused, remainingSeconds]);

  useEffect(() => {
    if (remainingSeconds === 0) setIsPaused(true);
  }, [remainingSeconds]);

  function handleStop() {
    setIsPaused(true);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }

  function handlePlay() {
    setIsPaused(false);
  }

  function handleAgain() {
    setRemainingSeconds(totalSeconds);
    setIsPaused(false);
  }

  if (!game) {
    return (
      <MobileShell>
        <div className="p-6">Game not found</div>
      </MobileShell>
    );
  }

  const progress = totalSeconds > 0 ? 1 - remainingSeconds / totalSeconds : 1;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <MobileShell>
      <div className="flex-1 px-4 pt-6 pb-8 flex flex-col min-h-0">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setShowExitConfirm(true)}
            className="h-10 w-10 rounded-2xl border shadow-sm flex items-center justify-center hover:opacity-90 border-zinc-800 bg-zinc-900/50"
            aria-label="Back"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="text-lg font-semibold">{game.title}</div>
          <div className="h-10 w-10" aria-hidden="true" />
        </div>

        <div className="flex-1 flex flex-col items-center justify-center min-h-0 py-6">
          <div className="relative inline-flex items-center justify-center" style={{ width: SIZE, height: SIZE }}>
            <svg
              width={SIZE}
              height={SIZE}
              className="rotate-[-90deg]"
              aria-hidden="true"
            >
              <circle
                cx={CX}
                cy={CY}
                r={R}
                fill="none"
                stroke="currentColor"
                strokeWidth={STROKE}
                className="text-zinc-800"
              />
              <circle
                cx={CX}
                cy={CY}
                r={R}
                fill="none"
                stroke="currentColor"
                strokeWidth={STROKE}
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="text-zinc-100 transition-[stroke-dashoffset] duration-1000"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center text-3xl font-semibold tabular-nums">
              {formatTime(remainingSeconds)}
            </div>
          </div>
        </div>

        <div className="px-4 py-4 flex flex-col gap-3">
          {!isPaused ? (
            <Button
              className="w-full rounded-2xl bg-zinc-800 text-zinc-100 border border-zinc-700 hover:bg-zinc-700"
              onClick={handleStop}
            >
              Stop
            </Button>
          ) : (
            <>
              <Button
                className="w-full rounded-2xl bg-zinc-50 text-zinc-950 hover:bg-zinc-200"
                onClick={handlePlay}
              >
                <Play className="h-5 w-5 mr-2" />
                Resume
              </Button>
              <Button
                className="w-full rounded-2xl bg-zinc-800 text-zinc-100 border border-zinc-700 hover:bg-zinc-700"
                onClick={handleAgain}
              >
                <RotateCcw className="h-5 w-5 mr-2" />
                Again
              </Button>
            </>
          )}
        </div>
      </div>
      <ExitConfirmModal
        open={showExitConfirm}
        onClose={() => setShowExitConfirm(false)}
        onConfirm={() => {
          setShowExitConfirm(false);
          router.push(`/games/${game.id}/setup`);
        }}
      />
    </MobileShell>
  );
}
