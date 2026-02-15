"use client";
import React, { createContext, useContext, useMemo, useState } from "react";
import type { GameSettings, Player, RoundState } from "@/lib/types";
import { defaultSettingsForGame } from "@/lib/games";

type Store = {
  playersByGame: Record<string, Player[]>;
  setPlayersForGame: (gameId: string, next: React.SetStateAction<Player[]>) => void;
  settingsByGame: Record<string, GameSettings>;
  setSettingsForGame: (gameId: string, next: React.SetStateAction<GameSettings>) => void;
  getSettings: (gameId: string) => GameSettings;
  roundByGame: Record<string, RoundState | null>;
  setRoundForGame: (gameId: string, next: RoundState | null) => void;
  initRoundForGame: (gameId: string, playerCount: number, imposterCount: number) => void;
};

const Ctx = createContext<Store | null>(null);

const PLACEHOLDER_WORDS = [
  "Restaurant", "Airport", "Hospital", "Beach", "Museum",
  "Library", "School", "Office", "Gym", "Supermarket",
];

function pickRandomWord(): string {
  return PLACEHOLDER_WORDS[Math.floor(Math.random() * PLACEHOLDER_WORDS.length)];
}

function pickImposterIndices(playerCount: number, count: number): number[] {
  const indices = Array.from({ length: playerCount }, (_, i) => i);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  return indices.slice(0, count);
}

export function GameStoreProvider({ children }: { children: React.ReactNode }) {
  const [playersByGame, setPlayersByGame] = useState<Record<string, Player[]>>({});
  const [settingsByGame, setSettingsByGame] = useState<Record<string, GameSettings>>({});
  const [roundByGame, setRoundByGame] = useState<Record<string, RoundState | null>>({});

  const value = useMemo<Store>(() => ({
    playersByGame,
    setPlayersForGame: (gameId, nextOrFn) => {
      setPlayersByGame((prev) => {
        const current = prev[gameId] || [];
        const next = typeof nextOrFn === "function" ? (nextOrFn as any)(current) : nextOrFn;
        return { ...prev, [gameId]: next };
      });
    },
    settingsByGame,
    setSettingsForGame: (gameId, nextOrFn) => {
      setSettingsByGame((prev) => {
        const current = prev[gameId] || defaultSettingsForGame(gameId);
        const next = typeof nextOrFn === "function" ? (nextOrFn as any)(current) : nextOrFn;
        return { ...prev, [gameId]: next };
      });
    },
    getSettings: (gameId) => settingsByGame[gameId] || defaultSettingsForGame(gameId),
    roundByGame,
    setRoundForGame: (gameId, next) => {
      setRoundByGame((prev) => ({ ...prev, [gameId]: next }));
    },
    initRoundForGame: (gameId, playerCount, imposterCount) => {
      const count = Math.max(0, Math.min(imposterCount, playerCount - 1));
      setRoundByGame((prev) => ({
        ...prev,
        [gameId]: {
          word: pickRandomWord(),
          imposterIndices: pickImposterIndices(playerCount, count),
          currentPlayerIndex: 0,
          revealed: false,
        },
      }));
    },
  }), [playersByGame, settingsByGame, roundByGame]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useGameStore() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useGameStore must be used within GameStoreProvider");
  return ctx;
}
