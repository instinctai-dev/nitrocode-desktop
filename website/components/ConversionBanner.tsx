'use client';

import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { COPY, RELEASE_V14_URL, type Locale } from '@/lib/nitrocode-data';

interface ConversionBannerProps {
  locale: Locale;
}

export default function ConversionBanner({ locale }: ConversionBannerProps) {
  const t = COPY[locale].banner;

  return (
    <section className="py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="crimson-frame-strong relative overflow-hidden rounded-2xl border border-[#E5192D]/35 bg-gradient-to-r from-[#13090C] via-[#0B0C10] to-[#13090C] p-8 sm:p-10 lg:px-12">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <h2 className="text-balance font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {t.heading}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#B4B4BE] sm:text-base">
                {t.sub}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href="#download"
                className="inline-flex whitespace-nowrap shrink-0 items-center gap-2 rounded-lg bg-[#E5192D] px-6 py-3 text-sm font-semibold text-white transition-all duration-150 hover:bg-[#C91325] active:scale-[0.98]"
              >
                <span>{t.primaryCta}</span>
                <ArrowRight
                  className="h-4 w-4 rtl:rotate-180"
                  aria-hidden="true"
                />
              </a>

              <a
                href={RELEASE_V14_URL}
                className="inline-flex whitespace-nowrap shrink-0 items-center gap-2 rounded-lg border border-white/12 bg-[#0D0E13] px-5 py-3 text-sm font-medium text-[#E4E4E7] transition-colors hover:border-white/25 hover:text-white"
              >
                <span>{t.secondaryCta}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
