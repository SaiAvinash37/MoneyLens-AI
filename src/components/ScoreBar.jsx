// ScoreBar v2 — Premium animated horizontal progress bar
import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';

function getColor(score) {
  if (score >= 80) return { fill: '#22C55E', glow: 'rgba(34,197,94,0.4)', bg: 'rgba(34,197,94,0.06)' };
  if (score >= 60) return { fill: '#F59E0B', glow: 'rgba(245,158,11,0.4)', bg: 'rgba(245,158,11,0.06)' };
  return { fill: '#EF4444', glow: 'rgba(239,68,68,0.4)', bg: 'rgba(239,68,68,0.06)' };
}

/**
 * @param {string}  label     - Category label
 * @param {number}  score     - 0–100
 * @param {string}  icon      - Emoji icon
 * @param {number}  delay     - Animation delay (s)
 * @param {boolean} compact   - Compact variant (no icon, smaller text)
 * @param {string}  colorOverride - Force a hex color
 */
export default function ScoreBar({
  label,
  score,
  icon,
  delay = 0,
  compact = false,
  colorOverride,
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });

  const { fill, glow, bg } = colorOverride
    ? { fill: colorOverride, glow: `${colorOverride}60`, bg: `${colorOverride}0A` }
    : getColor(score);

  return (
    <div ref={ref} className={`flex items-center gap-3 ${compact ? '' : 'py-0.5'}`}>
      {/* Icon */}
      {icon && !compact && (
        <span className="text-base w-6 shrink-0 select-none" aria-hidden="true">
          {icon}
        </span>
      )}

      <div className="flex-1 min-w-0">
        {/* Label row */}
        {label && (
          <div className="flex items-center justify-between mb-1.5">
            <span className={`font-medium text-[#94a3b8] truncate ${compact ? 'text-xs' : 'text-sm'}`}>
              {label}
            </span>
            <motion.span
              className={`font-bold tabular-nums ml-3 shrink-0 ${compact ? 'text-xs' : 'text-sm'}`}
              style={{ color: fill }}
              initial={{ opacity: 0 }}
              animate={inView ? { opacity: 1 } : {}}
              transition={{ delay: delay + 0.4, duration: 0.3 }}
            >
              {score}
            </motion.span>
          </div>
        )}

        {/* Track */}
        <div
          className="relative overflow-hidden rounded-full"
          style={{
            height: compact ? '5px' : '7px',
            background: 'rgba(26, 40, 64, 0.8)',
          }}
        >
          {/* Fill */}
          <motion.div
            className="absolute left-0 top-0 bottom-0 rounded-full"
            style={{ background: fill, boxShadow: `0 0 10px ${glow}` }}
            initial={{ width: 0 }}
            animate={inView ? { width: `${score}%` } : {}}
            transition={{
              duration: 1.1,
              delay,
              ease: [0.25, 0.46, 0.45, 0.94],
            }}
          />

          {/* Shine */}
          <motion.div
            className="absolute top-0 left-0 bottom-0 rounded-full"
            style={{
              background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.2) 50%, transparent 100%)',
              width: '40%',
            }}
            initial={{ left: '-40%', opacity: 0 }}
            animate={inView ? { left: '120%', opacity: [0, 1, 0] } : {}}
            transition={{ duration: 0.8, delay: delay + 0.9, ease: 'easeOut' }}
          />
        </div>
      </div>
    </div>
  );
}
