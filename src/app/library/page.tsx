"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { getRatings } from "@/lib/storage";
import { RatingEntry } from "@/types";
import MovieCard from "@/components/MovieCard";
import Link from "next/link";

type SortMode = "recent" | "highest" | "lowest";

export default function LibraryPage() {
  const [ratings, setRatings] = useState<RatingEntry[]>([]);
  const [sort, setSort] = useState<SortMode>("recent");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    getRatings()
      .then((data) => {
        setRatings(data);
        setMounted(true);
      })
      .catch(() => {
        setRatings([]);
        setMounted(true);
      });
  }, []);

  const sorted = [...ratings].sort((a, b) => {
    if (sort === "highest") return b.finalScore - a.finalScore;
    if (sort === "lowest") return a.finalScore - b.finalScore;
    // recent
    return new Date(b.ratedAt).getTime() - new Date(a.ratedAt).getTime();
  });

  const avgScore =
    ratings.length > 0
      ? Math.round(ratings.reduce((s, r) => s + r.finalScore, 0) / ratings.length)
      : 0;

  if (!mounted) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-2 border-[#8b5cf6] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-5xl font-black tracking-widest text-white font-bebas mb-1">
          MY LIBRARY
        </h1>
        <p className="text-zinc-500 text-sm">
          {ratings.length === 0
            ? "No movies rated yet"
            : `${ratings.length} movie${ratings.length !== 1 ? "s" : ""} rated${
                ratings.length > 0 ? ` · avg score ${avgScore}` : ""
              }`}
        </p>
      </motion.div>

      {ratings.length > 0 && (
        <>
          {/* Sort controls */}
          <div className="flex gap-2 mb-6">
            {(["recent", "highest", "lowest"] as SortMode[]).map((mode) => (
              <button
                key={mode}
                onClick={() => setSort(mode)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 capitalize ${
                  sort === mode
                    ? "bg-[#8b5cf6]/20 border border-[#8b5cf6]/40 text-white"
                    : "border border-[#1e1e2e] text-zinc-500 hover:text-zinc-300 hover:border-zinc-600"
                }`}
              >
                {mode === "recent" ? "Recent" : mode === "highest" ? "Highest" : "Lowest"}
              </button>
            ))}
          </div>

          {/* Movie list */}
          <div className="flex flex-col gap-3">
            {sorted.map((entry, i) => (
              <MovieCard key={entry.movieId} entry={entry} index={i} />
            ))}
          </div>
        </>
      )}

      {/* Empty state */}
      {ratings.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-20"
        >
          <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-[#111118] border border-[#1e1e2e] flex items-center justify-center">
            <svg className="w-8 h-8 text-[#8b5cf6]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          </div>
          <h3 className="text-xl font-black tracking-wider text-white mb-2 font-bebas">
            NOTHING HERE YET
          </h3>
          <p className="text-zinc-500 text-sm mb-6">
            Rate some movies and they&apos;ll show up here.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#8b5cf6] hover:bg-[#7c3aed] text-white font-semibold transition-all duration-200 text-sm"
          >
            Find a movie to rate
          </Link>
        </motion.div>
      )}
    </div>
  );
}
