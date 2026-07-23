// Analysis Dashboard v2 — Premium investor-demo quality
// Full analysis with whileInView animations, confidence badges, gradient hero score
import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import {
  AlertTriangle, CheckCircle, XCircle, Leaf, TrendingDown,
  Star, ExternalLink, ArrowLeft, Shield, Brain,
  BarChart3, Clock, Zap, ArrowRight, Package, Info, Award,
  Eye, Flame
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer,
  AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid
} from 'recharts';

import { analysisData } from '../data/demoData';
import { useAnalysis } from '../context/AnalysisContext';
import ScoreRing from '../components/ScoreRing';
import ScoreBar from '../components/ScoreBar';
import Badge from '../components/Badge';
import Footer from '../components/Footer';
import {
  AffordabilityScoreCard,
  ValueForMoneyCard,
  ImpulseRiskCard,
  PurchaseTimingCard,
  AISustainabilityCard,
  AIConfidenceCard,
} from '../components/FinancialIntelligenceCards';
import { FinancialIntelligenceSkeleton } from '../components/Skeleton';
import MoneyRegretMeter from '../components/MoneyRegretMeter';
import { calculateRegret } from '../utils/regretCalculator';

/* ── Shared animation ──────────────────────────────────────────── */
const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (d = 0) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.55, delay: d, ease: [0.4, 0, 0.2, 1] },
  }),
};

/* ── Card wrapper with inView animation ───────────────────────── */
function Card({ children, className = '', delay = 0, inView: forceInView }) {
  const ref = useRef(null);
  const inViewAuto = useInView(ref, { once: true, margin: '-60px' });
  const visible = forceInView !== undefined ? forceInView : inViewAuto;

  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={visible ? 'visible' : 'hidden'}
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

/* ── Card header ───────────────────────────────────────────────── */
function CardHeader({ Icon, title, color = '#4F8EF7', badge, action }) {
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
      <div className="flex items-center gap-2">
        {badge}
        {action}
      </div>
    </div>
  );
}

/* ── SMART SCORE HERO CARD ────────────────────────────────────── */
function SmartScoreCard({ data }) {
  const { total, status, breakdown, verdict } = data;
  const scoreData = [
    { label: 'Price Fairness', score: breakdown.priceFairness, icon: '💰' },
    { label: 'Review Quality', score: breakdown.reviewQuality, icon: '⭐' },
    { label: 'Dark Pattern Risk', score: breakdown.darkPatternRisk, icon: '🛡️' },
    { label: 'Sustainability', score: breakdown.sustainability, icon: '🌿' },
    { label: 'Longevity', score: breakdown.longevity, icon: '⏳' },
  ];
  const radarData = scoreData.map(({ label, score }) => ({ subject: label.split(' ')[0], score }));

  return (
    <Card>
      {/* Header */}
      <CardHeader
        Icon={BarChart3}
        title="Smart Purchase Score"
        color="#4F8EF7"
        badge={<Badge variant="green" icon={<CheckCircle size={11} />}>{status}</Badge>}
      />

      {/* Body */}
      <div className="p-6">
        {/* Score + breakdown + radar */}
        <div className="flex flex-col lg:flex-row items-center gap-8">

          {/* Big ring */}
          <div className="flex flex-col items-center shrink-0">
            <ScoreRing score={total} size={180} strokeWidth={13} pulseGlow animated id="main-score" />
            <div className="mt-3 text-center">
              <span className="text-[#22C55E] font-bold text-base">{status}</span>
              <p className="text-[#374151] text-xs mt-0.5">out of 100</p>
            </div>
          </div>

          {/* Breakdown bars */}
          <div className="flex-1 w-full space-y-4">
            {scoreData.map(({ label, score, icon }, i) => (
              <ScoreBar key={label} label={label} score={score} icon={icon} delay={0.08 * i} />
            ))}
          </div>

          {/* Radar chart */}
          <div className="w-full lg:w-52 shrink-0" style={{ height: 200 }}>
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(26,40,64,0.8)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#374151', fontSize: 11, fontWeight: 500 }} />
                <Radar
                  dataKey="score"
                  stroke="#4F8EF7"
                  fill="#4F8EF7"
                  fillOpacity={0.12}
                  strokeWidth={2}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AI Verdict */}
        <div
          className="mt-6 flex items-start gap-3 p-4 rounded-xl"
          style={{ background: 'rgba(79,142,247,0.06)', border: '1px solid rgba(79,142,247,0.12)' }}
        >
          <Info size={15} className="text-[#4F8EF7] mt-0.5 shrink-0" />
          <p className="text-sm text-[#64748b] leading-relaxed">
            <span className="text-white font-semibold">AI Verdict — </span>
            {verdict}
          </p>
        </div>
      </div>
    </Card>
  );
}

/* ── PRODUCT INFO CARD ────────────────────────────────────────── */
function ProductInfoCard({ product }) {
  return (
    <Card>
      <CardHeader Icon={Package} title="Product" color="#64748b" />
      <div className="p-5">
        <div className="flex gap-4">
          <img
            src={product.image}
            alt={product.name}
            className="w-20 h-20 rounded-xl object-cover shrink-0"
            style={{ border: '1px solid #1a2840' }}
          />
          <div className="min-w-0">
            <h4 className="text-white font-semibold text-[15px] leading-snug mb-1">{product.name}</h4>
            <p className="text-[#374151] text-xs mb-3">{product.brand} · {product.category}</p>
            <div className="flex flex-wrap items-baseline gap-2 mb-3">
              <span className="text-white font-black text-xl">${product.price.current}</span>
              <span className="text-[#374151] line-through text-sm">${product.price.original}</span>
              <Badge variant="green">−{product.price.discount}%</Badge>
            </div>
            <div className="flex items-center gap-1.5">
              {[...Array(5)].map((_, j) => (
                <Star key={j} size={12} className={j < Math.floor(product.rating) ? 'text-[#F59E0B]' : 'text-[#1a2840]'} fill="currentColor" />
              ))}
              <span className="text-[#374151] text-xs ml-1">{product.rating} ({product.reviewCount.toLocaleString()})</span>
            </div>
          </div>
        </div>
        <div className="mt-4 pt-4 border-t border-[#1a2840]">
          <a href={product.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-[#4F8EF7] text-xs font-medium hover:underline">
            <ExternalLink size={12} />
            View Original Listing
          </a>
        </div>
      </div>
    </Card>
  );
}

/* ── PRICE FAIRNESS CARD ──────────────────────────────────────── */
function PriceFairnessCard({ data }) {
  const CustomTip = ({ active, payload, label }) =>
    active && payload?.length ? (
      <div className="rounded-xl px-3 py-2 text-xs" style={{ background: '#0d1526', border: '1px solid #1a2840' }}>
        <p className="text-[#64748b]">{label}</p>
        <p className="text-[#4F8EF7] font-bold">${payload[0].value}</p>
      </div>
    ) : null;

  return (
    <Card>
      <CardHeader Icon={TrendingDown} title="Price Fairness" color="#F59E0B"
        badge={<Badge variant="orange">{data.score}/100</Badge>} />
      <div className="p-5 space-y-5">
        {/* Price comparison row */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Current', value: `$${data.currentPrice}`, color: '#F1F5F9' },
            { label: 'Market Avg', value: `$${data.averageMarketPrice}`, color: '#F59E0B' },
            { label: 'Lowest', value: `$${data.lowestFound}`, color: '#22C55E' },
          ].map(({ label, value, color }) => (
            <div key={label} className="rounded-xl p-3 text-center" style={{ background: 'rgba(8,15,28,0.6)', border: '1px solid #1a2840' }}>
              <div className="text-lg font-black mb-0.5" style={{ color }}>{value}</div>
              <div className="text-[#374151] text-xs">{label}</div>
            </div>
          ))}
        </div>

        <p className="text-xs text-[#374151]">
          Lowest at <span className="text-[#22C55E] font-semibold">{data.lowestFoundAt}</span>
        </p>

        {/* Chart */}
        <div>
          <p className="text-xs font-semibold text-[#374151] uppercase tracking-wider mb-3">6-Month History</p>
          <div style={{ height: 130 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.priceHistory} margin={{ top: 4, right: 4, left: -28, bottom: 0 }}>
                <defs>
                  <linearGradient id="priceGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4F8EF7" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="#4F8EF7" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="2 4" stroke="rgba(26,40,64,0.6)" />
                <XAxis dataKey="month" tick={{ fill: '#374151', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#374151', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTip />} />
                <Area type="monotone" dataKey="price" stroke="#4F8EF7" strokeWidth={2} fill="url(#priceGrad)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Insights */}
        <div className="space-y-2">
          {data.insights.map((s, i) => (
            <div key={i} className="flex items-start gap-2 text-xs text-[#64748b]">
              <CheckCircle size={12} className="text-[#22C55E] mt-0.5 shrink-0" />
              {s}
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}

/* ── REVIEW INTELLIGENCE CARD ─────────────────────────────────── */
function ReviewIntelligenceCard({ data }) {
  return (
    <Card>
      <CardHeader Icon={Brain} title="AI Review Intelligence" color="#8B5CF6"
        badge={<Badge variant="purple">{data.score}/100</Badge>} />
      <div className="p-5 space-y-5">
        {/* Authenticity */}
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <div className="flex justify-between mb-2">
              <span className="text-xs text-[#64748b] font-medium">Review Authenticity</span>
              <span className="text-[#22C55E] font-bold text-xs">{data.authenticityRate}%</span>
            </div>
            <div className="h-2.5 rounded-full overflow-hidden" style={{ background: 'rgba(26,40,64,0.8)' }}>
              <motion.div
                className="h-full rounded-full"
                style={{ background: 'linear-gradient(90deg, #22C55E, #4ade80)', boxShadow: '0 0 12px rgba(34,197,94,0.4)' }}
                initial={{ width: 0 }}
                whileInView={{ width: `${data.authenticityRate}%` }}
                viewport={{ once: true }}
                transition={{ duration: 1.2, ease: [0.4, 0, 0.2, 1] }}
              />
            </div>
          </div>
          <ScoreRing score={Math.round(data.authenticityRate)} size={68} strokeWidth={6} color="#22C55E" label="auth" id="auth-ring" animated />
        </div>

        {/* Count pills */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl p-3 text-center" style={{ background: 'rgba(34,197,94,0.07)', border: '1px solid rgba(34,197,94,0.12)' }}>
            <div className="text-lg font-black text-[#22C55E]">{data.authenticReviews.toLocaleString()}</div>
            <div className="text-[#374151] text-xs mt-0.5">Authentic</div>
          </div>
          <div className="rounded-xl p-3 text-center" style={{ background: 'rgba(239,68,68,0.07)', border: '1px solid rgba(239,68,68,0.12)' }}>
            <div className="text-lg font-black text-[#EF4444]">{data.suspiciousReviews.toLocaleString()}</div>
            <div className="text-[#374151] text-xs mt-0.5">Suspicious</div>
          </div>
        </div>

        {/* Sentiment bar */}
        <div>
          <p className="text-xs font-semibold text-[#374151] uppercase tracking-wider mb-2">Sentiment</p>
          <div className="flex h-2.5 rounded-full overflow-hidden gap-px">
            <div className="bg-[#22C55E] rounded-l-full" style={{ width: `${data.sentimentBreakdown.positive}%` }} />
            <div className="bg-[#F59E0B]" style={{ width: `${data.sentimentBreakdown.neutral}%` }} />
            <div className="bg-[#EF4444] rounded-r-full" style={{ width: `${data.sentimentBreakdown.negative}%` }} />
          </div>
          <div className="flex justify-between mt-1.5 text-[10px] text-[#374151]">
            <span className="text-[#22C55E]">{data.sentimentBreakdown.positive}% pos</span>
            <span className="text-[#F59E0B]">{data.sentimentBreakdown.neutral}% neutral</span>
            <span className="text-[#EF4444]">{data.sentimentBreakdown.negative}% neg</span>
          </div>
        </div>
      </div>
    </Card>
  );
}

/* ── PROS & CONS CARD ─────────────────────────────────────────── */
function ProsConsCard({ data }) {
  return (
    <Card>
      <CardHeader Icon={Award} title="Pros & Cons — AI Extracted" color="#22C55E" />
      <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-7">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <CheckCircle size={14} className="text-[#22C55E]" />
            <span className="text-[#22C55E] text-sm font-semibold">Pros</span>
          </div>
          <ul className="space-y-2.5">
            {data.pros.map((pro, i) => (
              <motion.li
                key={i}
                initial={{ opacity: 0, x: -10 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                className="flex items-start gap-2.5 text-[13px] text-[#64748b] leading-snug"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E] mt-1.5 shrink-0" />
                {pro}
              </motion.li>
            ))}
          </ul>
        </div>
        <div>
          <div className="flex items-center gap-2 mb-4">
            <XCircle size={14} className="text-[#EF4444]" />
            <span className="text-[#EF4444] text-sm font-semibold">Cons</span>
          </div>
          <ul className="space-y-2.5">
            {data.cons.map((con, i) => (
              <motion.li
                key={i}
                initial={{ opacity: 0, x: 10 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                className="flex items-start gap-2.5 text-[13px] text-[#64748b] leading-snug"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#EF4444] mt-1.5 shrink-0" />
                {con}
              </motion.li>
            ))}
          </ul>
        </div>
      </div>
    </Card>
  );
}

/* ── DARK PATTERN CARD ────────────────────────────────────────── */
function DarkPatternCard({ data }) {
  const sevConfig = {
    high: { variant: 'red', icon: <Flame size={11} />, label: 'HIGH RISK' },
    medium: { variant: 'orange', icon: <AlertTriangle size={11} />, label: 'MEDIUM' },
    low: { variant: 'gray', icon: <Info size={11} />, label: 'LOW' },
  };

  return (
    <Card>
      <CardHeader
        Icon={Shield}
        title="Dark Pattern Detection"
        color="#EF4444"
        badge={
          <Badge variant={data.riskLevel === 'High' ? 'red' : 'orange'}>
            {data.riskLevel} Risk
          </Badge>
        }
      />
      <div className="p-5 space-y-4">
        {/* Risk meter */}
        <div>
          <div className="flex justify-between mb-1.5 text-xs">
            <span className="text-[#64748b]">Manipulation Risk Score</span>
            <span className="text-[#F59E0B] font-bold">{data.riskScore}/100</span>
          </div>
          <div className="h-2 rounded-full overflow-hidden" style={{ background: 'rgba(26,40,64,0.8)' }}>
            <motion.div
              className="h-full rounded-full"
              style={{ background: 'linear-gradient(90deg, #F59E0B, #EF4444)', boxShadow: '0 0 10px rgba(239,68,68,0.3)' }}
              initial={{ width: 0 }}
              whileInView={{ width: `${data.riskScore}%` }}
              viewport={{ once: true }}
              transition={{ duration: 1, ease: [0.4, 0, 0.2, 1] }}
            />
          </div>
        </div>

        {/* Detected patterns */}
        <div className="space-y-3">
          {data.detected.map((p, i) => {
            const cfg = sevConfig[p.severity];
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 8 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="rounded-xl p-4"
                style={{ background: 'rgba(8,15,28,0.6)', border: '1px solid #1a2840' }}
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <span className="text-white font-semibold text-[13px]">{p.type}</span>
                  <Badge variant={cfg.variant} icon={cfg.icon}>{cfg.label}</Badge>
                </div>
                <p className="text-[13px] text-[#64748b] mb-1.5">{p.description}</p>
                <p className="text-[11px] text-[#374151] italic">
                  <span className="text-[#F59E0B] not-italic font-semibold">Evidence: </span>
                  {p.evidence}
                </p>
              </motion.div>
            );
          })}
        </div>

        {/* Safe items */}
        <div className="pt-3 border-t border-[#1a2840]">
          <p className="text-[11px] font-semibold text-[#22C55E] mb-2">✓ Clean — no issues found:</p>
          {data.safeElements.map((s, i) => (
            <div key={i} className="flex items-center gap-2 text-[11px] text-[#374151] mb-1">
              <CheckCircle size={10} className="text-[#22C55E] shrink-0" />
              {s}
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}

/* ── SUSTAINABLE ALTERNATIVE CARD ────────────────────────────── */
function SustainableCard({ product, alt }) {
  return (
    <Card>
      <CardHeader Icon={Leaf} title="Sustainable Alternative" color="#22C55E"
        badge={<Badge variant="green" icon={<Leaf size={11} />}>Save ${alt.savings}</Badge>} />
      <div className="p-6">
        <div className="flex items-start gap-4 mb-6">
          <img src={alt.image} alt={alt.name} className="w-16 h-16 rounded-xl object-cover shrink-0" style={{ border: '1px solid #1a2840' }} />
          <div className="min-w-0">
            <h4 className="text-white font-semibold text-[15px] mb-0.5">{alt.name}</h4>
            <p className="text-[#374151] text-xs mb-2">{alt.brand}</p>
            <div className="flex items-center gap-3">
              <span className="text-[#22C55E] font-black text-xl">${alt.price}</span>
              <Badge variant="green" icon={<Leaf size={10} />}>{alt.sustainabilityScore}/100 eco</Badge>
            </div>
          </div>
        </div>

        {/* Key advantages */}
        <div className="mb-5">
          <p className="text-[11px] font-bold text-[#374151] uppercase tracking-wider mb-3">Key Advantages</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {alt.features.map((f, i) => (
              <div key={i} className="flex items-center gap-2 text-[13px] text-[#64748b]">
                <CheckCircle size={12} className="text-[#22C55E] shrink-0" />
                {f}
              </div>
            ))}
          </div>
        </div>

        {/* CO2 callout */}
        <div className="mb-5 flex items-center gap-3 px-4 py-3 rounded-xl"
          style={{ background: 'rgba(34,197,94,0.07)', border: '1px solid rgba(34,197,94,0.12)' }}>
          <Leaf size={14} className="text-[#22C55E] shrink-0" />
          <p className="text-sm text-[#64748b]">
            Switching saves <span className="text-[#22C55E] font-bold">{alt.carbonSaved}</span> of CO₂
          </p>
        </div>

        {/* Comparison table */}
        <div>
          <p className="text-[11px] font-bold text-[#374151] uppercase tracking-wider mb-3">Head-to-Head</p>
          <div className="overflow-hidden rounded-xl" style={{ border: '1px solid #1a2840' }}>
            <table className="w-full text-xs">
              <thead>
                <tr style={{ background: 'rgba(8,15,28,0.8)' }}>
                  <th className="text-left px-4 py-2.5 text-[#374151] font-semibold">Feature</th>
                  <th className="text-center px-3 py-2.5 text-[#64748b] font-semibold">Sony</th>
                  <th className="text-center px-3 py-2.5 text-[#22C55E] font-semibold">Alternative</th>
                </tr>
              </thead>
              <tbody>
                {alt.comparisonTable.map(({ feature, sony, alternative: altVal, winner }, i) => (
                  <tr key={i} className="border-t" style={{ borderColor: '#1a2840', background: i % 2 === 0 ? 'transparent' : 'rgba(8,15,28,0.3)' }}>
                    <td className="px-4 py-2.5 text-[#64748b] font-medium">{feature}</td>
                    <td className={`px-3 py-2.5 text-center ${winner === 'sony' ? 'text-[#4F8EF7] font-bold' : 'text-[#374151]'}`}>
                      {winner === 'sony' && '✓ '}{sony}
                    </td>
                    <td className={`px-3 py-2.5 text-center ${winner === 'alternative' ? 'text-[#22C55E] font-bold' : 'text-[#374151]'}`}>
                      {winner === 'alternative' && '✓ '}{altVal}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Card>
  );
}

/* ── MAIN DASHBOARD PAGE ──────────────────────────────────────── */
export default function DashboardPage() {
  const navigate = useNavigate();
  const { analysisResult, rawResponse, isAnalyzing } = useAnalysis();

  /**
   * Use real Gemini data when available; fall back to demoData transparently.
   * This means every card renders identically whether data is live or mocked.
   */
  const data = analysisResult ?? analysisData;
  const isLiveData = !!(analysisResult || rawResponse);

  /**
   * Financial Intelligence data — normalise Gemini vs demo shape.
   *
   * Live Gemini response:  data.financialImpact, data.purchaseTiming,
   *                        data.sustainability, data.confidence
   * Demo fallback:         data.financialImpact, data.purchaseTiming,
   *                        data.aiSustainability, data.confidence
   *
   * We always resolve to a consistent set of variables passed to the cards.
   */
  const financialImpact  = data.financialImpact  ?? {};
  const purchaseTiming   = data.purchaseTiming   ?? {};
  // Live Gemini uses `sustainability`; demo uses `aiSustainability` (to avoid
  // collision with the existing demo sustainability object that has a different schema).
  const aiSustainability = analysisResult
    ? (analysisResult.sustainability ?? {})
    : (data.aiSustainability ?? {});
  const confidence       = data.confidence       ?? {};
  // The valueForMoney explanation comes from the top-level summary (Gemini provides
  // it there; demo has no separate field, so we leave it empty).
  const valueExplanation = data.summary ?? '';

  /**
   * Money Regret Meter — pure client-side calculation.
   * calculateRegret() lives entirely in src/utils/regretCalculator.js.
   * We pass the already-normalised financial data objects.
   */
  const regretResult = calculateRegret({ financialImpact, purchaseTiming, aiSustainability });

  const { product, smartPurchaseScore, priceFairness, reviewIntelligence, darkPatterns, sustainableAlternative, sustainability, longevity } = data;

  return (
    <div className="min-h-screen bg-[#080f1c]">

      {/* ── Status banner ── */}
      <div
        className="border-b border-[#1a2840]"
        style={{ background: 'rgba(13,21,38,0.95)' }}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="flex items-center gap-2 shrink-0">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#22C55E] opacity-60" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#22C55E]" />
              </span>
              <span className="text-[#22C55E] text-xs font-semibold">Analysis Complete</span>
            </div>
            <div className="h-3 w-px bg-[#1a2840]" />
            <span className="text-[#64748b] text-xs truncate">{product.name}</span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="text-[#374151] text-xs hidden sm:block">
              {isLiveData ? 'Live · Gemini AI' : 'Demo · Gemini AI'}
            </span>
            <button
              id="back-to-home-btn"
              onClick={() => navigate('/')}
              className="flex items-center gap-1.5 text-xs text-[#64748b] hover:text-white transition-colors font-medium"
            >
              <ArrowLeft size={13} />
              New Analysis
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 py-8 lg:py-10">

        {/* Page header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-xl font-bold text-white mb-1">Analysis Dashboard</h1>
              <p className="text-[#374151] text-sm">50+ signals analyzed · AI-powered insights</p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="blue" icon={<Zap size={10} />}>{isLiveData ? 'Gemini AI · Live' : 'Gemini AI · Demo'}</Badge>
              <Badge variant="green" icon={<Clock size={10} />}>~4s</Badge>
            </div>
          </div>
        </motion.div>

        {/* ── Raw AI Response card (visible only when Gemini returns real data) ── */}
        {rawResponse && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-5"
          >
            <Card>
              <CardHeader
                Icon={Brain}
                title="Raw Gemini AI Response"
                color="#8B5CF6"
                badge={<Badge variant="purple"><Zap size={10} className="inline mr-1" />Live · gemini-2.0-flash</Badge>}
              />
              <div className="p-5">
                {/* Scrollable pre block styled to match the dark card theme */}
                <div
                  className="rounded-xl overflow-auto max-h-80"
                  style={{ background: 'rgba(8,15,28,0.7)', border: '1px solid #1a2840' }}
                >
                  <pre className="p-4 text-xs text-[#64748b] leading-relaxed font-mono whitespace-pre-wrap break-words">
                    {rawResponse}
                  </pre>
                </div>
                <p className="mt-3 text-[11px] text-[#374151]">
                  Raw response exactly as returned by Gemini · JSON parsing coming in Step 3
                </p>
              </div>
            </Card>
          </motion.div>
        )}

        {/* Main grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

          {/* LEFT — wide column */}
          <div className="lg:col-span-2 space-y-5">
            <SmartScoreCard data={smartPurchaseScore} />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <PriceFairnessCard data={priceFairness} />
              <ReviewIntelligenceCard data={reviewIntelligence} />
            </div>

            <ProsConsCard data={reviewIntelligence} />
            <DarkPatternCard data={darkPatterns} />
          </div>

          {/* RIGHT — sidebar */}
          <div className="space-y-5">
            <ProductInfoCard product={product} />

            {/* Sustainability */}
            <Card delay={0.1}>
              <CardHeader Icon={Leaf} title="Sustainability" color="#22C55E"
                badge={<Badge variant="green">{sustainability.score}/100</Badge>} />
              <div className="p-5 space-y-3">
                {[
                  { label: 'Carbon Footprint', value: sustainability.carbonFootprint, icon: '💨' },
                  { label: 'Recyclability', value: sustainability.recyclability, icon: '♻️' },
                  { label: 'Repairability', value: `${sustainability.repairability}/10`, icon: '🔧' },
                  { label: 'Lifespan', value: sustainability.expectedLifespan, icon: '⏳' },
                ].map(({ label, value, icon }) => (
                  <div key={label} className="flex items-center justify-between py-2 border-b border-[#1a2840] last:border-0">
                    <span className="text-[#374151] text-xs flex items-center gap-2">{icon} {label}</span>
                    <span className="text-[#64748b] text-xs font-semibold">{value}</span>
                  </div>
                ))}
                <div className="flex flex-wrap gap-2 pt-1">
                  {sustainability.certifications.map((c) => <Badge key={c} variant="green">{c}</Badge>)}
                </div>
              </div>
            </Card>

            {/* Longevity */}
            <Card delay={0.15}>
              <CardHeader Icon={Clock} title="Longevity Forecast" color="#8B5CF6"
                badge={<Badge variant="purple">{longevity.score}/100</Badge>} />
              <div className="p-5">
                <div className="text-center py-4 mb-4 rounded-xl" style={{ background: 'rgba(139,92,246,0.06)', border: '1px solid rgba(139,92,246,0.12)' }}>
                  <div className="text-3xl font-black text-[#8B5CF6]">{longevity.predictedLifespan}</div>
                  <div className="text-[#374151] text-xs mt-1">Predicted Lifespan</div>
                </div>
                <div className="space-y-2">
                  <p className="text-[10px] font-bold text-[#374151] uppercase tracking-wider">Common Failure Points</p>
                  {longevity.commonFailurePoints.map((f, i) => (
                    <div key={i} className="flex items-start gap-2 text-xs text-[#64748b]">
                      <AlertTriangle size={11} className="text-[#F59E0B] mt-0.5 shrink-0" />
                      {f}
                    </div>
                  ))}
                </div>
                <div className="flex justify-between mt-4 pt-3 border-t border-[#1a2840] text-xs">
                  <span className="text-[#374151]">Repair Difficulty</span>
                  <span className="text-[#64748b] font-semibold">{longevity.repairDifficulty}</span>
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* Sustainable alternative — full width */}
        <div className="mt-5">
          <SustainableCard product={product} alt={sustainableAlternative} />
        </div>

        {/* ───────────────────────────────────────────────────────────
             FINANCIAL INTELLIGENCE SECTION
        ────────────────────────────────────────────────────────── */}
        <div className="mt-8">
          {/* Section header */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45 }}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5"
          >
            <div>
              <h2 className="text-lg font-bold text-white mb-0.5">Financial Intelligence</h2>
              <p className="text-[#374151] text-sm">AI-powered financial signals for smarter decisions</p>
            </div>
            <Badge variant="blue" icon={<Zap size={10} />}>
              {isLiveData ? 'Gemini AI · Live' : 'Gemini AI · Demo'}
            </Badge>
          </motion.div>

          {/* Skeleton while analyzing */}
          {isAnalyzing ? (
            <FinancialIntelligenceSkeleton />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              <AffordabilityScoreCard data={financialImpact} />
              <ValueForMoneyCard data={financialImpact} explanation={valueExplanation} />
              <ImpulseRiskCard data={financialImpact} />
              <PurchaseTimingCard data={purchaseTiming} />
              <AISustainabilityCard data={aiSustainability} />
              <AIConfidenceCard data={confidence} />
              {/* Money Regret Meter — spans full width on the 7th slot */}
              <div className="sm:col-span-2 lg:col-span-3">
                <MoneyRegretMeter regretResult={regretResult} />
              </div>
            </div>
          )}
        </div>

        {/* CTA strip */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-5 p-6 rounded-2xl inset-highlight"
          style={{
            background: 'linear-gradient(135deg, rgba(17,24,39,0.95), rgba(13,21,38,0.95))',
            border: '1px solid rgba(34,197,94,0.12)',
          }}
        >
          <div>
            <h3 className="text-white font-semibold mb-1">Also check your subscriptions</h3>
            <p className="text-[#374151] text-sm">Find money leaks in your recurring charges — takes 30 seconds.</p>
          </div>
          <motion.button
            id="dashboard-sub-tracker-btn"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate('/subscriptions')}
            className="flex items-center gap-2.5 px-6 py-3 rounded-xl
              bg-gradient-to-r from-[#22C55E] to-[#16a34a]
              text-white font-semibold text-sm whitespace-nowrap
              shadow-lg shadow-[#22C55E]/20
              hover:shadow-[#22C55E]/35
              transition-all duration-200"
          >
            <TrendingDown size={15} />
            Scan Subscriptions
            <ArrowRight size={14} />
          </motion.button>
        </motion.div>
      </div>

      <div className="mt-12">
        <Footer />
      </div>
    </div>
  );
}
