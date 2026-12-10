"use client"

import { MotionConfig } from "motion/react"
import type { ReactNode } from "react"
import type { Locale } from "@/lib/nitrocode-data"
import Navbar from "@/components/Navbar"
import Footer from "@/components/Footer"

interface InfoPageProps {
  locale: Locale
  /** The English and Arabic URLs of this page, used by the language switch. */
  enHref: string
  arHref: string
  children: ReactNode
}

/**
 * Shell for the text pages (what is NitroCode AI, comparisons). Same header,
 * footer and dark palette as the landing page, but a narrow reading column so
 * the copy stays the main thing on the page for readers and for crawlers.
 */
export default function InfoPage({ locale, enHref, arHref, children }: InfoPageProps) {
  const home = locale === "ar" ? "/ar/" : "/"
  const otherHref = locale === "ar" ? enHref : arHref

  const goToDownload = () => {
    window.location.href = `${home}#download`
  }

  const switchLanguage = () => {
    window.location.href = otherHref
  }

  return (
    <MotionConfig reducedMotion="user">
      <div
        dir={locale === "ar" ? "rtl" : "ltr"}
        lang={locale}
        className={`min-h-screen bg-[#060608] text-[#F4F4F6] antialiased ${locale === "ar" ? "arabic-messiri" : ""}`}
      >
        <Navbar
          locale={locale}
          onGetStarted={goToDownload}
          onToggleLocale={switchLanguage}
          localeHref={otherHref}
        />

        <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <article className="space-y-5 text-[15px] leading-relaxed text-[#B4B4BE] sm:text-base">
            {children}
          </article>
        </main>

        <Footer locale={locale} onToggleLocale={switchLanguage} localeHref={otherHref} />
      </div>
    </MotionConfig>
  )
}

/* Small typography helpers so the pages stay readable and consistent. */

export function Lead({ children }: { children: ReactNode }) {
  return <p className="text-lg leading-relaxed text-[#D4D4DA] sm:text-xl">{children}</p>
}

export function H2({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <h2
      id={id}
      className="pt-4 font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight text-white sm:text-3xl"
    >
      {children}
    </h2>
  )
}

export function H3({ children }: { children: ReactNode }) {
  return <h3 className="pt-2 text-lg font-semibold text-white sm:text-xl">{children}</h3>
}

export function P({ children }: { children: ReactNode }) {
  return <p className="text-[#B4B4BE]">{children}</p>
}

export function UL({ children }: { children: ReactNode }) {
  return <ul className="list-disc space-y-2 ps-5 text-[#B4B4BE] marker:text-[#E5192D]">{children}</ul>
}

export function A({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      className="font-medium text-[#FF5C6C] underline decoration-[#E5192D]/40 underline-offset-4 hover:text-white hover:decoration-white"
    >
      {children}
    </a>
  )
}

export function Code({ children }: { children: ReactNode }) {
  return (
    <code className="rounded bg-[#14151B] px-1.5 py-0.5 font-mono text-[13px] text-[#E4E4E7]" dir="ltr">
      {children}
    </code>
  )
}
