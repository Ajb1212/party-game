"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, GripVertical, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { getGame } from "@/lib/games";
import type { Player } from "@/lib/types";
import { reorder } from "@/lib/reorder";
import { MobileShell } from "@/components/mobile-shell";
import { Button } from "@/components/ui/button";
import { useGameStore } from "@/components/game-store";

const HIDE_SCROLLBAR =
  "hide-scrollbar [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]";

export default function PlayerSetupPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const game = getGame(params.id);
  const { playersByGame, setPlayersForGame } = useGameStore();

  if (!game) return <MobileShell><div className="p-6">Game not found</div></MobileShell>;

  const players = playersByGame[game.id] || [];
  const setPlayers = (next: React.SetStateAction<Player[]>) => setPlayersForGame(game.id, next);

  const listRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef(new Map<string, HTMLDivElement | null>());

  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState("");

  const ROW_GAP_PX = 8;

  type DragState = {
    id: string;
    startIndex: number;
    targetIndex: number;
    pointerId: number;
    grabOffsetY: number;
    height: number;
    topInListAtStart: number;
    deltaY: number;
  };

  const [drag, setDrag] = useState<DragState | null>(null);

  function confirmAddPlayer() {
    const trimmed = newName.trim();
    if (!trimmed) return;

    setPlayers((prev) => {
      const next = prev.slice();
      next.push({ id: `${Date.now()}-${Math.random()}`, name: trimmed });
      return next;
    });

    setNewName("");
    setIsAdding(false);
  }

  function startAdding() {
    setIsAdding(true);
    setTimeout(() => inputRef.current?.focus(), 0);
  }

  function cancelAdding() {
    setNewName("");
    setIsAdding(false);
  }

  function commitMove(from: number, to: number) {
    setPlayers((prev) => reorder(prev, from, to));
  }

  function loadGroupPlaceholder() {
    alert("Load group (wire later with saved groups)");
  }

  function getPointerInContentY(ev: PointerEvent, listEl: HTMLDivElement) {
    const listRect = listEl.getBoundingClientRect();
    return ev.clientY - listRect.top + listEl.scrollTop;
  }

  function computeTargetIndex(listEl: HTMLDivElement, pointerInContentY: number, fromIndex: number): number {
    const listRect = listEl.getBoundingClientRect();
    let candidateFullIndex = players.length;

    for (let i = 0; i < players.length; i++) {
      if (i === fromIndex) continue;
      const id = players[i].id;
      const el = itemRefs.current.get(id);
      if (!el) continue;
      const r = el.getBoundingClientRect();
      const midInContent = r.top - listRect.top + listEl.scrollTop + r.height / 2;
      if (pointerInContentY < midInContent) {
        candidateFullIndex = i;
        break;
      }
    }

    if (candidateFullIndex === players.length) return players.length - 1;
    if (candidateFullIndex > fromIndex) return candidateFullIndex - 1;
    return candidateFullIndex;
  }

  function onHandlePointerDown(e: React.PointerEvent, id: string) {
    e.preventDefault();

    const listEl = listRef.current;
    if (!listEl) return;

    const startIndex = players.findIndex((p) => p.id === id);
    if (startIndex < 0) return;

    const rowEl = itemRefs.current.get(id);
    if (!rowEl) return;

    const listRect = listEl.getBoundingClientRect();
    const rowRect = rowEl.getBoundingClientRect();

    const grabOffsetY = e.clientY - rowRect.top;
    const topInListAtStart = rowRect.top - listRect.top;

    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);

    setDrag({
      id,
      startIndex,
      targetIndex: startIndex,
      pointerId: e.pointerId,
      grabOffsetY,
      height: rowRect.height,
      topInListAtStart,
      deltaY: 0,
    });
  }

  useEffect(() => {
    if (!drag) return;

    const prevUserSelect = document.body.style.userSelect;
    const prevWebkitUserSelect = (document.body.style as any).webkitUserSelect;
    document.body.style.userSelect = "none";
    (document.body.style as any).webkitUserSelect = "none";

    const prevCursor = document.body.style.cursor;
    document.body.style.cursor = "grabbing";

    function onMove(ev: PointerEvent) {
      ev.preventDefault();
      const listEl = listRef.current;
      if (!listEl) return;
      if (ev.pointerId !== drag.pointerId) return;

      const listRect = listEl.getBoundingClientRect();

      const nextTop = ev.clientY - listRect.top - drag.grabOffsetY;
      const maxTop = Math.max(0, listEl.scrollHeight - drag.height);
      const clampedTop = Math.max(0, Math.min(maxTop, nextTop));
      const deltaY = clampedTop - drag.topInListAtStart;

      const edge = 44;
      const yInList = ev.clientY - listRect.top;
      if (yInList < edge) listEl.scrollTop -= 10;
      else if (yInList > listRect.height - edge) listEl.scrollTop += 10;

      const pointerInContentY = getPointerInContentY(ev, listEl);
      const targetIndex = computeTargetIndex(listEl, pointerInContentY, drag.startIndex);

      setDrag((d) => (d ? { ...d, deltaY, targetIndex } : d));
    }

    function onUp(ev: PointerEvent) {
      if (ev.pointerId !== drag.pointerId) return;
      const from = drag.startIndex;
      const to = drag.targetIndex;
      setDrag(null);
      if (from !== to) commitMove(from, to);
    }

    window.addEventListener("pointermove", onMove, { passive: false });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);

      document.body.style.userSelect = prevUserSelect;
      (document.body.style as any).webkitUserSelect = prevWebkitUserSelect;
      document.body.style.cursor = prevCursor;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drag, players]);

  const draggingPlayer = drag ? players.find((p) => p.id === drag.id) : null;

  return (
    <MobileShell>
      <div className="flex-1 px-4 pt-6 pb-24 flex flex-col min-h-0">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => router.push(`/games/${game.id}`)}
            className="h-10 w-10 rounded-2xl border shadow-sm flex items-center justify-center hover:opacity-90 border-zinc-800 bg-zinc-900/50"
            aria-label="Back"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="h-10 w-10" aria-hidden="true" />
        </div>

        <div className="mt-6">
          <div className="text-2xl font-semibold leading-tight">{game.title}</div>
          <div className="mt-1 text-xl text-zinc-300">Add players</div>
        </div>

        <div className="mt-5">
          {!isAdding ? (
            <button
              type="button"
              onClick={startAdding}
              className="w-full h-12 rounded-2xl border flex items-center justify-center hover:opacity-90 transition bg-zinc-900/60 border-zinc-800"
              aria-label="Add player"
            >
              <Plus className="h-6 w-6" />
            </button>
          ) : (
            <div className="w-full rounded-2xl border px-3 py-2 flex items-center gap-2 bg-zinc-900/70 border-zinc-800">
              <input
                ref={inputRef}
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") confirmAddPlayer();
                  if (e.key === "Escape") cancelAdding();
                }}
                placeholder="Player name"
                className="flex-1 bg-transparent outline-none text-sm text-zinc-50 placeholder:text-zinc-400"
              />
              <button type="button" onClick={confirmAddPlayer} className="text-sm font-medium px-3 py-1 rounded-lg hover:opacity-80">
                Add
              </button>
              <button type="button" onClick={cancelAdding} className="text-sm opacity-70 hover:opacity-100">
                Cancel
              </button>
            </div>
          )}
        </div>

        <div ref={listRef} className={`relative mt-4 flex-1 overflow-auto min-h-0 ${HIDE_SCROLLBAR}`}>
          <div className="space-y-2">
            {players.map((p, index) => {
              const isActive = !!drag && drag.id === p.id;

              if (isActive && drag) {
                return <div key={p.id} style={{ height: drag.height }} />;
              }

              let translateY = 0;
              if (drag) {
                const stride = drag.height + ROW_GAP_PX;
                if (drag.targetIndex > drag.startIndex) {
                  if (index > drag.startIndex && index <= drag.targetIndex) translateY = -stride;
                } else if (drag.targetIndex < drag.startIndex) {
                  if (index >= drag.targetIndex && index < drag.startIndex) translateY = stride;
                }
              }

              return (
                <div
                  key={p.id}
                  ref={(el) => itemRefs.current.set(p.id, el)}
                  className="rounded-2xl border px-3 py-3 flex items-center gap-3 bg-zinc-900/60 border-zinc-800 will-change-transform"
                  style={{
                    transform: `translateY(${translateY}px)`,
                    transition: drag ? "transform 180ms cubic-bezier(0.2, 0.8, 0.2, 1)" : undefined,
                  }}
                >
                  <div className="flex-1 font-medium">{p.name}</div>
                  <button
                    type="button"
                    className="shrink-0 h-9 w-9 rounded-xl border flex items-center justify-center bg-zinc-950/40 border-zinc-800 touch-none"
                    title="Drag to reorder"
                    aria-label="Drag to reorder"
                    onPointerDown={(e) => onHandlePointerDown(e, p.id)}
                  >
                    <GripVertical className="h-5 w-5 opacity-80" />
                  </button>
                </div>
              );
            })}

            {players.length === 0 ? (
              <div className="mt-6 text-sm text-center text-zinc-300">Add players to begin.</div>
            ) : null}
          </div>

          {drag && draggingPlayer ? (
            <div
              className="absolute left-0 right-0 z-50 pointer-events-none"
              style={{ top: drag.topInListAtStart + drag.deltaY }}
              aria-hidden="true"
            >
              <div className="rounded-2xl border px-3 py-3 flex items-center gap-3 bg-zinc-800/90 border-zinc-700 shadow-lg">
                <div className="flex-1 font-medium">{draggingPlayer.name}</div>
                <div className="shrink-0 h-9 w-9 rounded-xl border flex items-center justify-center bg-zinc-950/40 border-zinc-700">
                  <GripVertical className="h-5 w-5 opacity-80" />
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <div className="absolute left-0 right-0 bottom-0 backdrop-blur bg-zinc-950/80">
        <div className="px-4 py-4">
          {players.length === 0 ? (
            <Button
              className="w-full rounded-2xl bg-zinc-900 text-zinc-50 border border-zinc-800 hover:bg-zinc-800"
              onClick={loadGroupPlaceholder}
            >
              Load group
            </Button>
          ) : (
            <Button className="w-full rounded-2xl bg-zinc-50 text-zinc-950 hover:bg-zinc-200" onClick={() => router.push(`/games/${game.id}/setup`)}>
              Start game
            </Button>
          )}
        </div>
      </div>
    </MobileShell>
  );
}
