import type { Metadata, Viewport } from "next"
import "../globals.css"
import { FONT_CLASSES, BODY_CLASSES } from "@/lib/fonts"
import { buildMetadata } from "@/lib/seo"

export const metadata: Metadata = buildMetadata("en")

export const viewport: Viewport = {
  themeColor: "#E5192D",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
}

export default function EnglishRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr" className={`${FONT_CLASSES} dark`}>
      <body suppressHydrationWarning className={BODY_CLASSES}>
        {children}
      </body>
    </html>
  )
}
