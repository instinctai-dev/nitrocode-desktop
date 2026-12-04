'use client';

import Image from 'next/image';
import { COPY, type Locale } from '@/lib/nitrocode-data';

interface AppPreviewProps {
  locale: Locale;
}

export default function AppPreview({ locale }: AppPreviewProps) {
  const t = COPY[locale].appPreview;

  return (
    <section id="app" className="relative scroll-mt-20 overflow-hidden pb-14 pt-2 sm:pb-20">
      {/* Deep crimson glow behind the window */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-10 h-[420px] w-[min(900px,92vw)] -translate-x-1/2 rounded-full bg-[#E5192D]/16 blur-[130px]"
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-medium tracking-wide text-[#E5192D] sm:text-sm">
            {t.kicker}
          </p>
          <h2 className="mt-2.5 text-balance font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {t.heading}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA] sm:text-base">
            {t.sub}
          </p>
        </div>

        {/* Window frame */}
        <div className="relative mx-auto mt-9 max-w-5xl sm:mt-12">
          <div dir="ltr" className="overflow-hidden rounded-xl border border-white/12 bg-[#0B0C11] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9),0_0_60px_-30px_rgba(229,25,45,0.55)] sm:rounded-2xl">
            {/* Title bar */}
            <div className="flex items-center gap-2 border-b border-white/[0.08] bg-[#0E0F14] px-3 py-2 sm:px-4 sm:py-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#E5192D]/80 sm:h-3 sm:w-3" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/15 sm:h-3 sm:w-3" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/15 sm:h-3 sm:w-3" />
              <p className="mx-auto font-[family-name:var(--font-mono)] text-[10px] text-[#8E8E98] sm:text-xs">
                Nitro Code
              </p>
              <span className="hidden text-[10px] text-[#5B5B66] sm:inline sm:text-xs">
                {t.windowTag}
              </span>
            </div>

            <Image
              src="/images/app-preview.png"
              alt={t.alt}
              width={1280}
              height={800}
              sizes="(max-width: 1024px) 100vw, 1024px"
              className="block h-auto w-full"
              priority={false}
            />
          </div>
          <p className="mt-3 text-center text-[11px] text-[#71717A] sm:text-xs">
            {t.caption}
          </p>
        </div>
      </div>
    </section>
  );
}
