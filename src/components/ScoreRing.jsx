// ScoreRing v2 — Premium animated SVG circular progress
// Features: gradient stroke, pulsing outer glow, smooth counter
import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

const SCORE_COLORS = {
  great:  { stroke: '#22C55E', glow: 'rgba(34,197,94,0.35)',  text: '#22C55E', track: 'rgba(34,197,94,0.08)'  },
  good:   { stroke: '#4F8EF7', glow: 'rgba(79,142,247,0.35)', text: '#4F8EF7', track: 'rgba(79,142,247,0.08)' },
  fair:   { stroke: '#F59E0B', glow: 'rgba(245,158,11,0.35)', text: '#F59E0B', track: 'rgba(245,158,11,0.08)' },
  poor:   { stroke: '#EF4444', glow: 'rgba(239,68,68,0.35)',  text: '#EF4444', track: 'rgba(239,68,68,0.08)'  },
};

function getScoreTheme(score) {
  if (score >= 80) return SCORE_COLORS.great;
  if (score >= 65) return SCORE_COLORS.good;
  if (score >= 45) return SCORE_COLORS.fair;
  return SCORE_COLORS.poor;
}

/**
 * @param {number}  score       - Score out of 100
 * @param {number}  size        - SVG diameter in px
 * @param {number}  strokeWidth - Ring thickness
 * @param {string}  color       - Override color (hex). If omitted, auto from score.
 * @param {boolean} showLabel   - Show number inside
 * @param {string}  label       - Secondary label below number
 * @param {boolean} animated    - Whether to animate
 * @param {boolean} pulseGlow   - Show pulsing outer glow ring
 * @param {string}  id          - Unique ID for SVG defs (needed when multiple on page)
 */
export default function ScoreRing({
  score = 0,
  size = 160,
  strokeWidth = 10,
  color,
  showLabel = true,
  label = '',
  animated = true,
  pulseGlow = false,
  id = 'ring',
}) {
  const [displayScore, setDisplayScore] = useState(animated ? 0 : score);
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;

  const theme = color
    ? { stroke: color, glow: `${color}55`, text: color, track: `${color}10` }
    : getScoreTheme(score);

  const progressOffset = circumference - (displayScore / 100) * circumference;

  // Animated score counter
  useEffect(() => {
    if (!animated) return;
    let raf;
    const start = performance.now();
    const duration = 1600;

    const tick = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - t, 3);
      setDisplayScore(Math.round(ease * score));
      if (t < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [score, animated]);

  const glowId = `glow-${id}`;
  const gradId = `grad-${id}`;
  const center = size / 2;

  return (
    <div
      className="relative flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      {/* Pulse ring */}
      {pulseGlow && (
        <div
          className="absolute rounded-full pulse-ring"
          style={{
            width: size + 24,
            height: size + 24,
            background: `radial-gradient(circle, ${theme.glow} 0%, transparent 70%)`,
            top: -12,
            left: -12,
            opacity: 0.5,
          }}
        />
      )}

      <svg
        width={size}
        height={size}
        className="absolute inset-0 -rotate-90"
        aria-hidden="true"
      >
        <defs>
          {/* Glow filter */}
          <filter id={glowId} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Gradient stroke */}
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={theme.stroke} stopOpacity="1" />
            <stop offset="60%" stopColor={theme.stroke} stopOpacity="0.85" />
            <stop offset="100%" stopColor={theme.stroke} stopOpacity="0.6" />
          </linearGradient>
        </defs>

        {/* Track circle */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={theme.track}
          strokeWidth={strokeWidth}
        />

        {/* Track border subtle */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={theme.stroke}
          strokeWidth={1}
          opacity={0.08}
        />

        {/* Progress arc */}
        <motion.circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: progressOffset }}
          transition={{ duration: 1.6, ease: [0.4, 0, 0.2, 1], delay: 0.1 }}
          filter={`url(#${glowId})`}
        />

        {/* End cap dot */}
        {displayScore > 0 && (
          <motion.circle
            cx={center}
            cy={strokeWidth}
            r={strokeWidth / 2.2}
            fill={theme.stroke}
            opacity={0.9}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 0.9, scale: 1 }}
            transition={{ delay: 0.5, duration: 0.3 }}
            style={{ transformOrigin: `${center}px ${center}px` }}
          />
        )}
      </svg>

      {/* Center label */}
      {showLabel && (
        <motion.div
          className="relative z-10 flex flex-col items-center select-none"
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.4, ease: [0.34, 1.56, 0.64, 1] }}
        >
          <span
            className="font-black tabular-nums leading-none"
            style={{ fontSize: size * 0.23, color: theme.text }}
          >
            {displayScore}
          </span>
          {label && (
            <span
              className="font-semibold mt-0.5 tracking-wide uppercase"
              style={{ fontSize: size * 0.07, color: '#64748b', letterSpacing: '0.06em' }}
            >
              {label}
            </span>
          )}
        </motion.div>
      )}
    </div>
  );
}
