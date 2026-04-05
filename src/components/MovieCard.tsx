"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { RatingEntry } from "@/types";
import { getPosterUrl } from "@/lib/tmdb";
import { getScoreColor, getScoreLabel } from "@/lib/scoring";

interface MovieCardProps {
  entry: RatingEntry;
  index: number;
}

export default function MovieCard({ entry, index }: MovieCardProps) {
  const color = getScoreColor(entry.finalScore);
  const label = getScoreLabel(entry.finalScore);
  const ratedDate = new Date(entry.ratedAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.05 }}
    >
      <Link href={`/results/${entry.movieId}`} className="group block">
        <div className="bg-[#111118] border border-[#1e1e2e] rounded-xl overflow-hidden hover:border-[#8b5cf6]/50 transition-all duration-200 hover:shadow-lg hover:shadow-[#8b5cf6]/10 flex">
          {/* Poster */}
          <div className="relative w-20 flex-shrink-0 aspect-[2/3]">
            {entry.posterPath ? (
              <Image
                src={getPosterUrl(entry.posterPath, "w185")}
                alt={entry.title}
                fill
                className="object-cover"
                sizes="80px"
              />
            ) : (
              <div className="absolute inset-0 bg-[#1e1e2e] flex items-center justify-center">
                <svg className="w-6 h-6 text-zinc-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.069A1 1 0 0121 8.82v6.361a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex-1 p-4 flex items-center gap-4 min-w-0">
            <div className="flex-1 min-w-0">
              <h3 className="text-white font-semibold text-sm leading-tight truncate group-hover:text-[#8b5cf6] transition-colors">
                {entry.title}
              </h3>
              <p className="text-zinc-500 text-xs mt-0.5">{entry.year}</p>
              <p className="text-zinc-600 text-xs mt-2">Rated {ratedDate}</p>
            </div>

            {/* Score */}
            <div className="flex-shrink-0 text-center">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center border"
                style={{
                  backgroundColor: `${color}15`,
                  borderColor: `${color}40`,
                }}
              >
                <span className="text-xl font-black font-bebas" style={{ color }}>
                  {entry.finalScore}
                </span>
              </div>
              <p className="text-xs mt-1 font-medium" style={{ color }}>
                {label}
              </p>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
