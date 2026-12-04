'use client';

import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import news from '@/lib/news.json';
import type { Locale } from '@/lib/nitrocode-data';

export default function NewsPage() {
  const [locale, setLocale] = useState<Locale>('en');
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
  }, [locale]);
  return (
    <div
      dir={locale === 'ar' ? 'rtl' : 'ltr'}
      lang={locale}
      className={`min-h-screen bg-[#060608] text-[#F4F4F6] ${locale === 'ar' ? 'arabic-messiri' : ''}`}
    >
      <Navbar locale={locale} onGetStarted={() => (window.location.href = '/#download')} onToggleLocale={() => setLocale(locale === 'en' ? 'ar' : 'en')} />
      <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <h1 className="font-[family-name:var(--font-display)] text-4xl font-bold text-white">
          {locale === 'ar' ? 'الأخبار والتحديثات' : 'News & changelog'}
        </h1>
        <div className="mt-10 space-y-6">
          {news.map((n) => (
            <article key={n.date + n.title.en} className="rounded-2xl border border-white/[0.08] bg-[#0C0D12] p-6">
              <time className="font-[family-name:var(--font-mono)] text-xs text-[#FF4D5E]">{n.date}</time>
              <h2 className="mt-2 text-xl font-semibold text-white">{n.title[locale]}</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">{n.body[locale]}</p>
            </article>
          ))}
        </div>
      </main>
      <Footer locale={locale} onToggleLocale={() => setLocale(locale === 'en' ? 'ar' : 'en')} />
    </div>
  );
}
