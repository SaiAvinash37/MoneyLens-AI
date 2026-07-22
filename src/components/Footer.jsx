// Footer v2 — MoneyLens AI premium footer
import { Link } from 'react-router-dom';
import { Eye, GitFork, MessageSquare, Briefcase, Heart, Shield, Zap } from 'lucide-react';

const LINKS = {
  Product: [
    { label: 'Smart Purchase Score',   href: '/dashboard' },
    { label: 'Dark Pattern Detection', href: '/dashboard' },
    { label: 'AI Review Intelligence', href: '/dashboard' },
    { label: 'Subscription Tracker',   href: '/subscriptions' },
  ],
  Company: [
    { label: 'About',       href: '/about' },
    { label: 'How It Works', href: '/about' },
    { label: 'Mission',     href: '/about' },
  ],
  Legal: [
    { label: 'Privacy Policy',   href: '#' },
    { label: 'Terms of Service', href: '#' },
    { label: 'Cookie Policy',    href: '#' },
  ],
};

export default function Footer() {
  return (
    <footer
      className="relative border-t"
      style={{ borderColor: '#1a2840', background: '#080f1c' }}
    >
      {/* Top glow line */}
      <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-[#4F8EF7]/30 to-transparent" />

      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-10">

          {/* Brand col */}
          <div className="md:col-span-2">
            <Link to="/" className="flex items-center gap-3 mb-5 w-fit">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#4F8EF7] to-[#6366f1] flex items-center justify-center">
                <Eye size={15} className="text-white" />
              </div>
              <span className="font-bold text-[17px] text-white tracking-tight">
                Money<span className="text-[#4F8EF7]">Lens</span>
                <span className="ml-1.5 text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-[#4F8EF7]/15 text-[#4F8EF7] border border-[#4F8EF7]/20 align-middle">AI</span>
              </span>
            </Link>

            <p className="text-[#374151] text-sm leading-relaxed max-w-xs mb-6">
              AI-powered shopping intelligence that exposes fake discounts, manipulative tactics, and hidden subscription costs.
            </p>

            {/* Social */}
            <div className="flex items-center gap-2">
              {[
                { Icon: GitFork, href: '#', label: 'GitHub' },
                { Icon: MessageSquare, href: '#', label: 'Twitter' },
                { Icon: Briefcase, href: '#', label: 'LinkedIn' },
              ].map(({ Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-[#374151] hover:text-white transition-colors duration-200"
                  style={{ border: '1px solid #1a2840', background: '#0d1526' }}
                >
                  <Icon size={15} />
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(LINKS).map(([group, links]) => (
            <div key={group}>
              <h4 className="text-white text-xs font-bold uppercase tracking-widest mb-4">{group}</h4>
              <ul className="space-y-3">
                {links.map(({ label, href }) => (
                  <li key={label}>
                    <Link
                      to={href}
                      className="text-[#374151] text-sm hover:text-[#94a3b8] transition-colors duration-150"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div
          className="mt-14 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3"
          style={{ borderTop: '1px solid #1a2840' }}
        >
          <p className="text-[#374151] text-xs">
            © 2025 MoneyLens AI. Built for hackathon demonstration.
          </p>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-[#374151] text-xs">
              <Shield size={11} className="text-[#22C55E]" />
              No data stored
            </div>
            <div className="flex items-center gap-1.5 text-[#374151] text-xs">
              <Zap size={11} className="text-[#4F8EF7]" />
              Gemini AI
            </div>
            <div className="flex items-center gap-1 text-[#374151] text-xs">
              Made with <Heart size={11} className="text-[#EF4444] mx-1" /> for better shopping
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
