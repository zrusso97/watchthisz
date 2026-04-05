-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Ratings table
CREATE TABLE IF NOT EXISTS ratings (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  movie_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  year TEXT,
  poster_path TEXT,
  slider_scores JSONB NOT NULL DEFAULT '{}',
  gut_score INTEGER NOT NULL,
  weighted_score NUMERIC(5,2) NOT NULL,
  final_score NUMERIC(5,2) NOT NULL,
  rated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  UNIQUE(user_id, movie_id)
);

-- Row Level Security
ALTER TABLE ratings ENABLE ROW LEVEL SECURITY;

-- Policy: users can only see and manage their own ratings
CREATE POLICY "Users can view their own ratings"
  ON ratings FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own ratings"
  ON ratings FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own ratings"
  ON ratings FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own ratings"
  ON ratings FOR DELETE
  USING (auth.uid() = user_id);
