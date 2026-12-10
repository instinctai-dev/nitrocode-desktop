import type { Metadata } from "next"
import JsonLd from "@/components/JsonLd"
import InfoPage, { A, Code, H2, H3, Lead, P, UL } from "@/components/InfoPage"
import { REPO_URL, RELEASES_URL, SITE_URL, whatIsMetadata } from "@/lib/seo"

export const metadata: Metadata = whatIsMetadata("ar")

const PAGE_FAQ = [
  {
    q: "ما هو نيترو كود (NitroCode AI)؟",
    a: "نيترو كود وNitroCode AI اسمان لنفس المنتج: وكيل برمجة بالذكاء الاصطناعي مجاني ومفتوح المصدر يعمل على سطح المكتب وفي التيرمينال. تكتب المهمة بالعربي أو الإنجليزي، فيقرأ مشروعك ويعدّل الملفات المطلوبة ويشغّل فحص الأنواع والاختبارات، ثم يعرض عليك فروق git لتراجعها قبل الاعتماد.",
  },
  {
    q: "هل Nitro Code وNitroCode وnitrocode ai نفس الحاجة؟",
    a: "نعم. Nitro Code وNitroCode وNitro-Code وnitrocode وnitrocode ai وnitrocode-ai ونيترو كود كلها نفس المنتج ونفس الموقع nitro-code.web.app، والمستودع على github.com/instinctai-dev/nitrocode-desktop.",
  },
  {
    q: "هل نيترو كود بديل لكلود كود؟",
    a: "هو بديل مجاني لنفس نوع الشغل: وكيل في التيرمينال يخطّط للتغيير ويعدّل عدة ملفات ويشغّل اختباراتك. الفرق أنه مفتوح المصدر برخصة MIT، ويعمل مع أي مزوّد نماذج أو نموذج محلي عبر Ollama، وله تطبيق سطح مكتب وواجهة متصفح محلية على المنفذ 4096.",
  },
  {
    q: "هل نيترو كود مجاني فعلاً؟",
    a: "نعم. التطبيق مجاني بدون اشتراك لفترة محدودة، بدون بطاقة بنكية وبدون حساب. أنت تضيف مفتاح مزوّد النماذج الخاص بك، فالتكلفة الوحيدة هي ما يفرضه مزوّدك إن كان يفرض رسومًا، وكثير من المزوّدين لهم طبقة مجانية.",
  },
  {
    q: "هل يعمل بالعربي؟",
    a: "نعم. الواجهة والموقع بالعربي والإنجليزي، مع تخطيط كامل من اليمين إلى اليسار، وتستطيع كتابة المهمة بالعربي.",
  },
]

export default function WhatIsNitroCodeAiPageAr() {
  return (
    <>
      <JsonLd
        locale="ar"
        pagePath="/ar/nitrocode-ai/"
        pageName="ما هو نيترو كود (NitroCode AI)؟"
        pageDescription="نيترو كود (NitroCode AI) وكيل برمجة بالذكاء الاصطناعي مجاني ومفتوح المصدر لسطح المكتب والتيرمينال، وبديل Claude Code يعمل مع أي نموذج."
        breadcrumbs={[
          { name: "نيترو كود", path: "/ar/" },
          { name: "ما هو نيترو كود؟", path: "/ar/nitrocode-ai/" },
        ]}
        faq={PAGE_FAQ}
      />
      <InfoPage locale="ar" enHref="/nitrocode-ai/" arHref="/ar/nitrocode-ai/">
        <p className="text-xs font-medium tracking-wide text-[#E5192D]">
          نيترو كود · Nitro Code · NitroCode AI · nitrocode ai
        </p>

        <h1 className="font-[family-name:var(--font-display)] text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
          ما هو نيترو كود (NitroCode AI)؟
        </h1>

        <Lead>
          نيترو كود (NitroCode AI) وكيل برمجة بالذكاء الاصطناعي مجاني ومفتوح المصدر لسطح المكتب
          والتيرمينال. تكتب المهمة بالعربي أو الإنجليزي، فيقرأ مشروعك ويعدّل الملفات المطلوبة
          ويشغّل فحص الأنواع والاختبارات، ثم يعرض عليك فروق git لتراجعها قبل الاعتماد.
        </Lead>

        <H2 id="name">منتج واحد بعدة كتابات</H2>
        <P>
          الناس توصل للموقع وهي بتكتب <strong className="text-white">Nitro Code</strong> أو{" "}
          <strong className="text-white">NitroCode</strong> أو{" "}
          <strong className="text-white">Nitro-Code</strong> أو{" "}
          <strong className="text-white">nitrocode</strong> أو{" "}
          <strong className="text-white">nitrocode ai</strong> أو{" "}
          <strong className="text-white">نيترو كود</strong>. كلها نفس المنتج ونفس التحميل. الموقع على{" "}
          <Code>nitro-code.web.app</Code>، والكود منشور على{" "}
          <A href={REPO_URL}>instinctai-dev/nitrocode-desktop</A>، والإصدار الحالي 2.4.7.
        </P>
        <P>
          نيترو كود مبني على وكيل opencode المفتوح المصدر، فبيرث منه محرّك شغل حقيقي مش صندوق محادثة
          بيطبع كود. لكنه منتج مستقل: اسمه وواجهته ونسخة سطح المكتب والتخطيط العربي، مع إبقاء
          المشروع الأصلي كطبقة رقيقة عشان التحديثات تفضل سهلة.
        </P>

        <H2 id="does">بيعمل إيه بالظبط</H2>
        <UL>
          <li>
            <strong className="text-white">يخطّط قبل ما يكتب.</strong> يرسم الملفات اللي الطلب
            هيمسّها، وبعدها يعدّلها مع بعض مش ملف ورا ملف بالتخمين.
          </li>
          <li>
            <strong className="text-white">يراجع شغله.</strong> فحص الأنواع والاختبارات بيشتغلوا جوه
            الحلقة، ويفضل مكمّل لحد ما ينجحوا أو يقولك ليه مش ممكن ينجحوا.
          </li>
          <li>
            <strong className="text-white">يعرض الفروق.</strong> كل تعديل بيوصلك كـ git diff تقرأه
            وترفضه قبل ما يوصل للفرع بتاعك.
          </li>
          <li>
            <strong className="text-white">يفتكر مشروعك.</strong> ملف ذاكرة لكل مشروع وآخر عام
            بيتحمّلوا أول كل جلسة، فمش لازم تكرر القرارات كل مرة.
          </li>
          <li>
            <strong className="text-white">يتوسّع بـ MCP.</strong> خوادم Model Context Protocol
            تضيف أدواتك، والتطبيق فيه شاشة محرّر وشجرة ملفات ومعاينة حية.
          </li>
        </UL>

        <H2 id="why">ليه الناس بتدوّر على بديل كلود كود</H2>
        <P>
          Claude Code ورّى قد إيه الوكيل في التيرمينال يقدر يشيل شغل من على إيدك. المشكلة إنه شغال
          على نماذج شركة واحدة ومحتاج خطة مدفوعة. نيترو كود هو الطريق المجاني لنفس طريقة الشغل:
        </P>
        <UL>
          <li>
            <strong className="text-white">مجاني دلوقتي.</strong> بدون اشتراك وبدون بطاقة وبدون فترة
            تجريبية بتنتهي. استهلاك النموذج بيتحاسب عليه المزوّد اللي تختاره، وفيه مزوّدين عندهم
            طبقة مجانية.
          </li>
          <li>
            <strong className="text-white">أي نموذج.</strong> ضيف مفاتيح المزوّدين اللي بتستخدمهم،
            وأكتر من حساب لكل مزوّد، وبدّل في أي جلسة. والنماذج المحلية عبر Ollama معناها إن مفيش
            كود بيخرج من الجهاز.
          </li>
          <li>
            <strong className="text-white">مفتوح المصدر.</strong> النواة برخصة MIT، تقدر تقرا كل
            توجيه واستدعاء أداة وتعديل، وتغيّر فيه براحتك.
          </li>
          <li>
            <strong className="text-white">العربي أولاً.</strong> واجهة كاملة من اليمين إلى اليسار
            وصفحة عربية، مش ترجمة ملزوقة في الآخر.
          </li>
          <li>
            <strong className="text-white">تلات طرق للدخول.</strong> تطبيق سطح المكتب، وأمر{" "}
            <Code>nitro</Code> في التيرمينال، وواجهة في المتصفح محليًا على{" "}
            <Code>localhost:4096</Code>.
          </li>
        </UL>
        <P>
          المقارنة الكاملة مع Claude Code وCursor وopencode في{" "}
          <A href="/ar/vs/claude-code/">نيترو كود مقابل كلود كود وCursor وopencode</A>.
        </P>

        <H2 id="platforms">بيشتغل على إيه</H2>
        <UL>
          <li>
            <strong className="text-white">ويندوز:</strong> مثبّت سطح مكتب، متاح الآن. النسخة غير
            موقّعة، فممكن النظام يطلب منك تأكيد أول تشغيل.
          </li>
          <li>
            <strong className="text-white">لينكس:</strong> حزم AppImage وdeb وrpm، وأمر{" "}
            <Code>nitro</Code>. الحزم في المرحلة التجريبية ولسه ما اتجربتش على سطح مكتب حقيقي.
          </li>
          <li>
            <strong className="text-white">ماك:</strong> قريبًا.
          </li>
          <li>
            <strong className="text-white">أندرويد:</strong> يشتغل داخل Ubuntu عبر proot-distro في
            Termux، وبعدها <Code>nitro serve</Code> وافتح <Code>localhost:4096</Code> في متصفح
            الموبايل. أبطأ، ولازم Termux يفضل في المقدمة.
          </li>
        </UL>

        <H2 id="install">التثبيت في دقيقة</H2>
        <P>على لينكس أو ماك:</P>
        <pre
          className="overflow-x-auto rounded-lg border border-white/10 bg-[#0C0D12] p-4 text-[13px] text-[#E4E4E7]"
          dir="ltr"
        >
          <code>curl -fsSL {SITE_URL}/install.sh | sh</code>
        </pre>
        <P>
          الملف التنفيذي بيتثبّت في <Code>~/.local/bin</Code>، فخلّي المجلد ده على الـ PATH. بعدها
          شغّل <Code>nitro serve</Code> وافتح <Code>http://localhost:4096</Code>. وعلى ويندوز خد
          المثبّت من <A href="/ar/#download">قسم التحميل</A>؛ كل النسخ موجودة على{" "}
          <A href={RELEASES_URL}>GitHub Releases</A>.
        </P>

        <H2 id="cost">التكلفة</H2>
        <P>
          نيترو كود نفسه مجاني بدون اشتراك لفترة محدودة، بدون بطاقة وبدون حساب. التكلفة الوحيدة
          الممكنة هي مزوّد النماذج اللي تختاره، واللي عنده طبقة مجانية يخليها صفر. ومع نموذج محلي
          عبر Ollama مفيش فاتورة نماذج خالص.
        </P>

        <H2 id="faq">أسئلة بتتكرر</H2>
        <div className="space-y-4">
          {PAGE_FAQ.map((item) => (
            <div key={item.q} className="rounded-lg border border-white/[0.07] bg-[#0A0B0F] p-4">
              <H3>{item.q}</H3>
              <P>{item.a}</P>
            </div>
          ))}
        </div>

        <H2 id="more">اقرأ كمان</H2>
        <UL>
          <li>
            <A href="/ar/">الصفحة الرئيسية لنيترو كود</A>: المميزات وخطوات الشغل والتحميل.
          </li>
          <li>
            <A href="/ar/vs/claude-code/">نيترو كود مقابل كلود كود وCursor وopencode</A>.
          </li>
          <li>
            <A href="/nitrocode-ai/">The same page in English</A>.
          </li>
          <li>
            <A href="/news/">الأخبار والتحديثات</A>.
          </li>
        </UL>
      </InfoPage>
    </>
  )
}
