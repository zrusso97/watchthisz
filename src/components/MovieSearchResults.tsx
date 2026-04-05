"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { TMDBMovie } from "@/types";
import { getPosterUrl } from "@/lib/tmdb";
import { setPendingMovie } from "@/lib/storage";

interface MovieSearchResultsProps {
  results: TMDBMovie[];
  loading: boolean;
  error: string | null;
}

export default function MovieSearchResults({ results, loading, error }: MovieSearchResultsProps) {
  const router = useRouter();

  const handleSelect = (movie: TMDBMovie) => {
    setPendingMovie({
      id: movie.id,
      title: movie.title,
      year: movie.release_date ? movie.release_date.slice(0, 4) : "Unknown",
      posterPath: movie.poster_path,
      overview: movie.overview,
    });
    router.push(`/rate/${movie.id}`);
  };

  if (error) {
    return (
      <div className="mt-6 p-6 bg-red-950/30 border border-red-800/40 rounded-xl text-center">
        <p className="text-red-400 font-medium">{error}</p>
        {error.includes("API key") && (
          <p className="text-zinc-500 text-sm mt-2">
            Add your TMDB API key to <code className="text-[#8b5cf6]">.env.local</code> as{" "}
            <code className="text-[#8b5cf6]">NEXT_PUBLIC_TMDB_API_KEY</code>
          </p>
        )}
      </div>
    );
  }

  if (loading) {
    return (
      <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {Array.from({ length: 10 }).map((_, i) => (
          <div key={i} className="animate-pulse">
            <div className="bg-[#111118] rounded-xl aspect-[2/3] mb-2" />
            <div className="bg-[#111118] rounded h-4 w-3/4 mb-1" />
            <div className="bg-[#111118] rounded h-3 w-1/2" />
          </div>
        ))}
      </div>
    );
  }

  if (results.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="mt-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4"
    >
      {results.map((movie, i) => (
        <motion.button
          key={movie.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: i * 0.04 }}
          onClick={() => handleSelect(movie)}
          className="group text-left cursor-pointer"
        >
          <div className="relative aspect-[2/3] rounded-xl overflow-hidden bg-[#111118] border border-[#1e1e2e] group-hover:border-[#8b5cf6]/60 transition-all duration-200 group-hover:shadow-lg group-hover:shadow-[#8b5cf6]/10">
            {movie.poster_path ? (
              <Image
                src={getPosterUrl(movie.poster_path)}
                alt={movie.title}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-300"
                sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, 20vw"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                <svg className="w-10 h-10 text-zinc-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M7 4v16M17 4v16M3 8h4m10 0h4M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" />
                </svg>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-end p-3">
              <span className="text-white text-xs font-semibold bg-[#8b5cf6] px-2 py-1 rounded-md">
                Rate this
              </span>
            </div>
          </div>
          <div className="mt-2 px-1">
            <p className="text-white text-sm font-medium leading-tight line-clamp-2 group-hover:text-[#8b5cf6] transition-colors">
              {movie.title}
            </p>
            <p className="text-zinc-500 text-xs mt-0.5">
              {movie.release_date ? movie.release_date.slice(0, 4) : "Unknown"}
            </p>
          </div>
        </motion.button>
      ))}
    </motion.div>
  );
}
