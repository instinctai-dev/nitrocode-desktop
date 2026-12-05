import { Plus_Jakarta_Sans, DM_Sans, JetBrains_Mono, El_Messiri } from "next/font/google"

export const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-display",
  display: "swap",
})

export const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-sans",
  display: "swap",
})

export const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
})

export const elMessiri = El_Messiri({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-arabic",
  display: "swap",
})

export const FONT_CLASSES = `${plusJakarta.variable} ${dmSans.variable} ${jetbrainsMono.variable} ${elMessiri.variable}`

export const BODY_CLASSES =
  "min-h-screen bg-[#060608] font-[family-name:var(--font-sans)] text-[#F4F4F6] antialiased selection:bg-[#E5192D]/30 selection:text-white"
