'use client';

import { useState } from 'react';
import { ArrowRight, CheckCircle2, MessageSquare, Terminal } from 'lucide-react';
import { COPY, type Locale } from '@/lib/nitrocode-data';

interface WorkflowSectionProps {
  locale: Locale;
}

export default function WorkflowSection({ locale }: WorkflowSectionProps) {
  const [activeStep, setActiveStep] = useState(0);
  const t = COPY[locale].workflow;
  const stepIcons = [Terminal, MessageSquare, CheckCircle2];

  return (
    <section
      id="workflow"
      className="border-y border-white/[0.07] bg-[#08090D] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left Intro Column */}
          <div className="lg:col-span-4">
            <p className="text-xs font-medium tracking-wide text-[#E5192D] sm:text-sm">
              {t.kicker}
            </p>
            <h2 className="mt-2.5 text-balance font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {t.headingStart}{' '}
              <span className="text-[#E5192D]">{t.headingAccent}</span>
            </h2>
            <p className="mt-3.5 text-sm leading-relaxed text-[#A1A1AA] sm:text-base">
              {t.desc}
            </p>
            <a
              href="#docs"
              className="mt-6 inline-flex whitespace-nowrap shrink-0 items-center gap-2 rounded-lg border border-white/12 bg-[#0E1016] px-4 py-2.5 text-sm font-medium text-white transition-colors duration-150 hover:border-[#E5192D]/50 hover:bg-[#14161E]"
            >
              <span>{t.cta}</span>
              <ArrowRight
                className="h-4 w-4 rtl:rotate-180"
                aria-hidden="true"
              />
            </a>
          </div>

          {/* Right 3-Step Interactive Cards */}
          <div className="lg:col-span-8">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {t.steps.map((step, idx) => {
                const Icon = stepIcons[idx] || Terminal;
                const isActive = activeStep === idx;

                return (
                  <button
                    key={step.num}
                    type="button"
                    onClick={() => setActiveStep(idx)}
                    className={`group flex flex-col justify-between rounded-2xl border p-6 text-start transition-all duration-150 cursor-pointer ${
                      isActive
                        ? 'border-[#E5192D]/60 bg-[#110D11]'
                        : 'border-white/[0.08] bg-[#0C0D12] hover:border-white/20'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span
                          className={`inline-flex h-7 w-7 items-center justify-center rounded-md font-[family-name:var(--font-mono)] text-xs font-bold tabular-nums ${
                            isActive
                              ? 'bg-[#E5192D] text-white'
                              : 'bg-white/[0.06] text-[#D4D4D8]'
                          }`}
                        >
                          {step.num}
                        </span>
                        <Icon
                          className={`h-5 w-5 transition-colors ${
                            isActive ? 'text-[#FF4D5E]' : 'text-[#71717A]'
                          }`}
                          aria-hidden="true"
                        />
                      </div>

                      <h3 className="mt-5 font-[family-name:var(--font-display)] text-lg font-semibold text-white">
                        {step.title}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-[#A1A1AA] sm:text-sm">
                        {step.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Step Command Readout */}
            <div className="mt-4 rounded-xl border border-white/[0.08] bg-[#060608] px-4 py-3.5 font-[family-name:var(--font-mono)] text-xs text-[#E4E4E7] sm:text-sm">
              <span className="me-2 text-[#E5192D]">
                [{t.steps[activeStep].num}]
              </span>
              <span>{t.steps[activeStep].cmd}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
