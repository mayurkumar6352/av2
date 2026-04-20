'use client';

import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle, Info, X } from 'lucide-react';
import { cn } from '@/lib/utils';

type ToastType = 'success' | 'error' | 'info';
interface Toast { id: string; msg: string; type: ToastType; }

let _push: ((msg: string, type?: ToastType) => void) | null = null;

export function toast(msg: string, type: ToastType = 'info') {
  _push?.(msg, type);
}

const ICONS = {
  success: CheckCircle2,
  error:   XCircle,
  info:    Info,
};

const COLORS = {
  success: 'text-emerald-500',
  error:   'text-red-500',
  info:    'text-[hsl(var(--accent))]',
};

export function Toaster() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const push = useCallback((msg: string, type: ToastType = 'info') => {
    const id = crypto.randomUUID();
    setToasts(p => [...p.slice(-4), { id, msg, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 3500);
  }, []);

  useEffect(() => { _push = push; return () => { _push = null; }; }, [push]);

  return (
    <div className="fixed bottom-5 right-5 z-[200] flex flex-col gap-2 pointer-events-none">
      <AnimatePresence initial={false}>
        {toasts.map(t => {
          const Icon = ICONS[t.type];
          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 16, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.95 }}
              transition={{ type: 'spring', damping: 22, stiffness: 320 }}
              className="pointer-events-auto flex items-center gap-3 pl-3.5 pr-4 py-3
                bg-[hsl(var(--surface))] border border-[hsl(var(--line))]
                rounded-2xl shadow-card-lg max-w-xs text-sm text-[hsl(var(--ink))]"
            >
              <Icon size={16} className={cn('flex-shrink-0', COLORS[t.type])} />
              <span className="flex-1 leading-snug">{t.msg}</span>
              <button
                onClick={() => setToasts(p => p.filter(x => x.id !== t.id))}
                className="text-[hsl(var(--ink-3))] hover:text-[hsl(var(--ink))] transition-colors ml-1"
              >
                <X size={13} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
