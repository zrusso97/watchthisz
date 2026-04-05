import { RatingEntry, PendingMovie } from "@/types";

const RATINGS_KEY = "watchthisz_ratings";
const PENDING_KEY = "watchthisz_pending_movie";

export function getRatings(): RatingEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(RATINGS_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as RatingEntry[];
  } catch {
    return [];
  }
}

export function saveRating(entry: RatingEntry): void {
  if (typeof window === "undefined") return;
  const ratings = getRatings();
  const existingIndex = ratings.findIndex((r) => r.movieId === entry.movieId);
  if (existingIndex >= 0) {
    ratings[existingIndex] = entry;
  } else {
    ratings.unshift(entry);
  }
  localStorage.setItem(RATINGS_KEY, JSON.stringify(ratings));
}

export function getRatingById(movieId: number): RatingEntry | null {
  const ratings = getRatings();
  return ratings.find((r) => r.movieId === movieId) ?? null;
}

export function deleteRating(movieId: number): void {
  if (typeof window === "undefined") return;
  const ratings = getRatings().filter((r) => r.movieId !== movieId);
  localStorage.setItem(RATINGS_KEY, JSON.stringify(ratings));
}

export function setPendingMovie(movie: PendingMovie): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(PENDING_KEY, JSON.stringify(movie));
}

export function getPendingMovie(): PendingMovie | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(PENDING_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as PendingMovie;
  } catch {
    return null;
  }
}

export function clearPendingMovie(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(PENDING_KEY);
}
