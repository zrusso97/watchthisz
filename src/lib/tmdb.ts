import { TMDBMovie } from "@/types";

const BASE_URL = "https://api.themoviedb.org/3";
const API_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY;

export function getPosterUrl(posterPath: string | null, size = "w500"): string {
  if (!posterPath) return "/no-poster.svg";
  return `https://image.tmdb.org/t/p/${size}${posterPath}`;
}

export async function searchMovies(query: string): Promise<TMDBMovie[]> {
  if (!API_KEY || API_KEY === "placeholder_replace_me") {
    throw new Error("TMDB API key not configured");
  }
  if (!query.trim()) return [];

  const url = `${BASE_URL}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(query)}&include_adult=false&language=en-US&page=1`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`TMDB search failed: ${res.status}`);
  const data = await res.json();
  return data.results as TMDBMovie[];
}

export async function getMovieDetails(id: number): Promise<TMDBMovie> {
  if (!API_KEY || API_KEY === "placeholder_replace_me") {
    throw new Error("TMDB API key not configured");
  }

  const url = `${BASE_URL}/movie/${id}?api_key=${API_KEY}&language=en-US`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`TMDB movie details failed: ${res.status}`);
  return res.json() as Promise<TMDBMovie>;
}

export function hasApiKey(): boolean {
  return !!API_KEY && API_KEY !== "placeholder_replace_me";
}
