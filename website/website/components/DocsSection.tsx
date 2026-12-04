'use client';

import { useState } from 'react';
import { Check, Copy, Terminal } from 'lucide-react';
import { COPY, type Locale } from '@/lib/nitrocode-data';

interface DocsSectionProps {
  locale: Locale;
}

export default function DocsSection({ locale }: DocsSectionProps) {
  const [activeDocTab, setActiveDocTab] = useState<string>('install');
  const [copiedCode, setCopiedCode] = useState(false);

  const td = COPY[locale].docs;
  const currentDoc =
    td.tabs.find((tab) => tab.id === activeDocTab) ?? td.tabs[0];

  const handleCopyDoc = async () => {
    try {
      await navigator.clipboard.writeText(currentDoc.code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <section
      id="docs"
      className="border-t border-white/[0.07] bg-[#08090D] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium tracking-wide text-[#E5192D] sm:text-sm">
              {td.kicker}
            </p>
            <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {td.heading}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-lg border border-white/10 bg-[#060608] p-1">
            {td.tabs.map((tab) => {
              const active = tab.id === activeDocTab;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveDocTab(tab.id)}
                  className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#E5192D] text-white'
                      : 'text-[#A1A1AA] hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#060608]">
          <div className="flex items-center justify-between border-b border-white/[0.07] bg-[#0C0D12] px-4 py-2.5">
            <span className="inline-flex items-center gap-2 font-[family-name:var(--font-mono)] text-xs text-[#A1A1AA]">
              <Terminal className="h-3.5 w-3.5 text-[#E5192D]" />
              <span>{currentDoc.label}</span>
            </span>
            <button
              type="button"
              onClick={handleCopyDoc}
              className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-[#D4D4D8] hover:bg-white/5 hover:text-white cursor-pointer"
            >
              {copiedCode ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  <span className="text-emerald-400">
                    {COPY[locale].hero.copied}
                  </span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
          <pre
            dir="ltr"
            className="overflow-x-auto p-5 font-[family-name:var(--font-mono)] text-xs leading-relaxed text-[#E4E4E7] sm:text-sm"
          >
            <code>{currentDoc.code}</code>
          </pre>
        </div>
      </div>
    </section>
  );
}
