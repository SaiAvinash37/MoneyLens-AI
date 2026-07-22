// Navbar v2 — Premium sticky nav with glass effect, animated indicator
import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, Menu, X, Zap, CreditCard, ChevronRight, Sparkles } from 'lucide-react';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/dashboard', label: 'Analysis' },
  { href: '/subscriptions', label: 'Sub Tracker' },
  { href: '/about', label: 'About' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setMobileOpen(false); }, [location.pathname]);

  return (
    <>
      <motion.header
        initial={{ y: -70, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.55, ease: [0.4, 0, 0.2, 1] }}
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'glass-strong shadow-xl shadow-black/20 border-b border-[#1a2840]'
            : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-[60px]">

            {/* ── Logo ── */}
            <Link to="/" className="flex items-center gap-3 group">
              <motion.div
                whileHover={{ scale: 1.08, rotate: 5 }}
                transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#4F8EF7] to-[#6366f1] flex items-center justify-center shadow-lg shadow-[#4F8EF7]/30"
              >
                <Eye size={15} className="text-white" />
              </motion.div>
              <div className="leading-none">
                <span className="font-bold text-[17px] text-white tracking-tight">
                  Money<span className="text-[#4F8EF7]">Lens</span>
                </span>
                <span className="ml-1.5 text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-[#4F8EF7]/15 text-[#4F8EF7] border border-[#4F8EF7]/25 align-middle">
                  AI
                </span>
              </div>
            </Link>

            {/* ── Desktop Nav ── */}
            <nav className="hidden md:flex items-center gap-0.5">
              {NAV_LINKS.map(({ href, label }) => {
                const active = location.pathname === href;
                return (
                  <Link
                    key={href}
                    to={href}
                    className={`relative px-4 py-2 rounded-lg text-[13.5px] font-medium transition-colors duration-150 ${
                      active ? 'text-white' : 'text-[#64748b] hover:text-[#94a3b8]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="nav-pill"
                        className="absolute inset-0 rounded-lg bg-white/6 border border-white/10"
                        transition={{ type: 'spring', bounce: 0.15, duration: 0.45 }}
                      />
                    )}
                    <span className="relative">{label}</span>
                  </Link>
                );
              })}
            </nav>

            {/* ── CTA buttons ── */}
            <div className="hidden md:flex items-center gap-2">
              <Link
                to="/subscriptions"
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[13px] font-medium text-[#64748b] hover:text-[#94a3b8] transition-colors duration-150"
              >
                <CreditCard size={14} />
                <span>Sub Tracker</span>
              </Link>

              <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                <Link
                  to="/dashboard"
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-[13px] font-semibold text-white
                    bg-gradient-to-r from-[#4F8EF7] to-[#3570d4]
                    shadow-md shadow-[#4F8EF7]/20
                    hover:shadow-lg hover:shadow-[#4F8EF7]/30
                    hover:from-[#5f9bf9] hover:to-[#4F8EF7]
                    transition-all duration-200"
                >
                  <Zap size={13} />
                  Try Demo
                </Link>
              </motion.div>
            </div>

            {/* ── Mobile toggle ── */}
            <motion.button
              id="mobile-menu-btn"
              whileTap={{ scale: 0.9 }}
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden p-2 rounded-xl text-[#64748b] hover:text-white hover:bg-white/5 transition-all"
              aria-label="Toggle navigation menu"
            >
              <AnimatePresence mode="wait" initial={false}>
                {mobileOpen ? (
                  <motion.span key="x" initial={{ rotate: -45, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 45, opacity: 0 }} transition={{ duration: 0.15 }}>
                    <X size={20} />
                  </motion.span>
                ) : (
                  <motion.span key="menu" initial={{ rotate: 45, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -45, opacity: 0 }} transition={{ duration: 0.15 }}>
                    <Menu size={20} />
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          </div>
        </div>
      </motion.header>

      {/* ── Mobile Menu ── */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            key="mobile-menu"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="fixed inset-x-0 top-[60px] z-40 glass-strong border-b border-[#1a2840] md:hidden shadow-2xl"
          >
            <div className="px-5 py-4 space-y-1">
              {NAV_LINKS.map(({ href, label }, i) => {
                const active = location.pathname === href;
                return (
                  <motion.div
                    key={href}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04 }}
                  >
                    <Link
                      to={href}
                      className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                        active
                          ? 'bg-[#4F8EF7]/10 text-white border border-[#4F8EF7]/20'
                          : 'text-[#64748b] hover:text-white hover:bg-white/4'
                      }`}
                    >
                      {label}
                      <ChevronRight size={14} className="opacity-40" />
                    </Link>
                  </motion.div>
                );
              })}
              <div className="pt-3 border-t border-[#1a2840]">
                <Link
                  to="/dashboard"
                  className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-xl bg-gradient-to-r from-[#4F8EF7] to-[#3570d4] text-white text-sm font-semibold shadow-lg shadow-[#4F8EF7]/20"
                >
                  <Zap size={14} />
                  Try Demo Analysis
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
