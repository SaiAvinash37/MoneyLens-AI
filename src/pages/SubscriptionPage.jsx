// Subscription Leak Tracker v2 — Premium drag-and-drop styled upload, animated scan
import { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload, TrendingDown, AlertTriangle, CheckCircle, XCircle,
  DollarSign, CreditCard, Repeat, Zap, Filter,
  Clock, ArrowRight, Trash2, CloudUpload, Loader2,
  ChevronRight, RefreshCw
} from 'lucide-react';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from 'recharts';

import { subscriptionData } from '../data/demoData';
import Badge from '../components/Badge';
import ScoreRing from '../components/ScoreRing';
import AnimatedCounter from '../components/AnimatedCounter';
import Footer from '../components/Footer';

/* ── Status config ──────────────────────────────────────────────── */
const STATUS = {
  active:    { variant: 'green',  label: 'Active',     dot: '#22C55E' },
  'low-use': { variant: 'orange', label: 'Low Use',    dot: '#F59E0B' },
  unused:    { variant: 'red',    label: 'Unused',     dot: '#EF4444' },
  duplicate: { variant: 'purple', label: 'Duplicate',  dot: '#8B5CF6' },
};

/* ── Scan progress component ────────────────────────────────────── */
function ScanOverlay({ onComplete }) {
  const [progress, setProgress] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);
  const STEPS = [
    'Parsing statement structure...',
    'Identifying recurring charges...',
    'Detecting duplicates...',
    'Calculating annual spend...',
    'Analysis complete ✓',
  ];

  useEffect(() => {
    const pInterval = setInterval(() => {
      setProgress(p => {
        if (p >= 100) { clearInterval(pInterval); setTimeout(onComplete, 500); return 100; }
        return p + 1.8;
      });
    }, 35);
    const sInterval = setInterval(() => setStepIdx(s => Math.min(s + 1, STEPS.length - 1)), 400);
    return () => { clearInterval(pInterval); clearInterval(sInterval); };
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.97 }}
      className="max-w-md mx-auto"
    >
      <div
        className="relative rounded-2xl p-10 text-center scan-animation overflow-hidden inset-highlight"
        style={{ background: 'linear-gradient(135deg, #111827, #0d1526)', border: '1px solid #1a2840' }}
      >
        {/* Animated icon */}
        <motion.div
          animate={{ scale: [1, 1.08, 1] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6"
          style={{ background: 'rgba(79,142,247,0.12)', border: '1px solid rgba(79,142,247,0.2)' }}
        >
          <Zap size={28} className="text-[#4F8EF7]" />
        </motion.div>

        <h3 className="text-white font-bold text-lg mb-2">Scanning Statement</h3>
        <p className="text-[#374151] text-sm mb-8">Our AI is analyzing your transactions...</p>

        {/* Progress bar */}
        <div className="h-2 rounded-full overflow-hidden mb-4" style={{ background: 'rgba(26,40,64,0.8)' }}>
          <motion.div
            className="h-full rounded-full"
            style={{
              background: 'linear-gradient(90deg, #4F8EF7, #8B5CF6)',
              boxShadow: '0 0 12px rgba(79,142,247,0.5)',
            }}
            animate={{ width: `${progress}%` }}
            transition={{ ease: 'linear' }}
          />
        </div>

        <div className="flex justify-between text-xs mb-6">
          <span className="text-[#374151]">Analyzing...</span>
          <span className="text-[#4F8EF7] font-bold tabular-nums">{Math.round(progress)}%</span>
        </div>

        {/* Step log */}
        <div className="space-y-2 text-left">
          {STEPS.slice(0, stepIdx + 1).map((s, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-2 text-xs"
            >
              {i < stepIdx ? (
                <CheckCircle size={13} className="text-[#22C55E] shrink-0" />
              ) : (
                <Loader2 size={13} className="text-[#4F8EF7] shrink-0 animate-spin" />
              )}
              <span className={i === stepIdx ? 'text-[#94a3b8]' : 'text-[#374151]'}>{s}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

/* ── Upload Drop Zone ───────────────────────────────────────────── */
function UploadZone({ onUpload }) {
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef(null);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    onUpload();
  }, [onUpload]);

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
            Drag & drop a PDF or CSV — or click to browse
          </p>

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={(e) => { e.stopPropagation(); fileRef.current?.click(); }}
            className="px-7 py-3 rounded-xl font-semibold text-sm
              bg-gradient-to-r from-[#4F8EF7] to-[#3570d4]
              text-white shadow-lg shadow-[#4F8EF7]/25
              hover:shadow-xl hover:shadow-[#4F8EF7]/35
              transition-all duration-200"
          >
            Choose File
          </motion.button>

          <input ref={fileRef} type="file" accept=".pdf,.csv" onChange={onUpload} className="hidden" aria-label="Upload statement" />
        </div>

        {/* Corner decoration */}
        <div className="absolute top-3 right-3 opacity-20">
          <div className="w-16 h-16 rounded-full bg-[#4F8EF7] blur-2xl" />
        </div>
      </motion.div>

      {/* Supported formats */}
      <div className="flex items-center justify-center gap-4 mt-4">
        {['PDF', 'CSV', 'XLSX'].map((fmt) => (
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
          onClick={onUpload}
          className="text-[#4F8EF7] hover:text-[#6ba3f9] text-sm font-semibold transition-colors"
        >
          Use demo data →
        </button>
      </div>
    </motion.div>
  );
}

/* ── Subscription row card ──────────────────────────────────────── */
function SubCard({ sub, onCancel }) {
  const s = STATUS[sub.status] || STATUS.active;
  const usageWidth = sub.usagePercentage || 0;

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
        border: `1px solid #1a2840`,
        borderLeft: `3px solid ${s.dot}`,
      }}
    >
      <div className="p-4">
        <div className="flex items-center gap-4">
          {/* Logo */}
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center text-lg font-bold shrink-0"
            style={{ background: `${s.dot}14`, border: `1px solid ${s.dot}25`, color: s.dot }}
          >
            {sub.name[0]}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <span className="text-white font-semibold text-sm">{sub.name}</span>
              <Badge variant={s.variant} size="sm">{s.label}</Badge>
              {sub.isDuplicate && <Badge variant="purple" size="sm">Duplicate</Badge>}
            </div>
            <div className="flex items-center gap-3">
              <span className="text-[#374151] text-xs">{sub.category}</span>
              {sub.status === 'unused' || sub.status === 'low-use' ? (
                <span className="text-xs text-[#F59E0B]">
                  Last used: {sub.lastUsed}
                </span>
              ) : null}
            </div>
          </div>

          {/* Price */}
          <div className="text-right shrink-0">
            <div className="text-white font-bold">${sub.amount}/mo</div>
            <div className="text-[#374151] text-xs">${(sub.amount * 12).toFixed(0)}/yr</div>
          </div>

          {/* Cancel button — only for suspicious */}
          {(sub.status === 'unused' || sub.status === 'duplicate' || sub.status === 'low-use') && (
            <motion.button
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.93 }}
              onClick={() => onCancel(sub.id)}
              className="shrink-0 p-2 rounded-lg transition-colors duration-200"
              style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.15)' }}
              title="Remove from tracker"
            >
              <Trash2 size={14} className="text-[#EF4444]" />
            </motion.button>
          )}
        </div>

        {/* Usage bar */}
        <div className="mt-3">
          <div className="flex justify-between mb-1.5 text-[10px]">
            <span className="text-[#374151]">Usage</span>
            <span style={{ color: s.dot }} className="font-semibold">{usageWidth}%</span>
          </div>
          <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(26,40,64,0.8)' }}>
            <motion.div
              className="h-full rounded-full"
              style={{ background: s.dot, boxShadow: `0 0 8px ${s.dot}60` }}
              initial={{ width: 0 }}
              animate={{ width: `${usageWidth}%` }}
              transition={{ duration: 1, ease: [0.4, 0, 0.2, 1], delay: 0.2 }}
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/* ── Main page ──────────────────────────────────────────────────── */
export default function SubscriptionPage() {
  const [phase, setPhase] = useState('upload'); // 'upload' | 'scanning' | 'results'
  const [subs, setSubs] = useState(subscriptionData.subscriptions);
  const [filter, setFilter] = useState('all');

  const handleUpload = () => setPhase('scanning');
  const handleScanComplete = () => setPhase('results');

  const cancelSub = (id) => setSubs(prev => prev.filter(s => s.id !== id));

  const filtered = filter === 'all' ? subs : subs.filter(s => s.status === filter);

  const totalMonthly = subs.reduce((acc, s) => acc + s.amount, 0);
  const totalYearly = totalMonthly * 12;
  const unusedCount = subs.filter(s => s.status === 'unused' || s.status === 'low-use').length;
  const duplicateCount = subs.filter(s => s.isDuplicate).length;
  const potentialSavings = subs
    .filter(s => s.status === 'unused' || s.status === 'low-use' || s.isDuplicate)
    .reduce((acc, s) => acc + s.amount, 0) * 12;

  const savingsScore = Math.min(Math.round((potentialSavings / totalYearly) * 100), 100);

  const PIE_COLORS = ['#4F8EF7', '#22C55E', '#F59E0B', '#8B5CF6', '#EF4444'];
  const CustomPieTip = ({ active, payload }) =>
    active && payload?.length ? (
      <div className="rounded-xl px-3 py-2 text-xs" style={{ background: '#0d1526', border: '1px solid #1a2840' }}>
        <p className="text-white font-bold">{payload[0].name}</p>
        <p className="text-[#4F8EF7]">${payload[0].value}/mo</p>
      </div>
    ) : null;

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
              <span className="text-[#EF4444] text-xs font-semibold">Subscription Leak Tracker</span>
            </div>
            <h1 className="text-headline text-white mb-4">
              Find Your Money Leaks
            </h1>
            <p className="text-[#374151] max-w-md mx-auto text-[15px] leading-relaxed">
              Upload your bank statement. Our AI identifies every subscription,
              flags unused ones, and calculates exactly how much you're wasting.
            </p>
          </motion.div>

          {/* ── Phases ── */}
          <AnimatePresence mode="wait">
            {phase === 'upload' && (
              <motion.div key="upload" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <UploadZone onUpload={handleUpload} />
              </motion.div>
            )}
            {phase === 'scanning' && (
              <motion.div key="scanning" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <ScanOverlay onComplete={handleScanComplete} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* ── Results ── */}
      <AnimatePresence>
        {phase === 'results' && (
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
              {/* Top bar */}
              <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#EF4444]/60 to-transparent" />

              <div className="flex flex-col lg:flex-row items-center justify-center gap-10">
                {/* Ring */}
                <ScoreRing
                  score={savingsScore}
                  size={150}
                  strokeWidth={11}
                  color="#EF4444"
                  label="leak"
                  id="savings-ring"
                  pulseGlow
                  animated
                />

                {/* Numbers */}
                <div className="space-y-1 text-center lg:text-left">
                  <p className="text-[#374151] text-sm font-medium uppercase tracking-wider">Annual Subscription Waste</p>
                  <div className="text-5xl font-black text-[#EF4444] tabular-nums">
                    $<AnimatedCounter to={potentialSavings} suffix="" duration={1800} />
                  </div>
                  <p className="text-[#64748b] text-sm">
                    Across {unusedCount} unused · {duplicateCount} duplicate subscription{duplicateCount !== 1 ? 's' : ''}
                  </p>
                </div>
              </div>
            </motion.div>

            {/* ── Stat row ── */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
              {[
                { label: 'Monthly Spend',  value: `$${totalMonthly.toFixed(0)}`, color: '#F1F5F9', to: totalMonthly, prefix: '$' },
                { label: 'Annual Spend',   value: `$${totalYearly.toFixed(0)}`,  color: '#F59E0B', to: totalYearly,  prefix: '$' },
                { label: 'Unused / Low',   value: unusedCount, color: '#EF4444', to: unusedCount,  prefix: ''  },
                { label: 'Potential Save', value: `$${potentialSavings.toFixed(0)}/yr`, color: '#22C55E', to: potentialSavings, prefix: '$' },
              ].map(({ label, color, to, prefix }, i) => (
                <motion.div
                  key={label}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + i * 0.07 }}
                  className="rounded-xl p-5 text-center inset-highlight"
                  style={{ background: 'linear-gradient(135deg, #111827, #0d1526)', border: '1px solid #1a2840' }}
                >
                  <div className="text-xl font-black mb-0.5 tabular-nums" style={{ color }}>
                    <AnimatedCounter to={to} prefix={prefix} suffix="" duration={1800} />
                    {label === 'Annual Spend' ? '' : label === 'Potential Save' ? '/yr' : ''}
                  </div>
                  <div className="text-[#374151] text-xs">{label}</div>
                </motion.div>
              ))}
            </div>

            {/* ── Charts row ── */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
              {/* Category breakdown */}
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
                      <Pie data={subscriptionData.categoryBreakdown} dataKey="amount" nameKey="category"
                        cx="50%" cy="50%" outerRadius={80} strokeWidth={0}>
                        {subscriptionData.categoryBreakdown.map((_, i) => (
                          <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomPieTip />} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {subscriptionData.categoryBreakdown.map(({ category }, i) => (
                    <span key={category} className="flex items-center gap-1.5 text-xs text-[#64748b]">
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                      {category}
                    </span>
                  ))}
                </div>
              </motion.div>

              {/* Monthly bar */}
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
                    <BarChart data={subscriptionData.monthlyTrend} margin={{ top: 4, right: 4, left: -28, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="2 4" stroke="rgba(26,40,64,0.6)" vertical={false} />
                      <XAxis dataKey="month" tick={{ fill: '#374151', fontSize: 10 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: '#374151', fontSize: 10 }} axisLine={false} tickLine={false} />
                      <Tooltip
                        cursor={{ fill: 'rgba(79,142,247,0.04)' }}
                        contentStyle={{ background: '#0d1526', border: '1px solid #1a2840', borderRadius: 12, fontSize: 12 }}
                        labelStyle={{ color: '#64748b' }}
                        itemStyle={{ color: '#4F8EF7' }}
                      />
                      <Bar dataKey="amount" fill="url(#barGrad)" radius={[4, 4, 0, 0]}>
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

            {/* ── Subscription list ── */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="rounded-2xl overflow-hidden inset-highlight"
              style={{ background: 'linear-gradient(135deg, #111827, #0d1526)', border: '1px solid #1a2840' }}
            >
              {/* Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-[#1a2840] flex-wrap gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'rgba(79,142,247,0.1)', border: '1px solid rgba(79,142,247,0.15)' }}>
                    <CreditCard size={15} className="text-[#4F8EF7]" />
                  </div>
                  <span className="text-white font-semibold">All Subscriptions</span>
                  <span className="text-[#374151] text-sm">({subs.length})</span>
                </div>

                {/* Filters */}
                <div className="flex items-center gap-1.5">
                  {['all', 'active', 'low-use', 'unused', 'duplicate'].map((f) => (
                    <button
                      key={f}
                      onClick={() => setFilter(f)}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 capitalize"
                      style={{
                        background: filter === f ? 'rgba(79,142,247,0.12)' : 'transparent',
                        border: `1px solid ${filter === f ? 'rgba(79,142,247,0.2)' : 'transparent'}`,
                        color: filter === f ? '#4F8EF7' : '#374151',
                      }}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              {/* Cards */}
              <div className="p-4 space-y-3">
                <AnimatePresence>
                  {filtered.map((sub) => (
                    <SubCard key={sub.id} sub={sub} onCancel={cancelSub} />
                  ))}
                </AnimatePresence>

                {filtered.length === 0 && (
                  <div className="py-16 text-center">
                    <div className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-4"
                      style={{ background: 'rgba(79,142,247,0.08)', border: '1px solid rgba(79,142,247,0.12)' }}>
                      <CheckCircle size={22} className="text-[#22C55E]" />
                    </div>
                    <p className="text-white font-semibold mb-1">All clear!</p>
                    <p className="text-[#374151] text-sm">No subscriptions match this filter.</p>
                  </div>
                )}
              </div>

              {/* Savings footer */}
              <div
                className="px-6 py-4 border-t border-[#1a2840] flex items-center justify-between flex-wrap gap-3"
                style={{ background: 'rgba(8,15,28,0.5)' }}
              >
                <div className="text-sm text-[#374151]">
                  Cancelling unused subscriptions saves{' '}
                  <span className="text-[#22C55E] font-bold">${potentialSavings.toFixed(0)}/year</span>
                </div>
                <button
                  id="reset-demo-btn"
                  onClick={() => { setSubs(subscriptionData.subscriptions); setFilter('all'); setPhase('upload'); }}
                  className="flex items-center gap-1.5 text-xs text-[#374151] hover:text-[#64748b] transition-colors font-medium"
                >
                  <RefreshCw size={12} />
                  Reset Demo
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
