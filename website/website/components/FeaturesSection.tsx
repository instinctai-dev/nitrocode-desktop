'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import { Cpu, GitBranch, Puzzle, Terminal, Zap } from 'lucide-react';
import { COPY, type Locale } from '@/lib/nitrocode-data';

interface FeaturesSectionProps {
  locale: Locale;
}

const MODEL_PROVIDERS = [
  { id: 'gemini', label: 'Gemini 2.5 Pro', latency: '210ms TTFT' },
  { id: 'claude', label: 'Claude Sonnet', latency: '260ms TTFT' },
  { id: 'ollama', label: 'Local Ollama', latency: 'On-device' },
] as const;

export default function FeaturesSection({ locale }: FeaturesSectionProps) {
  const t = COPY[locale].features;
  const [activeProvider, setActiveProvider] =
    useState<(typeof MODEL_PROVIDERS)[number]['id']>('gemini');

  const icons = [Zap, Terminal, Puzzle, GitBranch];

  return (
    <section id="features" className="py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-2xl">
          <p className="text-xs font-medium tracking-wide text-[#E5192D] sm:text-sm">
            {t.kicker}
          </p>
          <h2 className="mt-2.5 text-balance font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {t.headingStart}{' '}
            <span className="text-[#E5192D]">{t.headingAccent}</span>
          </h2>
          <p className="mt-3.5 text-base leading-relaxed text-[#A1A1AA]">
            {t.subheading}
          </p>
        </div>

        {/* Asymmetric Bento Grid (1-level surface elevation, hairline borders) */}
        <div className="mt-12 grid grid-cols-1 gap-5 lg:grid-cols-3">
          {t.items.map((item, idx) => {
            const Icon = icons[idx] || Cpu;
            const isWide = idx === 0 || idx === 3;

            return (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.35,
                  delay: idx * 0.05,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className={`flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0C0D12] p-6 transition-colors duration-150 hover:border-[#E5192D]/35 sm:p-7 ${
                  isWide ? 'lg:col-span-2' : 'lg:col-span-1'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5192D]/25 bg-[#E5192D]/10 text-[#FF3B4E]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <span className="font-[family-name:var(--font-mono)] text-xs font-medium tabular-nums text-[#71717A]">
                      {item.id} · {item.detail}
                    </span>
                  </div>

                  <h3 className="mt-5 font-[family-name:var(--font-display)] text-xl font-semibold text-white">
                    {item.id}. {item.title}
                  </h3>
                  <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-[#A1A1AA]">
                    {item.desc}
                  </p>
                </div>

                {/* Card-specific interactive detail for wide bento anchors */}
                {idx === 0 && (
                  <div className="mt-6 grid grid-cols-2 gap-3 border-t border-white/[0.07] pt-5 sm:grid-cols-4">
                    {[
                      { step: '01', name: 'AST Map' },
                      { step: '02', name: 'Multi-File Patch' },
                      { step: '03', name: 'Typecheck' },
                      { step: '04', name: 'Test Runner' },
                    ].map((node) => (
                      <div
                        key={node.step}
                        className="rounded-lg bg-[#07080B] px-3 py-2.5"
                      >
                        <span className="font-[family-name:var(--font-mono)] text-[11px] tabular-nums text-[#E5192D]">
                          {node.step}
                        </span>
                        <p className="mt-0.5 text-xs font-medium text-[#E4E4E7]">
                          {node.name}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {idx === 3 && (
                  <div className="mt-6 border-t border-white/[0.07] pt-5">
                    <div className="flex flex-wrap items-center gap-2">
                      {MODEL_PROVIDERS.map((provider) => {
                        const isActive = activeProvider === provider.id;
                        return (
                          <button
                            key={provider.id}
                            type="button"
                            onClick={() => setActiveProvider(provider.id)}
                            className={`whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors duration-150 cursor-pointer ${
                              isActive
                                ? 'border-[#E5192D] bg-[#E5192D]/15 text-white'
                                : 'border-white/10 bg-[#07080B] text-[#A1A1AA] hover:text-white'
                            }`}
                          >
                            {provider.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </motion.article>
            );
          })}
        </div>

      </div>
    </section>
  );
}
