// Badge v2 — Premium reusable chip component
import { motion } from 'framer-motion';

const VARIANTS = {
  green:  { bg: 'rgba(34,197,94,0.1)',   border: 'rgba(34,197,94,0.2)',   text: '#22C55E' },
  orange: { bg: 'rgba(245,158,11,0.1)',  border: 'rgba(245,158,11,0.2)',  text: '#F59E0B' },
  red:    { bg: 'rgba(239,68,68,0.1)',   border: 'rgba(239,68,68,0.2)',   text: '#EF4444' },
  blue:   { bg: 'rgba(79,142,247,0.1)',  border: 'rgba(79,142,247,0.2)',  text: '#4F8EF7' },
  gray:   { bg: 'rgba(148,163,184,0.08)', border: 'rgba(148,163,184,0.15)', text: '#94a3b8' },
  purple: { bg: 'rgba(139,92,246,0.1)',  border: 'rgba(139,92,246,0.2)',  text: '#8B5CF6' },
  cyan:   { bg: 'rgba(34,211,238,0.1)',  border: 'rgba(34,211,238,0.2)',  text: '#22d3ee' },
};

/**
 * @param {'green'|'orange'|'red'|'blue'|'gray'|'purple'|'cyan'} variant
 * @param {React.ReactNode} icon
 * @param {boolean}  animate - pulse animation
 * @param {string}   size    - 'sm' | 'md'
 */
export default function Badge({
  variant = 'blue',
  children,
  icon,
  animate: shouldAnimate = false,
  size = 'sm',
  className = '',
}) {
  const v = VARIANTS[variant] || VARIANTS.blue;
  const sizeClasses = size === 'md'
    ? 'px-3 py-1.5 text-sm gap-2'
    : 'px-2.5 py-1 text-xs gap-1.5';

  return (
    <span
      className={`inline-flex items-center font-semibold rounded-lg leading-none ${sizeClasses} ${className}`}
      style={{
        background: v.bg,
        border: `1px solid ${v.border}`,
        color: v.text,
      }}
    >
      {icon && (
        <span className="shrink-0 flex items-center">
          {shouldAnimate ? (
            <motion.span
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              {icon}
            </motion.span>
          ) : (
            icon
          )}
        </span>
      )}
      {children}
    </span>
  );
}
