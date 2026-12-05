import type { Metadata } from "next"
import type { Locale } from "./nitrocode-data"
import { FAQ } from "./faq"

export const SITE_URL = "https://nitro-code.web.app"
export const REPO_URL = "https://github.com/instinctai-dev/nitrocode-desktop"
export const RELEASES_URL = `${REPO_URL}/releases`
export const CLI_VERSION = "2.4.7"
export const OG_IMAGE = "/images/og-nitrocode.png"

interface SeoCopy {
  path: string
  title: string
  description: string
  ogAlt: string
  keywords: string[]
  inLanguage: string
  ogLocale: string
}

export const SEO: Record<Locale, SeoCopy> = {
  en: {
    path: "/",
    title: "Nitro Code (nitrocode-ai) — free AI coding agent",
    description:
      "Nitro Code, also called nitrocode-ai, is a free AI coding agent for desktop and terminal. Describe a task in English or Arabic; it edits your files, runs your tests and shows the diff.",
    ogAlt: "Nitro Code — a free, open-source AI coding agent for desktop and terminal",
    keywords: [
      "Nitro Code",
      "nitrocode-ai",
      "nitrocode",
      "AI coding agent",
      "free AI coding assistant",
      "Claude Code alternative",
      "open source coding agent",
      "terminal AI agent",
      "MCP coding agent",
      "Arabic AI coding assistant",
    ],
    inLanguage: "en",
    ogLocale: "en_US",
  },
  ar: {
    path: "/ar/",
    title: "Nitro Code (nitrocode-ai) — وكيل برمجة بالذكاء الاصطناعي مجاني",
    description:
      "نيترو كود (nitrocode-ai) وكيل برمجة بالذكاء الاصطناعي لسطح المكتب والتيرمينال، مجاني لفترة محدودة بدون اشتراك: اكتب المهمة بالعربي فيعدّل ملفاتك ويشغّل اختباراتك ويعرض الفروق.",
    ogAlt: "نيترو كود — وكيل برمجة بالذكاء الاصطناعي مجاني ومفتوح المصدر لسطح المكتب والتيرمينال",
    keywords: [
      "نيترو كود",
      "Nitro Code",
      "nitrocode-ai",
      "وكيل برمجة بالذكاء الاصطناعي",
      "بديل Claude Code",
      "منافس كلود كود",
      "مساعد برمجة مجاني",
      "ذكاء اصطناعي للبرمجة بالعربي",
      "وكيل برمجة مفتوح المصدر",
    ],
    inLanguage: "ar",
    ogLocale: "ar_EG",
  },
}

const ICONS: Metadata["icons"] = {
  icon: [
    { url: "/images/nitrocode-icon-192.png", sizes: "192x192", type: "image/png" },
    { url: "/images/nitrocode-icon-512.png", sizes: "512x512", type: "image/png" },
  ],
  shortcut: ["/favicon.ico"],
  apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
}

export function buildMetadata(locale: Locale): Metadata {
  const s = SEO[locale]
  const other: Locale = locale === "en" ? "ar" : "en"
  return {
    metadataBase: new URL(SITE_URL),
    title: s.title,
    description: s.description,
    applicationName: "Nitro Code",
    keywords: s.keywords,
    authors: [{ name: "Nitro Code", url: SITE_URL }],
    creator: "Nitro Code",
    publisher: "Nitro Code",
    category: "DeveloperApplication",
    manifest: "/manifest.webmanifest",
    icons: ICONS,
    alternates: {
      canonical: s.path,
      languages: {
        en: "/",
        ar: "/ar/",
        "x-default": "/",
      },
      types: {
        "text/plain": "/llms.txt",
      },
    },
    openGraph: {
      type: "website",
      siteName: "Nitro Code",
      url: s.path,
      title: s.title,
      description: s.description,
      locale: s.ogLocale,
      alternateLocale: [SEO[other].ogLocale],
      images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: s.ogAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title: s.title,
      description: s.description,
      images: [{ url: OG_IMAGE, alt: s.ogAlt }],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    other: {
      "format-detection": "telephone=no",
    },
  }
}

export function newsMetadata(): Metadata {
  return {
    ...buildMetadata("en"),
    title: "Nitro Code news and changelog",
    description:
      "Release notes, changelog and updates for Nitro Code (nitrocode-ai), the free open-source AI coding agent for desktop and terminal.",
    alternates: { canonical: "/news/" },
    openGraph: {
      type: "website",
      siteName: "Nitro Code",
      url: "/news/",
      title: "Nitro Code news and changelog",
      description:
        "Release notes, changelog and updates for Nitro Code (nitrocode-ai), the free open-source AI coding agent.",
      locale: "en_US",
      images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: SEO.en.ogAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title: "Nitro Code news and changelog",
      description:
        "Release notes, changelog and updates for Nitro Code (nitrocode-ai), the free open-source AI coding agent.",
      images: [{ url: OG_IMAGE, alt: SEO.en.ogAlt }],
    },
  }
}

/**
 * Structured data. Kept factual on purpose: a price of 0, the platforms that
 * actually ship, and a link to the repo. Nothing here claims measurements,
 * customers or ratings that do not exist.
 */
export interface JsonLdOptions {
  /** false on pages that do not show the FAQ, so the markup matches the page. */
  includeFaq?: boolean
  /** false on pages that are not the app landing page. */
  includeSoftware?: boolean
}

/**
 * Structured data. Kept factual on purpose: a price of 0, the platforms that
 * actually ship, and a link to the repo. Nothing here claims measurements,
 * customers or ratings that do not exist.
 */
export function buildJsonLd(locale: Locale, options: JsonLdOptions = {}) {
  const { includeFaq = true, includeSoftware = true } = options
  const s = SEO[locale]
  const faq = FAQ[locale]

  const graph: Record<string, unknown>[] = [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "Nitro Code",
      alternateName: ["NitroCode", "nitrocode-ai", "نيترو كود"],
      url: `${SITE_URL}/`,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/images/nitrocode-icon-512.png`,
        width: 512,
        height: 512,
      },
      sameAs: [REPO_URL],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: "Nitro Code",
      inLanguage: s.inLanguage,
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
  ]

  if (includeSoftware) {
    graph.push({
      "@type": "SoftwareApplication",
      "@id": `${SITE_URL}/#software`,
      name: "Nitro Code",
      alternateName: ["NitroCode", "nitrocode-ai", "Nitro Code AI", "نيترو كود"],
      description: s.description,
      applicationCategory: "DeveloperApplication",
      applicationSubCategory: "AI coding agent",
      operatingSystem: "Windows, Linux, macOS, Android (Termux)",
      softwareVersion: CLI_VERSION,
      url: `${SITE_URL}${s.path}`,
      downloadUrl: RELEASES_URL,
      installUrl: `${SITE_URL}/#docs`,
      softwareHelp: `${SITE_URL}/#docs`,
      license: "https://opensource.org/license/mit",
      isAccessibleForFree: true,
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
        availability: "https://schema.org/InStock",
        description:
          locale === "ar" ? "مجاني بدون اشتراك لفترة محدودة" : "Free with no subscription for a limited time",
      },
      featureList:
        locale === "ar"
          ? [
              "وكيل برمجي مستقل يعدّل عدة ملفات ويشغّل الاختبارات",
              "يعمل في التيرمينال وسطح المكتب",
              "يعمل مع أي مزوّد نماذج أو نموذج محلي عبر Ollama",
              "دعم خوادم Model Context Protocol (MCP)",
              "واجهة عربية كاملة من اليمين إلى اليسار",
              "مفتوح المصدر برخصة MIT",
            ]
          : [
              "Autonomous agent that edits multiple files and runs your tests",
              "Terminal and desktop app",
              "Works with any model provider, or local models through Ollama",
              "Model Context Protocol (MCP) server support",
              "Full Arabic right-to-left interface",
              "Open source under the MIT license",
            ],
      inLanguage: s.inLanguage,
      publisher: { "@id": `${SITE_URL}/#organization` },
    })
  }

  if (includeFaq) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${SITE_URL}${s.path}#faq`,
      inLanguage: s.inLanguage,
      mainEntity: faq.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a },
      })),
    })
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  }
}

/** Safe to inline inside a <script> tag: escapes the one sequence that can break out. */
export function jsonLdString(locale: Locale, options: JsonLdOptions = {}): string {
  return JSON.stringify(buildJsonLd(locale, options)).replace(/</g, "\\u003c")
}
