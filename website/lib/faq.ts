import type { Locale } from "./nitrocode-data"

export interface FaqItem {
  q: string
  a: string
}

/**
 * Questions people actually type into a search box, answered plainly.
 * These strings are rendered on the page AND emitted as FAQPage JSON-LD,
 * so keep them factual: no invented numbers, no invented customers.
 */
export const FAQ: Record<Locale, FaqItem[]> = {
  en: [
    {
      q: "What is Nitro Code?",
      a: "Nitro Code, also written NitroCode, NitroCode AI, Nitro-Code, nitrocode, nitrocode ai or nitrocode-ai, is a free and open-source AI coding agent for the desktop and the terminal. You describe a task in plain English or Arabic, and it reads your project, edits the files it needs, runs type checks and tests, and shows you a git diff to review before you commit.",
    },
    {
      q: "Is Nitro Code free?",
      a: "Yes. Nitro Code is free with no subscription for a limited time, and there is no credit card and no trial that expires. You bring your own model provider key, so you only ever pay the model provider you choose, if that provider charges anything.",
    },
    {
      q: "Which operating systems does it run on?",
      a: "The desktop app ships for Windows now. Linux packages are in beta: they install the app and the nitro command but have not been tested on a real desktop yet. macOS is coming soon. The command-line agent installs on Linux and macOS with one line, and runs on Android inside Ubuntu under proot-distro in Termux.",
    },
    {
      q: "Which AI models can I use?",
      a: "Nitro Code is model agnostic. Add keys for the providers you already use and switch per session, or point it at local weights through Ollama so nothing leaves your machine. No provider is hard-coded and there is no vendor lock-in.",
    },
    {
      q: "Is Nitro Code the same as NitroCode AI, Nitro-Code or nitrocode?",
      a: "Yes. Nitro Code, NitroCode, NitroCode AI, Nitro-Code, nitrocode, nitrocode ai, nitrocode-ai and نيترو كود all name the same product, the same download and the same site, nitro-code.web.app. The source is github.com/instinctai-dev/nitrocode-desktop.",
    },
    {
      q: "Is Nitro Code a free alternative to Claude Code and Cursor?",
      a: "It is a free alternative for the agent part of the job: describe a task, let it edit several files, run your tests and show you the diff. Unlike Claude Code it is not tied to one vendor's models, and unlike Cursor it is not an editor you work inside. Both of those are paid products; Nitro Code is free for now and MIT licensed.",
    },
    {
      q: "Is Nitro Code open source?",
      a: "The core is open source under the MIT license and the code is public on GitHub. You can read every prompt, tool call and patch it makes, and extend it with your own scripts or Model Context Protocol (MCP) servers.",
    },
    {
      q: "How is Nitro Code different from Claude Code?",
      a: "Both are terminal-style coding agents. Nitro Code is free for now, open source, works with any model provider including local models, and also has a desktop app plus a browser interface served locally at http://localhost:4096. Claude Code is Anthropic-only and requires a paid plan.",
    },
    {
      q: "Does it send my code to the cloud?",
      a: "The agent runs on your machine and your project files stay there. The parts of your code needed to answer a request are sent to whichever model provider you configured, and to nobody else. With a local model through Ollama, no code leaves the machine at all.",
    },
    {
      q: "Can I use it on my phone?",
      a: "Yes. On Android, install Ubuntu inside Termux with proot-distro, install Nitro Code there, run nitro serve and open http://localhost:4096 in the phone browser. It is slower than a desktop and Termux has to stay in the foreground, because Android kills background processes.",
    },
    {
      q: "How do I install it?",
      a: "Download the Windows installer from the download section, or on Linux and macOS run: curl -fsSL https://nitro-code.web.app/install.sh | sh. The binary lands in ~/.local/bin, so run nitro serve and open http://localhost:4096 to use the app in your browser.",
    },
  ],
  ar: [
    {
      q: "ما هو Nitro Code؟",
      a: "نيترو كود (ويُكتب nitrocode-ai) وكيل برمجة بالذكاء الاصطناعي لسطح المكتب والتيرمينال. تكتب المهمة بالعربي أو الإنجليزي، فيقرأ مشروعك ويعدّل الملفات المطلوبة ويشغّل فحص الأنواع والاختبارات، ثم يعرض عليك فروق git لتراجعها قبل الاعتماد.",
    },
    {
      q: "هل Nitro Code مجاني؟",
      a: "نعم، مجاني بدون اشتراك لفترة محدودة، بدون بطاقة بنكية وبدون فترة تجريبية تنتهي. أنت تحضر مفتاح مزوّد النماذج الخاص بك، فلا تدفع إلا لمزوّد النموذج الذي تختاره إن كان يفرض رسومًا.",
    },
    {
      q: "على أي أنظمة يعمل؟",
      a: "تطبيق سطح المكتب متاح الآن على Windows. حزم Linux في المرحلة التجريبية: تُثبّت التطبيق وأمر nitro لكنها لم تُختبر بعد على سطح مكتب حقيقي. وmacOS قريبًا. وكيل سطر الأوامر يُثبَّت على Linux وmacOS بسطر واحد، ويعمل على أندرويد داخل Ubuntu عبر proot-distro في Termux.",
    },
    {
      q: "أي نماذج ذكاء اصطناعي أستطيع استخدامها؟",
      a: "Nitro Code لا يرتبط بمزوّد واحد. أضف مفاتيح المزوّدين الذين تستخدمهم وبدّل بينهم في كل جلسة، أو شغّله على نماذج محلية عبر Ollama فلا يخرج أي كود من جهازك. لا يوجد احتكار لمزوّد بعينه.",
    },
    {
      q: "هل نيترو كود هو نفسه NitroCode AI؟",
      a: "نعم. Nitro Code وNitroCode وNitroCode AI وNitro-Code وnitrocode وnitrocode ai وnitrocode-ai ونيترو كود كلها نفس المنتج ونفس التحميل ونفس الموقع nitro-code.web.app، والكود على github.com/instinctai-dev/nitrocode-desktop.",
    },
    {
      q: "هل فيه بديل مجاني لكلود كود وCursor؟",
      a: "نيترو كود بديل مجاني لجزء الوكيل من الشغل: تكتب المهمة، وهو يعدّل عدة ملفات ويشغّل اختباراتك ويعرض عليك الفروق. الفرق عن كلود كود أنه مش مربوط بنماذج شركة واحدة، وعن Cursor أنه مش محرّر تعيش جواه. الاتنين منتجات مدفوعة، ونيترو كود مجاني دلوقتي ورخصته MIT.",
    },
    {
      q: "هل Nitro Code مفتوح المصدر؟",
      a: "النواة مفتوحة المصدر برخصة MIT والكود منشور على GitHub. تستطيع قراءة كل توجيه واستدعاء أداة وتعديل يقوم به، وتوسيعه بسكربتاتك أو بخوادم Model Context Protocol (MCP).",
    },
    {
      q: "ما الفرق بينه وبين Claude Code؟",
      a: "كلاهما وكيل برمجة يعمل بأسلوب التيرمينال. Nitro Code مجاني حاليًا، ومفتوح المصدر، ويعمل مع أي مزوّد نماذج بما في ذلك النماذج المحلية، وله تطبيق سطح مكتب وواجهة في المتصفح تعمل محليًا على http://localhost:4096. أما Claude Code فيعمل بنماذج Anthropic فقط ويتطلب خطة مدفوعة.",
    },
    {
      q: "هل يرسل الكود إلى السحابة؟",
      a: "الوكيل يعمل على جهازك وملفات مشروعك تبقى عليه. الأجزاء اللازمة للإجابة عن الطلب تُرسل إلى مزوّد النموذج الذي أعددته أنت فقط. ومع نموذج محلي عبر Ollama لا يخرج أي كود من الجهاز.",
    },
    {
      q: "هل أستطيع استخدامه على الموبايل؟",
      a: "نعم. على أندرويد ثبّت Ubuntu داخل Termux عبر proot-distro، ثم ثبّت Nitro Code هناك، وشغّل nitro serve وافتح http://localhost:4096 في متصفح الهاتف. أبطأ من سطح المكتب، ويجب إبقاء Termux في المقدمة لأن أندرويد يقتل العمليات في الخلفية.",
    },
    {
      q: "كيف أثبّته؟",
      a: "حمّل مثبّت Windows من قسم التحميل، أو على Linux وmacOS شغّل: curl -fsSL https://nitro-code.web.app/install.sh | sh. يُثبَّت الملف التنفيذي في ~/.local/bin، فشغّل nitro serve وافتح http://localhost:4096 لاستخدام التطبيق في المتصفح.",
    },
  ],
}
