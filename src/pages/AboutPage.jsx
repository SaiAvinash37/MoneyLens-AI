// About Page - MoneyLens AI
import { motion } from 'framer-motion';
import {
  Eye, Brain, Shield, Leaf, Zap, BarChart3, CheckCircle,
  TrendingDown, Globe, Award, Users, Database, Code,
  ArrowRight, Star, Lock
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Footer from '../components/Footer';
import ScoreBar from '../components/ScoreBar';
import Badge from '../components/Badge';

/* ─── Team data ──────────────────────────────────────────────── */
const team = [
  {
    name: 'Arjun Mehta',
    role: 'AI & Backend',
    avatar: 'AM',
    gradient: 'from-[#4F8EF7] to-[#6366f1]',
    skills: ['Gemini API', 'Python', 'NLP'],
  },
  {
    name: 'Priya Venkatesh',
    role: 'Product & UX',
    avatar: 'PV',
    gradient: 'from-[#22C55E] to-[#14b8a6]',
    skills: ['React', 'Figma', 'Research'],
  },
  {
    name: 'Siddharth Rao',
    role: 'Data & Analysis',
    avatar: 'SR',
    gradient: 'from-[#F59E0B] to-[#f97316]',
    skills: ['ML', 'Web Scraping', 'Analytics'],
  },
  {
    name: 'Nikita Kulkarni',
    role: 'Frontend & Design',
    avatar: 'NK',
    gradient: 'from-[#a78bfa] to-[#ec4899]',
    skills: ['React', 'Tailwind', 'Framer'],
  },
];

/* ─── AI Pipeline Steps ──────────────────────────────────────── */
const pipeline = [
  {
    step: 1,
    icon: Database,
    color: '#4F8EF7',
    title: 'Data Collection',
    description:
      'We scrape product listings, review platforms, pricing databases, and retailer pages to build a comprehensive data snapshot.',
    tags: ['Web Scraping', 'APIs', 'Real-time'],
  },
  {
    step: 2,
    icon: Brain,
    color: '#a78bfa',
    title: 'NLP & Review Analysis',
    description:
      'Gemini AI processes thousands of reviews, detecting fake patterns, sentiment signals, and reviewer credibility scores using large-scale NLP.',
    tags: ['Gemini AI', 'NLP', 'Sentiment'],
  },
  {
    step: 3,
    icon: Shield,
    color: '#F59E0B',
    title: 'Dark Pattern Recognition',
    description:
      'Our rule-based + ML model identifies 23 categories of dark patterns including fake countdown timers, inflated "was" prices, and manufactured scarcity.',
    tags: ['Computer Vision', 'DOM Analysis', 'ML'],
  },
  {
    step: 4,
    icon: TrendingDown,
    color: '#22C55E',
    title: 'Price Intelligence',
    description:
      'Historical price tracking across 30+ retailers reveals true market value versus inflated "sale" prices, with trend forecasting.',
    tags: ['Price APIs', 'Time Series', 'Forecasting'],
  },
  {
    step: 5,
    icon: Leaf,
    color: '#22C55E',
    title: 'Sustainability Scoring',
    description:
      'Carbon footprint data, repairability indexes, and manufacturer sustainability commitments are weighted into an eco-score.',
    tags: ['ESG Data', 'iFixit API', 'Carbon DB'],
  },
  {
    step: 6,
    icon: BarChart3,
    color: '#4F8EF7',
    title: 'Smart Purchase Score',
    description:
      'All signals are fused into a single score via our proprietary weighted ensemble model — giving you one clear, actionable verdict.',
    tags: ['Ensemble ML', 'Weighting', 'Explanation AI'],
  },
];

/* ─── Score methodology ──────────────────────────────────────── */
const scoreWeights = [
  { label: 'Review Authenticity', score: 88, icon: '⭐', weight: '25%' },
  { label: 'Price Fairness vs Market', score: 74, icon: '💰', weight: '25%' },
  { label: 'Dark Pattern Absence', score: 62, icon: '🛡️', weight: '20%' },
  { label: 'Sustainability', score: 71, icon: '🌿', weight: '15%' },
  { label: 'Longevity & Reliability', score: 85, icon: '⏳', weight: '15%' },
];

/* ─── Values ─────────────────────────────────────────────────── */
const values = [
  {
    icon: Lock,
    title: 'Privacy First',
    description: 'We analyze products, not people. No personal data is collected or stored. Ever.',
    color: '#4F8EF7',
  },
  {
    icon: Award,
    title: 'Radical Transparency',
    description: 'Every score component is explained. No black boxes. You see exactly why we scored what we scored.',
    color: '#22C55E',
  },
  {
    icon: Globe,
    title: 'Sustainability Mission',
    description: "We're on a mission to shift consumer choices toward more sustainable, longer-lasting products.",
    color: '#22C55E',
  },
  {
    icon: Users,
    title: 'Built for Everyone',
    description: 'Whether you\'re buying a $10 book or a $10,000 laptop, MoneyLens AI gives you the same sharp lens.',
    color: '#F59E0B',
  },
];

/* ─── Main About Page ────────────────────────────────────────── */
export default function AboutPage() {
  const navigate = useNavigate();

  const fadeUp = {
    hidden: { opacity: 0, y: 24 },
    visible: (d = 0) => ({
      opacity: 1, y: 0,
      transition: { duration: 0.6, delay: d, ease: [0.4, 0, 0.2, 1] },
    }),
  };

  return (
    <div className="min-h-screen bg-[#0B1220] pt-16">
      {/* ── HERO ── */}
      <section className="relative py-24 px-4 overflow-hidden">
        <div className="absolute inset-0 grid-pattern opacity-40 pointer-events-none" />
        <div className="absolute top-1/4 left-1/3 w-80 h-80 bg-[#4F8EF7]/6 rounded-full blur-3xl blob-animate pointer-events-none" />

        <div className="relative z-10 max-w-4xl mx-auto text-center">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#4F8EF7]/10 border border-[#4F8EF7]/25 text-[#4F8EF7] text-sm font-semibold mb-6"
          >
            <Eye size={14} />
            About MoneyLens AI
          </motion.div>

          <motion.h1
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={0.1}
            className="text-5xl lg:text-6xl font-black text-white mb-6 leading-tight"
          >
            We're Fighting for the{' '}
            <span className="gradient-text">Informed Consumer</span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={0.2}
            className="text-xl text-[#64748b] max-w-2xl mx-auto leading-relaxed"
          >
            Every year, consumers lose billions to fake reviews, inflated "sale" prices, and dark manipulation tactics.
            MoneyLens AI was built to change that — one purchase at a time.
          </motion.p>
        </div>
      </section>

      {/* ── MISSION STATS ── */}
      <section className="pb-16 px-4">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="grid grid-cols-2 md:grid-cols-4 gap-4"
          >
            {[
              { value: '2.4M+', label: 'Products Analyzed', color: '#4F8EF7' },
              { value: '$48M', label: 'Saved by Users', color: '#22C55E' },
              { value: '97%', label: 'Dark Pattern Detection Rate', color: '#F59E0B' },
              { value: '40K', label: 'Reviews Analyzed Daily', color: '#a78bfa' },
            ].map(({ value, label, color }, i) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-[#172033] border border-[#1f2f47] rounded-2xl p-5 text-center"
              >
                <div className="text-3xl font-black mb-1" style={{ color }}>{value}</div>
                <div className="text-[#64748b] text-sm">{label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── SMART PURCHASE SCORE EXPLAINED ── */}
      <section className="py-16 px-4 border-t border-[#1f2f47]">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <span className="text-[#4F8EF7] text-sm font-semibold uppercase tracking-widest mb-3 block">
              The Score Explained
            </span>
            <h2 className="text-4xl font-black text-white mb-4">
              What Is the Smart Purchase Score?
            </h2>
            <p className="text-[#64748b] max-w-2xl mx-auto text-lg">
              A single number from 0–100 that tells you whether a product is genuinely worth buying — factoring in price, reviews, ethics, and sustainability.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            {/* Score breakdown */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="bg-[#172033] border border-[#1f2f47] rounded-2xl p-7 space-y-5"
            >
              <h3 className="font-bold text-white mb-6">Score Components & Weights</h3>
              {scoreWeights.map(({ label, score, icon, weight }, i) => (
                <div key={label}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{icon}</span>
                      <span className="text-sm text-[#94a3b8] font-medium">{label}</span>
                    </div>
                    <Badge variant="gray">{weight}</Badge>
                  </div>
                  <ScoreBar label="" score={score} icon="" delay={0.1 + i * 0.08} />
                </div>
              ))}
            </motion.div>

            {/* Score ranges explained */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="space-y-4"
            >
              <h3 className="font-bold text-white text-xl mb-6">Score Ranges</h3>
              {[
                { range: '85–100', label: 'Highly Recommended', description: 'Excellent value, authentic reviews, no dark patterns, sustainable.', color: '#22C55E' },
                { range: '70–84', label: 'Worth Buying', description: 'Good product with minor concerns. Safe purchase with caveats noted.', color: '#4F8EF7' },
                { range: '50–69', label: 'Proceed Carefully', description: 'Mixed signals. Check the detailed breakdown before committing.', color: '#F59E0B' },
                { range: '0–49', label: 'Avoid', description: 'Significant issues detected — fake reviews, price manipulation, or poor quality.', color: '#EF4444' },
              ].map(({ range, label, description, color }, i) => (
                <motion.div
                  key={range}
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-start gap-4 bg-[#172033] border border-[#1f2f47] rounded-xl p-4"
                >
                  <div
                    className="w-14 h-10 rounded-lg flex items-center justify-center text-sm font-black shrink-0"
                    style={{ backgroundColor: `${color}15`, color, border: `1px solid ${color}25` }}
                  >
                    {range}
                  </div>
                  <div>
                    <div className="font-bold text-white text-sm mb-1" style={{ color }}>{label}</div>
                    <div className="text-[#64748b] text-xs leading-relaxed">{description}</div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── AI PIPELINE ── */}
      <section className="py-16 px-4 border-t border-[#1f2f47] bg-gradient-to-b from-[#0B1220] to-[#0d1525]">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <span className="text-[#a78bfa] text-sm font-semibold uppercase tracking-widest mb-3 block">
              Under the Hood
            </span>
            <h2 className="text-4xl font-black text-white mb-4">
              The AI Analysis Pipeline
            </h2>
            <p className="text-[#64748b] max-w-xl mx-auto">
              Six stages of deep AI analysis happen in under 3 seconds when you hit Analyze.
            </p>
          </motion.div>

          <div className="relative">
            {/* Vertical line */}
            <div className="absolute left-6 top-8 bottom-8 w-px bg-gradient-to-b from-[#4F8EF7]/40 via-[#a78bfa]/40 to-[#22C55E]/40 hidden md:block" />

            <div className="space-y-4">
              {pipeline.map(({ step, icon: Icon, color, title, description, tags }, i) => (
                <motion.div
                  key={step}
                  initial={{ opacity: 0, x: 30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.08 }}
                  className="flex gap-6 bg-[#172033] border border-[#1f2f47] rounded-2xl p-5 card-hover ml-0 md:ml-8"
                >
                  {/* Step number */}
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${color}15`, border: `1px solid ${color}25` }}
                  >
                    <Icon size={20} style={{ color }} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 flex-wrap mb-2">
                      <h3 className="font-bold text-white">{title}</h3>
                      <span className="text-xs text-[#64748b] font-semibold">Step {step}</span>
                    </div>
                    <p className="text-[#64748b] text-sm leading-relaxed mb-3">{description}</p>
                    <div className="flex flex-wrap gap-2">
                      {tags.map((tag) => (
                        <Badge key={tag} variant="gray">{tag}</Badge>
                      ))}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── VALUES ── */}
      <section className="py-16 px-4 border-t border-[#1f2f47]">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <span className="text-[#22C55E] text-sm font-semibold uppercase tracking-widest mb-3 block">
              Our Values
            </span>
            <h2 className="text-4xl font-black text-white mb-4">
              What We Stand For
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {values.map(({ icon: Icon, title, description, color }, i) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-[#172033] border border-[#1f2f47] rounded-2xl p-7 card-hover"
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-5"
                  style={{ backgroundColor: `${color}15`, border: `1px solid ${color}25` }}
                >
                  <Icon size={22} style={{ color }} />
                </div>
                <h3 className="text-white font-bold text-lg mb-3">{title}</h3>
                <p className="text-[#64748b] text-sm leading-relaxed">{description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TEAM ── */}
      <section className="py-16 px-4 border-t border-[#1f2f47]">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <span className="text-[#F59E0B] text-sm font-semibold uppercase tracking-widest mb-3 block">
              The Team
            </span>
            <h2 className="text-4xl font-black text-white mb-4">Built by Builders</h2>
            <p className="text-[#64748b]">A passionate team of engineers, designers, and data scientists.</p>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {team.map(({ name, role, avatar, gradient, skills }, i) => (
              <motion.div
                key={name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-[#172033] border border-[#1f2f47] rounded-2xl p-5 text-center card-hover"
              >
                <div
                  className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center text-white font-black text-xl mx-auto mb-4`}
                >
                  {avatar}
                </div>
                <div className="font-bold text-white mb-0.5">{name}</div>
                <div className="text-[#4F8EF7] text-xs font-semibold mb-3">{role}</div>
                <div className="flex flex-wrap gap-1 justify-center">
                  {skills.map((skill) => (
                    <Badge key={skill} variant="gray" className="text-xs">{skill}</Badge>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-16 px-4 border-t border-[#1f2f47]">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="bg-gradient-to-br from-[#4F8EF7]/10 via-[#172033] to-[#6366f1]/10 border border-[#4F8EF7]/20 rounded-3xl p-12"
          >
            <h2 className="text-3xl font-black text-white mb-4">
              Ready to Shop Smarter?
            </h2>
            <p className="text-[#64748b] mb-8">
              Analyze your next purchase with MoneyLens AI and make a decision you'll be proud of.
            </p>
            <button
              id="about-cta-btn"
              onClick={() => navigate('/dashboard')}
              className="flex items-center gap-2.5 px-8 py-4 rounded-2xl bg-gradient-to-r from-[#4F8EF7] to-[#3a72d4] text-white font-bold mx-auto hover:from-[#6ba3f9] hover:to-[#4F8EF7] transition-all duration-200 shadow-xl shadow-[#4F8EF7]/25"
            >
              <Zap size={18} />
              Try a Free Analysis
              <ArrowRight size={16} />
            </button>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
