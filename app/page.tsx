"use client";
import React, { useEffect, useMemo, useState } from "react";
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

function PagedGameCard({
  game,
  onOpen,
  dots,
}: {
  game: Game;
  onOpen: () => void;
  dots: { totalPages: number; pageIndex: number; onPageChange: (i: number) => void };
}) {
  const totalPages = typeof dots.totalPages === "number" ? dots.totalPages : 0;
  const pageIndex = typeof dots.pageIndex === "number" ? dots.pageIndex : 0;

  return (
    <Card className="h-full rounded-3xl shadow-md bg-zinc-900/60 border-zinc-800 overflow-hidden">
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

          <div className="space-y-3">
            {totalPages > 1 ? (
              <div className="flex items-center justify-center gap-2" aria-label="Pagination">
                {Array.from({ length: totalPages }).map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      dots.onPageChange(i);
                    }}
                    className={
                      "h-2.5 w-2.5 rounded-full transition " +
                      (i === pageIndex ? "bg-zinc-50" : "bg-zinc-50/25 hover:bg-zinc-50/45")
                    }
                    aria-label={`Go to game ${i + 1}`}
                  />
                ))}
              </div>
            ) : null}

            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-2 text-sm text-zinc-100">
                <Users className="h-4 w-4" />
                <span className="font-medium">{game.playersLabel}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}

export default function HomePage() {
  const router = useRouter();
  const [onlyStarred, setOnlyStarred] = useState(false);
  const [view, setView] = useState<"paged" | "grid">("paged");
  const [tag, setTag] = useState<GameTag>("party");
  const [pageIndex, setPageIndex] = useState(0);

  const filtered = useMemo(() => {
    const byTag = GAMES.filter((g) => g.tag === tag);
    return onlyStarred ? byTag.filter((g) => g.starred) : byTag;
  }, [onlyStarred, tag]);

  const totalPages = Math.max(1, filtered.length);

  useEffect(() => {
    setPageIndex(0);
  }, [tag, onlyStarred]);

  const current = filtered[Math.min(pageIndex, filtered.length - 1)] || filtered[0];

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
            <div className="h-full">
              {current ? (
                <PagedGameCard
                  game={current}
                  onOpen={() => router.push(`/games/${current.id}`)}
                  dots={{
                    totalPages,
                    pageIndex: Math.min(pageIndex, totalPages - 1),
                    onPageChange: (i) => setPageIndex(i),
                  }}
                />
              ) : (
                <div className="h-full rounded-3xl border border-zinc-800 bg-zinc-900/40 flex items-center justify-center text-zinc-300">
                  No games
                </div>
              )}
            </div>
          ) : (
            <div className={`h-full overflow-auto ${HIDE_SCROLLBAR}`}>
              <div className="grid grid-cols-2 gap-3">
                {filtered.map((g) => (
                  <div key={g.id} className="h-44">
                    <PagedGameCard
                      game={g}
                      onOpen={() => router.push(`/games/${g.id}`)}
                      dots={{ totalPages: 1, pageIndex: 0, onPageChange: () => {} }}
                    />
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
