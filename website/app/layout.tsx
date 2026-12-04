import type { Metadata } from 'next';
import {
  Plus_Jakarta_Sans,
  DM_Sans,
  JetBrains_Mono,
  El_Messiri,
} from 'next/font/google';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-display',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
});

const elMessiri = El_Messiri({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-arabic',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Nitro Code - AI coding agent',
  description:
    'Code faster and build smarter with Nitro Code. Free for a limited time with no subscription — Windows now, Linux packages in beta, macOS coming soon.',
  manifest: '/manifest.webmanifest',
  icons: {
    icon: [
      { url: '/images/nitrocode-icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/images/nitrocode-icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    shortcut: ['/favicon.ico'],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  openGraph: {
    title: 'Nitro Code - AI coding agent',
    description:
      'Code faster and build smarter with Nitro Code. Free for a limited time with no subscription — Windows now, Linux packages in beta, macOS coming soon.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Nitro Code - AI coding agent',
    description:
      'Code faster and build smarter with Nitro Code. Free for a limited time with no subscription — Windows now, Linux packages in beta, macOS coming soon.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${dmSans.variable} ${jetbrainsMono.variable} ${elMessiri.variable} dark`}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen bg-[#060608] font-[family-name:var(--font-sans)] text-[#F4F4F6] antialiased selection:bg-[#E5192D]/30 selection:text-white"
      >
        {children}
      </body>
    </html>
  );
}
