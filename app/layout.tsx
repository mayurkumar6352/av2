'use client';

import './globals.css';
import { ThemeProvider } from 'next-themes';
import { useEffect } from 'react';
import Navbar from '@/components/Navbar';
import { CurrencyProvider } from '@/lib/currency';
import { CompareProvider } from '@/components/CompareContext';
import { Toaster } from '@/components/Toaster';

function PWAInit() {
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
  }, []);
  return null;
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#f44" />
        <meta name="description" content="AutoVault – Premium car explorer. Browse 200,000+ cars, compare specs, save favourites offline." />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-title" content="AutoVault" />
        <link rel="manifest" href="/manifest.json" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Archivo:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,300;1,400&family=Bebas+Neue&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
        <title>AutoVault — Find Your Drive</title>
      </head>
      <body>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange={false}>
          <CurrencyProvider>
            <CompareProvider>
              <PWAInit />
              <div className="min-h-screen bg-[hsl(var(--canvas))]">
                <Navbar />
                <main>{children}</main>
              </div>
              <Toaster />
            </CompareProvider>
          </CurrencyProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
