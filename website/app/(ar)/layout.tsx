import type { Metadata, Viewport } from "next"
import "../globals.css"
import { FONT_CLASSES, BODY_CLASSES } from "@/lib/fonts"
import { buildMetadata } from "@/lib/seo"

export const metadata: Metadata = buildMetadata("ar")

export const viewport: Viewport = {
  themeColor: "#E5192D",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
}

export default function ArabicRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={`${FONT_CLASSES} dark arabic-messiri`}>
      <body suppressHydrationWarning className={BODY_CLASSES}>
        {children}
      </body>
    </html>
  )
}
