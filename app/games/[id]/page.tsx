"use client";
import React from "react";
import { ArrowLeft, Play, Timer, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { getGame } from "@/lib/games";
import { MobileShell } from "@/components/mobile-shell";
import { Chip } from "@/components/chip";
import { Button } from "@/components/ui/button";

const HIDE_SCROLLBAR = "hide-scrollbar";

export default function GameDetailsPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const game = getGame(params.id);
  if (!game) return <MobileShell><div className="p-6">Game not found</div></MobileShell>;

  const bg = game.detailsBgClass || "bg-zinc-950";
  const fg = game.detailsFgClass || "text-zinc-50";
  const border = game.detailsBorderClass || "border-zinc-800";
  const light = fg.includes("zinc-950");

  return (
    <MobileShell bg={bg} fg={fg}>
      <div className="flex-1 px-4 pt-6 pb-24 flex flex-col min-h-0">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => router.push("/")}
            className={
              "h-10 w-10 rounded-2xl border shadow-sm flex items-center justify-center hover:opacity-90 " +
              (light ? "border-black/10 bg-white/60" : "border-zinc-800 bg-zinc-900/50")
            }
            aria-label="Back"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="h-10 w-10" aria-hidden="true" />
        </div>

        <div className={`mt-5 flex-1 overflow-auto min-h-0 ${HIDE_SCROLLBAR}`}>
          <button
            type="button"
            onClick={() => window.open(game.youtubeUrl, "_blank", "noopener,noreferrer")}
            className="w-full text-left"
            aria-label="Watch video on YouTube"
          >
            <div
              className={`relative overflow-hidden rounded-3xl border aspect-[16/9] ${border}`}
              style={{
                backgroundImage: `url(${game.imageUrl})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
            >
              <div
                className={
                  "absolute inset-0 " +
                  (light
                    ? "bg-gradient-to-t from-black/25 via-black/10 to-transparent"
                    : "bg-gradient-to-t from-zinc-950/85 via-zinc-950/35 to-zinc-950/10")
                }
              />
              {light ? (
                <div className="absolute left-0 right-0 -bottom-8 h-24 bg-orange-100/80 blur-2xl" aria-hidden="true" />
              ) : null}

              <div className="absolute inset-0 flex items-center justify-center">
                <div className={"h-14 w-14 rounded-full flex items-center justify-center shadow-lg " + (light ? "bg-zinc-950/90 text-white" : "bg-zinc-50/90 text-zinc-950")}>
                  <Play className="h-7 w-7 ml-0.5" />
                </div>
              </div>
            </div>
          </button>

          <div className="-mt-6 pt-8">
            <div className="text-2xl font-semibold leading-tight">{game.title}</div>
            <div className={"mt-2 text-sm leading-relaxed " + (light ? "text-zinc-700" : "text-zinc-200/90")}>
              {game.longDescription}
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <Chip icon={Users} light={light}>{game.playersLabel}</Chip>
              <Chip icon={Timer} light={light}>{game.playTimeLabel}</Chip>
            </div>

            <div className="mt-6">
              <div className={"text-sm font-semibold " + (light ? "text-zinc-950" : "text-zinc-100")}>How to play</div>
              <ol className="mt-3 space-y-3">
                {game.steps.map((step, idx) => (
                  <li key={idx} className="flex gap-3">
                    <div
                      className={
                        "shrink-0 h-7 w-7 rounded-full border flex items-center justify-center text-xs font-semibold " +
                        (light ? "bg-white/40 border-black/10" : "bg-zinc-900 border-zinc-800")
                      }
                    >
                      {idx + 1}
                    </div>
                    <div className={"text-sm leading-relaxed " + (light ? "text-zinc-700" : "text-zinc-200/90")}>{step}</div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="h-6" />
          </div>
        </div>
      </div>

      <div className={"absolute left-0 right-0 bottom-0 backdrop-blur " + (light ? "bg-white/75" : "bg-zinc-950/80")}>
        <div className="px-4 py-4">
          <Button
            className={"w-full rounded-2xl " + (light ? "bg-zinc-950 text-white hover:bg-zinc-800" : "bg-zinc-50 text-zinc-950 hover:bg-zinc-200")}
            onClick={() => router.push(`/games/${game.id}/players`)}
          >
            Start game
          </Button>
        </div>
      </div>
    </MobileShell>
  );
}
