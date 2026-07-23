/**
 * FinancialIntelligenceCards.jsx
 * Phase 6 – Financial Intelligence Cards
 *
 * Six self-contained card components receiving already-parsed data.
 * Business logic stays in gemini.js — components are purely presentational.
 */

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import {
  DollarSign, TrendingUp, Zap, Clock, Leaf, Brain,
  CheckCircle, AlertTriangle, XCircle, Info, Recycle,
} from 'lucide-react';

import ScoreRing from './ScoreRing';
import ScoreBar from './ScoreBar';
import Badge from './Badge';

/* ── Shared animation preset ───────────────────────────────────── */
const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (d = 0) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.55, delay: d, ease: [0.4, 0, 0.2, 1] },
  }),
};

/* ── Safe value helpers ─────────────────────────────────────────── */
const safe = (val, fallback = 'Unknown') =>
  (val !== undefined && val !== null && val !== '') ? val : fallback;
const safeNum = (val) =>
  (typeof val === 'number' && !isNaN(val)) ? val : 0;

/* ── Card wrapper — matches DashboardPage Card exactly ─────────── */
function Card({ children, className = '', delay = 0 }) {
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

/* ── Card header — matches DashboardPage CardHeader exactly ────── */
function CardHeader({ Icon, title, color = '#4F8EF7', badge }) {
  return (
    <div className="flex items-center justify-between px-6 py-4 border-b border-[#1a2840]">
      <div className="flex items-center gap-3">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
          style={{ background: `${color}14`, border: `1px solid ${color}22` }}
        >
          <Icon size={16} style={{ color }} />
        </div>
        <span className="font-semibold text-[15px] text-white">{title}</span>
      </div>
      {badge && <div className="flex items-center gap-2">{badge}</div>}
    </div>
  );
}

/* ── Derive label from numeric score ───────────────────────────── */
function scoreLabel(score) {
  if (score >= 80) return { text: 'Excellent', variant: 'green', color: '#22C55E' };
  if (score >= 60) return { text: 'Good',      variant: 'blue',  color: '#4F8EF7' };
  if (score >= 40) return { text: 'Average',   variant: 'orange',color: '#F59E0B' };
  return              { text: 'Poor',      variant: 'red',   color: '#EF4444' };
}

/* ═══════════════════════════════════════════════════════════════
   1. AFFORDABILITY SCORE CARD
═══════════════════════════════════════════════════════════════ */
export function AffordabilityScoreCard({ data = {} }) {
  const score = safeNum(data.affordabilityScore);
  const { text: labelText, variant, color } = scoreLabel(score);

  return (
    <Card>
      <CardHeader
        Icon={DollarSign}
        title="Affordability Score"
        color="#4F8EF7"
        badge={<Badge variant={variant}>{labelText}</Badge>}
      />
      <div className="p-6 flex flex-col items-center gap-5">
        <ScoreRing
          score={score}
          size={130}
          strokeWidth={10}
          animated
          id="affordability-ring"
          label="/ 100"
        />

        <div className="w-full space-y-3">
          {/* Assessment pill */}
          <div
            className="flex items-center justify-between px-4 py-3 rounded-xl"
            style={{ background: 'rgba(8,15,28,0.6)', border: '1px solid #1a2840' }}
          >
            <span className="text-[#64748b] text-xs">Assessment</span>
            <span className="text-sm font-bold" style={{ color }}>{labelText}</span>
          </div>

          {/* Budget impact */}
          {data.monthlyBudgetImpact && (
            <div
              className="flex items-start gap-2 px-4 py-3 rounded-xl"
              style={{ background: 'rgba(79,142,247,0.05)', border: '1px solid rgba(79,142,247,0.1)' }}
            >
              <Info size={13} className="text-[#4F8EF7] mt-0.5 shrink-0" />
              <p className="text-xs text-[#64748b] leading-relaxed">
                <span className="text-white font-semibold">Budget Impact — </span>
                {safe(data.monthlyBudgetImpact)}
              </p>
            </div>
          )}

          {/* Savings impact */}
          {data.savingsImpact && (
            <div
              className="flex items-start gap-2 px-4 py-3 rounded-xl"
              style={{ background: 'rgba(245,158,11,0.05)', border: '1px solid rgba(245,158,11,0.1)' }}
            >
              <Info size={13} className="text-[#F59E0B] mt-0.5 shrink-0" />
              <p className="text-xs text-[#64748b] leading-relaxed">
                <span className="text-[#F59E0B] font-semibold">Savings Impact — </span>
                {safe(data.savingsImpact)}
              </p>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}

/* ═══════════════════════════════════════════════════════════════
   2. VALUE FOR MONEY CARD
═══════════════════════════════════════════════════════════════ */
export function ValueForMoneyCard({ data = {}, explanation = '' }) {
  const score = safeNum(data.valueForMoney);
  const { text: labelText, variant } = scoreLabel(score);

  return (
    <Card>
      <CardHeader
        Icon={TrendingUp}
        title="Value For Money"
        color="#22C55E"
        badge={<Badge variant={variant}>{score}/100</Badge>}
      />
      <div className="p-6 space-y-5">
        <ScoreBar label="Value Rating" score={score} icon="💰" delay={0} />

        <div className="flex justify-between text-[10px] text-[#374151] px-1">
          <span>Poor value</span>
          <span>Excellent value</span>
        </div>

        <div
          className="flex items-center justify-between px-4 py-3 rounded-xl"
          style={{ background: 'rgba(8,15,28,0.6)', border: '1px solid #1a2840' }}
        >
          <span className="text-[#64748b] text-xs">AI Assessment</span>
          <Badge variant={variant} icon={<Zap size={10} />}>{labelText}</Badge>
        </div>

        {explanation && (
          <div
            className="flex items-start gap-2 p-4 rounded-xl"
            style={{ background: 'rgba(34,197,94,0.05)', border: '1px solid rgba(34,197,94,0.1)' }}
          >
            <Info size={13} className="text-[#22C55E] mt-0.5 shrink-0" />
            <p className="text-xs text-[#64748b] leading-relaxed">{safe(explanation)}</p>
          </div>
        )}
      </div>
    </Card>
  );
}

/* ═══════════════════════════════════════════════════════════════
   3. IMPULSE RISK CARD
═══════════════════════════════════════════════════════════════ */
const IMPULSE_CONFIG = {
  Low: {
    variant: 'green', color: '#22C55E',
    bg: 'rgba(34,197,94,0.08)', border: 'rgba(34,197,94,0.15)',
    Icon: CheckCircle,
    description: "Low risk of buyer's remorse. This looks like a considered, rational purchase.",
  },
  Medium: {
    variant: 'orange', color: '#F59E0B',
    bg: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.15)',
    Icon: AlertTriangle,
    description: 'Moderate impulse risk. Consider waiting 24 hours before purchasing.',
  },
  High: {
    variant: 'red', color: '#EF4444',
    bg: 'rgba(239,68,68,0.08)', border: 'rgba(239,68,68,0.15)',
    Icon: XCircle,
    description: 'High impulse risk. This purchase may lead to regret. Sleep on it first.',
  },
};

export function ImpulseRiskCard({ data = {} }) {
  const risk = safe(data.impulseRisk, 'Unknown');
  const cfg = IMPULSE_CONFIG[risk] ?? {
    variant: 'gray', color: '#94a3b8',
    bg: 'rgba(148,163,184,0.08)', border: 'rgba(148,163,184,0.15)',
    Icon: Info,
    description: 'Impulse risk level could not be determined.',
  };
  const RiskIcon = cfg.Icon;

  return (
    <Card>
      <CardHeader Icon={Zap} title="Impulse Risk" color={cfg.color} />
      <div className="p-6 flex flex-col items-center gap-5">
        <motion.div
          initial={{ opacity: 0, scale: 0.7 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
          className="flex flex-col items-center gap-3"
        >
          <div
            className="w-20 h-20 rounded-2xl flex items-center justify-center"
            style={{ background: cfg.bg, border: `2px solid ${cfg.border}` }}
          >
            <RiskIcon size={36} style={{ color: cfg.color }} />
          </div>
          <span className="text-2xl font-black" style={{ color: cfg.color }}>
            {risk}
          </span>
          <Badge variant={cfg.variant} size="md" animate={risk === 'High'}>
            {risk === 'Unknown' ? 'Unknown Risk Level' : `${risk} Impulse Risk`}
          </Badge>
        </motion.div>

        <div
          className="w-full px-4 py-3 rounded-xl"
          style={{ background: cfg.bg, border: `1px solid ${cfg.border}` }}
        >
          <p className="text-xs text-[#64748b] leading-relaxed text-center">
            {cfg.description}
          </p>
        </div>
      </div>
    </Card>
  );
}

/* ═══════════════════════════════════════════════════════════════
   4. PURCHASE TIMING CARD
═══════════════════════════════════════════════════════════════ */
const TIMING_CONFIG = {
  'Buy Today': {
    variant: 'green', color: '#22C55E',
    bg: 'rgba(34,197,94,0.08)', border: 'rgba(34,197,94,0.15)',
    Icon: CheckCircle,
  },
  Wait: {
    variant: 'orange', color: '#F59E0B',
    bg: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.15)',
    Icon: Clock,
  },
  Avoid: {
    variant: 'red', color: '#EF4444',
    bg: 'rgba(239,68,68,0.08)', border: 'rgba(239,68,68,0.15)',
    Icon: XCircle,
  },
};

export function PurchaseTimingCard({ data = {} }) {
  const rec = safe(data.recommendation, 'Unknown');
  const cfg = TIMING_CONFIG[rec] ?? {
    variant: 'gray', color: '#94a3b8',
    bg: 'rgba(148,163,184,0.08)', border: 'rgba(148,163,184,0.15)',
    Icon: Info,
  };
  const TimingIcon = cfg.Icon;

  return (
    <Card>
      <CardHeader
        Icon={Clock}
        title="Purchase Timing"
        color={cfg.color}
        badge={<Badge variant={cfg.variant}>{rec}</Badge>}
      />
      <div className="p-6 space-y-4">
        {/* Recommendation hero */}
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45, ease: [0.34, 1.56, 0.64, 1] }}
          className="flex items-center gap-4 p-4 rounded-xl"
          style={{ background: cfg.bg, border: `1px solid ${cfg.border}` }}
        >
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: `${cfg.color}18` }}
          >
            <TimingIcon size={22} style={{ color: cfg.color }} />
          </div>
          <div>
            <p className="text-[10px] text-[#374151] font-semibold uppercase tracking-wider mb-0.5">
              AI Recommendation
            </p>
            <p className="text-xl font-black" style={{ color: cfg.color }}>{rec}</p>
          </div>
        </motion.div>

        {/* Reason */}
        <div
          className="flex items-start gap-2 p-4 rounded-xl"
          style={{ background: 'rgba(8,15,28,0.6)', border: '1px solid #1a2840' }}
        >
          <Info size={13} className="text-[#4F8EF7] mt-0.5 shrink-0" />
          <div>
            <p className="text-[10px] text-[#374151] font-semibold uppercase tracking-wider mb-1">Reason</p>
            <p className="text-xs text-[#64748b] leading-relaxed">{safe(data.reason)}</p>
          </div>
        </div>

        {/* Estimated price movement */}
        <div
          className="flex items-start gap-2 p-4 rounded-xl"
          style={{ background: 'rgba(245,158,11,0.05)', border: '1px solid rgba(245,158,11,0.1)' }}
        >
          <TrendingUp size={13} className="text-[#F59E0B] mt-0.5 shrink-0" />
          <div>
            <div className="flex items-center gap-2 mb-1">
              <p className="text-[10px] text-[#374151] font-semibold uppercase tracking-wider">
                Estimated Price Movement
              </p>
              <Badge variant="orange">AI Estimate</Badge>
            </div>
            <p className="text-xs text-[#64748b] leading-relaxed">
              {safe(data.estimatedPriceMovement)}
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
}

/* ═══════════════════════════════════════════════════════════════
   5. AI SUSTAINABILITY CARD (Phase 6 Gemini schema)
═══════════════════════════════════════════════════════════════ */
export function AISustainabilityCard({ data = {} }) {
  const score = safeNum(data.score);
  const { text: labelText, variant } = scoreLabel(score);

  return (
    <Card>
      <CardHeader
        Icon={Leaf}
        title="Sustainability"
        color="#22C55E"
        badge={<Badge variant={variant} icon={<Leaf size={10} />}>{score}/100</Badge>}
      />
      <div className="p-6 space-y-5">
        <ScoreBar label="Eco Score" score={score} icon="🌿" delay={0} colorOverride="#22C55E" />

        <div
          className="flex items-center justify-between px-4 py-2.5 rounded-xl"
          style={{ background: 'rgba(34,197,94,0.06)', border: '1px solid rgba(34,197,94,0.12)' }}
        >
          <span className="text-[#64748b] text-xs flex items-center gap-1.5">
            <Leaf size={11} className="text-[#22C55E]" />
            Sustainability Rating
          </span>
          <span className="text-[#22C55E] text-xs font-bold">{labelText}</span>
        </div>

        {/* Refurbished alternative */}
        <div
          className="flex items-start gap-3 p-4 rounded-xl"
          style={{ background: 'rgba(8,15,28,0.6)', border: '1px solid #1a2840' }}
        >
          <Recycle size={14} className="text-[#22C55E] mt-0.5 shrink-0" />
          <div>
            <p className="text-[10px] text-[#374151] font-semibold uppercase tracking-wider mb-1">
              Refurbished Alternative
            </p>
            <p className="text-xs text-[#64748b] leading-relaxed">
              {safe(data.refurbishedAlternative, 'None available')}
            </p>
          </div>
        </div>

        {/* Environmental benefit */}
        <div
          className="flex items-start gap-3 p-4 rounded-xl"
          style={{ background: 'rgba(34,197,94,0.05)', border: '1px solid rgba(34,197,94,0.1)' }}
        >
          <Leaf size={14} className="text-[#22C55E] mt-0.5 shrink-0" />
          <div>
            <p className="text-[10px] text-[#374151] font-semibold uppercase tracking-wider mb-1">
              Environmental Benefit
            </p>
            <p className="text-xs text-[#64748b] leading-relaxed">
              {safe(data.environmentalBenefit)}
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
}

/* ═══════════════════════════════════════════════════════════════
   6. AI CONFIDENCE CARD
═══════════════════════════════════════════════════════════════ */
export function AIConfidenceCard({ data = {} }) {
  const score = safeNum(data.score);
  const { text: labelText, variant } = scoreLabel(score);

  return (
    <Card>
      <CardHeader
        Icon={Brain}
        title="AI Confidence"
        color="#8B5CF6"
        badge={<Badge variant="purple">{score}/100</Badge>}
      />
      <div className="p-6 space-y-5">
        {/* Ring + bar */}
        <div className="flex items-center gap-5">
          <ScoreRing
            score={score}
            size={80}
            strokeWidth={7}
            color="#8B5CF6"
            animated
            id="confidence-ring"
            label=""
          />
          <div className="flex-1 space-y-2">
            <ScoreBar
              label="Confidence Level"
              score={score}
              delay={0.05}
              colorOverride="#8B5CF6"
              compact
            />
            <div className="flex justify-between text-[10px] text-[#374151]">
              <span>Uncertain</span>
              <span>Highly confident</span>
            </div>
          </div>
        </div>

        {/* Assessment */}
        <div
          className="flex items-center justify-between px-4 py-2.5 rounded-xl"
          style={{ background: 'rgba(139,92,246,0.06)', border: '1px solid rgba(139,92,246,0.12)' }}
        >
          <span className="text-[#64748b] text-xs">AI Self-Assessment</span>
          <Badge variant={variant}>{labelText}</Badge>
        </div>

        {/* Reason */}
        <div
          className="flex items-start gap-2 p-4 rounded-xl"
          style={{ background: 'rgba(8,15,28,0.6)', border: '1px solid #1a2840' }}
        >
          <Info size={13} className="text-[#8B5CF6] mt-0.5 shrink-0" />
          <div>
            <p className="text-[10px] text-[#374151] font-semibold uppercase tracking-wider mb-1">
              Why this confidence level?
            </p>
            <p className="text-xs text-[#64748b] leading-relaxed">{safe(data.reason)}</p>
          </div>
        </div>
      </div>
    </Card>
  );
}
