"use client";
import React, { createContext, useContext, useMemo, useState } from "react";
import type { GameSettings, Player } from "@/lib/types";
import { defaultSettingsForGame } from "@/lib/games";

type Store = {
  playersByGame: Record<string, Player[]>;
  setPlayersForGame: (gameId: string, next: React.SetStateAction<Player[]>) => void;
  settingsByGame: Record<string, GameSettings>;
  setSettingsForGame: (gameId: string, next: React.SetStateAction<GameSettings>) => void;
  getSettings: (gameId: string) => GameSettings;
};

const Ctx = createContext<Store | null>(null);

export function GameStoreProvider({ children }: { children: React.ReactNode }) {
  const [playersByGame, setPlayersByGame] = useState<Record<string, Player[]>>({});
  const [settingsByGame, setSettingsByGame] = useState<Record<string, GameSettings>>({});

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
  }), [playersByGame, settingsByGame]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useGameStore() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useGameStore must be used within GameStoreProvider");
  return ctx;
}
