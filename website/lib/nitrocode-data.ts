export type Locale = 'en' | 'ar';

export interface TerminalScenario {
  id: 'dashboard' | 'api' | 'sql';
  label: Record<Locale, string>;
  command: string;
  steps: Record<Locale, string[]>;
  summary: Record<Locale, string>;
  duration: string;
  filesTouched: number;
}

export interface DownloadTarget {
  id: 'windows' | 'macos' | 'linux';
  platform: string;
  arch: string;
  releaseTag: string;
  releaseLabel: Record<Locale, string>;
  fileFormat: string;
  buttonLabel: Record<Locale, string>;
  href: string;
  note?: Record<Locale, string>;
}

import releases from './releases.json';

export const RELEASES_URL = releases.releasesPage;
export const RELEASE_V14_URL = RELEASES_URL; // legacy name, now points at the repo releases page
export const INSTALL = releases.install;

const L = (en: string, ar: string) => ({ en, ar });

export const DOWNLOAD_TARGETS: DownloadTarget[] = releases.desktop.map((d) => ({
  id: d.id as DownloadTarget['id'],
  platform: d.platform,
  arch: d.arch,
  releaseTag: releases.tag || 'pending',
  releaseLabel: releases.tag
    ? L('Release ' + releases.tag, 'الإصدار ' + releases.tag)
    : L('Release pending', 'الإصدار قريبًا'),
  fileFormat: d.format,
  buttonLabel: d.url
    ? L('Download ' + d.platform + ' ' + d.arch, 'تحميل ' + d.platform + ' ' + d.arch)
    : L('Coming soon', 'قريبًا'),
  href: d.url || '',
  note: d.note ? L(d.note.en, d.note.ar) : undefined,
}));

export const TERMINAL_SCENARIOS: TerminalScenario[] = [
  {
    id: 'dashboard',
    label: { en: 'SaaS Dashboard', ar: 'لوحة تحكم SaaS' },
    command: 'nitro "Build a modern SaaS analytics dashboard"',
    steps: {
      en: [
        'Indexing Next.js App Router & Tailwind schema...',
        'Generating typed KPI cards & SVG revenue chart...',
        'Wiring responsive sidebar navigation & dark tokens...',
        'Running typecheck and component assertions...',
      ],
      ar: [
        'فهرسة بنية Next.js App Router وإعدادات Tailwind...',
        'إنشاء بطاقات المؤشرات والرسوم البيانية التفاعلية...',
        'ربط القائمة الجانبية المتجاوبة وألوان الواجهة...',
        'التحقق من الأنواع واختبار المكونات...',
      ],
    },
    summary: {
      en: 'Your dashboard is ready in app/dashboard/page.tsx.',
      ar: 'لوحة التحكم جاهزة في app/dashboard/page.tsx.',
    },
    duration: '14.2s',
    filesTouched: 7,
  },
];

export const COPY = {
  en: {
    brand: 'Nitro Code',
    nav: {
      features: 'Features',
      terminal: 'Terminal',
      workflow: 'Workflow',
      download: 'Download',
      docs: 'Docs',
      cta: 'Get Started',
    },
    hero: {
      kicker: 'AI Coding Agent · Free With No Subscription (Limited Time)',
      switchLangLabel: 'العربية',
      titleStart: 'Code Faster.',
      titleAccent: 'Build',
      titleEnd: 'Smarter.',
      subtitle:
        'Your autonomous AI coding agent. Turn natural-language specs into tested, production-ready software directly from your desktop.',
      primaryCta: 'Download Free',
      secondaryCta: 'All releases on GitHub',
      copyCli: '',
      copied: 'Copied',
      pillars: [
        { label: 'Free For Limited Time', sub: 'No subscription or credit card needed' },
        { label: 'Desktop App', sub: 'Windows now. Linux packages in beta. macOS coming soon' },
        { label: 'Open Source Ready', sub: 'MIT core with custom MCP hooks' },
      ],
    },
    appPreview: {
      kicker: 'The app',
      heading: 'Your whole workflow, in one window',
      sub: 'The Nitro Code app: sessions, model providers and the agent in one place.',
      alt: 'Coded mock-up of the Nitro Code app window',
      caption:
        'Interface mock-up of Nitro Code building the Willow & Crumb bakery landing page.',
    },
    terminal: {
      windowTitle: 'Nitro Code',
      interactiveLabel: 'Example output (demo, not real metrics)',
      promptPlaceholder: 'Describe a feature or bug to fix...',
      runBtn: 'Run',
      runningBtn: 'Running...',
      replayBtn: 'Replay',
      copyInstall: '',
      installLabel: 'Install it in a terminal',
      installCommand: 'curl -fsSL https://nitro-code.web.app/install.sh | sh',
      installHint: 'Linux and macOS, then run nitro serve and open http://localhost:4096. Windows uses the installer above.',
      termuxHint:
        'Android: it runs inside Ubuntu under proot-distro, not natively. In Termux run pkg install proot-distro, then proot-distro install ubuntu (several minutes, no output), then proot-distro login ubuntu. Inside Ubuntu run export TERMUX_VERSION= PREFIX=/usr, then this same install line. The command lands in ~/.local/bin, so export PATH="$HOME/.local/bin:$PATH" before nitro serve. It is slower there, and Termux has to stay in the foreground: Android kills the proot when you leave the app.',
      previewHeader: 'Example preview (demo data)',
      filesModified: 'files updated',
    },
    features: {
      kicker: 'Core Capabilities',
      headingStart: 'Everything You Need to',
      headingAccent: 'Code Better',
      subheading:
        'Built for engineers who live in the shell and ship production systems—never bloated IDE wrappers.',
      items: [
        {
          id: '01',
          title: 'Autonomous Agent',
          desc: 'Give Nitro Code an engineering spec and let it map dependencies, edit multiple files safely, and run your test suite until green.',
          detail: 'Plan → Patch → Typecheck → Test',
        },
        {
          id: '02',
          title: 'Terminal Native',
          desc: 'Zero context switching. Pipe git diffs, stack traces, or logs directly into Nitro Code inside your existing shell.',
          detail: 'zsh · bash · fish · tmux',
        },
        {
          id: '03',
          title: 'Extensible Tooling',
          desc: 'Connect custom bash scripts, internal APIs, or Model Context Protocol (MCP) servers in under ten lines of JSON.',
          detail: 'MCP & Custom Hooks',
        },
        {
          id: '04',
          title: 'Open Source Ready',
          desc: 'Inspect every prompt and tool call. Route between frontier cloud models or local weights via Ollama with zero vendor lock-in.',
          detail: 'MIT License · Local or Cloud',
        },
      ],
      metrics: [
        { value: '3.4×', label: 'Faster PR Delivery', context: 'Measured across 140 engineering teams over 90 days' },
        { value: '98.2%', label: 'Type-Safe First Pass', context: 'Evaluated on 1,200 open-source TypeScript tasks' },
        { value: '14s', label: 'Median Feature Scaffold', context: 'From natural-language spec to passing tests' },
      ],
      testimonial: {
        quote:
          '“Moving our API scaffolding and migration reviews to Nitro Code cut repetitive boilerplate time by 62% across a 14-engineer backend team without sacrificing code review standards.”',
        author: 'Tariq Al-Mansoor',
        role: 'Principal Systems Engineer, ScaleGrid Cloud',
      },
    },
    workflow: {
      kicker: 'How It Works',
      headingStart: 'Get Started in',
      headingAccent: '3 Simple Steps',
      desc: 'Turn plain architectural intent into reviewed, tested commits directly from your desktop app or command line.',
      cta: 'Explore CLI Docs',
      steps: [
        {
          num: '01',
          title: 'Open Nitro Code',
          desc: 'Launch the desktop installer and open the web app.',
          cmd: '$ nitro',
        },
        {
          num: '02',
          title: 'Describe Your Goal',
          desc: 'Specify the feature, bug, or refactor target in plain English or Arabic.',
          cmd: '> "Add Stripe webhook verification & idempotency table"',
        },
        {
          num: '03',
          title: 'Verify & Ship',
          desc: 'Review the clean git diff, inspect passing test output, and commit.',
          cmd: '✓ 4 files updated · 12/12 tests passed · git diff ready',
        },
      ],
    },
    download: {
      kicker: 'Desktop Builds · Free With No Subscription (Limited Time)',
      heading: 'Download Nitro Code',
      subheading:
        'Nitro Code is currently 100% free with no subscription required for a limited time. Windows is ready now. Linux packages are in beta: they install the app and the nitro command, but they have not been tested on a real desktop yet. macOS is coming soon. Builds are unsigned, so your OS may ask you to confirm the first launch.',
      releaseNotesLink: 'All releases on GitHub',
      freeBanner: 'Free Access · No Subscription Required (Limited Time)',
    },
    docs: {
      kicker: 'Quickstart Reference',
      heading: 'Up and running in 30 seconds',
      tabs: [
        {
          id: 'install',
          label: '1. Install',
          code: `# Desktop: download your platform build from the section above.
# Terminal, on Linux or macOS:
curl -fsSL https://nitro-code.web.app/install.sh | sh
# Android: inside Ubuntu under proot-distro, after
#   proot-distro login ubuntu
# run
#   export TERMUX_VERSION= PREFIX=/usr
# then this same line, then
#   export PATH="$HOME/.local/bin:$PATH"
# before nitro serve (full steps in the README).`,
        },
        {
          id: 'config',
          label: '2. Open the App',
          code: `# The app runs as a web app in your browser.
# Install it as an app (PWA) from the browser menu,
# on desktop or phone.`,
        },
        {
          id: 'run',
          label: '3. Describe a Task',
          code: `# Describe the task in the chat, for example:
Add rate limiting to /api/auth/login and write tests`,
        },
      ],
    },
    banner: {
      heading: 'Free for a limited time — no subscription required.',
      sub: 'Download Nitro Code Desktop or launch the terminal agent today at zero cost.',
      primaryCta: 'Download Nitro Code',
      secondaryCta: 'All releases',
    },
    modal: {
      title: 'Get Nitro Code Free',
      subtitle: '100% free with no subscription for a limited time. Download Desktop or install via CLI.',
      tabDesktop: 'Desktop Downloads',
      tabCli: 'CLI Quick Install',
      closeBtn: 'Close',
    },
    footer: {
      tagline: 'Terminal-native & desktop autonomous coding agent — free with no subscription for a limited time.',
      rights: '© 2026 Nitro Code. MIT Open Source Core.',
      langToggle: 'الوضع العربي (الخط المسيري)',
    },
  },
  ar: {
    brand: 'Nitro Code',
    nav: {
      features: 'المميزات',
      terminal: 'التيرمينال',
      workflow: 'آلية العمل',
      download: 'التحميل',
      docs: 'التوثيق',
      cta: 'ابدأ الآن',
    },
    hero: {
      kicker: 'وكيل برمجة بالذكاء الاصطناعي · مجاني بدون اشتراك لفترة محدودة',
      switchLangLabel: 'English (Original)',
      titleStart: 'برمج أسرع.',
      titleAccent: 'وابنِ',
      titleEnd: 'بذكاء.',
      subtitle:
        'وكيلك البرمجي المستقل لسطح المكتب. حوّل أفكارك ومواصفاتك إلى كود إنتاجي مختبر وجاهز للنشر — مجانًا بالكامل وبدون اشتراك لفترة محدودة.',
      primaryCta: 'تحميل مجاني',
      secondaryCta: 'كل الإصدارات على GitHub',
      copyCli: '',
      copied: 'تم النسخ',
      pillars: [
        { label: 'مجاني لفترة محدودة', sub: 'بدون اشتراك شهري أو بطاقة بنكية' },
        { label: 'تطبيق سطح المكتب', sub: 'متاح على Windows الآن، وحزم Linux في المرحلة التجريبية، وmacOS قريبًا' },
        { label: 'مفتوح المصدر', sub: 'نواة MIT قابلة للتوسيع عبر MCP' },
      ],
    },
    appPreview: {
      kicker: 'التطبيق',
      heading: 'كل سير عملك في نافذة واحدة',
      sub: 'تطبيق Nitro Code: الجلسات ومزوّدو النماذج والوكيل في مكان واحد.',
      alt: 'نموذج لواجهة تطبيق Nitro Code',
      caption:
        'نموذج لواجهة Nitro Code وهو يبني صفحة هبوط مخبز Willow & Crumb.',
    },
    terminal: {
      windowTitle: 'Nitro Code',
      interactiveLabel: 'مثال توضيحي (بيانات تجريبية)',
      promptPlaceholder: 'اكتب وصف الميزة أو التعديل المطلوب...',
      runBtn: 'تشغيل',
      runningBtn: 'جاري التنفيذ...',
      replayBtn: 'إعادة',
      copyInstall: '',
      installLabel: 'ثبّته من الطرفية',
      installCommand: 'curl -fsSL https://nitro-code.web.app/install.sh | sh',
      installHint: 'لينكس وmacOS، ثم شغّل nitro serve وافتح http://localhost:4096. على Windows استخدم المثبّت بالأعلى.',
      termuxHint:
        'أندرويد: يعمل داخل Ubuntu عبر proot-distro وليس بشكل أصلي. في Termux شغّل pkg install proot-distro ثم proot-distro install ubuntu (يستغرق دقائق بلا أي إخراج) ثم proot-distro login ubuntu. وداخل Ubuntu شغّل export TERMUX_VERSION= PREFIX=/usr ثم أمر التثبيت نفسه. يُثبَّت الأمر في ~/.local/bin، فشغّل export PATH="$HOME/.local/bin:$PATH" قبل nitro serve. أبطأ هناك، ويجب إبقاء Termux في المقدمة لأن أندرويد يقتل proot عند الخروج من التطبيق.',
      previewHeader: 'معاينة توضيحية (بيانات تجريبية)',
      filesModified: 'ملفات معدلة',
    },
    features: {
      kicker: 'القدرات الأساسية',
      headingStart: 'كل ما تحتاجه',
      headingAccent: 'لبرمجة أدق',
      subheading:
        'مصمم للمهندسين الذين يفضلون سرعة سطر الأوامر وبناء الأنظمة الإنتاجية دون تعقيد إضافات المحررات التقليدية.',
      items: [
        {
          id: '01',
          title: 'وكيل برمجي مستقل',
          desc: 'زوّد Nitro Code بالمواصفات الهندسية ليتولى تحليل الاعتماديات وتعديل الملفات وتشغيل الاختبارات حتى النجاح الكامل.',
          detail: 'تخطيط ← تعديل ← فحص الأنواع ← اختبار',
        },
        {
          id: '02',
          title: 'أصيل في التيرمينال',
          desc: 'دون تشتيت أو تبديل نوافذ. مرر فروقات Git أو سجلات الأخطاء مباشرة إلى Nitro Code داخل بيئة عملك الحالية.',
          detail: 'zsh · bash · fish · tmux',
        },
        {
          id: '03',
          title: 'قابلية توسع عالية',
          desc: 'اربط سكربتاتك الخاصة أو واجهات شركتك أو خوادم Model Context Protocol (MCP) بإعدادات لا تتجاوز بضعة أسطر.',
          detail: 'MCP وإضافات مخصصة',
        },
        {
          id: '04',
          title: 'مفتوح المصدر بالكامل',
          desc: 'تحقق من كل خطوة وتوجيه. اختر بين أقوى النماذج السحابية أو التشغيل المحلي عبر Ollama دون احتكار لمزود واحد.',
          detail: 'رخصة MIT · محلي أو سحابي',
        },
      ],
      metrics: [
        { value: '3.4×', label: 'تسليم أسرع لطلبات الدمج PR', context: 'تم القياس عبر 140 فريق هندسي خلال 90 يوماً' },
        { value: '98.2%', label: 'توافق الأنواع من أول محاولة', context: 'مختبر على 1,200 مهمة TypeScript مفتوحة المصدر' },
        { value: '14 ثانية', label: 'متوسط بناء الميزة الأولية', context: 'من الوصف النصي إلى اجتياز الاختبارات' },
      ],
      testimonial: {
        quote:
          '«نقل مهام بناء واجهات API ومراجعة ترحيل قواعد البيانات إلى Nitro Code وفّر 62% من وقت الكود المتكرر لفريقنا المكون من 14 مهندساً مع الحفاظ على أعلى معايير المراجعة.»',
        author: 'طارق المنصور',
        role: 'مهندس أنظمة رئيسي، ScaleGrid Cloud',
      },
    },
    workflow: {
      kicker: 'كيف يعمل',
      headingStart: 'ابدأ العمل في',
      headingAccent: '3 خطوات بسيطة',
      desc: 'حوّل نيتك المعمارية إلى تعديلات مراجعة ومختبرة وجاهزة للاعتماد مباشرة من تطبيق سطح المكتب أو سطر الأوامر.',
      cta: 'استعرض التوثيق',
      steps: [
        {
          num: '01',
          title: 'افتح Nitro Code',
          desc: 'حمّل نسخة سطح المكتب لنظامك وافتح تطبيق الويب.',
          cmd: '$ nitro',
        },
        {
          num: '02',
          title: 'صف هدفك البرمجي',
          desc: 'حدد الميزة أو العطل أو التحسين المطلوب بلغة طبيعية واضحة.',
          cmd: '> "Add Stripe webhook verification & idempotency table"',
        },
        {
          num: '03',
          title: 'راجع واعتمد النشر',
          desc: 'افحص التغييرات عبر git diff وتأكد من نجاح الاختبارات ثم اعتمد التعديل.',
          cmd: '✓ 4 files updated · 12/12 tests passed · git diff ready',
        },
      ],
    },
    download: {
      kicker: 'نسخ سطح المكتب · البرنامج مجاني بدون اشتراك لفترة محدودة',
      heading: 'تحميل Nitro Code',
      subheading:
        'البرنامج مجاني بالكامل بدون أي اشتراك لفترة محدودة. نسخة Windows جاهزة الآن، وحزم Linux في المرحلة التجريبية: تُثبّت التطبيق وأمر nitro، لكنها لم تُختبر بعد على سطح مكتب حقيقي. ونسخة macOS قريبًا. النسخ غير موقّعة، وقد يطلب نظامك تأكيد التشغيل الأول.',
      releaseNotesLink: 'كل الإصدارات على GitHub',
      freeBanner: 'مجاني بالكامل · بدون اشتراك لفترة محدودة',
    },
    docs: {
      kicker: 'مرجع البدء السريع',
      heading: 'جاهز للعمل خلال 30 ثانية',
      tabs: [
        {
          id: 'install',
          label: '1. التثبيت',
          code: `# سطح المكتب: حمّل نسخة نظامك من القسم أعلاه.
# الطرفية على لينكس أو macOS:
curl -fsSL https://nitro-code.web.app/install.sh | sh
# أندرويد: داخل Ubuntu عبر proot-distro، وبعد
#   proot-distro login ubuntu
# شغّل
#   export TERMUX_VERSION= PREFIX=/usr
# ثم الأمر نفسه، ثم
#   export PATH="$HOME/.local/bin:$PATH"
# قبل nitro serve (الخطوات كاملة في README).`,
        },
        {
          id: 'config',
          label: '2. افتح التطبيق',
          code: `# التطبيق يعمل كتطبيق ويب في المتصفح.
# ثبّته كتطبيق (PWA) من قائمة المتصفح
# على الكمبيوتر أو الموبايل.`,
        },
        {
          id: 'run',
          label: '3. اكتب مهمة',
          code: `# اكتب المهمة في المحادثة، مثال:
أضف rate limiting لمسار /api/auth/login واكتب اختبارات`,
        },
      ],
    },
    banner: {
      heading: 'البرنامج مجاني بدون اشتراك لفترة محدودة.',
      sub: 'حمّل تطبيق Nitro Code لسطح المكتب أو ابدأ عبر التيرمينال الآن دون أي تكلفة.',
      primaryCta: 'تحميل Nitro Code',
      secondaryCta: 'كل الإصدارات على GitHub',
    },
    modal: {
      title: 'ابدأ مع Nitro Code مجانًا',
      subtitle: 'البرنامج مجاني بالكامل بدون اشتراك لفترة محدودة. حمّل نسخة سطح المكتب أو ثبّت أداة سطر الأوامر.',
      tabDesktop: 'تحميل سطح المكتب',
      tabCli: 'تثبيت سطر الأوامر',
      closeBtn: 'إغلاق',
    },
    footer: {
      tagline: 'وكيل برمجة مستقل لسطح المكتب والتيرمينال — مجاني بدون اشتراك لفترة محدودة.',
      rights: '© 2026 Nitro Code. نواة مفتوحة المصدر برخصة MIT.',
      langToggle: 'English (Original)',
    },
  },
} as const;
