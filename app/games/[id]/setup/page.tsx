"use client";
import React from "react";
import { ArrowLeft, Briefcase, Film, Globe, Hand, Lock, MapPin, Minus, Package, PawPrint, Plus, Sparkles, Trophy, UtensilsCrossed } from "lucide-react";
import { useRouter } from "next/navigation";
import { getGame } from "@/lib/games";
import type { CategoryKey, GameSettings } from "@/lib/types";
import { MobileShell } from "@/components/mobile-shell";
import { Button } from "@/components/ui/button";
import { useGameStore } from "@/components/game-store";

export default function GameSetupPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const game = getGame(params.id);
  const { getSettings, setSettingsForGame, setRoundForGame } = useGameStore();

  if (!game) return <MobileShell><div className="p-6">Game not found</div></MobileShell>;

  const settings = getSettings(game.id);
  const setSettings = (next: React.SetStateAction<GameSettings>) => setSettingsForGame(game.id, next);

  const categories: {
    key: CategoryKey;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    locked?: boolean;
    accent?: string;
  }[] = [
    { key: "ai", label: "AI", icon: Sparkles, accent: "from-violet-500/30 via-fuchsia-500/20 to-cyan-500/20" },
    { key: "places", label: "Places", icon: MapPin },
    { key: "jobs", label: "Jobs", icon: Briefcase },
    { key: "animals", label: "Animals", icon: PawPrint },
    { key: "objects", label: "Everyday objects", icon: Package },
    { key: "food", label: "Food", icon: UtensilsCrossed, locked: true },
    { key: "countries", label: "Countries", icon: Globe, locked: true },
    { key: "bodyParts", label: "Body parts", icon: Hand, locked: true },
    { key: "sports", label: "Sports", icon: Trophy, locked: true },
    { key: "movies", label: "Movies", icon: Film, locked: true },
  ];

  function toggleCategory(key: CategoryKey, locked?: boolean) {
    if (locked) return;
    setSettings((prev) => {
      const has = prev.selectedCategories.includes(key);
      const next = has ? prev.selectedCategories.filter((c) => c !== key) : [...prev.selectedCategories, key];
      return { ...prev, selectedCategories: next };
    });
  }

  function stepImposters(delta: number) {
    if (settings.randomImposters) return;
    setSettings((prev) => ({ ...prev, imposters: Math.max(1, Math.min(6, prev.imposters + delta)) }));
  }

  function stepLength(delta: number) {
    setSettings((prev) => ({ ...prev, lengthMin: Math.max(3, Math.min(60, prev.lengthMin + delta)) }));
  }

  function toggleRandomImposters() {
    setSettings((prev) => ({ ...prev, randomImposters: !prev.randomImposters }));
  }

  function toggleAdvanced(key: keyof GameSettings["advanced"]) {
    setSettings((prev) => ({ ...prev, advanced: { ...prev.advanced, [key]: !prev.advanced[key] } }));
  }

  function AdvRow({
    title,
    desc,
    value,
    onToggle,
  }: {
    title: string;
    desc: string;
    value: boolean;
    onToggle: () => void;
  }) {
    return (
      <button
        type="button"
        onClick={onToggle}
        className="w-full text-left rounded-2xl border px-4 py-3 bg-zinc-900/60 border-zinc-800 hover:bg-zinc-900/80 transition"
        aria-pressed={value}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-sm font-semibold">{title}</div>
            <div className="mt-1 text-xs text-zinc-300 leading-relaxed">{desc}</div>
          </div>
          <div
            className={
              "shrink-0 h-6 w-10 rounded-full border flex items-center px-1 transition " +
              (value ? "bg-zinc-50 border-zinc-50" : "bg-zinc-950/40 border-zinc-800")
            }
            aria-hidden="true"
          >
            <div
              className={
                "h-4 w-4 rounded-full transition-transform " +
                (value ? "bg-zinc-950 translate-x-4" : "bg-zinc-200 translate-x-0")
              }
            />
          </div>
        </div>
      </button>
    );
  }

  return (
    <MobileShell>
      <div className="flex-1 flex flex-col min-h-0">
        <div className="flex-1 min-w-0 overflow-auto min-h-0 px-4 pt-6 pb-24 hide-scrollbar">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => router.push(`/games/${game.id}/players`)}
              className="h-10 w-10 rounded-2xl border shadow-sm flex items-center justify-center hover:opacity-90 border-zinc-800 bg-zinc-900/50"
              aria-label="Back"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div className="h-10 w-10" aria-hidden="true" />
          </div>

          <div className="mt-6">
            <div className="text-2xl font-semibold leading-tight">{game.title}</div>
            <div className="mt-1 text-xl text-zinc-300">Category</div>
          </div>

          <div className="mt-4 -mx-4 px-4 min-w-0 overflow-x-auto overflow-y-hidden hide-scrollbar touch-pan-x">
            <div className="flex gap-3 w-max flex-nowrap">
            {categories.map((c) => {
              const active = settings.selectedCategories.includes(c.key) && !c.locked;
              const Icon = c.icon;
              return (
                <button
                  key={c.key}
                  type="button"
                  onClick={() => toggleCategory(c.key, c.locked)}
                  className={
                    "relative h-24 w-24 rounded-2xl border overflow-hidden flex flex-col items-center justify-center gap-2 shrink-0 transition " +
                    (c.locked
                      ? "border-zinc-800 bg-zinc-950/40 opacity-60"
                      : active
                        ? "border-zinc-50 bg-zinc-50/10"
                        : "border-zinc-800 bg-zinc-900/50 hover:bg-zinc-900/70")
                  }
                  aria-pressed={active}
                  aria-disabled={c.locked}
                >
                  {c.accent ? <div className={`absolute inset-0 bg-gradient-to-br ${c.accent}`} aria-hidden="true" /> : null}
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/60 to-transparent" aria-hidden="true" />

                  <Icon className="relative h-6 w-6" />
                  <div className="relative text-xs font-semibold">{c.label}</div>

                  {c.locked ? (
                    <div className="absolute top-2 right-2">
                      <Lock className="h-4 w-4" />
                    </div>
                  ) : null}
                </button>
              );
            })}
            </div>
          </div>

          <div className="mt-6 text-xl text-zinc-300">Adjust game settings</div>

        <div className="mt-3 space-y-2">
          <div className="rounded-2xl border px-4 py-3 bg-zinc-900/60 border-zinc-800">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold">Imposters</div>
                <div className="text-xs text-zinc-300 mt-1">How many imposters are in the round</div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => stepImposters(-1)}
                  disabled={settings.randomImposters}
                  className={
                    "h-9 w-9 rounded-xl border flex items-center justify-center transition " +
                    (settings.randomImposters ? "border-zinc-800 bg-zinc-950/30 opacity-40" : "border-zinc-800 bg-zinc-950/40 hover:bg-zinc-900")
                  }
                  aria-label="Decrease imposters"
                >
                  <Minus className="h-4 w-4" />
                </button>

                <div className="w-10 text-center font-semibold">{settings.randomImposters ? "x" : settings.imposters}</div>

                <button
                  type="button"
                  onClick={() => stepImposters(1)}
                  disabled={settings.randomImposters}
                  className={
                    "h-9 w-9 rounded-xl border flex items-center justify-center transition " +
                    (settings.randomImposters ? "border-zinc-800 bg-zinc-950/30 opacity-40" : "border-zinc-800 bg-zinc-950/40 hover:bg-zinc-900")
                  }
                  aria-label="Increase imposters"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          <button
            type="button"
            className="rounded-2xl border px-4 py-3 bg-zinc-900/60 border-zinc-800 flex items-center justify-between gap-3 hover:bg-zinc-900/80 transition"
            onClick={toggleRandomImposters}
            aria-pressed={settings.randomImposters}
          >
            <div className="text-left flex-1 min-w-0">
              <div className="text-sm font-semibold">Random amount of imposters</div>
              <div className="text-xs text-zinc-300 mt-1">If enabled, imposters are chosen randomly</div>
            </div>
            <div
              className={
                "shrink-0 h-6 w-10 rounded-full border flex items-center px-1 transition " +
                (settings.randomImposters ? "bg-zinc-50 border-zinc-50" : "bg-zinc-950/40 border-zinc-800")
              }
              aria-hidden="true"
            >
              <div
                className={
                  "h-4 w-4 rounded-full transition-transform " +
                  (settings.randomImposters ? "bg-zinc-950 translate-x-4" : "bg-zinc-200 translate-x-0")
                }
              />
            </div>
          </button>

          <div className="rounded-2xl border px-4 py-3 bg-zinc-900/60 border-zinc-800">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold">Length in min</div>
                <div className="text-xs text-zinc-300 mt-1">How long the round lasts</div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => stepLength(-1)}
                  className="h-9 w-9 rounded-xl border border-zinc-800 bg-zinc-950/40 hover:bg-zinc-900 flex items-center justify-center transition"
                  aria-label="Decrease length"
                >
                  <Minus className="h-4 w-4" />
                </button>

                <div className="w-10 text-center font-semibold">{settings.lengthMin}</div>

                <button
                  type="button"
                  onClick={() => stepLength(1)}
                  className="h-9 w-9 rounded-xl border border-zinc-800 bg-zinc-950/40 hover:bg-zinc-900 flex items-center justify-center transition"
                  aria-label="Increase length"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 text-xl text-zinc-300">Advanced options</div>
        <div className="mt-3 space-y-2">
          <AdvRow
            title="Hint"
            desc="Show an optional hint to help players when things get stuck."
            value={settings.advanced.hint}
            onToggle={() => toggleAdvanced("hint")}
          />
          <AdvRow
            title="Alternative word for Imposters"
            desc="Use a different word instead of the default in prompts and UI."
            value={settings.advanced.altImposterWord}
            onToggle={() => toggleAdvanced("altImposterWord")}
          />
          <AdvRow
            title="Assistants"
            desc="Enable optional assistants to help manage the game flow."
            value={settings.advanced.assistants}
            onToggle={() => toggleAdvanced("assistants")}
          />
        </div>
        </div>
      </div>

      <div className="absolute left-0 right-0 bottom-0 backdrop-blur bg-zinc-950/80">
        <div className="px-4 py-4">
          <Button
            className="w-full rounded-2xl bg-zinc-50 text-zinc-950 hover:bg-zinc-200"
            onClick={() => {
              setRoundForGame(game.id, null);
              router.push(`/games/${game.id}/play`);
            }}
          >
            Start game
          </Button>
        </div>
      </div>
    </MobileShell>
  );
}
