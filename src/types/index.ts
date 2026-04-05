export interface TMDBMovie {
  id: number;
  title: string;
  release_date: string;
  poster_path: string | null;
  backdrop_path: string | null;
  overview: string;
  vote_average: number;
  genre_ids?: number[];
  genres?: { id: number; name: string }[];
  runtime?: number;
  tagline?: string;
}

export interface SliderScores {
  story: number;
  acting: number;
  visuals: number;
  dialogue: number;
  emotionalImpact: number;
  rewatchability: number;
  soundtrack: number;
  originality: number;
  ending: number;
  overallVibe: number;
}

export interface RatingEntry {
  id?: string;
  movieId: number;
  title: string;
  year: string;
  posterPath: string | null;
  sliderScores: SliderScores;
  gutScore: number;
  weightedScore: number;
  finalScore: number;
  ratedAt: string;
}

export interface PendingMovie {
  id: number;
  title: string;
  year: string;
  posterPath: string | null;
  overview: string;
}
