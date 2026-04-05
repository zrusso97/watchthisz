"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { getPendingMovie } from "@/lib/storage";
import { RATING_STEPS } from "@/lib/scoring";
import { SliderScores, PendingMovie } from "@/types";
import RatingStep from "@/components/RatingStep";
import { getPosterUrl } from "@/lib/tmdb";

const DEFAULT_SCORES: SliderScores = {
  story: 5,
  acting: 5,
  visuals: 5,
  dialogue: 5,
  emotionalImpact: 5,
  rewatchability: 5,
  soundtrack: 5,
  originality: 5,
  ending: 5,
  overallVibe: 5,
};

export default function RatePage() {
  const params = useParams();
  const router = useRouter();
  const movieId = Number(params.id);

  const [movie, setMovie] = useState<PendingMovie | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [scores, setScores] = useState<SliderScores>({ ...DEFAULT_SCORES });
  const [gutScore, setGutScore] = useState(70);
  const [showGutScore, setShowGutScore] = useState(false);
  const [gutInput, setGutInput] = useState("70");

  const totalSteps = RATING_STEPS.length; // 10

  useEffect(() => {
    const pending = getPendingMovie();
    if (!pending || pending.id !== movieId) {
      // Try to recover from library if already rated
      router.replace("/");
      return;
    }
    setMovie(pending);
  }, [movieId, router]);

  const handleScoreChange = (value: number) => {
    const key = RATING_STEPS[currentStep].key;
    setScores((prev) => ({ ...prev, [key]: value }));
  };

  const handleNext = () => {
    if (currentStep < totalSteps - 1) {
      setCurrentStep((s) => s + 1);
    } else {
      setShowGutScore(true);
    }
  };

  const handleBack = () => {
    if (showGutScore) {
      setShowGutScore(false);
    } else if (currentStep > 0) {
      setCurrentStep((s) => s - 1);
    }
  };

  const handleGutInputChange = (val: string) => {
    setGutInput(val);
    const num = parseInt(val, 10);
    if (!isNaN(num) && num >= 1 && num <= 100) {
      setGutScore(num);
    }
  };

  const handleSubmit = () => {
    const state = {
      sliderScores: scores,
      gutScore,
    };
    sessionStorage.setItem(`watchthisz_rating_state_${movieId}`, JSON.stringify(state));
    router.push(`/results/${movieId}`);
  };

  const progressPercent = showGutScore
    ? 100
    : ((currentStep) / totalSteps) * 100;

  if (!movie) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-2 border-[#8b5cf6] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      {/* Movie header */}
      <div className="flex items-center gap-4 mb-8">
        <div className="relative w-12 h-18 rounded-lg overflow-hidden flex-shrink-0 border border-[#1e1e2e]">
          {movie.posterPath ? (
            <Image
              src={getPosterUrl(movie.posterPath, "w92")}
              alt={movie.title}
              width={48}
              height={72}
              className="object-cover"
            />
          ) : (
            <div className="w-12 h-18 bg-[#111118]" />
          )}
        </div>
        <div>
          <h1 className="text-xl font-black tracking-wide text-white font-bebas leading-tight">
            {movie.title}
          </h1>
          <p className="text-zinc-500 text-sm">{movie.year}</p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mb-8">
        <div className="flex items-center justify-between text-xs text-zinc-500 mb-2">
          <span>
            {showGutScore ? "Gut Score" : `Step ${currentStep + 1} of ${totalSteps}`}
          </span>
          <span>{Math.round(progressPercent)}%</span>
        </div>
        <div className="h-1.5 bg-[#1e1e2e] rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-[#7c3aed] to-[#8b5cf6] rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          />
        </div>
      </div>

      {/* Step content */}
      <AnimatePresence mode="wait">
        {!showGutScore ? (
          <RatingStep
            key={currentStep}
            label={RATING_STEPS[currentStep].label}
            description={RATING_STEPS[currentStep].description}
            weight={RATING_STEPS[currentStep].weight}
            value={scores[RATING_STEPS[currentStep].key]}
            onChange={handleScoreChange}
            stepNumber={currentStep + 1}
            totalSteps={totalSteps}
          />
        ) : (
          <motion.div
            key="gut-score"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="bg-[#111118] border border-[#1e1e2e] rounded-2xl p-8 md:p-10"
          >
            <div className="mb-2 text-xs text-zinc-500 font-medium tracking-wider uppercase">
              Final step
            </div>
            <h2 className="text-3xl md:text-4xl font-black tracking-wide text-white mb-2 font-bebas">
              Gut Score
            </h2>
            <p className="text-zinc-400 text-base mb-10">
              Forget the analysis. What does your gut say this movie deserves?
            </p>

            <div className="flex items-end justify-center mb-8">
              <motion.span
                key={gutScore}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 400, damping: 15 }}
                className="text-7xl font-black text-white font-bebas leading-none"
              >
                {gutScore}
              </motion.span>
              <span className="text-2xl text-zinc-600 font-medium mb-2 ml-1">/100</span>
            </div>

            {/* Slider */}
            <div className="relative mb-6">
              <div className="relative h-3 rounded-full bg-[#1e1e2e] overflow-hidden">
                <div
                  className="absolute left-0 top-0 h-full rounded-full bg-gradient-to-r from-[#7c3aed] to-[#8b5cf6] transition-all duration-150"
                  style={{ width: `${gutScore}%` }}
                />
              </div>
              <input
                type="range"
                min={1}
                max={100}
                step={1}
                value={gutScore}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setGutScore(v);
                  setGutInput(String(v));
                }}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
            </div>

            <div className="flex items-center gap-3 justify-center">
              <span className="text-zinc-500 text-sm">Or type it:</span>
              <input
                type="number"
                min={1}
                max={100}
                value={gutInput}
                onChange={(e) => handleGutInputChange(e.target.value)}
                className="w-20 bg-[#1e1e2e] border border-[#252535] rounded-lg px-3 py-2 text-white text-center font-bold focus:outline-none focus:border-[#8b5cf6] transition-colors"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation buttons */}
      <div className="flex items-center gap-3 mt-6">
        {(currentStep > 0 || showGutScore) && (
          <button
            onClick={handleBack}
            className="px-6 py-3 rounded-xl border border-[#1e1e2e] text-zinc-400 hover:text-white hover:border-zinc-600 transition-all duration-200 font-medium"
          >
            Back
          </button>
        )}
        <button
          onClick={showGutScore ? handleSubmit : handleNext}
          className="flex-1 py-3 rounded-xl bg-[#8b5cf6] hover:bg-[#7c3aed] text-white font-semibold transition-all duration-200 shadow-lg shadow-[#8b5cf6]/25 hover:shadow-[#8b5cf6]/40"
        >
          {showGutScore ? "See My Score →" : currentStep === totalSteps - 1 ? "Gut Score →" : "Next →"}
        </button>
      </div>

      {/* Step dots */}
      {!showGutScore && (
        <div className="flex justify-center gap-2 mt-6">
          {RATING_STEPS.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentStep(i)}
              className={`transition-all duration-200 rounded-full ${
                i === currentStep
                  ? "w-6 h-2 bg-[#8b5cf6]"
                  : i < currentStep
                  ? "w-2 h-2 bg-[#8b5cf6]/50"
                  : "w-2 h-2 bg-[#1e1e2e]"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
