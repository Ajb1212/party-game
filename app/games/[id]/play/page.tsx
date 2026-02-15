"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ChevronUp } from "lucide-react";
import { useRouter } from "next/navigation";
import { getGame } from "@/lib/games";
import { MobileShell } from "@/components/mobile-shell";
import { Button } from "@/components/ui/button";
import { useGameStore } from "@/components/game-store";
import type { RoundState } from "@/lib/types";

const REVEAL_THRESHOLD_RATIO = 0.4;
const DROP_GRAVITY = 3800;       // px/s² — heavy fall, fast drop
const DROP_RESTITUTION = 0.52;   // low = few bounces, quick settle
const DROP_VEL_THRESHOLD = 18;   // px/s — stop when slower than this

function ExitConfirmModal({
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

export default function GamePlayPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const game = getGame(params.id);
  const { playersByGame, getSettings, roundByGame, setRoundForGame, initRoundForGame } = useGameStore();

  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isDropping, setIsDropping] = useState(false);
  const [dropFromY, setDropFromY] = useState(0);
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  const cardRef = useRef<HTMLDivElement>(null);
  const activePointerIdRef = useRef<number | null>(null);
  const dragStartYRef = useRef(0);
  const dragStartOffsetRef = useRef(0);
  const dragYRef = useRef(0);
  const roundRef = useRef<RoundState | null>(null);
  const gameIdRef = useRef<string>("");
  const setRoundForGameRef = useRef(setRoundForGame);
  const setDragYStateRef = useRef(setDragY);
  const setIsDroppingRef = useRef(setIsDropping);
  const setDropFromYRef = useRef(setDropFromY);
  setDragYStateRef.current = setDragY;
  setIsDroppingRef.current = setIsDropping;
  setDropFromYRef.current = setDropFromY;

  setRoundForGameRef.current = setRoundForGame;
  dragYRef.current = dragY;

  if (!game) return <MobileShell><div className="p-6">Game not found</div></MobileShell>;

  const players = playersByGame[game.id] || [];
  const settings = getSettings(game.id);
  const round = roundByGame[game.id];

  const currentRound = roundByGame[game.id];
  const currentPlayer = currentRound && players[currentRound.currentPlayerIndex]
    ? players[currentRound.currentPlayerIndex]
    : null;
  const isImposter = currentRound && currentPlayer
    ? currentRound.imposterIndices.includes(currentRound.currentPlayerIndex)
    : false;
  const revealed = currentRound?.revealed ?? false;

  roundRef.current = currentRound ?? null;
  gameIdRef.current = game.id;

  useEffect(() => {
    if (players.length === 0 || round) return;
    const maxImposters = Math.max(1, players.length - 1);
    const imposterCount = settings.randomImposters
      ? 1 + Math.floor(Math.random() * Math.min(settings.imposters, maxImposters))
      : Math.min(settings.imposters, maxImposters);
    initRoundForGame(game.id, players.length, imposterCount);
  }, [game.id, players.length, round, settings.randomImposters, settings.imposters, initRoundForGame]);

  useEffect(() => {
    if (!isDropping) return;

    const posRef = { current: dropFromY };
    const velRef = { current: 0 };
    let lastT: number | null = null;
    let rafId: number;

    const step = (t: number) => {
      if (lastT == null) lastT = t;
      const dt = Math.min(0.033, (t - lastT) / 1000);
      lastT = t;

      velRef.current += DROP_GRAVITY * dt;
      posRef.current += velRef.current * dt;

      if (posRef.current > 0) {
        posRef.current = 0;
        if (velRef.current > 0) {
          velRef.current = -velRef.current * DROP_RESTITUTION;
          if (Math.abs(velRef.current) < DROP_VEL_THRESHOLD) velRef.current = 0;
        }
      }

      setDragY(posRef.current);

      if (posRef.current >= 0 && Math.abs(velRef.current) < DROP_VEL_THRESHOLD) {
        setDragY(0);
        setIsDroppingRef.current(false);
        return;
      }
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isDropping, dropFromY]);

  useEffect(() => {
    function onMove(e: PointerEvent) {
      if (activePointerIdRef.current !== e.pointerId) return;
      e.preventDefault();
      const cardEl = cardRef.current;
      const maxDrag = cardEl ? -cardEl.offsetHeight * (1 - REVEAL_THRESHOLD_RATIO) : -200;
      const delta = e.clientY - dragStartYRef.current;
      const next = Math.max(maxDrag, Math.min(0, dragStartOffsetRef.current + delta));
      dragYRef.current = next;
      setDragY(next);
    }

    function onUp(e: PointerEvent) {
      if (activePointerIdRef.current !== e.pointerId) return;
      e.preventDefault();
      activePointerIdRef.current = null;
      setIsDragging(false);

      const cardEl = cardRef.current;
      const cardHeight = cardEl?.offsetHeight ?? 400;
      const threshold = -cardHeight * REVEAL_THRESHOLD_RATIO;
      const currentDragY = dragYRef.current;
      const round = roundRef.current;
      const gid = gameIdRef.current;

      if (currentDragY <= threshold && round && !round.revealed) {
        setRoundForGameRef.current(gid, { ...round, revealed: true });
      }
      dragStartOffsetRef.current = 0;
      dragYRef.current = 0;

      if (currentDragY < 0) {
        setDropFromYRef.current(currentDragY);
        setDragYStateRef.current(currentDragY);
        setIsDroppingRef.current(true);
      } else {
        setDragYStateRef.current(0);
      }
    }

    window.addEventListener("pointermove", onMove, { passive: false });
    window.addEventListener("pointerup", onUp, { passive: false });
    window.addEventListener("pointercancel", onUp, { passive: false });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, []);

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    e.preventDefault();
    if (activePointerIdRef.current != null || isDropping) return;
    activePointerIdRef.current = e.pointerId;
    dragStartYRef.current = e.clientY;
    dragStartOffsetRef.current = dragYRef.current;
    setIsDragging(true);
  }, [isDropping]);

  function passToNext() {
    if (!game || !currentRound) return;
    const nextIndex = (currentRound.currentPlayerIndex + 1) % players.length;
    const wasLastPlayer = currentRound.currentPlayerIndex === players.length - 1;
    setDragY(0);
    setRoundForGame(game.id, {
      ...currentRound,
      currentPlayerIndex: nextIndex,
      revealed: false,
      allRevealed: wasLastPlayer ? true : currentRound.allRevealed,
    });
  }

  const goToSetup = () => router.push(`/games/${game.id}/setup`);
  const openExitConfirm = () => setShowExitConfirm(true);
  const closeExitConfirm = () => setShowExitConfirm(false);
  const confirmExit = () => {
    setShowExitConfirm(false);
    goToSetup();
  };

  if (players.length === 0) {
    return (
      <MobileShell>
        <div className="flex-1 px-4 pt-6 flex flex-col items-center justify-center">
          <p className="text-zinc-400">No players. Add players from the setup flow.</p>
          <Button
            className="mt-4 rounded-2xl bg-zinc-800 text-zinc-100"
            onClick={() => router.push(`/games/${game.id}/players`)}
          >
            Add players
          </Button>
        </div>
      </MobileShell>
    );
  }

  if (!currentRound || !currentPlayer) {
    return (
      <MobileShell>
        <div className="flex-1 px-4 pt-6 flex flex-col items-center justify-center">
          <p className="text-zinc-400">Starting round…</p>
        </div>
      </MobileShell>
    );
  }

  if (currentRound.allRevealed) {
    return (
      <MobileShell>
        <div className="flex-1 px-4 pt-6 pb-8 flex flex-col min-h-0">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={openExitConfirm}
              className="h-10 w-10 rounded-2xl border shadow-sm flex items-center justify-center hover:opacity-90 border-zinc-800 bg-zinc-900/50"
              aria-label="Back"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div className="text-lg font-semibold">{game.title}</div>
            <div className="h-10 w-10" aria-hidden="true" />
          </div>
          <div className="flex-1 flex flex-col items-center justify-center min-h-0 py-6">
            <p className="text-zinc-400 text-center">Everyone has seen their card.</p>
            <Button
              className="mt-6 w-full max-w-sm rounded-2xl bg-zinc-50 text-zinc-950 hover:bg-zinc-200"
              onClick={() => router.push(`/games/${game.id}/timer`)}
            >
              Start Game
            </Button>
          </div>
        </div>
        <ExitConfirmModal
          open={showExitConfirm}
          onClose={closeExitConfirm}
          onConfirm={confirmExit}
        />
      </MobileShell>
    );
  }

  return (
    <MobileShell>
      <div className="flex-1 px-4 pt-6 pb-8 flex flex-col min-h-0">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={openExitConfirm}
            className="h-10 w-10 rounded-2xl border shadow-sm flex items-center justify-center hover:opacity-90 border-zinc-800 bg-zinc-900/50"
            aria-label="Back"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="text-lg font-semibold">{game.title}</div>
          <div className="h-10 w-10" aria-hidden="true" />
        </div>

        <div className="flex-1 flex flex-col items-center justify-center min-h-0 py-6">
          {/* Slot: only background + word. No card box here — the only card is the draggable one on top. */}
          <div
            ref={cardRef}
            className="w-full max-w-sm aspect-[3/4] max-h-[70dvh] rounded-3xl relative touch-none select-none"
            style={{ minHeight: 280 }}
          >
            {/* Under the card: just page background and the word (no border, no box) */}
            <div
              className="absolute inset-0 bg-zinc-950 flex flex-col items-center justify-end pb-16 px-6 rounded-3xl"
              aria-hidden="true"
            >
              {isImposter ? (
                <p className="text-xl font-bold text-center text-amber-400">You are the imposter</p>
              ) : (
                <p className="text-2xl font-bold text-center text-zinc-50">{currentRound.word}</p>
              )}
            </div>

            {/* The only card: draggable lid — drag up to reveal what’s underneath; z-50 so it stays on top when dragged */}
            <div
              className="absolute inset-0 z-[100] flex flex-col rounded-3xl border-2 border-zinc-700 bg-zinc-900 shadow-xl"
              style={{
                transform: `translateY(${dragY}px)`,
                transition: isDragging || isDropping ? "none" : "transform 0.2s ease-out",
              }}
              onPointerDown={handlePointerDown}
            >
              <div className="flex-1 flex items-center justify-center px-4">
                <p className="text-2xl font-semibold text-zinc-100 text-center">{currentPlayer.name}</p>
              </div>
              <div className="pb-6 pt-2 flex flex-col items-center gap-2">
                <ChevronUp className="h-8 w-8 text-zinc-400 arrow-flash" aria-hidden="true" />
                <p className="text-sm font-medium text-zinc-400">Reveal card</p>
              </div>
            </div>
          </div>

          {revealed ? (
            <Button
              className="mt-6 w-full max-w-sm rounded-2xl bg-zinc-50 text-zinc-950 hover:bg-zinc-200"
              onClick={passToNext}
            >
              Pass to next
            </Button>
          ) : null}
        </div>
      </div>
      <ExitConfirmModal
        open={showExitConfirm}
        onClose={closeExitConfirm}
        onConfirm={confirmExit}
      />
    </MobileShell>
  );
}
