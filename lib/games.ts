import type { Game, GameSettings } from "./types";

export const GAMES: Game[] = [
  {
    id: "imposter",
    title: "Imposter",
    description:
      "Everyone knows the location... except the imposter. Ask smart questions, blend in, and uncover who doesn't belong.",
    longDescription:
      "In Imposter, everyone gets the same secret location—except one player. The imposter must blend in and figure out the location, while everyone else tries to spot the imposter without giving the location away.",
    playersLabel: "4+",
    playTimeLabel: "10–20 min",
    starred: true,
    tag: "party",
    imageUrl: "/images/imposter.png",
    youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    detailsBgClass: "bg-orange-100",
    detailsFgClass: "text-zinc-950",
    detailsBorderClass: "border-orange-200",
    steps: [
      "Choose a host and start a round.",
      "Deal roles: everyone gets the location, except the imposter.",
      "Players take turns asking each other short questions about the location.",
      "After a few turns, vote on who you think the imposter is.",
      "If the group votes correctly, the imposter gets one guess at the location to steal the win.",
    ],
  },
  {
    id: "truth-twist",
    title: "Truth Twist",
    description: "Quick prompts with a twist. Keep it fun and keep it moving.",
    longDescription:
      "Fast prompts designed to keep everyone talking. Each round adds a twist—switch directions, add a rule, or change the scoring.",
    playersLabel: "3+",
    playTimeLabel: "5–15 min",
    starred: false,
    tag: "party",
    imageUrl:
      "https://images.unsplash.com/photo-1529336953121-a0f5a492d10d?auto=format&fit=crop&w=1200&q=80",
    youtubeUrl: "https://www.youtube.com/",
    detailsBgClass: "bg-zinc-950",
    detailsFgClass: "text-zinc-50",
    detailsBorderClass: "border-zinc-800",
    steps: [
      "Pick a prompt card.",
      "Everyone answers in order.",
      "Reveal the twist and do a quick bonus round.",
      "Rotate the reader and repeat.",
    ],
  },
  {
    id: "cozy-questions",
    title: "Cozy Questions",
    description: "Warm icebreakers and mini-challenges for a cozy group night.",
    longDescription:
      "A gentle set of icebreakers for smaller groups. Perfect for starting a game night or winding down.",
    playersLabel: "2–8",
    playTimeLabel: "10–30 min",
    starred: true,
    tag: "game-night",
    imageUrl:
      "https://images.unsplash.com/photo-1520975693410-001c6f262f39?auto=format&fit=crop&w=1200&q=80",
    youtubeUrl: "https://www.youtube.com/",
    detailsBgClass: "bg-zinc-950",
    detailsFgClass: "text-zinc-50",
    detailsBorderClass: "border-zinc-800",
    steps: [
      "Choose a category.",
      "Answer one question each.",
      "Pick a mini-challenge.",
      "Swap turns until you’re done.",
    ],
  },
  {
    id: "two-to-tango",
    title: "Two to Tango",
    description: "Playful questions and tiny dares made for two.",
    longDescription:
      "A two-player mode with questions, light dares, and mini games that build momentum.",
    playersLabel: "2",
    playTimeLabel: "10–25 min",
    starred: false,
    tag: "date",
    imageUrl:
      "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=1200&q=80",
    youtubeUrl: "https://www.youtube.com/",
    detailsBgClass: "bg-zinc-950",
    detailsFgClass: "text-zinc-50",
    detailsBorderClass: "border-zinc-800",
    steps: [
      "Pick who goes first.",
      "Answer a question.",
      "Do a tiny dare.",
      "Swap roles and repeat.",
    ],
  },
];

export function getGame(id: string) {
  return GAMES.find((g) => g.id === id) ?? null;
}

export function defaultSettingsForGame(gameId: string): GameSettings {
  if (gameId === "imposter") {
    return {
      selectedCategories: ["ai", "places", "jobs", "animals", "objects"],
      imposters: 1,
      randomImposters: false,
      lengthMin: 8,
      advanced: { hint: true, altImposterWord: false, assistants: false },
    };
  }
  return {
    selectedCategories: ["ai", "places", "jobs", "animals", "objects"],
    imposters: 1,
    randomImposters: false,
    lengthMin: 10,
    advanced: { hint: true, altImposterWord: false, assistants: false },
  };
}
