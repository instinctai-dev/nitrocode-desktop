import { COPY, type Locale } from "@/lib/nitrocode-data"
import { FAQ } from "@/lib/faq"

interface FaqSectionProps {
  locale: Locale
}

const HEADING: Record<Locale, { kicker: string; title: string; sub: string }> = {
  en: {
    kicker: "Questions",
    title: "What people ask before they install it",
    sub: "Straight answers about price, platforms, models and what happens to your code.",
  },
  ar: {
    kicker: "أسئلة",
    title: "أسئلة يتكرر سؤالها قبل التثبيت",
    sub: "إجابات مباشرة عن السعر والأنظمة والنماذج ومصير كودك.",
  },
}

export default function FaqSection({ locale }: FaqSectionProps) {
  const t = HEADING[locale]
  const items = FAQ[locale]
  const brand = COPY[locale].brand

  return (
    <section id="faq" className="scroll-mt-24 border-t border-white/[0.07] py-16 sm:py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E5192D]">{t.kicker}</p>
        <h2 className="mt-2.5 text-balance font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-white sm:text-4xl">
          {t.title}
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#A1A1AA] sm:text-base">{t.sub}</p>

        <dl className="mt-10 space-y-4">
          {items.map((item) => (
            <div key={item.q} className="rounded-2xl border border-white/[0.08] bg-[#0C0D12] p-5 sm:p-6">
              <dt className="font-[family-name:var(--font-display)] text-base font-semibold text-white sm:text-lg">
                {item.q}
              </dt>
              <dd className="mt-2 text-sm leading-relaxed text-[#B4B4BE]">{item.a}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-8 rounded-2xl border border-white/[0.08] bg-[#0A0B0F] p-5 text-sm text-[#A1A1AA] sm:p-6">
          <p className="font-medium text-white">
            {locale === "ar" ? "اقرأ المزيد" : "Go deeper"}
          </p>
          <ul className="mt-2 space-y-1.5">
            <li>
              <a
                href={locale === "ar" ? "/ar/nitrocode-ai/" : "/nitrocode-ai/"}
                className="text-[#FF5C6C] underline decoration-[#E5192D]/40 underline-offset-4 hover:text-white"
              >
                {locale === "ar"
                  ? "ما هو نيترو كود (NitroCode AI)؟ — الشرح الكامل"
                  : "What is NitroCode AI? — the full explanation"}
              </a>
            </li>
            <li>
              <a
                href={locale === "ar" ? "/ar/vs/claude-code/" : "/vs/claude-code/"}
                className="text-[#FF5C6C] underline decoration-[#E5192D]/40 underline-offset-4 hover:text-white"
              >
                {locale === "ar"
                  ? "نيترو كود مقابل Claude Code وCursor وopencode"
                  : "NitroCode AI vs Claude Code, Cursor and opencode"}
              </a>
            </li>
          </ul>
        </div>

        <p className="mt-8 text-xs leading-relaxed text-[#71717A]">
          {locale === "ar"
            ? `${brand} مشروع مفتوح المصدر. لو لقيت حاجة في الصفحة دي غير دقيقة، افتح Issue على GitHub وهيتم تصحيحها.`
            : `${brand} is an open-source project. If something on this page is inaccurate, open an issue on GitHub and it gets corrected.`}
        </p>
      </div>
    </section>
  )
}
