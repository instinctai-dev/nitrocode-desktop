'use client';

import Image from 'next/image';
import { COPY, type Locale } from '@/lib/nitrocode-data';

interface AppWindowProps {
  locale: Locale;
  className?: string;
  priority?: boolean;
}

/**
 * Real Nitro Code desktop screenshot inside a drawn window frame.
 * The frame stays LTR even in Arabic so the window chrome is not mirrored.
 */
export default function AppWindow({
  locale,
  className = '',
  priority = false,
}: AppWindowProps) {
  const t = COPY[locale].appPreview;

  return (
    <div className={`relative mx-auto w-full ${className}`}>
      <div
        dir="ltr"
        className="overflow-hidden rounded-xl border border-white/12 bg-[#0B0C11] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9),0_0_70px_-28px_rgba(229,25,45,0.6)] sm:rounded-2xl"
      >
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
          width={2880}
          height={1800}
          sizes="(max-width: 1024px) 100vw, 1100px"
          priority={priority}
          className="block h-auto w-full"
        />
      </div>
      <p className="mt-3 text-center text-[11px] text-[#71717A] sm:text-xs">
        {t.caption}
      </p>
    </div>
  );
}
