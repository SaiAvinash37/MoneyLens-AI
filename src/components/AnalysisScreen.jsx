// AnalysisScreen — Full-screen animated AI analysis flow
// Shows 8 sequenced steps over ~4 seconds, then calls onComplete
// Used between LandingPage input and DashboardPage render
import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle, Loader2, Globe, Brain, TrendingDown,
  Shield, Star, Clock, Leaf, BarChart3, Zap, Search
} from 'lucide-react';

/* ── Analysis steps definition ───────────────────────────────────── */
const STEPS = [
  { id: 'fetch',       icon: Globe,       label: 'Fetching product page...',            duration: 350  },
  { id: 'parse',       icon: Search,      label: 'Reading product information...',      duration: 400  },
  { id: 'price',       icon: TrendingDown, label: 'Comparing historical prices...',     duration: 500  },
  { id: 'dark',        icon: Shield,      label: 'Detecting dark patterns...',          duration: 500  },
  { id: 'reviews',     icon: Star,        label: 'Reading thousands of customer reviews...', duration: 650 },
  { id: 'lifespan',    icon: Clock,       label: 'Estimating product lifespan...',      duration: 450  },
  { id: 'sustainable', icon: Leaf,        label: 'Finding sustainable alternatives...', duration: 500  },
  { id: 'score',       icon: BarChart3,   label: 'Calculating Smart Purchase Score...', duration: 600  },
];

const TOTAL_DURATION = STEPS.reduce((s, st) => s + st.duration, 0); // ~3950ms

/* ── Subtle URL parser for display ─────────────────────────────── */
function parseProductHint(input) {
  if (!input) return { name: 'Sony WH-1000XM5 Headphones', retailer: 'Amazon', isDemo: true };

  const lower = input.toLowerCase();
  if (lower.includes('amazon'))   return { retailer: 'Amazon',   name: 'Product from Amazon',   isDemo: false };
  if (lower.includes('flipkart')) return { retailer: 'Flipkart', name: 'Product from Flipkart', isDemo: false };
  if (lower.includes('ebay'))     return { retailer: 'eBay',     name: 'Product from eBay',     isDemo: false };
  if (lower.includes('walmart'))  return { retailer: 'Walmart',  name: 'Product from Walmart',  isDemo: false };
  return { retailer: 'Retailer', name: 'Product', isDemo: false };
}

/* ── Individual step row ─────────────────────────────────────────── */
function StepRow({ step, state }) {
  // state: 'pending' | 'active' | 'done'
  const Icon = step.icon;
  const isDone   = state === 'done';
  const isActive = state === 'active';

  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: state === 'pending' ? 0.3 : 1, x: 0 }}
      transition={{ duration: 0.25 }}
      className="flex items-center gap-3.5"
    >
      {/* Status icon */}
      <div className="w-6 h-6 flex items-center justify-center shrink-0">
        <AnimatePresence mode="wait" initial={false}>
          {isDone ? (
            <motion.div
              key="done"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 500, damping: 25 }}
            >
              <CheckCircle size={18} className="text-[#22C55E]" />
            </motion.div>
          ) : isActive ? (
            <motion.div key="spin" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <Loader2 size={18} className="text-[#4F8EF7] animate-spin" />
            </motion.div>
          ) : (
            <motion.div key="idle" className="w-4 h-4 rounded-full border border-[#1a2840]" />
          )}
        </AnimatePresence>
      </div>

      {/* Category icon */}
      <div
        className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
        style={{
          background: isDone ? 'rgba(34,197,94,0.08)' : isActive ? 'rgba(79,142,247,0.1)' : 'rgba(26,40,64,0.4)',
          border: `1px solid ${isDone ? 'rgba(34,197,94,0.15)' : isActive ? 'rgba(79,142,247,0.2)' : '#1a2840'}`,
          transition: 'all 0.3s',
        }}
      >
        <Icon
          size={14}
          style={{ color: isDone ? '#22C55E' : isActive ? '#4F8EF7' : '#374151' }}
        />
      </div>

      {/* Label */}
      <span
        className="text-sm font-medium transition-colors duration-300"
        style={{ color: isDone ? '#94a3b8' : isActive ? '#F1F5F9' : '#374151' }}
      >
        {isDone ? step.label.replace('...', '') : step.label}
      </span>

      {/* Checkmark pulse when just completed */}
      {isDone && (
        <motion.div
          initial={{ opacity: 1, scale: 1.5 }}
          animate={{ opacity: 0, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="ml-auto"
        >
          <CheckCircle size={13} className="text-[#22C55E]" />
        </motion.div>
      )}
    </motion.div>
  );
}

/* ── Main component ──────────────────────────────────────────────── */
/**
 * @param {string}   inputValue - URL or filename from landing page
 * @param {function} onComplete - Called when all steps are done
 */
export default function AnalysisScreen({ inputValue = '', onComplete }) {
  const [activeStep, setActiveStep] = useState(0);    // current running step index
  const [doneSteps,  setDoneSteps]  = useState([]);   // array of completed step ids
  const [progress,   setProgress]   = useState(0);    // 0–100
  const [finished,   setFinished]   = useState(false);
  const calledRef = useRef(false);

  const hint = parseProductHint(inputValue);

  // Orchestrate steps in sequence
  useEffect(() => {
    let elapsed = 0;

    STEPS.forEach((step, i) => {
      // Mark step as active
      setTimeout(() => {
        setActiveStep(i);
      }, elapsed);

      // Mark step as done
      setTimeout(() => {
        setDoneSteps(prev => [...prev, step.id]);
        if (i === STEPS.length - 1) {
          setFinished(true);
          setProgress(100);
          if (!calledRef.current) {
            calledRef.current = true;
            setTimeout(onComplete, 700);
          }
        }
      }, elapsed + step.duration);

      elapsed += step.duration;
    });
  }, []); // eslint-disable-line

  // Smooth progress animation
  useEffect(() => {
    const elapsed = STEPS.slice(0, activeStep).reduce((s, st) => s + st.duration, 0);
    const pct = Math.min((elapsed / TOTAL_DURATION) * 100, 95);
    setProgress(pct);
  }, [activeStep]);

  const getState = (step) => {
    if (doneSteps.includes(step.id)) return 'done';
    const stepIdx = STEPS.findIndex(s => s.id === step.id);
    if (stepIdx === activeStep) return 'active';
    return 'pending';
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      className="fixed inset-0 z-[200] flex items-center justify-center p-5"
      style={{ background: 'rgba(8,15,28,0.97)', backdropFilter: 'blur(40px)' }}
    >
      {/* Ambient glow */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/3 w-96 h-96 rounded-full blur-[140px] opacity-[0.08] bg-[#4F8EF7]" />
        <div className="absolute bottom-1/3 right-1/3 w-80 h-80 rounded-full blur-[120px] opacity-[0.06] bg-[#8B5CF6]" />
      </div>

      <div className="relative w-full max-w-lg">

        {/* ── Header ── */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-center mb-8"
        >
          {/* AI Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-5"
            style={{ background: 'rgba(79,142,247,0.1)', border: '1px solid rgba(79,142,247,0.2)' }}>
            <motion.div
              animate={{ scale: [1, 1.3, 1] }}
              transition={{ duration: 1.2, repeat: Infinity }}
              className="w-1.5 h-1.5 rounded-full bg-[#4F8EF7]"
            />
            <span className="text-[#4F8EF7] text-xs font-semibold">Gemini AI Analysis</span>
          </div>

          <h2 className="text-white font-bold text-xl mb-1.5">
            {finished ? '✓ Analysis Complete' : 'Analyzing Product...'}
          </h2>

          <div className="flex items-center justify-center gap-2 text-[#374151] text-sm">
            <img
              src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=24&q=80"
              alt=""
              className="w-5 h-5 rounded object-cover"
            />
            <span className="truncate max-w-xs">
              {hint.isDemo ? 'Sony WH-1000XM5' : inputValue}
            </span>
          </div>
        </motion.div>

        {/* ── Main card ── */}
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.15, type: 'spring', stiffness: 300, damping: 30 }}
          className="rounded-2xl overflow-hidden"
          style={{
            background: 'linear-gradient(135deg, rgba(17,24,39,0.98) 0%, rgba(13,21,38,0.98) 100%)',
            border: '1px solid #1a2840',
            boxShadow: '0 40px 80px rgba(0,0,0,0.6), 0 0 60px rgba(79,142,247,0.08)',
          }}
        >
          {/* Top gradient line */}
          <div className="h-[2px] bg-gradient-to-r from-[#4F8EF7] via-[#8B5CF6] to-[#22C55E]" />

          {/* Product preview strip */}
          <div className="px-6 py-4 border-b border-[#1a2840] flex items-center gap-4">
            <img
              src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=56&q=80"
              alt="Product"
              className="w-10 h-10 rounded-xl object-cover shrink-0"
              style={{ border: '1px solid #1a2840' }}
            />
            <div className="flex-1 min-w-0">
              <div className="text-white font-semibold text-sm truncate">Sony WH-1000XM5 Wireless Headphones</div>
              <div className="text-[#374151] text-xs">Amazon · $279.99 · 47,823 reviews</div>
            </div>
            <div className="shrink-0">
              <div className="px-2.5 py-1 rounded-full text-[11px] font-bold"
                style={{ background: 'rgba(79,142,247,0.1)', color: '#4F8EF7', border: '1px solid rgba(79,142,247,0.2)' }}>
                Demo
              </div>
            </div>
          </div>

          {/* Steps list */}
          <div className="p-6 space-y-3.5">
            {STEPS.map(step => (
              <StepRow key={step.id} step={step} state={getState(step)} />
            ))}
          </div>

          {/* Progress bar */}
          <div className="px-6 pb-6">
            <div className="flex justify-between text-xs mb-2">
              <span className="text-[#374151]">
                {finished ? 'Complete' : `Analyzing · ${STEPS.filter(s => doneSteps.includes(s.id)).length}/${STEPS.length} steps`}
              </span>
              <motion.span
                className="font-bold tabular-nums text-[#4F8EF7]"
                animate={{ opacity: 1 }}
              >
                {Math.round(finished ? 100 : progress)}%
              </motion.span>
            </div>
            <div
              className="h-1.5 rounded-full overflow-hidden"
              style={{ background: 'rgba(26,40,64,0.8)' }}
            >
              <motion.div
                className="h-full rounded-full"
                style={{
                  background: finished
                    ? 'linear-gradient(90deg, #22C55E, #4ade80)'
                    : 'linear-gradient(90deg, #4F8EF7, #8B5CF6)',
                  boxShadow: finished ? '0 0 12px rgba(34,197,94,0.5)' : '0 0 12px rgba(79,142,247,0.5)',
                }}
                animate={{ width: `${finished ? 100 : progress}%` }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
              />
            </div>
          </div>

          {/* Completion flash */}
          <AnimatePresence>
            {finished && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center justify-center gap-2.5 px-6 pb-5 text-sm font-semibold"
                style={{ color: '#22C55E' }}
              >
                <Zap size={15} />
                Navigating to your analysis...
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* ── Disclaimer ── */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center text-[#374151] text-xs mt-5"
        >
          AI analysis takes ~3 seconds · Demo uses realistic mock data
        </motion.p>
      </div>
    </motion.div>
  );
}
