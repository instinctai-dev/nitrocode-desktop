'use client';

import { useState } from 'react';
import Image from 'next/image';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Box,
  Check,
  Copy,
  Github,
  Globe,
  Terminal,
  Zap,
} from 'lucide-react';
import { COPY, RELEASE_V14_URL, type Locale } from '@/lib/nitrocode-data';

interface HeroSectionProps {
  locale: Locale;
  onToggleLocale: () => void;
  onGetStarted: () => void;
}

export default function HeroSection({
  locale,
  onToggleLocale,
  onGetStarted,
}: HeroSectionProps) {
  const [copiedCli, setCopiedCli] = useState(false);
  const [imgError, setImgError] = useState(false);
  const t = COPY[locale].hero;

  const handleCopyCli = async () => {
    try {
      await navigator.clipboard.writeText(t.copyCli);
      setCopiedCli(true);
      setTimeout(() => setCopiedCli(false), 1800);
    } catch {
      // Fallback ignored if clipboard is restricted
    }
  };

  const pillarIcons = [Zap, Terminal, Box];

  return (
    <section
      id="top"
      className="relative overflow-hidden pt-12 pb-12 sm:pt-16 sm:pb-16 lg:pt-20 lg:pb-20"
    >
      {/* Subtle atmospheric crimson backdrop glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 h-[520px] w-[520px] rounded-full bg-[#E5192D]/14 blur-[140px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-40 -left-24 h-[380px] w-[380px] rounded-full bg-[#E5192D]/8 blur-[130px]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Copy Column */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            {/* Unboxed typographic kicker + clean language switch */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-medium tracking-wide text-[#A1A1AA] sm:text-sm">
                {t.kicker}
              </p>

              <button
                type="button"
                onClick={onToggleLocale}
                className="hidden md:inline-flex whitespace-nowrap shrink-0 items-center gap-1.5 rounded-md border border-white/10 bg-[#0C0D12] px-2.5 py-1 text-xs font-medium text-[#E4E4E7] transition-colors hover:border-[#E5192D]/45 hover:text-white cursor-pointer"
              >
                <Globe className="h-3.5 w-3.5 text-[#E5192D]" aria-hidden="true" />
                <span>{t.switchLangLabel}</span>
              </button>
            </div>

            <h1 className="mt-4 max-w-2xl text-balance font-[family-name:var(--font-display)] text-[clamp(2.5rem,4.8vw,4.15rem)] font-extrabold leading-[1.08] tracking-tight text-white">
              {t.titleStart}
              <br />
              <span className="text-[#E5192D]">{t.titleAccent}</span>{' '}
              {t.titleEnd}
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#B4B4BE] sm:text-lg">
              {t.subtitle}
            </p>

            {/* Primary & Secondary Actions */}
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href="#download"
                onClick={(e) => {
                  e.preventDefault();
                  onGetStarted();
                }}
                className="inline-flex whitespace-nowrap shrink-0 items-center gap-2 rounded-lg bg-[#E5192D] px-6 py-3 text-sm font-semibold text-white transition-all duration-150 hover:bg-[#C91325] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5192D] focus-visible:ring-offset-2 focus-visible:ring-offset-[#060608] cursor-pointer"
              >
                <span>{t.primaryCta}</span>
                <ArrowRight
                  className="h-4 w-4 rtl:rotate-180"
                  aria-hidden="true"
                />
              </a>

              <a
                href={RELEASE_V14_URL}
                className="inline-flex whitespace-nowrap shrink-0 items-center gap-2 rounded-lg border border-white/12 bg-[#0D0E12] px-5 py-3 text-sm font-medium text-[#E4E4E7] transition-colors duration-150 hover:border-white/25 hover:bg-[#14151B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
              >
                <Github className="h-4 w-4" aria-hidden="true" />
                <span>{t.secondaryCta}</span>
              </a>

              {t.copyCli ? (
              <button
                type="button"
                onClick={handleCopyCli}
                aria-label="Copy CLI quickstart command"
                dir="ltr"
                className="inline-flex whitespace-nowrap shrink-0 items-center gap-2 rounded-lg border border-white/[0.08] bg-transparent px-4 py-3 font-[family-name:var(--font-mono)] text-xs text-[#D4D4D8] transition-colors duration-150 hover:border-[#E5192D]/40 hover:text-white cursor-pointer"
              >
                <span className="text-[#E5192D]">$</span>
                <span>{t.copyCli}</span>
                {copiedCli ? (
                  <span className="inline-flex items-center gap-1 text-emerald-400">
                    <Check className="h-3.5 w-3.5" />
                    {t.copied}
                  </span>
                ) : (
                  <Copy className="h-3.5 w-3.5 text-[#71717A]" />
                )}
              </button>
              ) : null}
            </div>

            {/* Unboxed 3-item Capability Strip */}
            <div className="mt-10 grid grid-cols-1 gap-5 border-t border-white/[0.08] pt-6 sm:grid-cols-3 sm:gap-6">
              {t.pillars.map((pillar, idx) => {
                const Icon = pillarIcons[idx] || Terminal;
                return (
                  <div key={pillar.label} className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#E5192D]/25 bg-[#E5192D]/10 text-[#FF3B4E]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {pillar.label}
                      </p>
                      <p className="mt-0.5 text-xs leading-snug text-[#8E8E98]">
                        {pillar.sub}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Right Mascot Visual Column */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex items-center justify-center lg:col-span-5"
          >
            <div className="relative w-full max-w-[440px]">
              {/* Radial crimson aura behind hero emblem */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-6 rounded-full bg-radial from-[#E5192D]/30 via-[#E5192D]/10 to-transparent blur-2xl"
              />

              {!imgError ? (
                <div className="relative mx-auto aspect-square w-full max-w-[380px]">
                  <Image
                    src="/images/nitrocode-hero-icon.png"
                    alt="Nitro Code orbital coding agent emblem"
                    fill
                    priority
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="object-contain drop-shadow-[0_24px_48px_rgba(229,25,45,0.28)]"
                  />
                  {/* Soft edge vignette blending into #060608 canvas */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-3xl "
                  />
                </div>
              ) : (
                <div className="flex aspect-[4/3] w-full flex-col items-center justify-center rounded-3xl border border-[#E5192D]/30 bg-gradient-to-br from-[#14090C] to-[#060608] p-8 text-center">
                  <Terminal className="h-12 w-12 text-[#E5192D]" />
                  <p className="mt-3 font-[family-name:var(--font-display)] text-lg font-bold text-white">
                    Nitro Code
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
