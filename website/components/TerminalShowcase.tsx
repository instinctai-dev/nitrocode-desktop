'use client';

import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  Activity,
  BarChart3,
  Check,
  CheckCircle2,
  Copy,
  Database,
  FolderKanban,
  LayoutDashboard,
  Play,
  RotateCcw,
  Settings,
  ShieldCheck,
} from 'lucide-react';
import {
  COPY,
  TERMINAL_SCENARIOS,
  type Locale,
  type TerminalScenario,
} from '@/lib/nitrocode-data';

interface TerminalShowcaseProps {
  locale: Locale;
}

export default function TerminalShowcase({ locale }: TerminalShowcaseProps) {
  const t = COPY[locale].terminal;
  const [selectedId, setSelectedId] = useState<TerminalScenario['id']>('dashboard');
  const [customPrompt, setCustomPrompt] = useState('');
  const [activePrompt, setActivePrompt] = useState<string | null>(null);
  const [completedSteps, setCompletedSteps] = useState<number>(4);
  const [isRunning, setIsRunning] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState(false);
  const [previewTab, setPreviewTab] = useState<'overview' | 'projects' | 'analytics'>('overview');

  const scenario =
    TERMINAL_SCENARIOS.find((s) => s.id === selectedId) ?? TERMINAL_SCENARIOS[0];

  const displayCommand = activePrompt
    ? `nitrocode "${activePrompt}"`
    : scenario.command;

  const runSimulation = (targetScenarioId?: TerminalScenario['id'], promptOverride?: string) => {
    if (targetScenarioId) {
      setSelectedId(targetScenarioId);
    }
    setActivePrompt(promptOverride ?? null);
    setIsRunning(true);
    setCompletedSteps(0);
  };

  useEffect(() => {
    if (!isRunning) return;
    const timer = setTimeout(() => {
      const next = completedSteps + 1;
      setCompletedSteps(next);
      if (next >= 4) {
        setIsRunning(false);
      }
    }, 420);
    return () => clearTimeout(timer);
  }, [isRunning, completedSteps]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customPrompt.trim();
    if (!trimmed) {
      runSimulation(selectedId);
      return;
    }
    runSimulation(selectedId, trimmed);
  };

  const handleCopyInstall = async () => {
    try {
      await navigator.clipboard.writeText(t.copyInstall);
      setCopiedCmd(true);
      setTimeout(() => setCopiedCmd(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <section id="terminal" className="py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-5 flex flex-col gap-1.5">
          <p className="text-xs font-medium tracking-wide text-[#E5192D] sm:text-sm">{t.installLabel}</p>
          <code className="w-fit max-w-full overflow-x-auto rounded-lg border border-white/12 bg-[#0C0D12] px-3 py-2 font-[family-name:var(--font-mono)] text-xs text-[#E4E4E7] sm:text-sm">
            {t.installCommand}
          </code>
          <p className="text-xs leading-relaxed text-[#A1A1AA] sm:text-sm">{t.installHint}</p>
          <p className="text-xs leading-relaxed text-[#71717A] sm:text-sm">{t.termuxHint}</p>
        </div>
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="crimson-frame overflow-hidden rounded-2xl border border-white/10 bg-[#0B0C10]"
        >
          {/* Terminal Window Chrome */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] bg-[#101117] px-4 py-3 sm:px-6">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2" aria-hidden="true">
                <span className="h-3 w-3 rounded-full bg-[#FF5F56]" />
                <span className="h-3 w-3 rounded-full bg-[#FFBD2E]" />
                <span className="h-3 w-3 rounded-full bg-[#3F3F46]" />
              </div>
              <span className="font-[family-name:var(--font-mono)] text-xs font-medium tracking-wider text-[#A1A1AA]">
                {t.windowTitle}
              </span>
            </div>

            {/* Interactive Scenario Segmented Tabs */}
            <div className={`${TERMINAL_SCENARIOS.length > 1 ? "flex" : "hidden"} flex-wrap items-center gap-1 rounded-lg border border-white/[0.08] bg-[#08090C] p-1`}>
              {TERMINAL_SCENARIOS.map((item) => {
                const active = item.id === selectedId && !activePrompt;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => runSimulation(item.id)}
                    className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 cursor-pointer ${
                      active
                        ? 'bg-[#E5192D] text-white'
                        : 'text-[#A1A1AA] hover:text-white'
                    }`}
                  >
                    {item.label[locale]}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => runSimulation(selectedId, activePrompt ?? undefined)}
              className="inline-flex whitespace-nowrap shrink-0 items-center gap-1.5 rounded-md border border-white/10 bg-[#161821] px-3 py-1.5 text-xs font-medium text-[#E4E4E7] transition-colors hover:border-[#E5192D]/50 hover:text-white cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.replayBtn}</span>
            </button>
          </div>

          {/* Terminal Split Body */}
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left CLI Execution Pane */}
            <div className="flex flex-col justify-between border-b border-white/[0.08] p-5 sm:p-7 lg:col-span-6 lg:border-b-0 lg:border-e">
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-[#71717A]">
                  <span>{t.interactiveLabel}</span>
                  <span className="font-[family-name:var(--font-mono)] tabular-nums text-[#A1A1AA]">
                    {scenario.duration} · {scenario.filesTouched} {t.filesModified}
                  </span>
                </div>

                {/* Active Command Line */}
                <div className="mt-4 rounded-xl border border-white/[0.07] bg-[#07080B] p-4 font-[family-name:var(--font-mono)] text-xs sm:text-sm">
                  <div className="flex items-start gap-2.5 text-emerald-400">
                    <span className="select-none text-[#E5192D]">&gt;</span>
                    <span className="break-words leading-relaxed">
                      {displayCommand}
                    </span>
                  </div>

                  {/* Step-by-Step Execution Stream */}
                  <ul className="mt-5 space-y-2.5">
                    {scenario.steps[locale].map((stepText, idx) => {
                      const done = idx < completedSteps;
                      const current = isRunning && idx === completedSteps;
                      return (
                        <li
                          key={stepText}
                          className={`flex items-start gap-2.5 text-xs leading-relaxed transition-opacity duration-200 ${
                            done || current ? 'opacity-100' : 'opacity-30'
                          }`}
                        >
                          {done ? (
                            <CheckCircle2
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400"
                              aria-hidden="true"
                            />
                          ) : (
                            <span
                              className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full border ${
                                current
                                  ? 'border-[#E5192D] bg-[#E5192D]/30'
                                  : 'border-white/25'
                              }`}
                              aria-hidden="true"
                            />
                          )}
                          <span
                            className={
                              done ? 'text-[#D4D4D8]' : 'text-[#8E8E98]'
                            }
                          >
                            {stepText}
                          </span>
                        </li>
                      );
                    })}
                  </ul>

                  {/* Completion Summary */}
                  {completedSteps >= 4 && (
                    <div className="mt-5 flex items-center gap-2 border-t border-white/[0.07] pt-3.5 text-xs font-medium text-emerald-400">
                      <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>
                        {activePrompt
                          ? locale === 'ar'
                            ? `تم تنفيذ "${activePrompt}" والتحقق من الاختبارات بنجاح.`
                            : `Completed "${activePrompt}" with all checks passing.`
                          : scenario.summary[locale]}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Custom Prompt Input + Quick Install Copy */}
              <div className="mt-5 space-y-3">
                <form onSubmit={handleFormSubmit} className="flex gap-2">
                  <input
                    type="text"
                    value={customPrompt}
                    onChange={(e) => setCustomPrompt(e.target.value)}
                    placeholder={t.promptPlaceholder}
                    aria-label={t.promptPlaceholder}
                    className="min-w-0 flex-1 rounded-lg border border-white/10 bg-[#07080B] px-3.5 py-2.5 font-[family-name:var(--font-mono)] text-xs text-white placeholder:text-[#71717A] focus:border-[#E5192D] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={isRunning}
                    className="inline-flex whitespace-nowrap shrink-0 items-center gap-1.5 rounded-lg bg-[#E5192D] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#C91325] disabled:opacity-60 cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isRunning ? t.runningBtn : t.runBtn}</span>
                  </button>
                </form>


              </div>
            </div>

            {/* Right Dynamic Generated Preview Pane */}
            <div className="bg-[#08090D] p-5 sm:p-7 lg:col-span-6">
              <div className="flex items-center justify-between text-xs text-[#8E8E98]">
                <span>{t.previewHeader}</span>
                <span className="font-[family-name:var(--font-mono)] text-[#E4E4E7]">
                  {scenario.label[locale]}
                </span>
              </div>

              {selectedId === 'dashboard' && (
                <div className="mt-4 grid grid-cols-1 overflow-hidden rounded-xl border border-white/10 bg-[#0D0E14] sm:grid-cols-12">
                  {/* Mini Sidebar */}
                  <div className="border-b border-white/[0.07] bg-[#0B0C11] p-3.5 sm:col-span-4 sm:border-b-0 sm:border-e">
                    <p className="font-[family-name:var(--font-display)] text-xs font-bold text-white">
                      Nitro Code
                    </p>
                    <div className="mt-3 space-y-1">
                      <button
                        type="button"
                        onClick={() => setPreviewTab('overview')}
                        className={`flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-xs transition-colors cursor-pointer ${
                          previewTab === 'overview'
                            ? 'bg-[#E5192D]/15 text-white'
                            : 'text-[#8E8E98] hover:text-white'
                        }`}
                      >
                        <LayoutDashboard className="h-3.5 w-3.5 text-[#E5192D]" />
                        <span>Dashboard</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewTab('projects')}
                        className={`flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-xs transition-colors cursor-pointer ${
                          previewTab === 'projects'
                            ? 'bg-[#E5192D]/15 text-white'
                            : 'text-[#8E8E98] hover:text-white'
                        }`}
                      >
                        <FolderKanban className="h-3.5 w-3.5" />
                        <span>Projects</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewTab('analytics')}
                        className={`flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-xs transition-colors cursor-pointer ${
                          previewTab === 'analytics'
                            ? 'bg-[#E5192D]/15 text-white'
                            : 'text-[#8E8E98] hover:text-white'
                        }`}
                      >
                        <BarChart3 className="h-3.5 w-3.5" />
                        <span>Analytics</span>
                      </button>
                      <div className="flex items-center gap-2 px-2.5 py-1.5 text-xs text-[#71717A]">
                        <Settings className="h-3.5 w-3.5" />
                        <span>Settings</span>
                      </div>
                    </div>
                  </div>

                  {/* Mini Content Canvas */}
                  <div className="p-4 sm:col-span-8">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-[family-name:var(--font-display)] text-sm font-semibold text-white">
                          {previewTab === 'overview'
                            ? 'Welcome back!'
                            : previewTab === 'projects'
                            ? 'Active Repositories'
                            : 'Build Velocity'}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#8E8E98]">
                          Generated with Nitro Code
                        </p>
                      </div>
                      <span className="rounded-md bg-[#E5192D]/15 px-2 py-0.5 font-[family-name:var(--font-mono)] text-[11px] font-semibold tabular-nums text-[#FF4D5E]">
                        -24% Latency
                      </span>
                    </div>

                    {/* Clean Revenue / Latency SVG Area Sparkline */}
                    <div className="mt-4 rounded-lg border border-white/[0.06] bg-[#08090D] p-3">
                      <svg
                        viewBox="0 0 280 96"
                        className="h-24 w-full overflow-visible"
                        role="img"
                        aria-label="Build latency trend chart"
                      >
                        <defs>
                          <linearGradient
                            id="nitroChartFill"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="0%"
                              stopColor="#E5192D"
                              stopOpacity="0.35"
                            />
                            <stop
                              offset="100%"
                              stopColor="#E5192D"
                              stopOpacity="0"
                            />
                          </linearGradient>
                        </defs>
                        <path
                          d="M0,78 L42,68 L84,72 L126,48 L168,54 L210,30 L252,22 L280,14 L280,96 L0,96 Z"
                          fill="url(#nitroChartFill)"
                        />
                        <path
                          d="M0,78 L42,68 L84,72 L126,48 L168,54 L210,30 L252,22 L280,14"
                          fill="none"
                          stroke="#E5192D"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>

                      <div className="mt-3 grid grid-cols-3 gap-2 border-t border-white/[0.06] pt-2.5 font-[family-name:var(--font-mono)] text-[11px] tabular-nums">
                        <div>
                          <span className="text-[#71717A]">p95</span>
                          <p className="font-semibold text-white">18.4ms</p>
                        </div>
                        <div>
                          <span className="text-[#71717A]">Pass Rate</span>
                          <p className="font-semibold text-emerald-400">99.1%</p>
                        </div>
                        <div>
                          <span className="text-[#71717A]">Commits</span>
                          <p className="font-semibold text-white">142</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {selectedId === 'api' && (
                <div className="mt-4 space-y-3 rounded-xl border border-white/10 bg-[#0D0E14] p-4 font-[family-name:var(--font-mono)] text-xs">
                  <div className="flex items-center justify-between border-b border-white/[0.07] pb-2.5">
                    <span className="inline-flex items-center gap-2 text-white">
                      <ShieldCheck className="h-4 w-4 text-[#E5192D]" />
                      Generated Route Contract
                    </span>
                    <span className="text-emerald-400">18/18 tests</span>
                  </div>
                  <div className="space-y-2">
                    {[
                      { method: 'POST', path: '/api/auth/session', status: '201 Created' },
                      { method: 'GET', path: '/api/projects', status: '200 OK · RBAC' },
                      { method: 'PATCH', path: '/api/tokens/[id]', status: '200 OK · Zod' },
                    ].map((route) => (
                      <div
                        key={route.path}
                        className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-[#08090D] px-3 py-2"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="font-semibold text-[#FF4D5E]">
                            {route.method}
                          </span>
                          <span className="text-[#E4E4E7]">{route.path}</span>
                        </div>
                        <span className="text-[11px] text-[#8E8E98]">
                          {route.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedId === 'sql' && (
                <div className="mt-4 space-y-3 rounded-xl border border-white/10 bg-[#0D0E14] p-4 font-[family-name:var(--font-mono)] text-xs">
                  <div className="flex items-center justify-between border-b border-white/[0.07] pb-2.5">
                    <span className="inline-flex items-center gap-2 text-white">
                      <Database className="h-4 w-4 text-[#E5192D]" />
                      Query Plan Diff
                    </span>
                    <span className="tabular-nums text-emerald-400">
                      412ms → 18ms
                    </span>
                  </div>
                  <div className="space-y-2">
                    <div className="rounded-lg border border-white/[0.06] bg-[#08090D] p-3 text-[#A1A1AA]">
                      <p className="text-[11px] text-[#FF4D5E]">
                        - Seq Scan on invoices_ledger (cost=0.00..18420.10)
                      </p>
                      <p className="mt-1.5 text-[11px] text-emerald-400">
                        + Index Scan using idx_invoices_org_created (cost=0.42..41.80)
                      </p>
                    </div>
                    <div className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-[#08090D] px-3 py-2 text-[11px] text-[#D4D4D8]">
                      <span className="inline-flex items-center gap-1.5">
                        <Activity className="h-3.5 w-3.5 text-[#E5192D]" />
                        Migration 0042_add_composite_idx.sql
                      </span>
                      <span className="text-emerald-400">Verified</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
