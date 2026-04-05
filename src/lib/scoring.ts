import { SliderScores } from "@/types";

export const WEIGHTS: Record<keyof SliderScores, number> = {
  story: 15,
  acting: 14,
  visuals: 11,
  dialogue: 10,
  emotionalImpact: 12,
  rewatchability: 10,
  soundtrack: 8,
  originality: 10,
  ending: 10,
  overallVibe: 10,
};

export const RATING_STEPS: {
  key: keyof SliderScores;
  label: string;
  description: string;
  weight: number;
}[] = [
  {
    key: "story",
    label: "Story",
    description: "How compelling and well-crafted was the narrative?",
    weight: 15,
  },
  {
    key: "acting",
    label: "Acting",
    description: "How convincing and memorable were the performances?",
    weight: 14,
  },
  {
    key: "emotionalImpact",
    label: "Emotional Impact",
    description: "How deeply did it affect you emotionally?",
    weight: 12,
  },
  {
    key: "visuals",
    label: "Visuals",
    description: "How stunning was the cinematography and visual design?",
    weight: 11,
  },
  {
    key: "dialogue",
    label: "Dialogue",
    description: "How sharp, natural, and memorable was the writing?",
    weight: 10,
  },
  {
    key: "rewatchability",
    label: "Rewatchability",
    description: "How likely are you to watch this again?",
    weight: 10,
  },
  {
    key: "originality",
    label: "Originality",
    description: "How fresh and unique was the concept or execution?",
    weight: 10,
  },
  {
    key: "ending",
    label: "Ending",
    description: "How satisfying was the conclusion?",
    weight: 10,
  },
  {
    key: "overallVibe",
    label: "Overall Vibe",
    description: "How well did everything come together as an experience?",
    weight: 10,
  },
  {
    key: "soundtrack",
    label: "Soundtrack",
    description: "How well did the music elevate the film?",
    weight: 8,
  },
];

export function calculateWeightedScore(scores: SliderScores): number {
  const totalWeightedSum = (Object.keys(WEIGHTS) as Array<keyof SliderScores>).reduce(
    (sum, key) => sum + scores[key] * WEIGHTS[key],
    0
  );
  // sliders are 1-10, weights sum to 100
  // max = 10 * 100 = 1000, so divide by 10 to get 0-100
  return totalWeightedSum / 10;
}

export function calculateFinalScore(weightedScore: number, gutScore: number): number {
  return Math.round(weightedScore * 0.6 + gutScore * 0.4);
}

export function getScoreColor(score: number): string {
  if (score >= 80) return "#22c55e"; // green
  if (score >= 60) return "#8b5cf6"; // purple
  if (score >= 40) return "#f59e0b"; // amber
  return "#ef4444"; // red
}

export function getScoreLabel(score: number): string {
  if (score >= 90) return "Masterpiece";
  if (score >= 80) return "Excellent";
  if (score >= 70) return "Great";
  if (score >= 60) return "Good";
  if (score >= 50) return "Decent";
  if (score >= 40) return "Mixed";
  if (score >= 30) return "Weak";
  return "Poor";
}
