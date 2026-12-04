'use client';

import {
  AlertTriangle,
  ArrowUpRight,
  Download,
  Laptop,
  Monitor,
  Terminal,
} from 'lucide-react';
import {
  COPY,
  DOWNLOAD_TARGETS,
  RELEASE_V14_URL,
  type Locale,
} from '@/lib/nitrocode-data';
import { useLatestRelease } from '@/lib/use-latest-release';

interface DownloadSectionProps {
  locale: Locale;
}

export default function DownloadSection({ locale }: DownloadSectionProps) {
  const t = COPY[locale].download;
  const release = useLatestRelease();

  const platformIcons = {
    windows: Monitor,
    macos: Laptop,
    linux: Terminal,
  } as const;

  return (
    <section id="download" className="py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-[#E5192D] sm:text-sm">
              {t.kicker}
            </p>
            <h2 className="mt-2.5 text-balance font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {t.heading}
            </h2>
            <p className="mt-3.5 text-sm leading-relaxed text-[#A1A1AA] sm:text-base">
              {t.subheading}
            </p>
          </div>

          <a
            href={RELEASE_V14_URL}
            className="inline-flex w-fit whitespace-nowrap shrink-0 items-center gap-2 rounded-lg border border-white/12 bg-[#0C0D12] px-4 py-2.5 text-xs font-medium text-[#E4E4E7] transition-colors hover:border-[#E5192D]/50 hover:text-white sm:text-sm"
          >
            <span>{t.releaseNotesLink}</span>
            <ArrowUpRight className="h-4 w-4 text-[#E5192D]" aria-hidden="true" />
          </a>
        </div>

        {/* Three Distinct Platform Download Cards (distinct release versions per platform) */}
        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          {DOWNLOAD_TARGETS.map((target) => {
            const Icon = platformIcons[target.id];
            // Resolved live from the newest GitHub release; no tag or URL is hardcoded.
            const directHref = release.assets[target.id] ?? target.href;
            // A platform missing from the release is not a link; the releases page is
            // only a fallback for when the API itself is unreachable.
            const href = directHref || (release.status === 'none' ? release.fallbackUrl : '');
            const isLatest = Boolean(href);
            // A platform with no asset in the newest release has no tag and no format to show: say so plainly
            // instead of printing the release tag next to a "coming soon" button.
            const hasAsset = Boolean(directHref);
            const releaseTag = release.tag || target.releaseTag;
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
              <article
                key={target.id}
                className={`flex flex-col justify-between rounded-2xl border p-6 transition-colors duration-150 sm:p-7 ${
                  isLatest
                    ? 'border-[#E5192D]/45 bg-[#100B0F]'
                    : 'border-white/[0.08] bg-[#0C0D12] hover:border-white/20'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E5192D]/25 bg-[#E5192D]/10 text-[#FF3B4E]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>

                    {/* Explicit per-platform release tag metadata (unboxed) */}
                    {hasAsset ? (
                      <div className="text-end font-[family-name:var(--font-mono)] text-xs">
                        <p
                          className={
                            isLatest
                              ? 'font-semibold text-[#FF4D5E]'
                              : 'font-medium text-[#D4D4D8]'
                          }
                        >
                          {releaseLabel}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#71717A]">
                          {releaseTag}
                        </p>
                      </div>
                    ) : (
                      <p className="text-end font-[family-name:var(--font-mono)] text-[11px] text-[#71717A]">
                        {locale === 'ar' ? 'لا يوجد إصدار بعد' : 'No build yet'}
                      </p>
                    )}
                  </div>

                  <h3 className="mt-5 font-[family-name:var(--font-display)] text-xl font-bold text-white">
                    {target.platform} {target.arch}
                  </h3>
                  {hasAsset && (
                    <p className="mt-1 font-[family-name:var(--font-mono)] text-xs text-[#8E8E98]">
                      {target.fileFormat}
                    </p>
                  )}

                  {hasAsset && target.note && (
                    <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/[0.06] p-3.5 text-xs leading-relaxed text-amber-200/90">
                      <AlertTriangle
                        className="mt-0.5 h-4 w-4 shrink-0 text-amber-400"
                        aria-hidden="true"
                      />
                      <span>{target.note[locale]}</span>
                    </div>
                  )}
                </div>

                <div className="mt-7">
                  <a
                    href={href || undefined}
                    aria-disabled={!href}
                    download
                    className={`inline-flex w-full whitespace-nowrap items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold transition-colors duration-150 ${
                      isLatest
                        ? 'bg-[#E5192D] text-white hover:bg-[#C91325]'
                        : 'pointer-events-none border border-white/14 bg-[#14161E] text-white hover:border-[#E5192D]/60 hover:bg-[#191B24]'
                    }`}
                  >
                    <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{buttonLabel}</span>
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
