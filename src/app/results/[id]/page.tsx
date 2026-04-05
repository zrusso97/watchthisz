"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { getPendingMovie, saveRating, getRatingById, clearPendingMovie } from "@/lib/storage";
import { calculateWeightedScore, calculateFinalScore, RATING_STEPS, WEIGHTS, getScoreColor } from "@/lib/scoring";
import { SliderScores, RatingEntry } from "@/types";
import ScoreRing from "@/components/ScoreRing";
import { getPosterUrl } from "@/lib/tmdb";

interface RatingState {
  sliderScores: SliderScores;
  gutScore: number;
}

export default function ResultsPage() {
  const params = useParams();
  const router = useRouter();
  const movieId = Number(params.id);

  const [entry, setEntry] = useState<RatingEntry | null>(null);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [alreadySaved, setAlreadySaved] = useState(false);

  useEffect(() => {
    async function init() {
      // Check if already in library
      const existing = await getRatingById(movieId);
      if (existing) {
        setEntry(existing);
        setSaved(true);
        setAlreadySaved(true);
        return;
      }

      // Get from session storage (set by rating page)
      const stateRaw = sessionStorage.getItem(`watchthisz_rating_state_${movieId}`);
      if (!stateRaw) {
        router.replace("/");
        return;
      }

      const state: RatingState = JSON.parse(stateRaw);
      const pending = getPendingMovie();
      if (!pending) {
        router.replace("/");
        return;
      }

      const weightedScore = calculateWeightedScore(state.sliderScores);
      const finalScore = calculateFinalScore(weightedScore, state.gutScore);

      const newEntry: RatingEntry = {
        movieId,
        title: pending.title,
        year: pending.year,
        posterPath: pending.posterPath,
        sliderScores: state.sliderScores,
        gutScore: state.gutScore,
        weightedScore: Math.round(weightedScore),
        finalScore,
        ratedAt: new Date().toISOString(),
      };

      setEntry(newEntry);
    }

    init();
  }, [movieId, router]);

  const handleSave = async () => {
    if (!entry) return;
    setSaving(true);
    try {
      await saveRating(entry);
      clearPendingMovie();
      setSaved(true);
    } catch (err) {
      console.error("Failed to save rating:", err);
    } finally {
      setSaving(false);
    }
  };

  if (!entry) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-2 border-[#8b5cf6] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const scoreBreakdown = RATING_STEPS.map((step) => ({
    label: step.label,
    key: step.key,
    value: entry.sliderScores[step.key],
    weight: WEIGHTS[step.key],
    contribution: (entry.sliderScores[step.key] * WEIGHTS[step.key]) / 10,
  }));

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      {/* Movie info */}
      <div className="flex items-start gap-5 mb-10">
        <div className="relative w-24 rounded-xl overflow-hidden flex-shrink-0 border border-[#1e1e2e] shadow-xl" style={{ aspectRatio: "2/3" }}>
          {entry.posterPath ? (
            <Image
              src={getPosterUrl(entry.posterPath, "w185")}
              alt={entry.title}
              fill
              className="object-cover"
              sizes="96px"
            />
          ) : (
            <div className="absolute inset-0 bg-[#111118]" />
          )}
        </div>
        <div>
          <p className="text-[#8b5cf6] text-xs font-semibold tracking-widest uppercase mb-1">
            Your Rating
          </p>
          <h1 className="text-3xl md:text-4xl font-black tracking-wide text-white font-bebas leading-tight">
            {entry.title}
          </h1>
          <p className="text-zinc-500 text-sm mt-1">{entry.year}</p>
        </div>
      </div>

      {/* Score rings */}
      <div className="bg-[#111118] border border-[#1e1e2e] rounded-2xl p-8 mb-6">
        <div className="flex items-center justify-center gap-12 md:gap-20 mb-8">
          <ScoreRing
            score={entry.finalScore}
            label="Final Score"
            sublabel="60% weighted + 40% gut"
            size={150}
            delay={0.2}
          />
          <div className="w-px h-24 bg-[#1e1e2e]" />
          <div className="flex flex-col gap-8">
            <ScoreRing
              score={entry.weightedScore}
              label="Weighted"
              sublabel="10 categories"
              size={110}
              delay={0.5}
            />
            <ScoreRing
              score={entry.gutScore}
              label="Gut Score"
              sublabel="Your instinct"
              size={110}
              delay={0.8}
            />
          </div>
        </div>

        {/* Save button */}
        {!alreadySaved && (
          <div className="flex justify-center">
            {saved ? (
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="flex items-center gap-2 text-green-400 font-semibold"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Saved to Library
              </motion.div>
            ) : (
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-8 py-3 rounded-xl bg-[#8b5cf6] hover:bg-[#7c3aed] text-white font-semibold transition-all duration-200 shadow-lg shadow-[#8b5cf6]/25 hover:shadow-[#8b5cf6]/40 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {saving ? "Saving..." : "Save to Library"}
              </button>
            )}
          </div>
        )}

        {alreadySaved && (
          <p className="text-center text-zinc-500 text-sm">Already in your library</p>
        )}
      </div>

      {/* Score breakdown */}
      <div className="bg-[#111118] border border-[#1e1e2e] rounded-2xl p-6 mb-6">
        <h2 className="text-xl font-black tracking-widest text-white mb-5 font-bebas">
          SCORE BREAKDOWN
        </h2>
        <div className="space-y-3">
          {scoreBreakdown.map((item, i) => (
            <motion.div
              key={item.key}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 + i * 0.04 }}
              className="flex items-center gap-3"
            >
              <div className="w-24 text-xs text-zinc-400 font-medium flex-shrink-0">
                {item.label}
              </div>
              <div className="flex-1 relative h-2 bg-[#1e1e2e] rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(item.value / 10) * 100}%` }}
                  transition={{ delay: 0.3 + i * 0.04, duration: 0.6, ease: "easeOut" }}
                  className="absolute left-0 top-0 h-full rounded-full"
                  style={{ backgroundColor: getScoreColor(item.value * 10) }}
                />
              </div>
              <span className="w-6 text-xs font-bold text-white text-right flex-shrink-0">
                {item.value}
              </span>
              <span className="w-16 text-xs text-zinc-600 text-right flex-shrink-0">
                &times;{item.weight}% = {item.contribution.toFixed(1)}
              </span>
            </motion.div>
          ))}
        </div>
        <div className="mt-4 pt-4 border-t border-[#1e1e2e] flex justify-between text-sm">
          <span className="text-zinc-500">Weighted total</span>
          <span className="text-white font-bold">{entry.weightedScore}/100</span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <Link
          href="/"
          className="flex-1 py-3 rounded-xl border border-[#1e1e2e] text-zinc-400 hover:text-white hover:border-zinc-600 transition-all duration-200 font-medium text-center text-sm"
        >
          Rate Another
        </Link>
        <Link
          href="/library"
          className="flex-1 py-3 rounded-xl bg-[#111118] border border-[#1e1e2e] hover:border-[#8b5cf6]/50 text-zinc-300 hover:text-white transition-all duration-200 font-medium text-center text-sm"
        >
          View Library
        </Link>
      </div>
    </div>
  );
}
