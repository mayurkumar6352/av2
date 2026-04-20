'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect, useRef } from 'react';
import { Search, Heart, GitCompare, Menu, X, ChevronDown } from 'lucide-react';
import { useTheme } from 'next-themes';
import { cn } from '@/lib/utils';
import { useCompare } from './CompareContext';
import { useCurrency } from '@/lib/currency';
import type { Currency } from '@/types';
import { CURRENCY_SYMBOLS } from '@/types';
import SearchBar from './SearchBar';

const NAV_LINKS = [
  { href: '/',          label: 'Explore' },
  { href: '/compare',   label: 'Compare' },
  { href: '/favorites', label: 'Saved' },
];

const CURRENCIES: Currency[] = ['USD', 'INR', 'EUR', 'GBP', 'JPY', 'AED'];

export default function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const { list } = useCompare();
  const { currency, setCurrency } = useCurrency();
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const currencyRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setMounted(true); }, []);
  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', h, { passive: true });
    return () => window.removeEventListener('scroll', h);
  }, []);
  useEffect(() => { setMobileOpen(false); setSearchOpen(false); }, [pathname]);

  // Close currency dropdown on outside click
  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (currencyRef.current && !currencyRef.current.contains(e.target as Node)) {
        setCurrencyOpen(false);
      }
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  return (
    <>
      <header className={cn(
        'fixed top-0 inset-x-0 z-50 transition-all duration-300',
        scrolled
          ? 'bg-[hsl(var(--surface)/0.88)] backdrop-blur-2xl border-b border-[hsl(var(--line))] shadow-card'
          : 'bg-transparent'
      )}>
        <nav className="max-w-screen-xl mx-auto px-4 sm:px-6 h-[60px] flex items-center gap-4">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 mr-4 group flex-shrink-0">
            <div className="w-7 h-7 rounded-lg bg-[hsl(var(--accent))] flex items-center justify-center">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M7 1L12 4V10L7 13L2 10V4L7 1Z" fill="white" fillOpacity="0.9"/>
                <path d="M7 4L9 6H5L7 4Z" fill="white"/>
              </svg>
            </div>
            <span className="font-display text-[22px] leading-none text-[hsl(var(--ink))] tracking-wide hidden sm:block">
              AUTOVAULT
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-1 flex-1">
            {NAV_LINKS.map(({ href, label }) => {
              const active = pathname === href;
              return (
                <Link key={href} href={href}
                  className={cn(
                    'relative px-3.5 py-1.5 rounded-xl text-sm font-medium transition-all duration-200',
                    active
                      ? 'text-[hsl(var(--ink))]'
                      : 'text-[hsl(var(--ink-2))] hover:text-[hsl(var(--ink))] hover:bg-[hsl(var(--overlay))]'
                  )}
                >
                  {label}
                  {href === '/compare' && list.length > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] px-1 rounded-full
                      bg-[hsl(var(--accent))] text-white text-[10px] font-bold flex items-center justify-center">
                      {list.length}
                    </span>
                  )}
                  {active && (
                    <motion.div layoutId="nav-pill"
                      className="absolute inset-0 bg-[hsl(var(--overlay))] rounded-xl -z-10"
                      transition={{ type: 'spring', bounce: 0.2, duration: 0.3 }}
                    />
                  )}
                </Link>
              );
            })}
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2 ml-auto">
            {/* Search toggle */}
            <button onClick={() => setSearchOpen(v => !v)}
              className="p-2 rounded-xl text-[hsl(var(--ink-2))] hover:text-[hsl(var(--ink))]
                hover:bg-[hsl(var(--overlay))] transition-all"
            >
              <Search size={18} />
            </button>

            {/* Currency picker */}
            <div className="relative hidden sm:block" ref={currencyRef}>
              <button
                onClick={() => setCurrencyOpen(v => !v)}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold
                  text-[hsl(var(--ink-2))] hover:text-[hsl(var(--ink))]
                  hover:bg-[hsl(var(--overlay))] transition-all font-mono"
              >
                {CURRENCY_SYMBOLS[currency]}{currency}
                <ChevronDown size={12} className={cn('transition-transform', currencyOpen && 'rotate-180')} />
              </button>
              <AnimatePresence>
                {currencyOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.97 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-full mt-1.5 w-32 bg-[hsl(var(--surface))]
                      border border-[hsl(var(--line))] rounded-2xl shadow-card-lg overflow-hidden z-50"
                  >
                    {CURRENCIES.map(c => (
                      <button key={c} onClick={() => { setCurrency(c); setCurrencyOpen(false); }}
                        className={cn(
                          'w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-medium transition-colors',
                          c === currency
                            ? 'bg-[hsl(var(--accent)/0.08)] text-[hsl(var(--accent))]'
                            : 'text-[hsl(var(--ink-2))] hover:bg-[hsl(var(--overlay))] hover:text-[hsl(var(--ink))]'
                        )}
                      >
                        <span>{c}</span>
                        <span className="font-mono text-[hsl(var(--ink-3))]">{CURRENCY_SYMBOLS[c]}</span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Theme toggle */}
            {mounted && (
              <button
                onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
                className="p-2 rounded-xl text-[hsl(var(--ink-2))] hover:text-[hsl(var(--ink))]
                  hover:bg-[hsl(var(--overlay))] transition-all"
              >
                <motion.div key={resolvedTheme} initial={{ rotate: -30, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} transition={{ duration: 0.2 }}>
                  {resolvedTheme === 'dark'
                    ? <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
                    : <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
                  }
                </motion.div>
              </button>
            )}

            {/* Mobile menu */}
            <button onClick={() => setMobileOpen(v => !v)}
              className="md:hidden p-2 rounded-xl text-[hsl(var(--ink-2))]
                hover:bg-[hsl(var(--overlay))] transition-all"
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </nav>

        {/* Search bar dropdown */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden border-t border-[hsl(var(--line))] bg-[hsl(var(--surface)/0.95)] backdrop-blur-xl"
            >
              <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-3">
                <SearchBar onClose={() => setSearchOpen(false)} autoFocus />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile nav */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="fixed top-[60px] inset-x-0 z-40 md:hidden bg-[hsl(var(--surface)/0.95)]
              backdrop-blur-2xl border-b border-[hsl(var(--line))] shadow-card-lg"
          >
            <div className="px-4 py-4 space-y-1">
              {NAV_LINKS.map(({ href, label }) => (
                <Link key={href} href={href}
                  className={cn(
                    'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all',
                    pathname === href
                      ? 'bg-[hsl(var(--overlay))] text-[hsl(var(--ink))]'
                      : 'text-[hsl(var(--ink-2))] hover:bg-[hsl(var(--overlay))]'
                  )}
                >
                  {label}
                  {href === '/compare' && list.length > 0 && (
                    <span className="ml-auto px-2 py-0.5 rounded-full bg-[hsl(var(--accent))] text-white text-[10px] font-bold">
                      {list.length}
                    </span>
                  )}
                </Link>
              ))}
              {/* Currency mobile */}
              <div className="pt-2 border-t border-[hsl(var(--line))]">
                <p className="px-4 py-1 text-[11px] text-[hsl(var(--ink-3))] uppercase tracking-widest font-semibold">Currency</p>
                <div className="flex flex-wrap gap-2 px-4 py-2">
                  {CURRENCIES.map(c => (
                    <button key={c} onClick={() => setCurrency(c)}
                      className={cn(
                        'px-3 py-1.5 rounded-lg text-xs font-semibold font-mono transition-all',
                        c === currency
                          ? 'bg-[hsl(var(--accent))] text-white'
                          : 'bg-[hsl(var(--overlay))] text-[hsl(var(--ink-2))]'
                      )}
                    >
                      {CURRENCY_SYMBOLS[c]} {c}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
