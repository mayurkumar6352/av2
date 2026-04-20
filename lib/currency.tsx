'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { Currency, ExchangeRates } from '@/types';
import { CURRENCY_SYMBOLS } from '@/types';

// ─── Fallback rates (updated periodically) ───────────────────────────────────
const FALLBACK_RATES: ExchangeRates = {
  USD: 1,
  INR: 83.5,
  EUR: 0.92,
  GBP: 0.79,
  JPY: 153.2,
  AED: 3.67,
};

interface CurrencyContextType {
  currency: Currency;
  rates: ExchangeRates;
  setCurrency: (c: Currency) => void;
  convert: (usd: number) => number;
  format: (usd: number) => string;
  symbol: string;
}

const CurrencyContext = createContext<CurrencyContextType | null>(null);

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = useState<Currency>('USD');
  const [rates, setRates] = useState<ExchangeRates>(FALLBACK_RATES);

  // Persist user preference
  useEffect(() => {
    const saved = localStorage.getItem('av-currency') as Currency | null;
    if (saved && saved in CURRENCY_SYMBOLS) setCurrencyState(saved);
  }, []);

  // Fetch live rates (graceful fallback if API key missing)
  useEffect(() => {
    const apiKey = process.env.NEXT_PUBLIC_EXCHANGE_API_KEY;
    if (!apiKey) return; // Use fallback rates

    fetch(`https://v6.exchangerate-api.com/v6/${apiKey}/latest/USD`)
      .then(r => r.json())
      .then(json => {
        if (json.conversion_rates) {
          setRates({
            USD: 1,
            INR: json.conversion_rates.INR ?? FALLBACK_RATES.INR,
            EUR: json.conversion_rates.EUR ?? FALLBACK_RATES.EUR,
            GBP: json.conversion_rates.GBP ?? FALLBACK_RATES.GBP,
            JPY: json.conversion_rates.JPY ?? FALLBACK_RATES.JPY,
            AED: json.conversion_rates.AED ?? FALLBACK_RATES.AED,
          });
        }
      })
      .catch(() => {}); // Keep fallback rates on error
  }, []);

  const setCurrency = useCallback((c: Currency) => {
    setCurrencyState(c);
    localStorage.setItem('av-currency', c);
  }, []);

  const convert = useCallback(
    (usd: number) => Math.round(usd * rates[currency]),
    [currency, rates]
  );

  const format = useCallback(
    (usd: number) => {
      const value = usd * rates[currency];
      const sym = CURRENCY_SYMBOLS[currency];

      if (currency === 'JPY') {
        return `${sym}${Math.round(value).toLocaleString()}`;
      }
      if (currency === 'INR') {
        // Indian number system
        if (value >= 10_000_000) return `${sym}${(value / 10_000_000).toFixed(1)}Cr`;
        if (value >= 100_000) return `${sym}${(value / 100_000).toFixed(1)}L`;
        return `${sym}${Math.round(value).toLocaleString('en-IN')}`;
      }
      if (value >= 1_000_000) return `${sym}${(value / 1_000_000).toFixed(1)}M`;
      if (value >= 1_000) return `${sym}${(value / 1_000).toFixed(0)}K`;
      return `${sym}${Math.round(value).toLocaleString()}`;
    },
    [currency, rates]
  );

  return (
    <CurrencyContext.Provider value={{
      currency, rates, setCurrency, convert, format,
      symbol: CURRENCY_SYMBOLS[currency],
    }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error('useCurrency must be within CurrencyProvider');
  return ctx;
}
