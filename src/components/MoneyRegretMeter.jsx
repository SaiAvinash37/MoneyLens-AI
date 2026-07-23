/**
 * MoneyRegretMeter.jsx
 * ─────────────────────────────────────────────────────────────────
 * Phase 6 – Part 3: Money Regret Meter card
 *
 * Pure display component. All calculation logic lives in:
 *   src/utils/regretCalculator.js
 *
 * Props:
 *   regretResult - Object returned by calculateRegret()
 *     { regretScore, regretLevel, regretReason, regretColor, regretVariant, factors }
 */

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { HeartCrack, Info, Sparkles } from 'lucide-react';

import ScoreRing from './ScoreRing';
import Badge from './Badge';

/* ── Shared fade-up animation (identical to DashboardPage) ───────── */
const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (d = 0) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.55, delay: d, ease: [0.4, 0, 0.2, 1] },
  }),
};

/* ── Card wrapper — identical to DashboardPage Card ─────────────── */
function Card({ children, delay = 0, className = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });

  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={inView ? 'visible' : 'hidden'}
      variants={fadeUp}
      custom={delay}
      className={`rounded-2xl overflow-hidden inset-highlight ${className}`}
      style={{
        background: 'linear-gradient(135deg, #111827 0%, #0d1526 100%)',
        border: '1px solid #1a2840',
      }}
    >
      {children}
    </motion.div>
  );
}

/* ── Factor breakdown row ────────────────────────────────────────── */
function FactorRow({ label, delta }) {
  if (delta === 0) return null;

  const isPositive = delta > 0; // positive delta = MORE regret
  const sign = isPositive ? '+' : '';
  const color = isPositive ? '#EF4444' : '#22C55E';
  const bg = isPositive ? 'rgba(239,68,68,0.06)' : 'rgba(34,197,94,0.06)';
  const border = isPositive ? 'rgba(239,68,68,0.12)' : 'rgba(34,197,94,0.12)';

  return (
    <div
      className="flex items-center justify-between px-3 py-2 rounded-lg"
      style={{ background: bg, border: `1px solid ${border}` }}
    >
      <span className="text-xs text-[#64748b]">{label}</span>
      <span className="text-xs font-bold" style={{ color }}>
        {sign}{delta}
      </span>
    </div>
  );
}

/* ── Level label chip inside the gauge area ──────────────────────── */
function LevelPill({ level, color }) {
  return (
    <span
      className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold leading-none mt-1"
      style={{ background: `${color}18`, color, border: `1px solid ${color}28` }}
    >
      {level}
    </span>
  );
}

/* ═══════════════════════════════════════════════════════════════
   MoneyRegretMeter — main exported component
═══════════════════════════════════════════════════════════════ */
/**
 * @param {{
 *   regretScore:   number,
 *   regretLevel:   string,
 *   regretReason:  string,
 *   regretColor:   string,
 *   regretVariant: string,
 *   factors: object,
 * }} regretResult - Output of calculateRegret()
 */
export default function MoneyRegretMeter({ regretResult }) {
  const {
    regretScore   = 0,
    regretLevel   = 'Unknown',
    regretReason  = 'Insufficient data.',
    regretColor   = '#94a3b8',
    regretVariant = 'gray',
    factors       = {},
  } = regretResult ?? {};

  const isUnknown = regretLevel === 'Unknown';

  /* Factor labels for the breakdown grid */
  const factorRows = [
    { label: 'Impulse Risk',      delta: factors.impulseRiskDelta    ?? 0 },
    { label: 'Affordability',     delta: factors.affordabilityDelta  ?? 0 },
    { label: 'Value For Money',   delta: factors.valueForMoneyDelta  ?? 0 },
    { label: 'Purchase Timing',   delta: factors.purchaseTimingDelta ?? 0 },
    { label: 'Sustainability',    delta: factors.sustainabilityDelta ?? 0 },
  ].filter((r) => r.delta !== 0);

  return (
    <Card>
      {/* ── Card header ── */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-[#1a2840]">
        <div className="flex items-center gap-3">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
            style={{ background: `${regretColor}14`, border: `1px solid ${regretColor}22` }}
          >
            <HeartCrack size={16} style={{ color: regretColor }} />
          </div>
          <span className="font-semibold text-[15px] text-white">Money Regret Meter</span>
        </div>
        <Badge variant={regretVariant} animate={regretLevel === 'High'}>
          {isUnknown ? 'Unknown' : `${regretLevel} Risk`}
        </Badge>
      </div>

      {/* ── Body ── */}
      <div className="p-6 space-y-5">

        {/* Gauge + level label */}
        <div className="flex flex-col items-center gap-3">
          {isUnknown ? (
            /* Fallback when no data */
            <div
              className="w-32 h-32 rounded-full flex flex-col items-center justify-center"
              style={{
                background: 'rgba(148,163,184,0.06)',
                border: '2px dashed rgba(148,163,184,0.2)',
              }}
            >
              <span className="text-[#374151] text-xs font-semibold text-center leading-tight px-2">
                No data
              </span>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
              className="flex flex-col items-center gap-2"
            >
              <ScoreRing
                score={regretScore}
                size={150}
                strokeWidth={11}
                color={regretColor}
                animated
                pulseGlow={regretLevel === 'High'}
                id="regret-ring"
                label="regret"
              />
              <LevelPill level={regretLevel} color={regretColor} />
            </motion.div>
          )}
        </div>

        {/* Reason */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="flex items-start gap-2 p-4 rounded-xl"
          style={{ background: 'rgba(8,15,28,0.6)', border: '1px solid #1a2840' }}
        >
          <Info size={13} className="mt-0.5 shrink-0" style={{ color: regretColor }} />
          <p className="text-xs text-[#64748b] leading-relaxed">{regretReason}</p>
        </motion.div>

        {/* Factor breakdown — only show rows with non-zero delta */}
        {factorRows.length > 0 && (
          <div>
            <p className="text-[10px] font-bold text-[#374151] uppercase tracking-wider mb-2">
              Score Breakdown
            </p>
            <div className="space-y-1.5">
              {factorRows.map((row, i) => (
                <motion.div
                  key={row.label}
                  initial={{ opacity: 0, x: -8 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.05 * i }}
                >
                  <FactorRow label={row.label} delta={row.delta} />
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Footer disclaimer */}
        <div
          className="flex items-center gap-2 pt-1"
          style={{ borderTop: '1px solid rgba(26,40,64,0.6)' }}
        >
          <Sparkles size={11} className="text-[#374151] shrink-0" />
          <p className="text-[10px] text-[#374151] leading-relaxed">
            AI-assisted estimate based on financial analysis. Not financial advice.
          </p>
        </div>
      </div>
    </Card>
  );
}
