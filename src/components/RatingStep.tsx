"use client";

import { motion } from "framer-motion";

interface RatingStepProps {
  label: string;
  description: string;
  weight: number;
  value: number;
  onChange: (value: number) => void;
  stepNumber: number;
  totalSteps: number;
}

export default function RatingStep({
  label,
  description,
  weight,
  value,
  onChange,
  stepNumber,
  totalSteps,
}: RatingStepProps) {
  const percentage = ((value - 1) / 9) * 100;

  return (
    <motion.div
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -30 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="w-full"
    >
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs text-zinc-500 font-medium tracking-wider uppercase">
          Question {stepNumber} of {totalSteps}
        </span>
        <span className="text-xs text-[#8b5cf6] font-medium">
          Weight: {weight}%
        </span>
      </div>

      <div className="bg-[#111118] border border-[#1e1e2e] rounded-2xl p-8 md:p-10">
        <h2 className="text-3xl md:text-4xl font-black tracking-wide text-white mb-2 font-bebas">
          {label}
        </h2>
        <p className="text-zinc-400 text-base mb-10">{description}</p>

        {/* Score display */}
        <div className="flex items-end justify-center mb-8">
          <motion.span
            key={value}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 400, damping: 15 }}
            className="text-7xl font-black text-white font-bebas leading-none"
          >
            {value}
          </motion.span>
          <span className="text-2xl text-zinc-600 font-medium mb-2 ml-1">/10</span>
        </div>

        {/* Slider */}
        <div className="relative w-full">
          <div className="relative h-3 rounded-full bg-[#1e1e2e] overflow-hidden">
            <div
              className="absolute left-0 top-0 h-full rounded-full bg-gradient-to-r from-[#7c3aed] to-[#8b5cf6] transition-all duration-150"
              style={{ width: `${percentage}%` }}
            />
          </div>
          <input
            type="range"
            min={1}
            max={10}
            step={1}
            value={value}
            onChange={(e) => onChange(Number(e.target.value))}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            style={{ margin: 0 }}
          />
          {/* Custom thumb indicator */}
          <div
            className="absolute top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-white shadow-lg shadow-[#8b5cf6]/40 border-2 border-[#8b5cf6] transition-all duration-150 pointer-events-none"
            style={{ left: `calc(${percentage}% - ${percentage * 0.12}% )`, transform: `translateX(-${percentage * 0.24}px) translateY(-50%)` }}
          />
        </div>

        {/* Labels */}
        <div className="flex justify-between mt-4 text-xs text-zinc-600">
          <span>Terrible</span>
          <span>Meh</span>
          <span>Great</span>
          <span>Perfect</span>
        </div>

        {/* Pip indicators */}
        <div className="flex justify-between mt-3 px-0">
          {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              onClick={() => onChange(n)}
              className={`w-7 h-7 rounded-lg text-xs font-bold transition-all duration-150 ${
                n === value
                  ? "bg-[#8b5cf6] text-white scale-110"
                  : n < value
                  ? "bg-[#8b5cf6]/20 text-[#8b5cf6] hover:bg-[#8b5cf6]/40"
                  : "bg-[#1e1e2e] text-zinc-600 hover:bg-[#252535] hover:text-zinc-400"
              }`}
            >
              {n}
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
