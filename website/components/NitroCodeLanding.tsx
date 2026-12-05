"use client"

import { useEffect, useState } from "react"
import { MotionConfig } from "motion/react"
import type { Locale } from "@/lib/nitrocode-data"
import Navbar from "@/components/Navbar"
import HeroSection from "@/components/HeroSection"
import TerminalShowcase from "@/components/TerminalShowcase"
import FeaturesSection from "@/components/FeaturesSection"
import WorkflowSection from "@/components/WorkflowSection"
import DownloadSection from "@/components/DownloadSection"
import DocsSection from "@/components/DocsSection"
import ConversionBanner from "@/components/ConversionBanner"
import Footer from "@/components/Footer"
import GetStartedModal from "@/components/GetStartedModal"
import FaqSection from "@/components/FaqSection"

interface NitroCodeLandingProps {
  initialLocale?: Locale
}

export default function NitroCodeLanding({ initialLocale = "en" }: NitroCodeLandingProps) {
  const [locale, setLocale] = useState<Locale>(initialLocale)
  const [modalOpen, setModalOpen] = useState(false)

  useEffect(() => {
    document.documentElement.lang = locale
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr"
  }, [locale])

  // Each language is its own indexable URL (/ and /ar/), so switching language
  // swaps the address too: a copied link or a crawler lands on the right page.
  const otherHref = locale === "en" ? "/ar/" : "/"

  const toggleLocale = () => {
    setLocale((prev) => (prev === "en" ? "ar" : "en"))
    window.history.replaceState(null, "", otherHref)
  }

  return (
    <MotionConfig reducedMotion="user">
      <div
        dir={locale === "ar" ? "rtl" : "ltr"}
        lang={locale}
        className={`min-h-screen bg-[#060608] text-[#F4F4F6] ${locale === "ar" ? "arabic-messiri" : ""}`}
      >
        <Navbar
          locale={locale}
          onGetStarted={() => setModalOpen(true)}
          onToggleLocale={toggleLocale}
          localeHref={otherHref}
        />

        <main>
          <HeroSection locale={locale} onGetStarted={() => setModalOpen(true)} />
          <TerminalShowcase locale={locale} />
          <FeaturesSection locale={locale} />
          <WorkflowSection locale={locale} />
          <DownloadSection locale={locale} />
          <DocsSection locale={locale} />
          <FaqSection locale={locale} />
          <ConversionBanner locale={locale} />
        </main>

        <Footer locale={locale} onToggleLocale={toggleLocale} localeHref={otherHref} />

        <GetStartedModal open={modalOpen} locale={locale} onClose={() => setModalOpen(false)} />
      </div>
    </MotionConfig>
  )
}
