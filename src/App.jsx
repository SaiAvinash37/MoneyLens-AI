// App.jsx — MoneyLens AI root with ToastProvider, global overlays, animated routes
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';

import { ToastProvider } from './components/Toast';
import { AnalysisProvider } from './context/AnalysisContext';
import Navbar from './components/Navbar';
import LandingPage from './pages/LandingPage';
import DashboardPage from './pages/DashboardPage';
import SubscriptionPage from './pages/SubscriptionPage';
import AboutPage from './pages/AboutPage';

/* ── Page-level transition wrapper ──────────────────────────────── */
function PageTransition({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
    >
      {children}
    </motion.div>
  );
}

/* ── Animated route switcher ─────────────────────────────────────── */
function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route
          path="/"
          element={
            <PageTransition>
              <LandingPage />
            </PageTransition>
          }
        />
        <Route
          path="/dashboard"
          element={
            <PageTransition>
              <DashboardPage />
            </PageTransition>
          }
        />
        <Route
          path="/subscriptions"
          element={
            <PageTransition>
              <SubscriptionPage />
            </PageTransition>
          }
        />
        <Route
          path="/about"
          element={
            <PageTransition>
              <AboutPage />
            </PageTransition>
          }
        />
      </Routes>
    </AnimatePresence>
  );
}

/* ── Root App ────────────────────────────────────────────────────── */
export default function App() {
  return (
    <BrowserRouter>
      <AnalysisProvider>
        <ToastProvider>
          <div className="min-h-screen" style={{ background: '#080f1c' }}>
            <Navbar />
            <AnimatedRoutes />
          </div>
        </ToastProvider>
      </AnalysisProvider>
    </BrowserRouter>
  );
}
