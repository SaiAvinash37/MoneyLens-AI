// Toast — context + provider + hook + display component
// Beautiful notifications with slide-in, progress bar, auto-dismiss
import { createContext, useContext, useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react';

/* ── Types ───────────────────────────────────────────────────────── */
const VARIANTS = {
  success: {
    icon: CheckCircle,
    color: '#22C55E',
    bg: 'rgba(34,197,94,0.08)',
    border: 'rgba(34,197,94,0.2)',
    bar: '#22C55E',
  },
  error: {
    icon: XCircle,
    color: '#EF4444',
    bg: 'rgba(239,68,68,0.08)',
    border: 'rgba(239,68,68,0.2)',
    bar: '#EF4444',
  },
  warning: {
    icon: AlertTriangle,
    color: '#F59E0B',
    bg: 'rgba(245,158,11,0.08)',
    border: 'rgba(245,158,11,0.2)',
    bar: '#F59E0B',
  },
  info: {
    icon: Info,
    color: '#4F8EF7',
    bg: 'rgba(79,142,247,0.08)',
    border: 'rgba(79,142,247,0.2)',
    bar: '#4F8EF7',
  },
};

/* ── Context ─────────────────────────────────────────────────────── */
const ToastContext = createContext(null);

let toastId = 0;

/* ── Provider ────────────────────────────────────────────────────── */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const toast = useCallback((message, type = 'success', duration = 4000) => {
    const id = ++toastId;
    setToasts(prev => [...prev, { id, message, type, duration }]);
    setTimeout(() => dismiss(id), duration);
    return id;
  }, [dismiss]);

  return (
    <ToastContext.Provider value={{ toast, dismiss }}>
      {children}
      <ToastPortal toasts={toasts} dismiss={dismiss} />
    </ToastContext.Provider>
  );
}

/* ── Hook ────────────────────────────────────────────────────────── */
export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx;
}

/* ── Single toast item ───────────────────────────────────────────── */
function ToastItem({ id, message, type, duration, dismiss }) {
  const v = VARIANTS[type] || VARIANTS.info;
  const Icon = v.icon;

  return (
    <motion.div
      key={id}
      layout
      initial={{ opacity: 0, x: 60, scale: 0.95 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 60, scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 420, damping: 28 }}
      className="relative flex items-start gap-3 px-4 py-3.5 rounded-xl max-w-sm overflow-hidden cursor-pointer"
      style={{
        background: 'rgba(13,21,38,0.98)',
        border: `1px solid ${v.border}`,
        boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
        backdropFilter: 'blur(20px)',
        minWidth: '280px',
      }}
      onClick={() => dismiss(id)}
    >
      {/* Progress bar */}
      <motion.div
        className="absolute bottom-0 left-0 h-[2px] rounded-b-xl"
        style={{ background: v.bar }}
        initial={{ width: '100%' }}
        animate={{ width: '0%' }}
        transition={{ duration: duration / 1000 - 0.3, ease: 'linear', delay: 0.3 }}
      />

      {/* Icon */}
      <div
        className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
        style={{ background: v.bg, border: `1px solid ${v.border}` }}
      >
        <Icon size={14} style={{ color: v.color }} />
      </div>

      {/* Text */}
      <div className="flex-1 min-w-0">
        <p className="text-white text-[13.5px] font-medium leading-snug">{message}</p>
      </div>

      {/* Dismiss */}
      <button onClick={() => dismiss(id)} className="shrink-0 text-[#374151] hover:text-[#64748b] transition-colors mt-0.5">
        <X size={13} />
      </button>
    </motion.div>
  );
}

/* ── Toast portal (fixed position, no portal needed in React 18+) ── */
function ToastPortal({ toasts, dismiss }) {
  return (
    <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-2.5 pointer-events-none">
      <AnimatePresence mode="sync">
        {toasts.map(t => (
          <div key={t.id} className="pointer-events-auto">
            <ToastItem {...t} dismiss={dismiss} />
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
}
