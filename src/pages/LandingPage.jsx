// Landing Page v2 — Premium investor-demo quality
// Two-column hero, animated counters, feature cards, how it works, social proof
import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import {
  Search, Upload, Zap, Shield, Brain, Leaf, ArrowRight,
  Star, TrendingUp, CheckCircle, ChevronRight, Sparkles,
  BarChart3, Globe, Lock, TrendingDown, Eye
} from 'lucide-react';
import Footer from '../components/Footer';
import HeroPreviewCard from '../components/HeroPreviewCard';
import AnimatedCounter from '../components/AnimatedCounter';
import AnalysisScreen from '../components/AnalysisScreen';
import { useToast } from '../components/Toast';
// Explicit .js import targets gemini.js (Phase 5 SDK service) over gemini.ts
import { analyzeProduct } from '../services/gemini.js';
import { useAnalysis } from '../context/AnalysisContext';

/* ── Constants ────────────────────────────────────────────────── */

const FEATURES = [
  {
    id: 'purchase-score',
    Icon: BarChart3,
    color: '#4F8EF7',
    bgGlow: 'rgba(79,142,247,0.08)',
    title: 'Smart Purchase Score',
    description: 'Our AI aggregates 50+ signals — price history, review authenticity, longevity — into one decisive score so you never second-guess again.',
    stat: '82/100',
    statLabel: 'average accuracy',
    pill: 'Core Feature',
    pillColor: '#4F8EF7',
  },
  {
    id: 'dark-patterns',
    Icon: Shield,
    color: '#F59E0B',
    bgGlow: 'rgba(245,158,11,0.08)',
    title: 'Dark Pattern Detection',
    description: "Instantly expose fake countdown timers, inflated 'original' prices, pre-ticked subscription boxes and 20+ other manipulation tactics.",
    stat: '97%',
    statLabel: 'detection accuracy',
    pill: 'Consumer Shield',
    pillColor: '#F59E0B',
  },
  {
    id: 'review-intelligence',
    Icon: Brain,
    color: '#8B5CF6',
    bgGlow: 'rgba(139,92,246,0.08)',
    title: 'AI Review Intelligence',
    description: 'NLP models separate authentic reviews from paid or fake ones. Get the real picture from genuine buyers, not planted testimonials.',
    stat: '40K+',
    statLabel: 'reviews daily',
    pill: 'NLP Powered',
    pillColor: '#8B5CF6',
  },
  {
    id: 'sustainable',
    Icon: Leaf,
    color: '#22C55E',
    bgGlow: 'rgba(34,197,94,0.08)',
    title: 'Sustainable Alternatives',
    description: 'Every analysis surfaces greener, often cheaper alternatives — saving you money while reducing your environmental footprint.',
    stat: '$200',
    statLabel: 'avg. savings found',
    pill: 'Eco First',
    pillColor: '#22C55E',
  },
];

const HOW_IT_WORKS = [
  {
    num: '01',
    Icon: Search,
    title: 'Paste a Product URL',
    desc: 'Drop in any link from Amazon, Flipkart, eBay or any major retailer — or upload a screenshot.',
    color: '#4F8EF7',
  },
  {
    num: '02',
    Icon: Brain,
    title: 'AI Analyzes Everything',
    desc: 'Our models scan reviews, price history, dark patterns and sustainability data in real time.',
    color: '#8B5CF6',
  },
  {
    num: '03',
    Icon: Zap,
    title: 'Get Your Verdict',
    desc: 'Receive a Smart Purchase Score with a full breakdown — in under 3 seconds.',
    color: '#22C55E',
  },
];

const METRICS = [
  { to: 2.4, prefix: '', suffix: 'M+', label: 'Products Analyzed', decimals: 1 },
  { to: 48, prefix: '$', suffix: 'M', label: 'Money Saved', decimals: 0 },
  { to: 97, prefix: '', suffix: '%', label: 'Pattern Detection', decimals: 0 },
  { to: 94, prefix: '', suffix: '%', label: 'User Satisfaction', decimals: 0 },
];

const TESTIMONIALS = [
  {
    name: 'Riya Sharma',
    role: 'Product Manager, Bangalore',
    avatar: 'RS',
    gradient: 'from-[#4F8EF7] to-[#6366f1]',
    text: 'MoneyLens saved me ₹15,000 by flagging a fake 40% discount that was just the original price inflated overnight.',
    rating: 5,
  },
  {
    name: 'Alex Chen',
    role: 'Software Engineer, Singapore',
    avatar: 'AC',
    gradient: 'from-[#22C55E] to-[#14b8a6]',
    text: 'The subscription tracker found $85/month I was wasting on 4 apps I completely forgot about. Incredible tool.',
    rating: 5,
  },
  {
    name: 'Sara Müller',
    role: 'Designer, Berlin',
    avatar: 'SM',
    gradient: 'from-[#8B5CF6] to-[#ec4899]',
    text: 'Dark pattern detection is mind-blowing. You never realize how manipulated you were until you see it in plain sight.',
    rating: 5,
  },
];

/* ── Shared animation variants ─────────────────────────────────── */
const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: (d = 0) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.6, delay: d, ease: [0.4, 0, 0.2, 1] },
  }),
};

/* ── Reusable section label ─────────────────────────────────────── */
function SectionLabel({ children, color = '#4F8EF7' }) {
  return (
    <div className="flex items-center justify-center gap-2 mb-4">
      <div className="h-px w-8 rounded-full" style={{ background: color }} />
      <span className="text-xs font-bold uppercase tracking-widest" style={{ color }}>
        {children}
      </span>
      <div className="h-px w-8 rounded-full" style={{ background: color }} />
    </div>
  );
}

/* ── Main component ─────────────────────────────────────────────── */
export default function LandingPage() {
  const [url, setUrl] = useState('');
  const [fileName, setFileName] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();
  const { setAnalysisResult, setRawResponse, setAnalysisInput } = useAnalysis();
  const fileRef = useRef(null);
  const featuresRef = useRef(null);
  const featuresInView = useInView(featuresRef, { once: true, margin: '-80px' });
  const metricsRef = useRef(null);

  /**
   * Automatically detect the type of input the user provided.
   * Returns the appropriate ProductInput object for analyzeProduct().
   */
  function buildProductInput(inputText) {
    if (!inputText) return {};
    const lower = inputText.toLowerCase();
    if (lower.includes('amazon'))   return { amazonUrl: inputText };
    if (lower.includes('flipkart')) return { flipkartUrl: inputText };
    // Treat anything else (eBay, plain name, etc.) as a description
    return { description: inputText };
  }

  /**
   * Triggered when the user clicks "Analyze Now", "view demo", or uploads a file.
   *
   * Strategy: show the loading animation immediately, then fire the Gemini request
   * in parallel. By the time the 4-second AnalysisScreen animation finishes, the
   * API call has usually resolved — giving a seamless, zero-wait UX.
   */
  const handleAnalyze = async () => {
    const inputText = url.trim();

    // Store the raw input for the AnalysisScreen header display
    setAnalysisInput(inputText || fileName || '');

    // Show the loading animation immediately — do NOT await Gemini first
    setAnalyzing(true);

    // Detect input type and build the correct ProductInput object
    const productInput = buildProductInput(inputText);

    // Fire the Gemini SDK call in parallel with the animation
    analyzeProduct(productInput)
      .then((result) => {
        /*
         * Success — gemini.js now returns a validated JS object.
         * Pretty-print it for the existing "Raw AI Response" display card.
         * The score and recommendation are already parsed and ready.
         */
        setRawResponse(JSON.stringify(result, null, 2));
        setAnalysisResult(null); // structured dashboard binding comes in Step 4
        toast(
          `✓ Gemini analysis complete — Score: ${result.purchaseScore}/100 · ${result.recommendation}`,
          'success',
          5000
        );
      })
      .catch((err) => {
        /*
         * gemini.js throws descriptive Error objects for every failure mode.
         * Map them to user-friendly toast messages and fall back to demo data.
         */
        console.warn('[MoneyLens]', err.message);

        let friendlyMessage;
        const msg = err.message ?? '';

        if (msg.includes('API key') || msg.includes('MISSING_API_KEY')) {
          friendlyMessage = '⚠️ Gemini API key not set. Check your .env file.';
        } else if (msg.includes('Network') || msg.includes('network')) {
          friendlyMessage = '⚠️ Network error — check your connection and try again.';
        } else if (msg.includes('Rate limit') || msg.includes('RESOURCE_EXHAUSTED')) {
          friendlyMessage = '⚠️ Rate limit reached — please wait a moment and retry.';
        } else if (msg.includes('safety') || msg.includes('blocked')) {
          friendlyMessage = '⚠️ Gemini blocked the request. Try a different product URL.';
        } else if (msg.includes('requires at least one')) {
          friendlyMessage = '⚠️ Please enter a product URL or description first.';
        } else {
          friendlyMessage = `⚠️ ${msg || 'Something went wrong'} — showing demo results.`;
        }

        toast(friendlyMessage, 'error', 6000);
        setRawResponse(null);    // clear raw response
        setAnalysisResult(null); // dashboard uses demoData as fallback
      });
  };

  /**
   * Called by AnalysisScreen when its animation finishes (~4 s).
   * By this point the Gemini promise has usually already resolved and stored
   * its result in context. We just navigate to the dashboard.
   */
  const handleAnalysisComplete = () => {
    setAnalyzing(false);
    navigate('/dashboard');
  };

  const handleFileChange = (e) => {
    if (e.target.files[0]) {
      setFileName(e.target.files[0].name);
      // Trigger analysis on upload (slight delay for UX)
      setTimeout(() => handleAnalyze(), 300);
    }
  };

  return (
    <div className="min-h-screen bg-[#080f1c] overflow-x-hidden">

      {/* ── AI Analysis Overlay ── */}
      <AnimatePresence>
        {analyzing && (
          <AnalysisScreen
            inputValue={url || fileName || ''}
            onComplete={handleAnalysisComplete}
          />
        )}
      </AnimatePresence>

      {/* ══════════════════════════════════════════════════════════
          HERO — two-column split
          ══════════════════════════════════════════════════════════ */}
      <section className="relative min-h-screen flex items-center pt-[60px] pb-16 px-5 overflow-hidden">

        {/* Ambient background orbs */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-20 left-1/4 w-[600px] h-[600px] rounded-full blur-[140px] opacity-[0.07] bg-[#4F8EF7] blob-animate" />
          <div className="absolute top-1/3 -right-40 w-[500px] h-[500px] rounded-full blur-[120px] opacity-[0.06] bg-[#8B5CF6] blob-animate-2" />
          <div className="absolute bottom-0 left-1/2 w-[400px] h-[400px] rounded-full blur-[100px] opacity-[0.04] bg-[#22C55E]" />
          {/* Dot grid */}
          <div className="absolute inset-0 dot-pattern opacity-30" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

          {/* ── Left column ── */}
          <div className="max-w-xl">
            {/* Eyebrow */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full mb-8
                bg-gradient-to-r from-[#4F8EF7]/12 to-[#8B5CF6]/8
                border border-[#4F8EF7]/20 backdrop-blur-sm"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#22C55E] opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#22C55E]" />
              </span>
              <span className="text-[#94a3b8] text-[13px] font-medium">
                Powered by Gemini AI
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#4F8EF7]/20 text-[#4F8EF7] text-[11px] font-bold border border-[#4F8EF7]/25">
                LIVE
              </span>
            </motion.div>

            {/* Headline */}
            <motion.h1
              variants={fadeUp} initial="hidden" animate="visible" custom={0.05}
              className="text-display text-white mb-6"
            >
              Know the Truth{' '}
              <span className="gradient-text block sm:inline">Before You Buy.</span>
            </motion.h1>

            {/* Subheadline */}
            <motion.p
              variants={fadeUp} initial="hidden" animate="visible" custom={0.15}
              className="text-[#64748b] text-lg leading-relaxed mb-10 max-w-lg"
            >
              MoneyLens AI exposes fake discounts, manipulative urgency tactics, and
              fake reviews — so every purchase is one you're confident and proud of.
            </motion.p>

            {/* Input card */}
            <motion.div
              variants={fadeUp} initial="hidden" animate="visible" custom={0.25}
              className="mb-7"
            >
              <div
                className="rounded-2xl p-1 inset-highlight"
                style={{
                  background: 'rgba(17,24,39,0.9)',
                  border: '1px solid rgba(79,142,247,0.15)',
                  boxShadow: '0 24px 60px rgba(0,0,0,0.5), 0 0 80px rgba(79,142,247,0.08)',
                }}
              >
                {/* URL row */}
                <div
                  className="flex items-center gap-3 px-4 py-3.5 rounded-xl mb-1 input-focus-ring"
                  style={{
                    background: 'rgba(8,15,28,0.8)',
                    border: '1px solid rgba(26,40,64,0.9)',
                  }}
                >
                  <Search size={17} className="text-[#4F8EF7] shrink-0" />
                  <input
                    id="product-url-input"
                    type="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="Paste any product URL — Amazon, Flipkart, eBay..."
                    className="flex-1 bg-transparent text-white placeholder-[#374151] text-[15px] outline-none"
                    onKeyDown={(e) => e.key === 'Enter' && handleAnalyze()}
                  />
                  {url && (
                    <button onClick={() => setUrl('')} className="text-[#374151] hover:text-[#94a3b8] transition-colors text-xs">✕</button>
                  )}
                </div>

                {/* Actions row */}
                <div className="flex gap-2 p-1">
                  <motion.button
                    id="upload-screenshot-btn"
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => fileRef.current?.click()}
                    className="flex items-center gap-2 px-4 py-3 rounded-xl flex-1 justify-center
                      text-[13px] font-medium text-[#64748b]
                      hover:text-[#94a3b8] hover:bg-white/4
                      border border-transparent hover:border-[#1a2840]
                      transition-all duration-200"
                  >
                    <Upload size={14} className="text-[#4F8EF7]" />
                    <span className="truncate">{fileName || 'Upload Screenshot'}</span>
                  </motion.button>

                  <input ref={fileRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" aria-label="Upload product screenshot" />

                  <motion.button
                    id="analyze-btn"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={handleAnalyze}
                    className="flex items-center gap-2.5 px-7 py-3 rounded-xl
                      bg-gradient-to-r from-[#4F8EF7] to-[#3570d4]
                      text-white font-semibold text-[14px] whitespace-nowrap
                      shadow-lg shadow-[#4F8EF7]/25
                      hover:shadow-xl hover:shadow-[#4F8EF7]/35
                      hover:from-[#5f9bf9] hover:to-[#4F8EF7]
                      transition-all duration-200"
                  >
                    <Zap size={14} />
                    Analyze Now
                  </motion.button>
                </div>

                {/* Demo link */}
                <p className="text-center text-xs text-[#374151] pb-2 pt-1">
                  Or{' '}
                  <button
                    id="view-demo-link"
                    onClick={handleAnalyze}
                    className="text-[#4F8EF7] hover:text-[#6ba3f9] font-medium transition-colors"
                  >
                    view demo
                  </button>
                  {' '}→ Sony WH-1000XM5 analysis
                </p>
              </div>
            </motion.div>

            {/* Trust row */}
            <motion.div
              variants={fadeUp} initial="hidden" animate="visible" custom={0.35}
              className="flex flex-wrap gap-x-6 gap-y-2"
            >
              {[
                { Icon: CheckCircle, text: 'Free, no account', color: '#22C55E' },
                { Icon: Lock, text: 'Nothing stored', color: '#4F8EF7' },
                { Icon: Zap, text: 'Results in ~3s', color: '#F59E0B' },
              ].map(({ Icon, text, color }) => (
                <span key={text} className="flex items-center gap-1.5 text-xs text-[#4b5563]">
                  <Icon size={12} style={{ color }} />
                  {text}
                </span>
              ))}
            </motion.div>
          </div>

          {/* ── Right column: floating preview card ── */}
          <div className="hidden lg:flex justify-center items-center">
            <HeroPreviewCard />
          </div>
        </div>

        {/* Bottom gradient fade */}
        <div className="pointer-events-none absolute bottom-0 inset-x-0 h-32 bg-gradient-to-t from-[#080f1c] to-transparent" />
      </section>

      {/* ══════════════════════════════════════════════════════════
          METRICS — animated counters
          ══════════════════════════════════════════════════════════ */}
      <section ref={metricsRef} className="py-16 px-5 border-y border-[#1a2840]">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-[#1a2840] rounded-2xl overflow-hidden">
            {METRICS.map(({ to, prefix, suffix, label, decimals }, i) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.5 }}
                className="flex flex-col items-center py-10 px-6 text-center"
                style={{ background: '#080f1c' }}
              >
                <div className="text-3xl lg:text-4xl font-black mb-2 gradient-text-blue tabular-nums">
                  <AnimatedCounter to={to} prefix={prefix} suffix={suffix} decimals={decimals} duration={2200} />
                </div>
                <div className="text-[#4b5563] text-sm font-medium">{label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════
          FEATURES — four cards, 2-col grid
          ══════════════════════════════════════════════════════════ */}
      <section ref={featuresRef} className="py-28 px-5">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={featuresInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <SectionLabel color="#4F8EF7">Features</SectionLabel>
            <h2 className="text-headline text-white mb-5">
              AI That Fights<br className="sm:hidden" /> For You
            </h2>
            <p className="text-[#4b5563] max-w-md mx-auto text-[15px] leading-relaxed">
              Four powerful intelligence layers. One unified verdict. Backed by real data.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {FEATURES.map(({ id, Icon, color, bgGlow, title, description, stat, statLabel, pill, pillColor }, i) => (
              <motion.div
                key={id}
                id={`feature-${id}`}
                initial={{ opacity: 0, y: 36 }}
                animate={featuresInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.55, delay: i * 0.1 }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="group relative rounded-2xl overflow-hidden cursor-pointer inset-highlight"
                style={{
                  background: 'linear-gradient(135deg, #111827 0%, #0d1526 100%)',
                  border: '1px solid #1a2840',
                }}
                onClick={() => navigate('/dashboard')}
              >
                {/* Hover glow overlay */}
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl pointer-events-none"
                  style={{ background: `radial-gradient(ellipse at 20% 20%, ${bgGlow} 0%, transparent 60%)` }}
                />

                {/* Content */}
                <div className="relative z-10 p-7">
                  {/* Pill + icon row */}
                  <div className="flex items-start justify-between mb-6">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center"
                      style={{ background: `${color}14`, border: `1px solid ${color}22` }}
                    >
                      <Icon size={20} style={{ color }} />
                    </div>
                    <span
                      className="text-[11px] font-bold px-2.5 py-1 rounded-lg"
                      style={{ background: `${pillColor}12`, color: pillColor, border: `1px solid ${pillColor}20` }}
                    >
                      {pill}
                    </span>
                  </div>

                  <h3 className="text-white font-bold text-[17px] mb-3">{title}</h3>
                  <p className="text-[#4b5563] text-sm leading-relaxed mb-7">{description}</p>

                  <div
                    className="flex items-center justify-between pt-5"
                    style={{ borderTop: `1px solid rgba(26,40,64,0.8)` }}
                  >
                    <div>
                      <div className="text-2xl font-black tabular-nums" style={{ color }}>{stat}</div>
                      <div className="text-xs text-[#374151] mt-0.5">{statLabel}</div>
                    </div>
                    <div
                      className="flex items-center gap-1.5 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                      style={{ color }}
                    >
                      See in action <ArrowRight size={14} />
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════
          HOW IT WORKS — 3 numbered steps
          ══════════════════════════════════════════════════════════ */}
      <section className="py-28 px-5 border-t border-[#1a2840]">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <SectionLabel color="#8B5CF6">How It Works</SectionLabel>
            <h2 className="text-headline text-white mb-5">Intelligence in 3 Steps</h2>
            <p className="text-[#4b5563] max-w-sm mx-auto text-[15px]">
              From URL to verdict in under 3 seconds. No signup. No friction.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
            {/* Connector line */}
            <div
              className="hidden md:block absolute top-[52px] left-[calc(16.67%+24px)] right-[calc(16.67%+24px)] h-px pointer-events-none"
              style={{ background: 'linear-gradient(90deg, rgba(79,142,247,0.3), rgba(139,92,246,0.3), rgba(34,197,94,0.3))' }}
            />

            {HOW_IT_WORKS.map(({ num, Icon, title, desc, color }, i) => (
              <motion.div
                key={num}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.15 }}
                whileHover={{ y: -3 }}
                className="relative rounded-2xl p-8 inset-highlight"
                style={{
                  background: 'linear-gradient(135deg, #111827 0%, #0d1526 100%)',
                  border: '1px solid #1a2840',
                }}
              >
                {/* Step number watermark */}
                <div
                  className="absolute top-5 right-6 text-6xl font-black select-none"
                  style={{ color: 'rgba(26,40,64,0.6)', fontVariantNumeric: 'tabular-nums' }}
                >
                  {num}
                </div>

                <div
                  className="relative z-10 w-12 h-12 rounded-2xl flex items-center justify-center mb-6"
                  style={{ background: `${color}14`, border: `1px solid ${color}22` }}
                >
                  <Icon size={22} style={{ color }} />
                </div>

                <h3 className="text-white font-bold text-[16px] mb-3">{title}</h3>
                <p className="text-[#4b5563] text-sm leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════
          TESTIMONIALS
          ══════════════════════════════════════════════════════════ */}
      <section className="py-28 px-5 border-t border-[#1a2840]">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <SectionLabel color="#22C55E">Social Proof</SectionLabel>
            <h2 className="text-headline text-white mb-5">Trusted by Smart Shoppers</h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {TESTIMONIALS.map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                whileHover={{ y: -3 }}
                className="rounded-2xl p-7 inset-highlight"
                style={{
                  background: 'linear-gradient(135deg, #111827 0%, #0d1526 100%)',
                  border: '1px solid #1a2840',
                }}
              >
                {/* Stars */}
                <div className="flex gap-0.5 mb-5">
                  {[...Array(t.rating)].map((_, j) => (
                    <Star key={j} size={13} className="text-[#F59E0B]" fill="currentColor" />
                  ))}
                </div>

                <p className="text-[#64748b] text-[14px] leading-relaxed mb-6">
                  "{t.text}"
                </p>

                <div className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 rounded-full bg-gradient-to-br ${t.gradient} flex items-center justify-center text-white text-[13px] font-bold shrink-0`}
                  >
                    {t.avatar}
                  </div>
                  <div>
                    <div className="text-white text-[13px] font-semibold">{t.name}</div>
                    <div className="text-[#374151] text-xs">{t.role}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════
          CTA BANNER
          ══════════════════════════════════════════════════════════ */}
      <section className="py-28 px-5 border-t border-[#1a2840]">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative text-center rounded-3xl overflow-hidden py-20 px-8 inset-highlight noise-overlay"
            style={{
              background: 'linear-gradient(135deg, rgba(17,24,39,0.98) 0%, rgba(13,21,38,0.98) 100%)',
              border: '1px solid rgba(79,142,247,0.18)',
              boxShadow: '0 40px 80px rgba(0,0,0,0.5), 0 0 100px rgba(79,142,247,0.08)',
            }}
          >
            {/* Top glow line */}
            <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-[#4F8EF7]/50 to-transparent" />

            {/* BG orb */}
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full blur-[100px] bg-[#4F8EF7]/6" />
            </div>

            <Globe size={36} className="text-[#4F8EF7] mx-auto mb-6 float-slow" />

            <h2 className="text-headline text-white mb-5">
              Start Buying Smarter Today
            </h2>
            <p className="text-[#4b5563] mb-10 max-w-md mx-auto text-[15px] leading-relaxed">
              Join thousands of conscious consumers who use MoneyLens AI to make purchases they're confident and proud of.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <motion.button
                id="hero-cta-analyze"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleAnalyze}
                className="flex items-center gap-3 px-8 py-4 rounded-2xl
                  bg-gradient-to-r from-[#4F8EF7] to-[#3570d4]
                  text-white font-bold text-[15px]
                  shadow-2xl shadow-[#4F8EF7]/30
                  hover:shadow-[#4F8EF7]/45
                  hover:from-[#5f9bf9] hover:to-[#4F8EF7]
                  transition-all duration-200"
              >
                <Zap size={16} />
                Analyze a Product Free
                <ChevronRight size={15} />
              </motion.button>

              <motion.button
                id="hero-cta-subscriptions"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => navigate('/subscriptions')}
                className="flex items-center gap-3 px-8 py-4 rounded-2xl
                  text-[#64748b] font-medium text-[15px]
                  border border-[#1a2840] hover:border-[#4F8EF7]/30
                  hover:text-[#94a3b8]
                  transition-all duration-200"
              >
                <TrendingDown size={16} />
                Find Subscription Leaks
              </motion.button>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
