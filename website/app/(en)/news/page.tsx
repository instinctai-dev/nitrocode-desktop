import type { Metadata } from "next"
import NewsClient from "@/components/NewsClient"
import JsonLd from "@/components/JsonLd"
import { newsMetadata } from "@/lib/seo"

export const metadata: Metadata = newsMetadata()

export default function NewsPage() {
  return (
    <>
      <JsonLd locale="en" includeFaq={false} includeSoftware={false} />
      <NewsClient />
    </>
  )
}
