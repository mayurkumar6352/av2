'use client';

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type { CarListItem } from '@/types';

interface CompareCtx {
  list: CarListItem[];
  add: (car: CarListItem) => void;
  remove: (id: number) => void;
  has: (id: number) => boolean;
  clear: () => void;
}

const Ctx = createContext<CompareCtx | null>(null);
const KEY = 'av-compare';

export function CompareProvider({ children }: { children: React.ReactNode }) {
  const [list, setList] = useState<CarListItem[]>([]);

  useEffect(() => {
    try { setList(JSON.parse(localStorage.getItem(KEY) ?? '[]')); } catch {}
  }, []);

  const save = (next: CarListItem[]) => {
    setList(next);
    localStorage.setItem(KEY, JSON.stringify(next));
  };

  const add = useCallback((car: CarListItem) => {
    setList(prev => {
      if (prev.find(c => c.id === car.id)) return prev;
      const next = prev.length >= 3 ? [...prev.slice(1), car] : [...prev, car];
      localStorage.setItem(KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const remove = useCallback((id: number) => {
    setList(prev => { const n = prev.filter(c => c.id !== id); localStorage.setItem(KEY, JSON.stringify(n)); return n; });
  }, []);

  const has = useCallback((id: number) => list.some(c => c.id === id), [list]);

  const clear = useCallback(() => { save([]); }, []);

  return <Ctx.Provider value={{ list, add, remove, has, clear }}>{children}</Ctx.Provider>;
}

export const useCompare = () => {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useCompare outside CompareProvider');
  return ctx;
};
