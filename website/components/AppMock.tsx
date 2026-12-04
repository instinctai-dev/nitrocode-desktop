'use client';

import {
  ArrowUp,
  ChevronDown,
  FileCode2,
  FolderOpen,
  Plus,
  Search,
  TerminalSquare,
} from 'lucide-react';
import { COPY, type Locale } from '@/lib/nitrocode-data';

interface AppMockProps {
  locale: Locale;
  className?: string;
}

const SESSIONS = [
  { label: 'Bakery landing page', active: true },
  { label: 'Menu section' },
  { label: 'Contact form' },
  { label: 'Sticky header' },
];

const BULLETS = [
  'Hero: headline, subtext, CTA button, and an animated CSS-drawn loaf with rising steam (no image files needed)',
  'Menu: three cards, Butter Croissant, Country Sourdough and Seasonal Galette, each with a description and price',
  'Contact: address, hours, email, plus a working contact form',
  'Sticky header, responsive layout, focus states and a prefers-reduced-motion fallback',
];

const FILES = [
  { path: '/tmp/proj/index.html', lines: '124 lines' },
  { path: '/tmp/proj/style.css', lines: '494 lines' },
];

function Rail({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-col gap-4 p-3 text-[11px] leading-snug">{children}</div>;
}

function RailLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-1.5 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#5E5E6B]">
      {children}
    </p>
  );
}

function RailRow({
  label,
  value,
  accent = false,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-2 py-[3px]">
      <span className="text-[#8A8A96]">{label}</span>
      <span className={accent ? 'font-medium text-[#FF3B4E]' : 'text-[#D7D7DE]'}>
        {value}
      </span>
    </div>
  );
}

/**
 * Coded mock-up of the Nitro Code app window (no screenshot).
 * Three panes on wide screens, conversation only on phones so the text stays readable.
 * The session content mirrors the real bakery demo run.
 */
export default function AppMock({ locale, className = '' }: AppMockProps) {
  const t = COPY[locale].appPreview;

  return (
    <figure className={`relative mx-auto w-full ${className}`}>
      <div
        dir="ltr"
        className="overflow-hidden rounded-xl border border-white/12 bg-[#08090C] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9),0_0_70px_-28px_rgba(229,25,45,0.6)] sm:rounded-2xl"
      >
        {/* Title bar */}
        <div className="flex items-center gap-2 border-b border-white/[0.08] bg-[#0C0D11] px-3 py-2 sm:px-4 sm:py-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#E5192D]/80 sm:h-3 sm:w-3" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/15 sm:h-3 sm:w-3" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/15 sm:h-3 sm:w-3" />
          <p className="mx-auto font-[family-name:var(--font-mono)] text-[10px] text-[#8E8E98] sm:text-xs">
            Nitro Code
          </p>
        </div>

        {/* App body */}
        <div className="flex min-h-0 bg-[#08090C]">
          {/* Left rail */}
          <aside className="hidden w-[176px] shrink-0 flex-col justify-between border-r border-white/[0.07] bg-[#0A0B0F] lg:flex xl:w-[196px]">
            <Rail>
              <div className="flex items-center gap-1.5 rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-1 text-[#6F6F7C]">
                <Search className="h-3 w-3" aria-hidden="true" />
                <span>Search</span>
              </div>

              <div>
                <RailLabel>Sessions</RailLabel>
                <ul className="space-y-0.5">
                  {SESSIONS.map((s) => (
                    <li
                      key={s.label}
                      className={`relative flex items-center gap-1.5 rounded-md px-2 py-[5px] ${
                        s.active
                          ? 'bg-white/[0.06] font-medium text-white'
                          : 'text-[#9A9AA6]'
                      }`}
                    >
                      {s.active ? (
                        <span className="absolute inset-y-1 left-0 w-[2px] rounded-full bg-[#E5192D]" />
                      ) : null}
                      <FileCode2
                        className={`h-3 w-3 shrink-0 ${s.active ? 'text-[#E5192D]' : 'text-[#5E5E6B]'}`}
                        aria-hidden="true"
                      />
                      <span className="truncate">{s.label}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <RailLabel>Project</RailLabel>
                <div className="flex items-center gap-1.5 rounded-md px-2 py-[5px] text-[#9A9AA6]">
                  <FolderOpen className="h-3 w-3 shrink-0 text-[#5E5E6B]" aria-hidden="true" />
                  <span className="truncate">Willow &amp; Crumb</span>
                </div>
                <div className="flex items-center gap-1.5 rounded-md px-2 py-[5px] text-[#5E5E6B]">
                  <Plus className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>New session</span>
                </div>
              </div>
            </Rail>

            <div className="flex items-center justify-between border-t border-white/[0.07] px-3 py-2 text-[10px] text-[#6F6F7C]">
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#E5192D]" />
                Local
              </span>
              <span className="font-[family-name:var(--font-mono)]">/tmp/proj</span>
            </div>
          </aside>

          {/* Conversation pane */}
          <div className="flex min-w-0 flex-1 flex-col">
            {/* Session header */}
            <div className="flex items-center gap-2 border-b border-white/[0.07] bg-[#0A0B0F] px-3 py-2 sm:px-4">
              <div className="flex items-center gap-1.5 rounded-md bg-white/[0.05] px-2 py-1 text-[10.5px] font-medium text-white sm:text-[11px]">
                <FileCode2 className="h-3 w-3 text-[#E5192D]" aria-hidden="true" />
                <span className="truncate">Bakery landing page</span>
              </div>
              <span className="hidden items-center gap-1 rounded-md px-1.5 py-1 text-[10.5px] text-[#6F6F7C] sm:flex">
                <Plus className="h-3 w-3" aria-hidden="true" />
              </span>
              <span className="ml-auto font-[family-name:var(--font-mono)] text-[10px] text-[#6F6F7C]">
                10k ctx
              </span>
            </div>

            {/* Transcript */}
            <div className="flex-1 space-y-3.5 overflow-hidden px-3 py-3.5 sm:px-4 sm:py-4">
              {/* User turn */}
              <div className="flex justify-end">
                <div className="max-w-[86%] rounded-lg border border-[#E5192D]/35 bg-[#E5192D]/12 px-2.5 py-2 text-[11.5px] leading-relaxed text-[#F2E9EA] sm:text-xs">
                  Build me a small landing page for a bakery with a hero, a menu with
                  three items and a contact section. Then list the files you made.
                </div>
              </div>

              {/* Agent turn */}
              <div className="space-y-2 text-[11.5px] leading-relaxed text-[#B9B9C4] sm:text-xs">
                <p className="text-[#E8E8EE]">
                  I&apos;ll build the bakery landing page for you.
                </p>
                <p className="flex items-center gap-1.5 text-[10.5px] text-[#7A7A87]">
                  <TerminalSquare className="h-3 w-3 text-[#E5192D]" aria-hidden="true" />
                  Used 3 Write, Shell
                </p>
                <p>
                  Built the landing page for{' '}
                  <span className="font-medium text-white">Willow &amp; Crumb</span>{' '}
                  bakery.
                </p>
                <p className="font-medium text-[#E8E8EE]">What&apos;s included:</p>
                <ul className="space-y-1.5 pl-3">
                  {BULLETS.map((b) => (
                    <li key={b} className="relative pl-2.5">
                      <span className="absolute left-0 top-[7px] h-1 w-1 rounded-full bg-[#E5192D]" />
                      {b}
                    </li>
                  ))}
                </ul>
                <p className="pt-0.5 font-medium text-[#E8E8EE]">Files made:</p>
                <ul className="space-y-1 pl-3">
                  {FILES.map((f) => (
                    <li key={f.path} className="relative pl-2.5">
                      <span className="absolute left-0 top-[7px] h-1 w-1 rounded-full bg-[#E5192D]" />
                      <span className="font-[family-name:var(--font-mono)] text-[10.5px] text-[#D7D7DE]">
                        {f.path}
                      </span>{' '}
                      <span className="text-[#7A7A87]">({f.lines})</span>
                    </li>
                  ))}
                </ul>
                <p>
                  Open{' '}
                  <span className="font-[family-name:var(--font-mono)] text-[10.5px] text-[#D7D7DE]">
                    index.html
                  </span>{' '}
                  in a browser to view it.
                  <span className="ml-0.5 inline-block h-[12px] w-[6px] translate-y-[2px] animate-[nitro-caret_1.05s_steps(1,end)_infinite] bg-[#E5192D]" />
                </p>

                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-1 text-[10px] text-[#6F6F7C]">
                  <span className="inline-flex items-center gap-1 rounded border border-[#E5192D]/40 bg-[#E5192D]/10 px-1.5 py-0.5 font-medium text-[#FF5A69]">
                    <span className="h-1.5 w-1.5 animate-[nitro-pulse_1.6s_ease-in-out_infinite] rounded-full bg-[#E5192D]" />
                    Build
                  </span>
                  <span className="font-[family-name:var(--font-mono)]">Big Pickle</span>
                  <span>·</span>
                  <span>29s</span>
                  <span>·</span>
                  <span>187.3 tok/s</span>
                </div>
              </div>
            </div>

            {/* Composer */}
            <div className="border-t border-white/[0.07] bg-[#0A0B0F] px-2.5 py-2.5 sm:px-3.5 sm:py-3">
              <div className="rounded-lg border border-white/[0.09] bg-[#0E0F14] px-2.5 py-2">
                <p className="text-[11px] text-[#6F6F7C] sm:text-[11.5px]">
                  Ask anything, / for commands, @ for context...
                </p>
                <div className="mt-2 flex items-center gap-1.5">
                  <span className="flex items-center gap-1 rounded border border-white/[0.08] px-1.5 py-0.5 text-[10px] text-[#9A9AA6]">
                    Build
                    <ChevronDown className="h-2.5 w-2.5" aria-hidden="true" />
                  </span>
                  <span className="flex items-center gap-1 rounded border border-white/[0.08] px-1.5 py-0.5 text-[10px] text-[#9A9AA6]">
                    Big Pickle
                    <span className="text-[#5E5E6B]">Free</span>
                    <ChevronDown className="h-2.5 w-2.5" aria-hidden="true" />
                  </span>
                  <span className="ml-auto flex h-6 w-6 items-center justify-center rounded-md bg-[#E5192D] text-white shadow-[0_0_16px_-4px_rgba(229,25,45,0.8)]">
                    <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right rail */}
          <aside className="hidden w-[196px] shrink-0 border-l border-white/[0.07] bg-[#0A0B0F] xl:block xl:w-[212px]">
            <Rail>
              <div>
                <RailLabel>Session</RailLabel>
                <RailRow label="Model" value="Big Pickle" />
                <RailRow label="Context" value="10k" />
              </div>
              <div>
                <RailLabel>Project</RailLabel>
                <RailRow label="Files changed" value="2" />
                <RailRow label="Lines added" value="+618" accent />
              </div>
              <div>
                <RailLabel>Tools used</RailLabel>
                <RailRow label="Write" value="3" />
                <RailRow label="Shell" value="1" />
              </div>
              <div>
                <RailLabel>Turn</RailLabel>
                <RailRow label="Duration" value="29s" />
                <RailRow label="Throughput" value="187.3 tok/s" />
              </div>
            </Rail>
          </aside>
        </div>
      </div>
      <figcaption className="mt-3 text-center text-[11px] text-[#71717A] sm:text-xs">
        {t.caption}
      </figcaption>
    </figure>
  );
}
