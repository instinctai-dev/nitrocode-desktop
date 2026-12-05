"use client"

import { useState } from "react"
import Image from "next/image"
import { ArrowRight, Globe, Menu, X } from "lucide-react"
import { COPY, type Locale } from "@/lib/nitrocode-data"

interface NavbarProps {
  locale: Locale
  onGetStarted: () => void
  onToggleLocale?: () => void
  /** URL of the other language, so the switch is a real crawlable link. */
  localeHref?: string
}

export default function Navbar({ locale, onGetStarted, onToggleLocale, localeHref }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const t = COPY[locale].nav
  const home = locale === "ar" ? "/ar/" : "/"

  const navItems = [
    { href: `${home}#features`, label: t.features },
    { href: `${home}#terminal`, label: t.terminal },
    { href: `${home}#workflow`, label: t.workflow },
    { href: `${home}#download`, label: t.download },
    { href: `${home}#docs`, label: t.docs },
    { href: "/news/", label: locale === "ar" ? "الأخبار" : "News" },
  ]

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#060608]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href={`${home}#top`}
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap font-[family-name:var(--font-display)] text-lg font-bold tracking-tight text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5192D] rounded-md"
        >
          <Image
            src="/images/nitrocode-mark.png"
            alt="Nitro Code"
            width={40}
            height={40}
            referrerPolicy="no-referrer"
            className="h-9 w-9 shrink-0 object-contain sm:h-10 sm:w-10"
          />
          <span>Nitro Code</span>
        </a>

        {/* Zone 2: Concise Single-Line Navigation Links */}
        <nav aria-label="Primary" className="hidden items-center gap-7 md:flex">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="whitespace-nowrap shrink-0 text-sm font-medium text-[#A1A1AA] transition-colors duration-150 hover:text-white hover:underline hover:underline-offset-8 hover:decoration-[#E5192D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5192D] rounded"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single Primary Action + Mobile Menu Trigger */}
        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={onGetStarted}
            className="hidden sm:inline-flex whitespace-nowrap shrink-0 items-center gap-2 rounded-lg bg-[#E5192D] px-4 py-2 text-sm font-semibold text-white transition-all duration-150 hover:bg-[#C91325] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5192D] focus-visible:ring-offset-2 focus-visible:ring-offset-[#060608] cursor-pointer"
          >
            <span>{t.cta}</span>
            <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
          </button>

          {onToggleLocale ? (
            <a
              href={localeHref ?? "/"}
              hrefLang={locale === "ar" ? "en" : "ar"}
              onClick={(event) => {
                event.preventDefault()
                onToggleLocale()
              }}
              aria-label="Switch language"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-white/10 px-2.5 text-xs font-medium text-[#E4E4E7] transition-colors hover:bg-white/5 cursor-pointer"
            >
              <Globe className="h-4 w-4 text-[#E5192D]" aria-hidden="true" />
              <span>{locale === "ar" ? "English" : "العربية"}</span>
            </a>
          ) : null}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-[#E4E4E7] transition-colors hover:bg-white/5 md:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-white/[0.08] bg-[#0B0B0F] px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#D4D4D8] transition-colors hover:bg-white/5 hover:text-white"
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false)
                onGetStarted()
              }}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#E5192D] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#C91325] cursor-pointer"
            >
              <span>{t.cta}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </button>
          </nav>
        </div>
      )}
    </header>
  )
}
