"use client"

import Image from "next/image"
import { Globe } from "lucide-react"
import { COPY, type Locale } from "@/lib/nitrocode-data"

interface FooterProps {
  locale: Locale
  onToggleLocale: () => void
  /** URL of the other language, so the switch is a real crawlable link. */
  localeHref?: string
}

export default function Footer({ locale, onToggleLocale, localeHref }: FooterProps) {
  const t = COPY[locale]
  const home = locale === "ar" ? "/ar/" : "/"

  return (
    <footer className="border-t border-white/[0.07] bg-[#060608] py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <a
              href={`${home}#top`}
              className="inline-flex items-center gap-2.5 font-[family-name:var(--font-display)] text-base font-bold text-white"
            >
              <Image
                src="/images/nitrocode-mark.png"
                alt="Nitro Code"
                width={24}
                height={24}
                referrerPolicy="no-referrer"
                className="h-6 w-6 rounded-md object-cover"
              />
              <span>Nitro Code</span>
            </a>
            <p className="mt-2 text-xs text-[#8E8E98]">{t.footer.tagline}</p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-[#A1A1AA]">
            <a href={`${home}#features`} className="hover:text-white">
              {t.nav.features}
            </a>
            <a href={`${home}#terminal`} className="hover:text-white">
              {t.nav.terminal}
            </a>
            <a href={`${home}#workflow`} className="hover:text-white">
              {t.nav.workflow}
            </a>
            <a href={`${home}#faq`} className="hover:text-white">
              {locale === "ar" ? "الأسئلة" : "FAQ"}
            </a>
            <a href={`${home}#download`} className="hover:text-white">
              {t.nav.download}
            </a>
            <a href={`${home}#docs`} className="hover:text-white">
              {t.nav.docs}
            </a>
            <a href="/news/" className="hover:text-white">
              {locale === "ar" ? "الأخبار" : "News"}
            </a>
            <a
              href={locale === "ar" ? "/ar/nitrocode-ai/" : "/nitrocode-ai/"}
              className="hover:text-white"
            >
              {locale === "ar" ? "ما هو نيترو كود؟" : "What is NitroCode AI?"}
            </a>
            <a
              href={locale === "ar" ? "/ar/vs/claude-code/" : "/vs/claude-code/"}
              className="hover:text-white"
            >
              {locale === "ar" ? "مقابل Claude Code" : "vs Claude Code"}
            </a>

            <a
              href={localeHref ?? "/"}
              hrefLang={locale === "ar" ? "en" : "ar"}
              onClick={(event) => {
                event.preventDefault()
                onToggleLocale()
              }}
              className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-[#0C0D12] px-2.5 py-1.5 text-xs font-medium text-[#E4E4E7] transition-colors hover:border-[#E5192D]/40 hover:text-white cursor-pointer"
            >
              <Globe className="h-3.5 w-3.5 text-[#E5192D]" aria-hidden="true" />
              <span>{t.footer.langToggle}</span>
            </a>
          </div>
        </div>

        <div className="mt-8 border-t border-white/[0.06] pt-6 text-xs text-[#71717A]">{t.footer.rights}</div>
      </div>
    </footer>
  )
}
