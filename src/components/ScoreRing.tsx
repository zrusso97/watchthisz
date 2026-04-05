"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { getScoreColor, getScoreLabel } from "@/lib/scoring";

interface ScoreRingProps {
  score: number;
  label: string;
  sublabel?: string;
  size?: number;
  delay?: number;
}

const RADIUS = 45;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function ScoreRing({
  score,
  label,
  sublabel,
  size = 140,
  delay = 0,
}: ScoreRingProps) {
  const [animated, setAnimated] = useState(false);
  const color = getScoreColor(score);
  const scoreLabel = getScoreLabel(score);

  useEffect(() => {
    const timer = setTimeout(() => setAnimated(true), delay * 1000 + 100);
    return () => clearTimeout(timer);
  }, [delay]);

  const targetOffset = CIRCUMFERENCE * (1 - score / 100);

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative" style={{ width: size, height: size }}>
        {/* Background ring */}
        <svg
          width={size}
          height={size}
          viewBox="0 0 110 110"
          className="absolute inset-0"
          style={{ transform: "rotate(-90deg)" }}
        >
          <circle
            cx="55"
            cy="55"
            r={RADIUS}
            fill="none"
            stroke="#1e1e2e"
            strokeWidth="8"
          />
        </svg>

        {/* Animated score ring */}
        <svg
          width={size}
          height={size}
          viewBox="0 0 110 110"
          className="absolute inset-0"
          style={{ transform: "rotate(-90deg)" }}
        >
          <defs>
            <filter id={`glow-${label}`} x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>
          <motion.circle
            cx="55"
            cy="55"
            r={RADIUS}
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            initial={{ strokeDashoffset: CIRCUMFERENCE }}
            animate={{ strokeDashoffset: animated ? targetOffset : CIRCUMFERENCE }}
            transition={{
              duration: 1.5,
              delay: delay,
              type: "spring",
              stiffness: 50,
              damping: 15,
            }}
            filter={`url(#glow-${label})`}
          />
        </svg>

        {/* Score text in center */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: delay + 0.3, duration: 0.4, type: "spring" }}
            className="text-3xl font-black text-white font-bebas leading-none"
          >
            {score}
          </motion.span>
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: delay + 0.5, duration: 0.3 }}
            className="text-xs font-medium mt-0.5"
            style={{ color }}
          >
            {scoreLabel}
          </motion.span>
        </div>
      </div>

      <div className="text-center">
        <p className="text-white font-semibold text-sm">{label}</p>
        {sublabel && <p className="text-zinc-500 text-xs mt-0.5">{sublabel}</p>}
      </div>
    </div>
  );
}
