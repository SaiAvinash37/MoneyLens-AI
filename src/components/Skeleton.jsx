// Skeleton loaders — shimmer placeholders, no spinners
// Used while content is "loading" during demo transitions
import { motion } from 'framer-motion';

/* ── Base shimmer block ──────────────────────────────────────────── */
function Shimmer({ className = '', style = {}, rounded = 'rounded-lg' }) {
  return (
    <div
      className={`shimmer ${rounded} ${className}`}
      style={{ minHeight: 12, ...style }}
      aria-hidden="true"
    />
  );
}

/* ── Skeleton card shell ─────────────────────────────────────────── */
function SkeletonShell({ children, className = '' }) {
  return (
    <div
      className={`rounded-2xl overflow-hidden ${className}`}
      style={{
        background: 'linear-gradient(135deg, #111827, #0d1526)',
        border: '1px solid #1a2840',
      }}
    >
      {children}
    </div>
  );
}

/* ── Score card skeleton ─────────────────────────────────────────── */
export function ScoreCardSkeleton() {
  return (
    <SkeletonShell>
      {/* Header */}
      <div className="flex items-center gap-3 px-6 py-4 border-b border-[#1a2840]">
        <Shimmer className="w-8 h-8" rounded="rounded-lg" />
        <Shimmer className="w-48 h-4" />
        <Shimmer className="w-20 h-6 ml-auto" rounded="rounded-full" />
      </div>
      <div className="p-6 flex flex-col lg:flex-row items-center gap-8">
        {/* Ring placeholder */}
        <Shimmer className="w-44 h-44 shrink-0" rounded="rounded-full" />
        {/* Bars */}
        <div className="flex-1 w-full space-y-4">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="space-y-1.5">
              <div className="flex justify-between">
                <Shimmer className="w-32 h-3" />
                <Shimmer className="w-6 h-3" />
              </div>
              <Shimmer className="w-full h-2" rounded="rounded-full" style={{ width: `${60 + i * 7}%` }} />
            </div>
          ))}
        </div>
        {/* Radar placeholder */}
        <Shimmer className="w-52 h-48 shrink-0" rounded="rounded-xl" />
      </div>
      {/* Verdict row */}
      <div className="px-6 pb-6">
        <Shimmer className="w-full h-14" rounded="rounded-xl" />
      </div>
    </SkeletonShell>
  );
}

/* ── Info card skeleton ──────────────────────────────────────────── */
export function InfoCardSkeleton() {
  return (
    <SkeletonShell>
      <div className="flex items-center gap-3 px-6 py-4 border-b border-[#1a2840]">
        <Shimmer className="w-8 h-8" rounded="rounded-lg" />
        <Shimmer className="w-36 h-4" />
      </div>
      <div className="p-5 space-y-3">
        <div className="flex gap-4">
          <Shimmer className="w-20 h-20 shrink-0" rounded="rounded-xl" />
          <div className="flex-1 space-y-2">
            <Shimmer className="w-3/4 h-4" />
            <Shimmer className="w-1/2 h-3" />
            <Shimmer className="w-24 h-6" />
          </div>
        </div>
        <Shimmer className="w-full h-px" rounded="rounded-none" />
        <Shimmer className="w-36 h-3" />
      </div>
    </SkeletonShell>
  );
}

/* ── Generic card skeleton ───────────────────────────────────────── */
export function GenericCardSkeleton({ lines = 3, hasHeader = true }) {
  return (
    <SkeletonShell>
      {hasHeader && (
        <div className="flex items-center gap-3 px-6 py-4 border-b border-[#1a2840]">
          <Shimmer className="w-8 h-8" rounded="rounded-lg" />
          <Shimmer className="w-40 h-4" />
          <Shimmer className="w-16 h-6 ml-auto" rounded="rounded-full" />
        </div>
      )}
      <div className="p-5 space-y-3">
        {Array.from({ length: lines }).map((_, i) => (
          <Shimmer key={i} className="h-3" style={{ width: `${100 - i * 12}%` }} />
        ))}
      </div>
    </SkeletonShell>
  );
}

/* ── Score ring + text skeleton (Affordability / Confidence) ─────── */
export function ScoreRingCardSkeleton() {
  return (
    <SkeletonShell>
      <div className="flex items-center gap-3 px-6 py-4 border-b border-[#1a2840]">
        <Shimmer className="w-8 h-8" rounded="rounded-lg" />
        <Shimmer className="w-44 h-4" />
        <Shimmer className="w-20 h-6 ml-auto" rounded="rounded-full" />
      </div>
      <div className="p-6 flex flex-col items-center gap-5">
        <Shimmer className="w-32 h-32" rounded="rounded-full" />
        <div className="w-full space-y-3">
          <Shimmer className="w-full h-10" rounded="rounded-xl" />
          <Shimmer className="w-full h-10" rounded="rounded-xl" />
        </div>
      </div>
    </SkeletonShell>
  );
}

/* ── Badge hero skeleton (Impulse Risk / Purchase Timing) ────────── */
export function BadgeHeroCardSkeleton() {
  return (
    <SkeletonShell>
      <div className="flex items-center gap-3 px-6 py-4 border-b border-[#1a2840]">
        <Shimmer className="w-8 h-8" rounded="rounded-lg" />
        <Shimmer className="w-36 h-4" />
        <Shimmer className="w-16 h-6 ml-auto" rounded="rounded-full" />
      </div>
      <div className="p-6 flex flex-col items-center gap-5">
        <Shimmer className="w-20 h-20" rounded="rounded-2xl" />
        <Shimmer className="w-32 h-6" />
        <Shimmer className="w-40 h-7" rounded="rounded-full" />
        <Shimmer className="w-full h-12" rounded="rounded-xl" />
      </div>
    </SkeletonShell>
  );
}

/* ── Financial intelligence section skeleton (6 cards) ───────────── */
export function FinancialIntelligenceSkeleton() {
  return (
    <div className="space-y-5">
      {/* Section label */}
      <div className="flex items-center gap-3">
        <Shimmer className="w-48 h-5" />
        <Shimmer className="w-20 h-5" rounded="rounded-full" />
      </div>
      {/* 3-column grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <ScoreRingCardSkeleton />
        <GenericCardSkeleton lines={4} />
        <BadgeHeroCardSkeleton />
        <BadgeHeroCardSkeleton />
        <GenericCardSkeleton lines={4} />
        <GenericCardSkeleton lines={4} />
      </div>
    </div>
  );
}

/* ── Dashboard grid skeleton (full page skeleton) ────────────────── */
export function DashboardSkeleton() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 py-8"
    >
      {/* Page title */}
      <div className="flex items-center justify-between mb-8">
        <div className="space-y-2">
          <Shimmer className="w-52 h-6" />
          <Shimmer className="w-72 h-3.5" />
        </div>
        <div className="flex gap-2">
          <Shimmer className="w-20 h-7" rounded="rounded-full" />
          <Shimmer className="w-16 h-7" rounded="rounded-full" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">
          <ScoreCardSkeleton />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <GenericCardSkeleton lines={5} />
            <GenericCardSkeleton lines={5} />
          </div>
          <GenericCardSkeleton lines={6} />
          <GenericCardSkeleton lines={4} />
        </div>
        <div className="space-y-5">
          <InfoCardSkeleton />
          <GenericCardSkeleton lines={4} />
          <GenericCardSkeleton lines={3} />
        </div>
      </div>
    </motion.div>
  );
}

/* ── Subscription card skeleton ──────────────────────────────────── */
export function SubCardSkeleton() {
  return (
    <div className="rounded-xl p-4" style={{ background: 'linear-gradient(135deg, #111827, #0d1526)', border: '1px solid #1a2840' }}>
      <div className="flex items-center gap-4">
        <Shimmer className="w-11 h-11 shrink-0" rounded="rounded-xl" />
        <div className="flex-1 space-y-2">
          <Shimmer className="w-36 h-4" />
          <Shimmer className="w-24 h-3" />
        </div>
        <div className="space-y-1 text-right">
          <Shimmer className="w-14 h-4" />
          <Shimmer className="w-10 h-3" />
        </div>
      </div>
      <div className="mt-3 space-y-1.5">
        <div className="flex justify-between">
          <Shimmer className="w-10 h-2.5" />
          <Shimmer className="w-6 h-2.5" />
        </div>
        <Shimmer className="w-full h-1.5" rounded="rounded-full" />
      </div>
    </div>
  );
}
/* ── AI Subscription Suggestions skeleton ────────────────────────── */
export function AISuggestionsSkeleton() {
  return (
    <div
      className="rounded-2xl overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #111827, #0d1526)', border: '1px solid rgba(139,92,246,0.2)' }}
    >
      {/* Header */}
      <div className="flex items-center gap-3 px-6 py-4 border-b border-[#1a2840]">
        <Shimmer className="w-8 h-8" rounded="rounded-lg" />
        <Shimmer className="w-48 h-4" />
        <Shimmer className="w-20 h-5 ml-auto" rounded="rounded-full" />
      </div>
      {/* Hero */}
      <div className="px-6 py-5 border-b border-[#1a2840]">
        <Shimmer className="w-32 h-3 mb-2" />
        <Shimmer className="w-24 h-8 mb-1" />
        <Shimmer className="w-72 h-3" />
      </div>
      {/* Suggestions */}
      <div className="p-6 space-y-4">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="flex items-start gap-4 p-4 rounded-xl"
            style={{ background: 'rgba(8,15,28,0.6)', border: '1px solid #1a2840' }}
          >
            <Shimmer className="w-8 h-8 shrink-0" rounded="rounded-lg" />
            <div className="flex-1 space-y-2">
              <Shimmer className="w-40 h-4" />
              <Shimmer className="w-full h-3" />
              <Shimmer className="w-3/4 h-3" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
