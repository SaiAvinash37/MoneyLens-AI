// HeroPreviewCard — Floating product analysis card for hero section
// Shows a mini dashboard preview to convey the value immediately
import { motion } from 'framer-motion';
import { Shield, CheckCircle, AlertTriangle, Leaf, Star, TrendingDown } from 'lucide-react';
import ScoreRing from './ScoreRing';

const miniScores = [
  { label: 'Price Fairness',   score: 74, color: '#F59E0B' },
  { label: 'Review Quality',   score: 88, color: '#22C55E' },
  { label: 'Dark Pattern Risk',score: 62, color: '#F59E0B' },
  { label: 'Sustainability',   score: 71, color: '#4F8EF7' },
];

const detectedPatterns = [
  { label: 'Fake Urgency',   sev: 'high' },
  { label: 'Inflated Price', sev: 'medium' },
];

export default function HeroPreviewCard() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30, x: 20 }}
      animate={{ opacity: 1, y: 0, x: 0 }}
      transition={{ duration: 0.8, delay: 0.6, ease: [0.4, 0, 0.2, 1] }}
      className="float-animate w-full max-w-sm"
    >
      {/* Card shell */}
      <div className="relative rounded-2xl overflow-hidden inset-highlight"
        style={{
          background: 'linear-gradient(135deg, rgba(17,24,39,0.98) 0%, rgba(13,21,38,0.98) 100%)',
          border: '1px solid rgba(79,142,247,0.18)',
          boxShadow: '0 40px 80px rgba(0,0,0,0.6), 0 0 60px rgba(79,142,247,0.12), inset 0 1px 0 rgba(255,255,255,0.05)',
        }}
      >
        {/* Top gradient bar */}
        <div className="h-[2px] bg-gradient-to-r from-[#4F8EF7] via-[#8B5CF6] to-[#22C55E]" />

        <div className="p-5">
          {/* Header row */}
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2.5">
              <img
                src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=36&q=80"
                alt="Product"
                className="w-9 h-9 rounded-lg object-cover border border-[#1a2840]"
              />
              <div>
                <div className="text-white font-semibold text-sm leading-tight">Sony WH-1000XM5</div>
                <div className="text-[#64748b] text-xs">$279.99 · Electronics</div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <Star size={11} className="text-[#F59E0B]" fill="currentColor" />
              <span className="text-[#F59E0B] text-xs font-bold">4.6</span>
            </div>
          </div>

          {/* Score ring + verdict */}
          <div className="flex items-center gap-5 mb-5 p-4 rounded-xl" style={{ background: 'rgba(79,142,247,0.05)', border: '1px solid rgba(79,142,247,0.1)' }}>
            <ScoreRing score={82} size={80} strokeWidth={7} showLabel animated id="hero-preview" />
            <div>
              <div className="text-xs text-[#64748b] mb-0.5 uppercase tracking-wider font-medium">Smart Score</div>
              <div className="text-[#22C55E] font-bold text-base">Worth Buying</div>
              <div className="text-[#64748b] text-xs mt-1">out of 100</div>
            </div>
          </div>

          {/* Mini score bars */}
          <div className="space-y-2.5 mb-5">
            {miniScores.map(({ label, score, color }, i) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1 + i * 0.08 }}
                className="flex items-center gap-2.5"
              >
                <span className="text-[#64748b] text-xs w-28 shrink-0 truncate">{label}</span>
                <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(26,40,64,0.8)' }}>
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: color }}
                    initial={{ width: 0 }}
                    animate={{ width: `${score}%` }}
                    transition={{ delay: 1.2 + i * 0.1, duration: 0.8, ease: [0.4, 0, 0.2, 1] }}
                  />
                </div>
                <span className="text-xs font-bold w-6 text-right shrink-0" style={{ color }}>{score}</span>
              </motion.div>
            ))}
          </div>

          {/* Dark patterns detected */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.5 }}
            className="rounded-xl overflow-hidden"
            style={{ border: '1px solid rgba(239,68,68,0.15)', background: 'rgba(239,68,68,0.04)' }}
          >
            <div className="flex items-center gap-2 px-3 py-2 border-b border-[#EF4444]/10">
              <Shield size={12} className="text-[#EF4444]" />
              <span className="text-[#EF4444] text-xs font-semibold">2 Dark Patterns Detected</span>
            </div>
            {detectedPatterns.map(({ label, sev }) => (
              <div key={label} className="flex items-center gap-2 px-3 py-1.5">
                <AlertTriangle size={11} className={sev === 'high' ? 'text-[#EF4444]' : 'text-[#F59E0B]'} />
                <span className="text-[#94a3b8] text-xs">{label}</span>
                <span
                  className="ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded"
                  style={{
                    background: sev === 'high' ? 'rgba(239,68,68,0.12)' : 'rgba(245,158,11,0.12)',
                    color: sev === 'high' ? '#EF4444' : '#F59E0B',
                  }}
                >
                  {sev}
                </span>
              </div>
            ))}
          </motion.div>

          {/* Savings tip */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.8 }}
            className="mt-3 flex items-center gap-2 px-3 py-2 rounded-xl"
            style={{ background: 'rgba(34,197,94,0.06)', border: '1px solid rgba(34,197,94,0.12)' }}
          >
            <Leaf size={12} className="text-[#22C55E] shrink-0" />
            <span className="text-[#22C55E] text-xs font-medium">Save $200 with greener alternative</span>
          </motion.div>
        </div>

        {/* Bottom shimmer line */}
        <div className="h-[1px] bg-gradient-to-r from-transparent via-[#4F8EF7]/20 to-transparent" />
      </div>

      {/* Card reflection / shadow */}
      <div
        className="mx-6 h-8 rounded-b-full blur-xl opacity-30"
        style={{ background: 'linear-gradient(90deg, #4F8EF7, #8B5CF6)' }}
      />
    </motion.div>
  );
}
