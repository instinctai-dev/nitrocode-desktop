'use client';

import { useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import type { Locale } from '@/lib/nitrocode-data';
import Navbar from '@/components/Navbar';
import HeroSection from '@/components/HeroSection';
import AppPreview from '@/components/AppPreview';
import TerminalShowcase from '@/components/TerminalShowcase';
import FeaturesSection from '@/components/FeaturesSection';
import WorkflowSection from '@/components/WorkflowSection';
import DownloadSection from '@/components/DownloadSection';
import DocsSection from '@/components/DocsSection';
import ConversionBanner from '@/components/ConversionBanner';
import Footer from '@/components/Footer';
import GetStartedModal from '@/components/GetStartedModal';

export default function NitroCodeLanding() {
  const [locale, setLocale] = useState<Locale>('en');
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
  }, [locale]);

  const toggleLocale = () => {
    setLocale((prev) => (prev === 'en' ? 'ar' : 'en'));
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        dir={locale === 'ar' ? 'rtl' : 'ltr'}
        lang={locale}
        className={`min-h-screen bg-[#060608] text-[#F4F4F6] ${
          locale === 'ar' ? 'arabic-messiri' : ''
        }`}
      >
        <Navbar
          locale={locale}
          onGetStarted={() => setModalOpen(true)}
          onToggleLocale={toggleLocale}
        />

        <main>
          <HeroSection
            locale={locale}
            onToggleLocale={toggleLocale}
            onGetStarted={() => setModalOpen(true)}
          />
          <AppPreview locale={locale} />
          <TerminalShowcase locale={locale} />
          <FeaturesSection locale={locale} />
          <WorkflowSection locale={locale} />
          <DownloadSection locale={locale} />
          <DocsSection locale={locale} />
          <ConversionBanner locale={locale} />
        </main>

        <Footer locale={locale} onToggleLocale={toggleLocale} />

        <GetStartedModal
          open={modalOpen}
          locale={locale}
          onClose={() => setModalOpen(false)}
        />
      </div>
    </MotionConfig>
  );
}
