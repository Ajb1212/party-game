"use client";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AlignJustify, LayoutGrid, LogIn, Settings, Star, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { GAMES } from "@/lib/games";
import type { Game, GameTag } from "@/lib/types";
import { MobileShell } from "@/components/mobile-shell";
import { CategorySwitch } from "@/components/category-switch";
import { Card, CardTitle } from "@/components/ui/card";
import { Toggle } from "@/components/ui/toggle";

const HIDE_SCROLLBAR =
  "hide-scrollbar [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]";

const SWIPE_THRESHOLD_PX = 50;

function SingleGameCard({ game, onOpen }: { game: Game; onOpen: () => void }) {
  return (
    <Card className="h-full w-full flex-shrink-0 rounded-3xl shadow-md bg-zinc-900/60 border-zinc-800 overflow-hidden">
      <div
        role="button"
        tabIndex={0}
        onClick={onOpen}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") onOpen();
        }}
        className="relative w-full h-full cursor-pointer"
        style={{
          backgroundImage: `url(${game.imageUrl})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
        aria-label={`Open ${game.title}`}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/95 via-zinc-950/55 to-zinc-950/10" />
        <div className="absolute inset-0 p-5 flex flex-col justify-between">
          <div>
            <CardTitle className="text-2xl leading-tight">{game.title}</CardTitle>
            <p className="mt-2 text-sm text-zinc-200/90 line-clamp-4">{game.description}</p>
          </div>

          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-2 text-sm text-zinc-100">
              <Users className="h-4 w-4" />
              <span className="font-medium">{game.playersLabel}</span>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}

function PageDots({
  totalPages,
  pageIndex,
  onPageChange,
}: {
  totalPages: number;
  pageIndex: number;
  onPageChange: (i: number) => void;
}) {
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-center gap-2" aria-label="Pagination">
      {Array.from({ length: totalPages }).map((_, i) => {
        const isActive = i === pageIndex;
        return (
          <button
            key={i}
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onPageChange(i);
            }}
            className={
              "rounded-full transition-all duration-300 ease-out " +
              (isActive
                ? "h-2.5 w-6 bg-zinc-50"
                : "h-2.5 w-2.5 bg-zinc-50/25 hover:bg-zinc-50/45")
            }
            aria-label={`Go to game ${i + 1}`}
            aria-current={isActive ? "true" : undefined}
          />
        );
      })}
    </div>
  );
}

export default function HomePage() {
  const router = useRouter();
  const [onlyStarred, setOnlyStarred] = useState(false);
  const [view, setView] = useState<"paged" | "grid">("paged");
  const [tag, setTag] = useState<GameTag>("party");
  const [pageIndex, setPageIndex] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const pointerStartRef = useRef<{ x: number; page: number } | null>(null);
  const didSwipeRef = useRef(false);

  const filtered = useMemo(() => {
    const byTag = GAMES.filter((g) => g.tag === tag);
    return onlyStarred ? byTag.filter((g) => g.starred) : byTag;
  }, [onlyStarred, tag]);

  const totalPages = Math.max(1, filtered.length);
  const clampedPageIndex = Math.min(Math.max(0, pageIndex), totalPages - 1);

  useEffect(() => {
    setPageIndex(0);
  }, [tag, onlyStarred]);

  const goToPage = useCallback((nextIndex: number) => {
    setPageIndex((i) => Math.max(0, Math.min(totalPages - 1, nextIndex)));
  }, [totalPages]);

  const onCardOpen = useCallback((game: Game) => {
    if (didSwipeRef.current) {
      didSwipeRef.current = false;
      return;
    }
    router.push(`/games/${game.id}`);
  }, [router]);

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    if (view !== "paged" || totalPages <= 1) return;
    pointerStartRef.current = { x: e.clientX, page: pageIndex };
    setIsDragging(true);
    setDragOffset(0);
    didSwipeRef.current = false;
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  }, [view, totalPages, pageIndex]);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!pointerStartRef.current || !containerRef.current) return;
    const deltaX = e.clientX - pointerStartRef.current.x;
    const width = containerRef.current.offsetWidth;
    const maxDrag = width * 0.4;
    setDragOffset(Math.max(-maxDrag, Math.min(maxDrag, deltaX)));
  }, []);

  const handlePointerUp = useCallback(() => {
    if (!pointerStartRef.current) return;
    const deltaX = dragOffset;
    if (Math.abs(deltaX) >= SWIPE_THRESHOLD_PX) {
      didSwipeRef.current = true;
      if (deltaX < 0 && pageIndex < totalPages - 1) {
        goToPage(pageIndex + 1);
      } else if (deltaX > 0 && pageIndex > 0) {
        goToPage(pageIndex - 1);
      }
    }
    pointerStartRef.current = null;
    setIsDragging(false);
    setDragOffset(0);
  }, [dragOffset, pageIndex, totalPages, goToPage]);

  // Strip slides horizontally: next page (higher index) sits to the right and slides in from the right;
  // previous page (lower index) sits to the left and slides in from the left.
  const slidePercent = totalPages > 0 ? (clampedPageIndex / totalPages) * 100 : 0;
  const slideStyle: React.CSSProperties = {
    transform: isDragging
      ? `translateX(calc(-${slidePercent}% + ${dragOffset}px))`
      : `translateX(-${slidePercent}%)`,
    transition: isDragging ? "none" : "transform 0.4s cubic-bezier(0.32, 0.72, 0, 1)",
    willChange: isDragging ? "transform" : "auto",
  };

  return (
    <MobileShell>
      <div className="flex-1 px-4 pt-6 pb-24 flex flex-col min-h-0">
        <div className="flex items-center justify-between">
          <button
            type="button"
            className="h-10 w-10 rounded-2xl border border-zinc-800 bg-zinc-900/60 flex items-center justify-center"
            aria-label="Settings"
          >
            <Settings className="h-5 w-5" />
          </button>

          <button
            type="button"
            className="h-10 px-3 rounded-2xl border border-zinc-800 bg-zinc-900/60 flex items-center gap-2"
            aria-label="Join game"
          >
            <LogIn className="h-4 w-4" />
            <span className="text-sm font-medium">Join</span>
          </button>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Toggle
              pressed={onlyStarred}
              onPressedChange={(v) => setOnlyStarred(!!v)}
              className="h-9 px-3 rounded-xl border border-zinc-800 bg-zinc-900/60"
              aria-label="Filter starred"
            >
              <Star className="h-4 w-4 mr-2" />
              <span className="text-sm">Starred</span>
            </Toggle>

            <button
              type="button"
              className="h-9 px-3 rounded-xl border border-zinc-800 bg-zinc-900/60 text-sm"
              aria-label="Filter players (open modal later)"
            >
              Players
            </button>
          </div>

          <button
            type="button"
            onClick={() => setView((v) => (v === "paged" ? "grid" : "paged"))}
            className="h-9 w-10 rounded-xl border border-zinc-800 bg-zinc-900/60 flex items-center justify-center"
            aria-label="Toggle view"
          >
            {view === "paged" ? <LayoutGrid className="h-5 w-5" /> : <AlignJustify className="h-5 w-5" />}
          </button>
        </div>

        <div className="mt-4 flex-1 min-h-0">
          {view === "paged" ? (
            <div className="h-full flex flex-col">
              <div
                ref={containerRef}
                className="relative flex-1 min-h-0 overflow-hidden touch-none"
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerLeave={handlePointerUp}
                onPointerCancel={handlePointerUp}
              >
                {filtered.length === 0 ? (
                  <div className="h-full rounded-3xl border border-zinc-800 bg-zinc-900/40 flex items-center justify-center text-zinc-300">
                    No games
                  </div>
                ) : (
                  <div
                    className="absolute left-0 top-0 bottom-0 flex"
                    style={{
                      ...slideStyle,
                      width: `${totalPages * 100}%`,
                      minWidth: `${totalPages * 100}%`,
                    }}
                  >
                    {filtered.map((g) => (
                      <div
                        key={g.id}
                        className="flex-none h-full"
                        style={{ width: `${100 / totalPages}%`, minWidth: `${100 / totalPages}%` }}
                      >
                        <div className="h-full px-0.5">
                          <SingleGameCard game={g} onOpen={() => onCardOpen(g)} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              {filtered.length > 0 && (
                <div className="flex justify-center pt-3 pb-1">
                  <PageDots
                    totalPages={totalPages}
                    pageIndex={clampedPageIndex}
                    onPageChange={goToPage}
                  />
                </div>
              )}
            </div>
          ) : (
            <div className={`h-full overflow-auto ${HIDE_SCROLLBAR}`}>
              <div className="grid grid-cols-2 gap-3">
                {filtered.map((g) => (
                  <div key={g.id} className="h-44">
                    <SingleGameCard game={g} onOpen={() => router.push(`/games/${g.id}`)} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="absolute left-0 right-0 bottom-0 bg-zinc-950/80 backdrop-blur">
        <div className="px-4 py-4">
          <CategorySwitch value={tag} onChange={setTag} />
        </div>
      </div>
    </MobileShell>
  );
}
