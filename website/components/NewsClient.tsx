"use client"

import Navbar from "@/components/Navbar"
import Footer from "@/components/Footer"
import news from "@/lib/news.json"
import type { Locale } from "@/lib/nitrocode-data"

const locale: Locale = "en"

export default function NewsClient() {
  return (
    <div dir="ltr" lang="en" className="min-h-screen bg-[#060608] text-[#F4F4F6]">
      <Navbar
        locale={locale}
        onGetStarted={() => (window.location.href = "/#download")}
        onToggleLocale={() => (window.location.href = "/ar/")}
        localeHref="/ar/"
      />
      <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <h1 className="font-[family-name:var(--font-display)] text-4xl font-bold text-white">News &amp; changelog</h1>
        <p className="mt-3 text-sm text-[#A1A1AA]">Releases and changes for Nitro Code (nitrocode-ai).</p>
        <div className="mt-10 space-y-6">
          {news.map((n) => (
            <article key={n.date + n.title.en} className="rounded-2xl border border-white/[0.08] bg-[#0C0D12] p-6">
              <time dateTime={n.date} className="font-[family-name:var(--font-mono)] text-xs text-[#FF4D5E]">
                {n.date}
              </time>
              <h2 className="mt-2 text-xl font-semibold text-white">{n.title.en}</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">{n.body.en}</p>
            </article>
          ))}
        </div>
      </main>
      <Footer locale={locale} onToggleLocale={() => (window.location.href = "/ar/")} localeHref="/ar/" />
    </div>
  )
}
