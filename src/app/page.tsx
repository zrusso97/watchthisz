"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import SearchBar from "@/components/SearchBar";
import MovieSearchResults from "@/components/MovieSearchResults";
import MovieCard from "@/components/MovieCard";
import { TMDBMovie } from "@/types";
import { getRatings } from "@/lib/storage";
import { RatingEntry } from "@/types";
import { hasApiKey } from "@/lib/tmdb";

export default function HomePage() {
  const [results, setResults] = useState<TMDBMovie[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recentRatings, setRecentRatings] = useState<RatingEntry[]>([]);
  const [apiKeyMissing, setApiKeyMissing] = useState(false);

  useEffect(() => {
    setApiKeyMissing(!hasApiKey());
    getRatings()
      .then((ratings) => setRecentRatings(ratings.slice(0, 6)))
      .catch(() => setRecentRatings([]));
  }, []);

  const hasResults = results.length > 0 || loading;

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center mb-12"
      >
        <h1 className="text-6xl md:text-8xl font-black tracking-widest text-white mb-4 font-bebas">
          WATCH<span className="text-[#8b5cf6]">THIS</span>Z
        </h1>
        <p className="text-zinc-400 text-lg max-w-md mx-auto">
          Rate movies with precision. Ten categories, one gut score, one truth.
        </p>
      </motion.div>

      {/* API Key warning */}
      {apiKeyMissing && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mb-6 p-4 bg-amber-950/30 border border-amber-800/40 rounded-xl flex items-start gap-3"
        >
          <svg className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <div>
            <p className="text-amber-400 font-medium text-sm">TMDB API Key Required</p>
            <p className="text-zinc-500 text-xs mt-1">
              Set <code className="text-[#8b5cf6]">NEXT_PUBLIC_TMDB_API_KEY</code> in your{" "}
              <code className="text-[#8b5cf6]">.env.local</code> file to enable movie search.
            </p>
          </div>
        </motion.div>
      )}

      {/* Search */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <SearchBar
          onResults={setResults}
          onLoading={setLoading}
          onError={setError}
        />
      </motion.div>

      {/* Search Results */}
      <MovieSearchResults results={results} loading={loading} error={error} />

      {/* Recent Ratings */}
      {!hasResults && !error && recentRatings.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mt-16"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-black tracking-widest text-white font-bebas">
              RECENTLY RATED
            </h2>
            <a
              href="/library"
              className="text-[#8b5cf6] text-sm font-medium hover:text-purple-400 transition-colors"
            >
              View all &rarr;
            </a>
          </div>
          <div className="flex flex-col gap-3">
            {recentRatings.map((entry, i) => (
              <MovieCard key={entry.movieId} entry={entry} index={i} />
            ))}
          </div>
        </motion.div>
      )}

      {/* Empty state */}
      {!hasResults && !error && recentRatings.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-20 text-center"
        >
          <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-[#111118] border border-[#1e1e2e] flex items-center justify-center">
            <svg className="w-8 h-8 text-[#8b5cf6]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 4v16M17 4v16M3 8h4m10 0h4M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" />
            </svg>
          </div>
          <h3 className="text-xl font-black tracking-wider text-white mb-2 font-bebas">
            YOUR LIBRARY IS EMPTY
          </h3>
          <p className="text-zinc-500 text-sm">
            Search for a movie above to start rating.
          </p>
        </motion.div>
      )}
    </div>
  );
}
