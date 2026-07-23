/**
 * SubscriptionPage.jsx – Phase 7: Subscription Leak Detector
 * ─────────────────────────────────────────────────────────────────
 * Phases:  upload → scanning → results
 *
 * Real PDF path:   file → pdfExtractor → subscriptionDetector
 *                        → subscriptionAnalyzer → geminiSubscriptionService
 * Demo path:       loads demoSubscriptionAnalysis + demoAISuggestions directly
 *
 * React components contain ZERO business logic — all logic lives in
 * the service modules under src/services/.
 */

import { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload, TrendingDown, AlertTriangle, CheckCircle, XCircle,
  DollarSign, CreditCard, Repeat, Zap, Filter,
  Clock, Trash2, CloudUpload, Loader2,
  RefreshCw, Search, Sparkles, Brain,
  ChevronRight, ArrowUpRight,
} from 'lucide-react';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts';

import { demoSubscriptionAnalysis, demoAISuggestions } from '../data/demoData';
import Badge from '../components/Badge';
import ScoreRing from '../components/ScoreRing';
import AnimatedCounter from '../components/AnimatedCounter';
import Footer from '../components/Footer';

import { extractPdfText } from '../services/pdfExtractor';
import { detectSubscriptions } from '../services/subscriptionDetector';
import { analyzeSubscriptions } from '../services/subscriptionAnalyzer';
import { getAISavingsSuggestions } from '../services/geminiSubscriptionService';

/* ── Animation preset ───────────────────────────────────────────── */
const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (d = 0) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.5, delay: d, ease: [0.4, 0, 0.2, 1] },
  }),
};

/* ── Chart colors ───────────────────────────────────────────────── */
const PIE_COLORS = ['#4F8EF7', '#22C55E', '#F59E0B', '#8B5CF6', '#EF4444', '#94a3b8', '#ec4899', '#06b6d4'];

/* ── Category filter options ────────────────────────────────────── */
const CATEGORY_FILTERS = [
  { key: 'all',          label: 'All'          },
  { key: 'Streaming',    label: 'Streaming'    },
  { key: 'Music',        label: 'Music'        },
  { key: 'Software',     label: 'Software'     },
  { key: 'Gaming',       label: 'Gaming'       },
  { key: 'Productivity', label: 'Productivity' },
  { key: 'AI Tools',     label: 'AI Tools'     },
  { key: 'Cloud',        label: 'Cloud'        },
  { key: 'Other',        label: 'Other'        },
];

/* ── Status badge config ────────────────────────────────────────── */
const STATUS_CFG = {
  'active':             { variant: 'green',  label: 'Active',             dot: '#22C55E' },
  'possible-duplicate': { variant: 'purple', label: 'Possible Duplicate', dot: '#8B5CF6' },
  'unknown':            { variant: 'gray',   label: 'Unknown',            dot: '#94a3b8' },
};

/* ── Error display config ───────────────────────────────────────── */
const ERROR_MESSAGES = {
  INVALID_FILE:       { title: 'Unsupported File',      body: 'Please upload a PDF bank statement.' },
  PASSWORD_PROTECTED: { title: 'Password Protected',    body: 'Unlock the PDF before uploading.' },
  EMPTY_PDF:          { title: 'No Text Found',         body: 'This PDF may be image-based. Export a text PDF from your bank.' },
  EXTRACTION_FAILED:  { title: 'Could Not Read File',   body: 'The PDF could not be parsed. Try another file.' },
  NO_SUBSCRIPTIONS:   { title: 'No Subscriptions Found',body: 'No recurring subscription payments were detected in this statement.' },
  default:            { title: 'Something Went Wrong',  body: 'Please try again or use the demo data.' },
};

/* ═══════════════════════════════════════════════════════════════
   SUB-COMPONENTS
═══════════════════════════════════════════════════════════════ */

/* ── Custom tooltip for Recharts ────────────────────────────────── */
function CustomPieTip({ active, payload }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl px-3 py-2 text-xs" style={{ background: '#0d1526', border: '1px solid #1a2840' }}>
      <p className="text-white font-bold">{payload[0].name}</p>
      <p className="text-[#4F8EF7]">${payload[0].value?.toFixed(2)}/mo</p>
    </div>
  );
}

/* ── Error card ─────────────────────────────────────────────────── */
function ErrorCard({ error, onRetry }) {
  const cfg = ERROR_MESSAGES[error?.code] ?? ERROR_MESSAGES.default;
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-md mx-auto text-center"
    >
      <div
        className="rounded-2xl p-10"
        style={{ background: 'linear-gradient(135deg, #111827, #0d1526)', border: '1px solid rgba(239,68,68,0.2)' }}
      >
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6"
          style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}
        >
          <XCircle size={28} className="text-[#EF4444]" />
        </div>
        <h3 className="text-white font-bold text-lg mb-2">{cfg.title}</h3>
        <p className="text-[#374151] text-sm mb-6">{cfg.body}</p>
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={onRetry}
          className="px-6 py-3 rounded-xl font-semibold text-sm text-white"
          style={{ background: 'linear-gradient(90deg, #4F8EF7, #3570d4)', boxShadow: '0 0 20px rgba(79,142,247,0.25)' }}
        >
          Try Again
        </motion.button>
      </div>
    </motion.div>
  );
}

/* ── Scan progress overlay ──────────────────────────────────────── */
function ScanOverlay({ steps, currentStep, progress }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.97 }}
      className="max-w-md mx-auto"
    >
      <div
        className="relative rounded-2xl p-10 text-center overflow-hidden inset-highlight"
        style={{ background: 'linear-gradient(135deg, #111827, #0d1526)', border: '1px solid #1a2840' }}
      >
        <motion.div
          animate={{ scale: [1, 1.08, 1] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6"
          style={{ background: 'rgba(79,142,247,0.12)', border: '1px solid rgba(79,142,247,0.2)' }}
        >
          <Zap size={28} className="text-[#4F8EF7]" />
        </motion.div>

        <h3 className="text-white font-bold text-lg mb-2">Scanning Statement</h3>
        <p className="text-[#374151] text-sm mb-8">Analyzing your transactions with AI...</p>

        {/* Progress bar */}
        <div className="h-2 rounded-full overflow-hidden mb-4" style={{ background: 'rgba(26,40,64,0.8)' }}>
          <motion.div
            className="h-full rounded-full"
            style={{
              background: 'linear-gradient(90deg, #4F8EF7, #8B5CF6)',
              boxShadow: '0 0 12px rgba(79,142,247,0.5)',
            }}
            animate={{ width: `${progress}%` }}
            transition={{ ease: 'linear', duration: 0.15 }}
          />
        </div>

        <div className="flex justify-between text-xs mb-6">
          <span className="text-[#374151]">Analyzing...</span>
          <span className="text-[#4F8EF7] font-bold tabular-nums">{Math.round(progress)}%</span>
        </div>

        {/* Step log */}
        <div className="space-y-2 text-left">
          {steps.slice(0, currentStep + 1).map((step, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-2 text-xs"
            >
              {i < currentStep ? (
                <CheckCircle size={13} className="text-[#22C55E] shrink-0" />
              ) : (
                <Loader2 size={13} className="text-[#4F8EF7] shrink-0 animate-spin" />
              )}
              <span className={i === currentStep ? 'text-[#94a3b8]' : 'text-[#374151]'}>{step}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

/* ── Upload drop zone ───────────────────────────────────────────── */
function UploadZone({ onFile, onDemo }) {
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef(null);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) onFile(file);
  }, [onFile]);

  const handleChange = useCallback((e) => {
    const file = e.target.files?.[0];
    if (file) onFile(file);
    e.target.value = '';
  }, [onFile]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="max-w-lg mx-auto"
    >
      {/* Drop zone */}
      <motion.div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileRef.current?.click()}
        animate={dragging ? { scale: 1.02 } : { scale: 1 }}
        className="relative cursor-pointer group rounded-2xl overflow-hidden"
        style={{
          border: `2px dashed ${dragging ? '#4F8EF7' : '#1a2840'}`,
          background: dragging ? 'rgba(79,142,247,0.05)' : 'rgba(8,15,28,0.8)',
          transition: 'border-color 0.2s, background 0.2s',
        }}
      >
        <div className="py-16 px-8 text-center">
          <motion.div
            animate={dragging ? { y: -4, scale: 1.1 } : { y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 300 }}
            className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6"
            style={{
              background: dragging ? 'rgba(79,142,247,0.15)' : 'rgba(79,142,247,0.08)',
              border: `1px solid ${dragging ? 'rgba(79,142,247,0.35)' : 'rgba(79,142,247,0.15)'}`,
            }}
          >
            <CloudUpload size={28} className="text-[#4F8EF7]" />
          </motion.div>

          <h3 className="text-white font-semibold text-base mb-2">
            {dragging ? 'Drop to analyze' : 'Upload Bank Statement'}
          </h3>
          <p className="text-[#374151] text-sm mb-6">
            Drag & drop a PDF — or click to browse
          </p>

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={(e) => { e.stopPropagation(); fileRef.current?.click(); }}
            className="px-7 py-3 rounded-xl font-semibold text-sm text-white
              shadow-lg shadow-[#4F8EF7]/25 hover:shadow-xl hover:shadow-[#4F8EF7]/35
              transition-all duration-200"
            style={{ background: 'linear-gradient(90deg, #4F8EF7, #3570d4)' }}
          >
            Choose PDF File
          </motion.button>

          <input
            ref={fileRef}
            type="file"
            accept=".pdf"
            onChange={handleChange}
            className="hidden"
            aria-label="Upload bank statement PDF"
          />
        </div>

        {/* Glow decoration */}
        <div className="absolute top-3 right-3 opacity-20">
          <div className="w-16 h-16 rounded-full bg-[#4F8EF7] blur-2xl" />
        </div>
      </motion.div>

      {/* Format hint */}
      <div className="flex items-center justify-center gap-4 mt-4">
        {['PDF'].map((fmt) => (
          <span key={fmt} className="text-[10px] font-bold px-2 py-1 rounded text-[#374151]"
            style={{ background: 'rgba(26,40,64,0.5)' }}>
            {fmt}
          </span>
        ))}
        <span className="text-xs text-[#374151]">·</span>
        <span className="text-xs text-[#374151]">Bank-level encryption</span>
      </div>

      {/* Demo shortcut */}
      <div className="text-center mt-6">
        <span className="text-[#374151] text-sm">Don't have a statement? </span>
        <button
          id="use-demo-data-btn"
          onClick={onDemo}
          className="text-[#4F8EF7] hover:text-[#6ba3f9] text-sm font-semibold transition-colors"
        >
          Use demo data →
        </button>
      </div>
    </motion.div>
  );
}

/* ── Individual subscription card ───────────────────────────────── */
function SubCard({ sub, onDismiss }) {
  const cfg = STATUS_CFG[sub.status] ?? STATUS_CFG.unknown;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20, height: 0 }}
      whileHover={{ y: -2 }}
      className="rounded-xl overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, #111827, #0d1526)',
        border: '1px solid #1a2840',
        borderLeft: `3px solid ${sub.color ?? cfg.dot}`,
      }}
    >
      <div className="p-4">
        <div className="flex items-center gap-4">
          {/* Icon */}
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center text-lg font-bold shrink-0"
            style={{ background: `${sub.color ?? cfg.dot}14`, border: `1px solid ${sub.color ?? cfg.dot}25` }}
          >
            {sub.icon ?? sub.name[0]}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5 flex-wrap">
              <span className="text-white font-semibold text-sm">{sub.name}</span>
              <Badge variant={cfg.variant} size="sm">{cfg.label}</Badge>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-[#374151] text-xs">{sub.category}</span>
              <span className="text-[#374151] text-xs">·</span>
              <span className="text-[#374151] text-xs">{sub.billingFrequency ?? 'Monthly'}</span>
            </div>
          </div>

          {/* Price */}
          <div className="text-right shrink-0">
            <div className="text-white font-bold">${sub.monthlyPrice?.toFixed(2)}/mo</div>
            <div className="text-[#374151] text-xs">${sub.annualCost?.toFixed(0)}/yr</div>
          </div>

          {/* Dismiss button for duplicates */}
          {sub.status === 'possible-duplicate' && (
            <motion.button
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.93 }}
              onClick={() => onDismiss(sub.id)}
              className="shrink-0 p-2 rounded-lg transition-colors"
              style={{ background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.15)' }}
              title="Dismiss duplicate"
            >
              <Trash2 size={14} className="text-[#8B5CF6]" />
            </motion.button>
          )}
        </div>
      </div>
    </motion.div>
  );
}

/* ── AI Savings Suggestions card ────────────────────────────────── */
function AISavingsCard({ aiSuggestions, isLoading, error }) {
  if (isLoading) {
    return (
      <div
        className="rounded-2xl overflow-hidden inset-highlight"
        style={{ background: 'linear-gradient(135deg, #111827, #0d1526)', border: '1px solid rgba(139,92,246,0.2)' }}
      >
        <div className="flex items-center gap-3 px-6 py-4 border-b border-[#1a2840]">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.2)' }}>
            <Brain size={15} className="text-[#8B5CF6]" />
          </div>
          <span className="text-white font-semibold">AI Savings Suggestions</span>
          <Loader2 size={14} className="text-[#8B5CF6] animate-spin ml-auto" />
        </div>
        <div className="p-6 space-y-3">
          {[70, 85, 60].map((w, i) => (
            <div key={i} className="h-16 rounded-xl animate-pulse" style={{ background: 'rgba(139,92,246,0.06)', width: `${w}%` }} />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div
        className="rounded-2xl p-6 text-center inset-highlight"
        style={{ background: 'linear-gradient(135deg, #111827, #0d1526)', border: '1px solid #1a2840' }}
      >
        <Brain size={24} className="text-[#374151] mx-auto mb-3" />
        <p className="text-white font-semibold text-sm mb-1">AI Suggestions Unavailable</p>
        <p className="text-[#374151] text-xs">{error}</p>
      </div>
    );
  }

  if (!aiSuggestions?.suggestions?.length) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="rounded-2xl overflow-hidden inset-highlight"
      style={{ background: 'linear-gradient(135deg, #111827, #0d1526)', border: '1px solid rgba(139,92,246,0.2)', boxShadow: '0 0 40px rgba(139,92,246,0.05)' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-[#1a2840]">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.2)' }}>
            <Brain size={15} className="text-[#8B5CF6]" />
          </div>
          <span className="text-white font-semibold">AI Savings Suggestions</span>
        </div>
        <Badge variant="purple" icon={<Zap size={10} />}>Gemini AI</Badge>
      </div>

      {/* Savings hero */}
      <div className="px-6 py-5 border-b border-[#1a2840]"
        style={{ background: 'rgba(139,92,246,0.04)' }}>
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <p className="text-[#374151] text-xs font-semibold uppercase tracking-wider mb-1">Estimated Annual Savings</p>
            <div className="text-3xl font-black text-[#8B5CF6] tabular-nums">
              ${aiSuggestions.estimatedYearlySavings?.toFixed(0) ?? '0'}
            </div>
          </div>
          <div className="max-w-xs">
            <p className="text-[#64748b] text-sm leading-relaxed">{aiSuggestions.savingsSummary}</p>
          </div>
        </div>
      </div>

      {/* Suggestion rows */}
      <div className="p-6 space-y-4">
        <p className="text-[10px] font-bold text-[#374151] uppercase tracking-wider">Top subscriptions to review</p>
        {aiSuggestions.suggestions.slice(0, 3).map((s, i) => (
          <motion.div
            key={s.name}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.08 }}
            className="flex items-start gap-4 p-4 rounded-xl"
            style={{ background: 'rgba(8,15,28,0.6)', border: '1px solid #1a2840' }}
          >
            <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-sm font-bold"
              style={{ background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.2)', color: '#8B5CF6' }}>
              {i + 1}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <span className="text-white font-semibold text-sm">{s.name}</span>
                <Badge variant="green">Save ${s.monthlySaving?.toFixed(2)}/mo</Badge>
              </div>
              <p className="text-[#64748b] text-xs leading-relaxed mb-2">{s.reason}</p>
              <div className="flex items-start gap-1.5">
                <ArrowUpRight size={11} className="text-[#22C55E] mt-0.5 shrink-0" />
                <p className="text-xs text-[#22C55E]">{s.alternative}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   MAIN PAGE
═══════════════════════════════════════════════════════════════ */
const SCAN_STEPS = [
  'Reading PDF structure...',
  'Extracting transactions...',
  'Detecting subscriptions...',
  'Computing analytics...',
  'Requesting AI suggestions...',
  'Analysis complete ✓',
];

export default function SubscriptionPage() {
  /* ── Phase state ─────────────────────────────────────────────── */
  const [phase, setPhase] = useState('upload');   // 'upload' | 'scanning' | 'results'
  const [scanStep, setScanStep] = useState(0);
  const [scanProgress, setScanProgress] = useState(0);

  /* ── Data state ──────────────────────────────────────────────── */
  const [analysis, setAnalysis] = useState(null);
  const [aiSuggestions, setAiSuggestions] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState(null);
  const [uploadError, setUploadError] = useState(null);

  /* ── UI state ────────────────────────────────────────────────── */
  const [subs, setSubs] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  /* ── Derived filtered list ───────────────────────────────────── */
  const filteredSubs = useMemo(() => {
    return subs.filter((s) => {
      const matchesCategory = categoryFilter === 'all' || s.category === categoryFilter;
      const matchesSearch = !searchQuery ||
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.category.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [subs, searchQuery, categoryFilter]);

  /* ── Summary stats from live analysis or loaded subs ─────────── */
  const summary = analysis?.summary ?? {
    totalMonthly: subs.reduce((a, s) => a + (s.monthlyPrice ?? 0), 0),
    totalAnnual: 0,
    activeCount: subs.filter((s) => s.status === 'active').length,
    duplicateCount: subs.filter((s) => s.status === 'possible-duplicate').length,
    potentialSavings: subs.filter((s) => s.status === 'possible-duplicate').reduce((a, s) => a + (s.monthlyPrice ?? 0) * 12, 0),
  };

  const savingsScore = Math.min(
    Math.round(summary.potentialSavings / Math.max(summary.totalAnnual, 1) * 100),
    100
  );

  /* ── Dismiss a subscription from the list ────────────────────── */
  const dismissSub = useCallback((id) => {
    setSubs((prev) => prev.filter((s) => s.id !== id));
  }, []);

  /* ── Reset ───────────────────────────────────────────────────── */
  const reset = useCallback(() => {
    setPhase('upload');
    setAnalysis(null);
    setAiSuggestions(null);
    setAiError(null);
    setUploadError(null);
    setSubs([]);
    setSearchQuery('');
    setCategoryFilter('all');
    setScanStep(0);
    setScanProgress(0);
  }, []);

  /* ── Load demo data instantly ────────────────────────────────── */
  const loadDemo = useCallback(() => {
    setUploadError(null);
    setAnalysis(demoSubscriptionAnalysis);
    setSubs(demoSubscriptionAnalysis.subscriptions);
    setAiSuggestions(demoAISuggestions);
    setAiLoading(false);
    setAiError(null);
    setPhase('results');
  }, []);

  /* ── Real PDF processing ──────────────────────────────────────── */
  const processFile = useCallback(async (file) => {
    setUploadError(null);
    setPhase('scanning');
    setScanStep(0);
    setScanProgress(5);

    try {
      // Step 1 — Extract text
      setScanStep(0);
      setScanProgress(15);
      const rawText = await extractPdfText(file);

      // Step 2 — Parse transactions
      setScanStep(1);
      setScanProgress(35);
      await new Promise((r) => setTimeout(r, 200)); // brief visual pause

      // Step 3 — Detect subscriptions
      setScanStep(2);
      setScanProgress(55);
      const detected = detectSubscriptions(rawText);

      if (detected.length === 0) {
        const err = new Error('No subscriptions detected');
        err.code = 'NO_SUBSCRIPTIONS';
        throw err;
      }

      // Step 4 — Analyze
      setScanStep(3);
      setScanProgress(72);
      const result = analyzeSubscriptions(detected);
      setAnalysis(result);
      setSubs(result.subscriptions);

      // Step 5 — Gemini AI suggestions
      setScanStep(4);
      setScanProgress(88);
      setAiLoading(true);
      setPhase('results');

      try {
        const suggestions = await getAISavingsSuggestions(result.subscriptions);
        setAiSuggestions(suggestions);
      } catch (aiErr) {
        setAiError(aiErr.message.replace('[MoneyLens] ', ''));
      } finally {
        setAiLoading(false);
      }

      setScanStep(5);
      setScanProgress(100);

    } catch (err) {
      setUploadError(err);
      setPhase('error');
    }
  }, []);

  /* ── JSX ───────────────────────────────────────────────────────── */
  return (
    <div className="min-h-screen bg-[#080f1c]">

      {/* Page header */}
      <div className="pt-[60px] pb-1">
        <div className="max-w-5xl mx-auto px-5 sm:px-6 py-10">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <div className="inline-flex items-center gap-2 mb-4 px-3.5 py-1.5 rounded-full"
              style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.15)' }}>
              <TrendingDown size={14} className="text-[#EF4444]" />
              <span className="text-[#EF4444] text-xs font-semibold">Subscription Leak Detector</span>
            </div>
            <h1 className="text-headline text-white mb-4">Find Your Money Leaks</h1>
            <p className="text-[#374151] max-w-md mx-auto text-[15px] leading-relaxed">
              Upload your bank statement PDF. Our AI identifies every subscription,
              detects duplicates, and shows exactly how much you could save.
            </p>
          </motion.div>

          {/* ── Phase panels ── */}
          <AnimatePresence mode="wait">
            {phase === 'upload' && (
              <motion.div key="upload" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <UploadZone onFile={processFile} onDemo={loadDemo} />
              </motion.div>
            )}

            {phase === 'scanning' && (
              <motion.div key="scanning" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <ScanOverlay steps={SCAN_STEPS} currentStep={scanStep} progress={scanProgress} />
              </motion.div>
            )}

            {phase === 'error' && (
              <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <ErrorCard error={uploadError} onRetry={reset} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* ── Results ── */}
      <AnimatePresence>
        {phase === 'results' && analysis && (
          <motion.div
            key="results"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-5xl mx-auto px-5 sm:px-6 pb-20"
          >
            {/* ── Savings hero card ── */}
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="relative rounded-2xl overflow-hidden mb-8 py-12 px-8 inset-highlight noise-overlay text-center"
              style={{
                background: 'linear-gradient(135deg, #111827, #0d1526)',
                border: '1px solid rgba(239,68,68,0.18)',
                boxShadow: '0 0 80px rgba(239,68,68,0.07)',
              }}
            >
              <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#EF4444]/60 to-transparent" />
              <div className="flex flex-col lg:flex-row items-center justify-center gap-10">
                <ScoreRing
                  score={savingsScore}
                  size={150}
                  strokeWidth={11}
                  color="#EF4444"
                  label="waste"
                  id="savings-ring"
                  pulseGlow
                  animated
                />
                <div className="space-y-1 text-center lg:text-left">
                  <p className="text-[#374151] text-sm font-medium uppercase tracking-wider">Potential Annual Savings</p>
                  <div className="text-5xl font-black text-[#EF4444] tabular-nums">
                    $<AnimatedCounter to={summary.potentialSavings} suffix="" duration={1800} />
                  </div>
                  <p className="text-[#64748b] text-sm">
                    Across {summary.duplicateCount} duplicate subscription{summary.duplicateCount !== 1 ? 's' : ''}
                  </p>
                </div>
              </div>
            </motion.div>

            {/* ── Stat row ── */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
              {[
                { label: 'Monthly Spend',    to: summary.totalMonthly,   prefix: '$', color: '#F1F5F9', suffix: '/mo' },
                { label: 'Annual Spend',     to: summary.totalAnnual,    prefix: '$', color: '#F59E0B', suffix: '/yr' },
                { label: 'Subscriptions',    to: subs.length,            prefix: '',  color: '#4F8EF7', suffix: ''    },
                { label: 'Possible Savings', to: summary.potentialSavings, prefix: '$', color: '#22C55E', suffix: '/yr' },
              ].map(({ label, to, prefix, color, suffix }, i) => (
                <motion.div
                  key={label}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + i * 0.07 }}
                  className="rounded-xl p-5 text-center inset-highlight"
                  style={{ background: 'linear-gradient(135deg, #111827, #0d1526)', border: '1px solid #1a2840' }}
                >
                  <div className="text-xl font-black mb-0.5 tabular-nums" style={{ color }}>
                    <AnimatedCounter to={to} prefix={prefix} suffix={suffix} duration={1800} />
                  </div>
                  <div className="text-[#374151] text-xs">{label}</div>
                </motion.div>
              ))}
            </div>

            {/* ── Charts row ── */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
              {/* Category pie */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="rounded-2xl p-6 inset-highlight"
                style={{ background: 'linear-gradient(135deg, #111827, #0d1526)', border: '1px solid #1a2840' }}
              >
                <h3 className="text-white font-semibold text-[15px] mb-5">Category Breakdown</h3>
                <div style={{ height: 200 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={analysis.categoryBreakdown}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        strokeWidth={0}
                      >
                        {analysis.categoryBreakdown.map((entry, i) => (
                          <Cell key={i} fill={entry.color ?? PIE_COLORS[i % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomPieTip />} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {analysis.categoryBreakdown.map((entry, i) => (
                    <span key={entry.name} className="flex items-center gap-1.5 text-xs text-[#64748b]">
                      <span className="w-2 h-2 rounded-full shrink-0"
                        style={{ background: entry.color ?? PIE_COLORS[i % PIE_COLORS.length] }} />
                      {entry.name}
                    </span>
                  ))}
                </div>
              </motion.div>

              {/* Monthly trend bar chart */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
                className="rounded-2xl p-6 inset-highlight"
                style={{ background: 'linear-gradient(135deg, #111827, #0d1526)', border: '1px solid #1a2840' }}
              >
                <h3 className="text-white font-semibold text-[15px] mb-5">Monthly Spend Trend</h3>
                <div style={{ height: 200 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analysis.monthlyTrend} margin={{ top: 4, right: 4, left: -28, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="2 4" stroke="rgba(26,40,64,0.6)" vertical={false} />
                      <XAxis dataKey="month" tick={{ fill: '#374151', fontSize: 10 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: '#374151', fontSize: 10 }} axisLine={false} tickLine={false} />
                      <Tooltip
                        cursor={{ fill: 'rgba(79,142,247,0.04)' }}
                        contentStyle={{ background: '#0d1526', border: '1px solid #1a2840', borderRadius: 12, fontSize: 12 }}
                        labelStyle={{ color: '#64748b' }}
                        itemStyle={{ color: '#4F8EF7' }}
                      />
                      <Bar dataKey="spent" fill="url(#barGrad)" radius={[4, 4, 0, 0]}>
                        <defs>
                          <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#4F8EF7" />
                            <stop offset="100%" stopColor="#3570d4" stopOpacity={0.7} />
                          </linearGradient>
                        </defs>
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>
            </div>

            {/* ── AI Savings Suggestions ── */}
            <div className="mb-8">
              <AISavingsCard aiSuggestions={aiSuggestions} isLoading={aiLoading} error={aiError} />
            </div>

            {/* ── Subscription list ── */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="rounded-2xl overflow-hidden inset-highlight"
              style={{ background: 'linear-gradient(135deg, #111827, #0d1526)', border: '1px solid #1a2840' }}
            >
              {/* Header with search + filters */}
              <div className="px-6 py-4 border-b border-[#1a2840]">
                <div className="flex items-center justify-between gap-4 flex-wrap mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                      style={{ background: 'rgba(79,142,247,0.1)', border: '1px solid rgba(79,142,247,0.15)' }}>
                      <CreditCard size={15} className="text-[#4F8EF7]" />
                    </div>
                    <span className="text-white font-semibold">All Subscriptions</span>
                    <span className="text-[#374151] text-sm">({filteredSubs.length})</span>
                  </div>

                  {/* Search */}
                  <div
                    className="flex items-center gap-2 px-3 py-2 rounded-lg flex-1 sm:flex-none sm:w-52"
                    style={{ background: 'rgba(8,15,28,0.8)', border: '1px solid #1a2840' }}
                  >
                    <Search size={13} className="text-[#374151] shrink-0" />
                    <input
                      type="text"
                      placeholder="Search subscriptions..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="bg-transparent text-white text-xs placeholder-[#374151] outline-none flex-1 min-w-0"
                      aria-label="Search subscriptions"
                    />
                  </div>
                </div>

                {/* Category filter chips */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  {CATEGORY_FILTERS.map(({ key, label }) => {
                    const count = key === 'all' ? subs.length : subs.filter((s) => s.category === key).length;
                    if (key !== 'all' && count === 0) return null;
                    return (
                      <button
                        key={key}
                        onClick={() => setCategoryFilter(key)}
                        className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150"
                        style={{
                          background: categoryFilter === key ? 'rgba(79,142,247,0.12)' : 'transparent',
                          border: `1px solid ${categoryFilter === key ? 'rgba(79,142,247,0.2)' : 'transparent'}`,
                          color: categoryFilter === key ? '#4F8EF7' : '#374151',
                        }}
                      >
                        {label} {key !== 'all' && <span className="opacity-60">({count})</span>}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Cards */}
              <div className="p-4 space-y-3">
                <AnimatePresence>
                  {filteredSubs.map((sub) => (
                    <SubCard key={sub.id} sub={sub} onDismiss={dismissSub} />
                  ))}
                </AnimatePresence>

                {filteredSubs.length === 0 && (
                  <div className="py-16 text-center">
                    <div className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-4"
                      style={{ background: 'rgba(79,142,247,0.08)', border: '1px solid rgba(79,142,247,0.12)' }}>
                      <CheckCircle size={22} className="text-[#22C55E]" />
                    </div>
                    <p className="text-white font-semibold mb-1">No results</p>
                    <p className="text-[#374151] text-sm">No subscriptions match your current filter.</p>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div
                className="px-6 py-4 border-t border-[#1a2840] flex items-center justify-between flex-wrap gap-3"
                style={{ background: 'rgba(8,15,28,0.5)' }}
              >
                <div className="text-sm text-[#374151]">
                  Possible savings:{' '}
                  <span className="text-[#22C55E] font-bold">${summary.potentialSavings?.toFixed(0)}/year</span>
                </div>
                <button
                  id="reset-sub-btn"
                  onClick={reset}
                  className="flex items-center gap-1.5 text-xs text-[#374151] hover:text-[#64748b] transition-colors font-medium"
                >
                  <RefreshCw size={12} />
                  Upload New Statement
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Footer />
    </div>
  );
}
