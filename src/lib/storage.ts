import { createClient } from '@/lib/supabase/client'
import type { RatingEntry, PendingMovie } from '@/types'

// ---------------------------------------------------------------------------
// Rating helpers — backed by Supabase
// ---------------------------------------------------------------------------

export async function saveRating(entry: RatingEntry): Promise<void> {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const { error } = await supabase
    .from('ratings')
    .upsert(
      {
        user_id: user.id,
        movie_id: entry.movieId,
        title: entry.title,
        year: entry.year,
        poster_path: entry.posterPath,
        slider_scores: entry.sliderScores,
        gut_score: entry.gutScore,
        weighted_score: entry.weightedScore,
        final_score: entry.finalScore,
        rated_at: entry.ratedAt,
      },
      { onConflict: 'user_id,movie_id' }
    )

  if (error) throw error
}

export async function getRatings(): Promise<RatingEntry[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('ratings')
    .select('*')
    .order('rated_at', { ascending: false })

  if (error) throw error
  return (data || []).map(rowToEntry)
}

export async function getRatingById(movieId: number): Promise<RatingEntry | null> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('ratings')
    .select('*')
    .eq('movie_id', movieId)
    .maybeSingle()

  if (error || !data) return null
  return rowToEntry(data)
}

export async function deleteRating(movieId: number): Promise<void> {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const { error } = await supabase
    .from('ratings')
    .delete()
    .eq('user_id', user.id)
    .eq('movie_id', movieId)

  if (error) throw error
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function rowToEntry(row: any): RatingEntry {
  return {
    id: row.id,
    movieId: row.movie_id,
    title: row.title,
    year: row.year,
    posterPath: row.poster_path,
    sliderScores: row.slider_scores,
    gutScore: row.gut_score,
    weightedScore: Number(row.weighted_score),
    finalScore: Number(row.final_score),
    ratedAt: row.rated_at,
  }
}

// ---------------------------------------------------------------------------
// Pending movie helpers — kept in localStorage (temporary in-flow state only)
// ---------------------------------------------------------------------------

const PENDING_KEY = 'watchthisz_pending_movie'

export function setPendingMovie(movie: PendingMovie): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(PENDING_KEY, JSON.stringify(movie))
}

export function getPendingMovie(): PendingMovie | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem(PENDING_KEY)
    if (!raw) return null
    return JSON.parse(raw) as PendingMovie
  } catch {
    return null
  }
}

export function clearPendingMovie(): void {
  if (typeof window === 'undefined') return
  localStorage.removeItem(PENDING_KEY)
}
