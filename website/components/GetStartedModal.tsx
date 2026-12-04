'use client';

import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  Terminal,
  X,
} from 'lucide-react';
import { COPY, DOWNLOAD_TARGETS, type Locale } from '@/lib/nitrocode-data';
import { useLatestRelease } from '@/lib/use-latest-release';

interface GetStartedModalProps {
  open: boolean;
  locale: Locale;
  onClose: () => void;
}

const OS_COMMANDS = {
  'CLI': 'CLI install is coming soon',
} as const;

export default function GetStartedModal({
  open,
  locale,
  onClose,
}: GetStartedModalProps) {
  const [tab, setTab] = useState<'desktop' | 'cli'>('desktop');
  const [os, setOs] = useState<keyof typeof OS_COMMANDS>('CLI');
  const [copied, setCopied] = useState(false);
  const release = useLatestRelease();

  if (!open) return null;

  const t = COPY[locale].modal;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(OS_COMMANDS[os]);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="nitrocode-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <div className="crimson-frame relative w-full max-w-lg rounded-2xl border border-white/12 bg-[#0B0C11] p-6 sm:p-7">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 end-4 inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#A1A1AA] transition-colors hover:bg-white/5 hover:text-white cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <h3
          id="nitrocode-modal-title"
          className="font-[family-name:var(--font-display)] text-xl font-bold text-white"
        >
          {t.title}
        </h3>
        <p className="mt-1.5 text-sm text-[#A1A1AA]">{t.subtitle}</p>

        {/* Modal Mode Switch */}
        <div className="mt-5 grid grid-cols-2 gap-1 rounded-lg border border-white/10 bg-[#060608] p-1">
          <button
            type="button"
            onClick={() => setTab('desktop')}
            className={`rounded-md py-2 text-xs font-semibold transition-colors cursor-pointer ${
              tab === 'desktop'
                ? 'bg-[#E5192D] text-white'
                : 'text-[#A1A1AA] hover:text-white'
            }`}
          >
            {t.tabDesktop}
          </button>
          <button
            type="button"
            onClick={() => setTab('cli')}
            className={`rounded-md py-2 text-xs font-semibold transition-colors cursor-pointer ${
              tab === 'cli'
                ? 'bg-[#E5192D] text-white'
                : 'text-[#A1A1AA] hover:text-white'
            }`}
          >
            {t.tabCli}
          </button>
        </div>

        {tab === 'desktop' ? (
          <div className="mt-5 space-y-3">
            {DOWNLOAD_TARGETS.map((target) => {
              const directHref = release.assets[target.id] ?? target.href;
              const href = directHref || (release.status === 'none' ? release.fallbackUrl : '');
              const releaseLabel = release.tag
                ? locale === 'ar'
                  ? 'أحدث إصدار'
                  : 'Latest release'
                : target.releaseLabel[locale];
              const buttonLabel = directHref
                ? locale === 'ar'
                  ? 'تحميل ' + target.platform + ' ' + target.arch
                  : 'Download ' + target.platform + ' ' + target.arch
                : release.status === 'none'
                  ? locale === 'ar'
                    ? 'الإصدارات على GitHub'
                    : 'Releases on GitHub'
                  : target.buttonLabel[locale];
              return (
              <div
                key={target.id}
                className="rounded-xl border border-white/10 bg-[#07080C] p-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {target.platform} {target.arch}
                    </p>
                    <p className="mt-0.5 font-[family-name:var(--font-mono)] text-[11px] text-[#8E8E98]">
                      {releaseLabel} · {target.fileFormat}
                    </p>
                  </div>

                  <a
                    href={href || undefined}
                    aria-disabled={!href}
                    download
                    className={`inline-flex whitespace-nowrap shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold text-white transition-colors ${href ? "bg-[#E5192D] hover:bg-[#C91325]" : "pointer-events-none bg-white/10 text-white/60"}`}
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{buttonLabel}</span>
                  </a>
                </div>

                {target.note && (
                  <p className="mt-2.5 flex items-start gap-2 text-[11px] leading-relaxed text-amber-200/90">
                    <AlertTriangle
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400"
                      aria-hidden="true"
                    />
                    <span>{target.note[locale]}</span>
                  </p>
                )}
              </div>
              );
            })}
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            <div className="flex items-center gap-2">
              {(Object.keys(OS_COMMANDS) as (keyof typeof OS_COMMANDS)[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setOs(key)}
                  className={`rounded-md border px-3 py-1.5 font-[family-name:var(--font-mono)] text-xs transition-colors cursor-pointer ${
                    os === key
                      ? 'border-[#E5192D] bg-[#E5192D]/15 text-white'
                      : 'border-white/10 bg-[#07080B] text-[#A1A1AA] hover:text-white'
                  }`}
                >
                  {key}
                </button>
              ))}
            </div>

            <div
              dir="ltr"
              className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#060608] px-4 py-3.5 font-[family-name:var(--font-mono)] text-xs text-white"
            >
              <span className="inline-flex items-center gap-2 overflow-x-auto">
                <Terminal className="h-4 w-4 shrink-0 text-[#E5192D]" />
                <span>{OS_COMMANDS[os]}</span>
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs text-[#D4D4D8] hover:bg-white/5 hover:text-white cursor-pointer"
              >
                {copied ? (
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
          </div>
        )}
      </div>
    </div>
  );
}
