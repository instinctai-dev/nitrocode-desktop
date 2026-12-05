import type { Locale } from "@/lib/nitrocode-data"
import { jsonLdString, type JsonLdOptions } from "@/lib/seo"

/**
 * Renders the schema.org graph for the page it sits on. It lives in the page
 * rather than the layout so the markup only describes what that page shows.
 */
export default function JsonLd({ locale, includeFaq, includeSoftware }: { locale: Locale } & JsonLdOptions) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: jsonLdString(locale, { includeFaq, includeSoftware }) }}
    />
  )
}
