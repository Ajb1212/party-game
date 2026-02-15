"use client";
import React from "react";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { getGame } from "@/lib/games";
import { MobileShell } from "@/components/mobile-shell";
import { useGameStore } from "@/components/game-store";

export default function GamePlayPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const game = getGame(params.id);
  const { playersByGame, getSettings } = useGameStore();

  if (!game) return <MobileShell><div className="p-6">Game not found</div></MobileShell>;

  const players = playersByGame[game.id] || [];
  const settings = getSettings(game.id);

  return (
    <MobileShell>
      <div className="flex-1 px-4 pt-6 pb-8 flex flex-col min-h-0">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => router.push(`/games/${game.id}/setup`)}
            className="h-10 w-10 rounded-2xl border shadow-sm flex items-center justify-center hover:opacity-90 border-zinc-800 bg-zinc-900/50"
            aria-label="Back"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="h-10 w-10" aria-hidden="true" />
        </div>

        <div className="mt-6 flex-1 min-h-0 overflow-auto">
          <div className="text-2xl font-semibold leading-tight">{game.title}</div>
          <div className="mt-4 p-4 rounded-2xl border border-zinc-800 bg-zinc-900/40 text-sm text-zinc-300">
            <p className="font-medium text-zinc-100 mb-2">Session ready</p>
            <p>Players: {players.length > 0 ? players.map((p) => p.name).join(", ") : "—"}</p>
            <p className="mt-1">Categories: {settings.selectedCategories.join(", ")}</p>
            <p className="mt-1">Imposters: {settings.randomImposters ? "random" : settings.imposters}</p>
            <p className="mt-1">Length: {settings.lengthMin} min</p>
          </div>
          <p className="mt-6 text-zinc-400 text-sm">Game play UI goes here.</p>
        </div>
      </div>
    </MobileShell>
  );
}
