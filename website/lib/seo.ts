import type { Metadata } from "next"
import type { Locale } from "./nitrocode-data"
import { FAQ } from "./faq"

export const SITE_URL = "https://nitro-code.web.app"
export const REPO_URL = "https://github.com/instinctai-dev/nitrocode-desktop"
export const RELEASES_URL = `${REPO_URL}/releases`
export const CLI_VERSION = "2.4.7"
export const OG_IMAGE = "/images/og-nitrocode.png"

/** Every spelling people actually search for, kept in one place. */
export const BRAND_ALIASES = [
  "Nitro Code",
  "NitroCode",
  "NitroCode AI",
  "Nitro-Code",
  "nitro code",
  "nitro-code",
  "nitrocode",
  "nitrocode ai",
  "nitrocode-ai",
  "Nitro AI",
  "نيترو كود",
]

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
    title: "NitroCode AI — free AI coding agent, a Claude Code alternative",
    description:
      "NitroCode AI (Nitro Code) is a free, open-source AI coding agent for desktop and terminal: a Claude Code and Cursor alternative that runs on any model, in English or Arabic.",
    ogAlt: "NitroCode AI (Nitro Code) — a free, open-source AI coding agent for desktop and terminal",
    keywords: [
      "Nitro Code",
      "NitroCode",
      "NitroCode AI",
      "Nitro-Code",
      "nitro code",
      "nitro-code",
      "nitrocode",
      "nitrocode ai",
      "nitrocode-ai",
      "Nitro AI",
      "Claude Code alternative",
      "Cursor alternative",
      "opencode alternative",
      "free AI coding tool",
      "free AI coding agent",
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
    title: "نيترو كود NitroCode AI — بديل Claude Code مجاني للبرمجة",
    description:
      "نيترو كود (NitroCode AI) وكيل برمجة بالذكاء الاصطناعي مجاني ومفتوح المصدر لسطح المكتب والتيرمينال — بديل كلود كود ومنافسه يعمل مع أي نموذج، بالعربي والإنجليزي، بدون اشتراك.",
    ogAlt: "نيترو كود (NitroCode AI) — وكيل برمجة بالذكاء الاصطناعي مجاني ومفتوح المصدر لسطح المكتب والتيرمينال",
    keywords: [
      "نيترو كود",
      "Nitro Code",
      "NitroCode",
      "NitroCode AI",
      "nitrocode",
      "nitrocode ai",
      "nitrocode-ai",
      "بديل Claude Code",
      "منافس كلود كود",
      "بديل كلود كود مجاني",
      "وكيل برمجة بالذكاء الاصطناعي",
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

/** Language alternates for a page pair: /x/ (en) and /ar/x/ (ar). */
function languageAlternates(enPath: string, arPath: string) {
  return { en: enPath, ar: arPath, "x-default": enPath }
}

export function buildMetadata(locale: Locale): Metadata {
  const s = SEO[locale]
  const other: Locale = locale === "en" ? "ar" : "en"
  return {
    metadataBase: new URL(SITE_URL),
    title: s.title,
    description: s.description,
    applicationName: "NitroCode AI",
    keywords: s.keywords,
    authors: [{ name: "Nitro Code", url: SITE_URL }],
    creator: "Nitro Code",
    publisher: "Nitro Code",
    category: "DeveloperApplication",
    manifest: "/manifest.webmanifest",
    icons: ICONS,
    alternates: {
      canonical: s.path,
      languages: languageAlternates("/", "/ar/"),
      types: {
        "text/plain": "/llms.txt",
      },
    },
    openGraph: {
      type: "website",
      siteName: "NitroCode AI",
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

interface PageCopy {
  path: string
  title: string
  description: string
  ogTitle?: string
}

/** Metadata for the sub-pages, with canonical, hreflang pair and social cards. */
function pageMetadata(
  locale: Locale,
  copy: PageCopy,
  pair: { en: string; ar: string },
): Metadata {
  const s = SEO[locale]
  const other: Locale = locale === "en" ? "ar" : "en"
  const fullTitle = copy.title
  return {
    ...buildMetadata(locale),
    title: fullTitle,
    description: copy.description,
    keywords: s.keywords,
    alternates: {
      canonical: copy.path,
      languages: languageAlternates(pair.en, pair.ar),
      types: { "text/plain": "/llms.txt" },
    },
    openGraph: {
      type: "article",
      siteName: "NitroCode AI",
      url: copy.path,
      title: copy.ogTitle ?? fullTitle,
      description: copy.description,
      locale: s.ogLocale,
      alternateLocale: [SEO[other].ogLocale],
      images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: s.ogAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title: copy.ogTitle ?? fullTitle,
      description: copy.description,
      images: [{ url: OG_IMAGE, alt: s.ogAlt }],
    },
  }
}

export const WHAT_IS_PAIR = { en: "/nitrocode-ai/", ar: "/ar/nitrocode-ai/" }
export const VS_PAIR = { en: "/vs/claude-code/", ar: "/ar/vs/claude-code/" }

export function whatIsMetadata(locale: Locale): Metadata {
  if (locale === "ar") {
    return pageMetadata(
      "ar",
      {
        path: WHAT_IS_PAIR.ar,
        title: "ما هو NitroCode AI؟ نيترو كود بديل Claude Code مجاني",
        description:
          "نيترو كود (NitroCode AI) وكيل برمجة بالذكاء الاصطناعي مجاني ومفتوح المصدر: بديل كلود كود ومنافس Cursor يعمل مع أي نموذج أو نموذج محلي، بالعربي، على ويندوز ولينكس والموبايل.",
        ogTitle: "ما هو NitroCode AI؟ — نيترو كود، بديل كلود كود مجاني",
      },
      WHAT_IS_PAIR,
    )
  }
  return pageMetadata(
    "en",
    {
      path: WHAT_IS_PAIR.en,
      title: "What is NitroCode AI? Nitro Code, the free Claude Code alternative",
      description:
        "NitroCode AI (also written Nitro Code, Nitro-Code or nitrocode) is a free, open-source AI coding agent for desktop and terminal: a Claude Code and Cursor alternative that runs on any model.",
      ogTitle: "What is NitroCode AI? — Nitro Code, the free Claude Code alternative",
    },
    WHAT_IS_PAIR,
  )
}

export function vsMetadata(locale: Locale): Metadata {
  if (locale === "ar") {
    return pageMetadata(
      "ar",
      {
        path: VS_PAIR.ar,
        title: "بديل Claude Code: مقارنة بين نيترو كود وكلود كود وCursor",
        description:
          "مقارنة صريحة بين نيترو كود (NitroCode AI) وClaude Code وCursor وopencode: السعر، النماذج، الترخيص، العربية، والأنظمة — ومتى تختار كل واحد.",
        ogTitle: "بديل Claude Code — نيترو كود مقابل كلود كود وCursor",
      },
      VS_PAIR,
    )
  }
  return pageMetadata(
    "en",
    {
      path: VS_PAIR.en,
      title: "NitroCode AI vs Claude Code, Cursor and opencode (2026 comparison)",
      description:
        "An honest comparison of NitroCode AI, Claude Code, Cursor and opencode: price, models, licence, Arabic support and platforms, plus when each one is the better choice.",
      ogTitle: "NitroCode AI vs Claude Code, Cursor and opencode",
    },
    VS_PAIR,
  )
}

export function newsMetadata(): Metadata {
  return {
    ...buildMetadata("en"),
    title: "Nitro Code news and changelog",
    description:
      "Release notes, changelog and updates for Nitro Code (NitroCode AI, nitrocode-ai), the free open-source AI coding agent for desktop and terminal.",
    alternates: { canonical: "/news/" },
    openGraph: {
      type: "website",
      siteName: "NitroCode AI",
      url: "/news/",
      title: "Nitro Code news and changelog",
      description:
        "Release notes, changelog and updates for Nitro Code (NitroCode AI, nitrocode-ai), the free open-source AI coding agent.",
      locale: "en_US",
      images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: SEO.en.ogAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title: "Nitro Code news and changelog",
      description:
        "Release notes, changelog and updates for Nitro Code (NitroCode AI, nitrocode-ai), the free open-source AI coding agent.",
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
  /** Path of the page this markup describes, so sub-pages get their own @id. */
  pagePath?: string
  /** Name and description of a sub-page, when it is not the landing page. */
  pageName?: string
  pageDescription?: string
  /** Breadcrumb trail for sub-pages, outermost first. */
  breadcrumbs?: { name: string; path: string }[]
  /** FAQ items to emit when they are not the shared home-page FAQ. */
  faq?: { q: string; a: string }[]
}

export function buildJsonLd(locale: Locale, options: JsonLdOptions = {}) {
  const {
    includeFaq = true,
    includeSoftware = true,
    pagePath,
    pageName,
    pageDescription,
    breadcrumbs,
    faq: faqOverride,
  } = options
  const s = SEO[locale]
  const faq = faqOverride ?? FAQ[locale]
  const pageUrl = `${SITE_URL}${pagePath ?? s.path}`

  const graph: Record<string, unknown>[] = [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "NitroCode AI",
      alternateName: BRAND_ALIASES,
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
      name: "NitroCode AI",
      alternateName: BRAND_ALIASES,
      inLanguage: s.inLanguage,
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
  ]

  if (pagePath && pageName) {
    graph.push({
      "@type": "WebPage",
      "@id": `${pageUrl}#webpage`,
      url: pageUrl,
      name: pageName,
      description: pageDescription ?? s.description,
      inLanguage: s.inLanguage,
      isPartOf: { "@id": `${SITE_URL}/#website` },
      about: { "@id": `${SITE_URL}/#software` },
    })
  }

  if (includeSoftware) {
    graph.push({
      "@type": "SoftwareApplication",
      "@id": `${SITE_URL}/#software`,
      name: "NitroCode AI",
      alternateName: BRAND_ALIASES,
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

  if (includeFaq && faq.length > 0) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${pageUrl}#faq`,
      inLanguage: s.inLanguage,
      mainEntity: faq.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a },
      })),
    })
  }

  if (breadcrumbs && breadcrumbs.length > 0) {
    graph.push({
      "@type": "BreadcrumbList",
      "@id": `${pageUrl}#breadcrumb`,
      itemListElement: breadcrumbs.map((crumb, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: crumb.name,
        item: `${SITE_URL}${crumb.path}`,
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
