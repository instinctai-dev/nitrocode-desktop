import type { Metadata } from "next"
import JsonLd from "@/components/JsonLd"
import InfoPage, { A, Code, H2, H3, Lead, P, UL } from "@/components/InfoPage"
import { REPO_URL, vsMetadata } from "@/lib/seo"

export const metadata: Metadata = vsMetadata("ar")

const PAGE_FAQ = [
  {
    q: "هل نيترو كود بديل مناسب لكلود كود؟",
    a: "لحلقة الشغل اليومية — تكتب التغيير، والوكيل يعدّل عدة ملفات ويشغّل الاختبارات وتراجع الفروق — أيوه، والتطبيق نفسه مجاني. لو أنت عايز تحديدًا أحدث نماذج Anthropic بأدوات Anthropic ودعمها، فكلود كود هو الطريق المباشر؛ نيترو كود يقدر يستخدم نماذج Anthropic عبر مفتاح مزوّد، لكنه مش من إنتاج Anthropic.",
  },
  {
    q: "هل نيترو كود بيستخدم نماذج Claude؟",
    a: "أيوه. نيترو كود مش مربوط بمزوّد واحد: ضيف مفتاح من مزوّد بيقدّم نماذج Claude، أو أي مزوّد تاني، واختاره في الجلسة. وممكن كمان تشغّل نماذج محلية عبر Ollama.",
  },
  {
    q: "هل نيترو كود هو نفسه opencode؟",
    a: "لأ. نيترو كود مبني على وكيل opencode المفتوح المصدر وبيحتفظ بيه كطبقة علوية رقيقة، وبعدين يضيف اسمه وتطبيق سطح المكتب وشاشة المحرّر والذاكرة والمهارات والواجهة العربية والموقع. لو عايز المشروع الأصلي المجرّد استخدم opencode؛ لو عايز المنتج المجمّع استخدم نيترو كود.",
  },
  {
    q: "مين أرخص: نيترو كود ولا Cursor؟",
    a: "نيترو كود مجاني بدون اشتراك لفترة محدودة وبدون بطاقة. Cursor وClaude Code منتجات مدفوعة، وأسعارهم وخططهم بتتغير، فاقرا صفحة الأسعار بتاعتهم نفسها مش ملخص من طرف تالت.",
  },
]

const ROWS: { label: string; nitro: string; claude: string; cursor: string; opencode: string }[] = [
  {
    label: "إيه هو",
    nitro: "وكيل برمجة: تطبيق سطح مكتب، أمر تيرمينال، وواجهة متصفح محلية",
    claude: "وكيل برمجة في التيرمينال من Anthropic",
    cursor: "محرّر كود بالذكاء الاصطناعي (نسخة من VS Code)",
    opencode: "وكيل برمجة مفتوح المصدر في التيرمينال",
  },
  {
    label: "سعر التطبيق",
    nitro: "مجاني لفترة محدودة، بدون بطاقة وبدون حساب",
    claude: "خطة مدفوعة من Anthropic",
    cursor: "اشتراك مدفوع مع طبقة مجانية محدودة",
    opencode: "مجاني ومفتوح المصدر",
  },
  {
    label: "النماذج",
    nitro: "أي مزوّد، وأكتر من حساب لكل مزوّد، أو نماذج محلية عبر Ollama",
    claude: "نماذج Anthropic",
    cursor: "مجموعة نماذج مستضافة تختارها جوه المحرّر",
    opencode: "أي مزوّد، أو نماذج محلية",
  },
  {
    label: "المصدر والرخصة",
    nitro: "النواة MIT ومنشورة على GitHub",
    claude: "مغلق المصدر",
    cursor: "مغلق المصدر",
    opencode: "MIT ومنشور على GitHub",
  },
  {
    label: "تطبيق سطح مكتب",
    nitro: "أيوه، ومعاه شاشة محرّر ومعاينة حية",
    claude: "لأ، التيرمينال أولاً",
    cursor: "هو المحرّر نفسه",
    opencode: "لأ، تيرمينال وواجهة ويب",
  },
  {
    label: "واجهة عربية",
    nitro: "واجهة كاملة من اليمين إلى اليسار وموقع عربي",
    claude: "لأ",
    cursor: "لأ",
    opencode: "لأ",
  },
  {
    label: "الأنظمة",
    nitro: "ويندوز الآن، لينكس تجريبي، ماك قريبًا، وأندرويد عبر Termux",
    claude: "ماك ولينكس",
    cursor: "ويندوز وماك ولينكس",
    opencode: "ماك ولينكس وويندوز",
  },
]

export default function VsClaudeCodePageAr() {
  return (
    <>
      <JsonLd
        locale="ar"
        pagePath="/ar/vs/claude-code/"
        pageName="نيترو كود مقابل كلود كود وCursor وopencode"
        pageDescription="مقارنة بين نيترو كود (NitroCode AI) وClaude Code وCursor وopencode: السعر والنماذج والرخصة والعربية والأنظمة."
        breadcrumbs={[
          { name: "نيترو كود", path: "/ar/" },
          { name: "مقابل كلود كود وCursor وopencode", path: "/ar/vs/claude-code/" },
        ]}
        faq={PAGE_FAQ}
      />
      <InfoPage locale="ar" enHref="/vs/claude-code/" arHref="/ar/vs/claude-code/">
        <p className="text-xs font-medium tracking-wide text-[#E5192D]">
          مقارنة · بديل كلود كود · منافس Claude Code
        </p>

        <h1 className="font-[family-name:var(--font-display)] text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
          نيترو كود مقابل كلود كود وCursor وopencode
        </h1>

        <Lead>
          الأربعة بياخدوا مهمة مكتوبة بلغة عادية ويغيّروا كودك. اللي بيفرق بينهم: السعر، والنماذج
          اللي بيشتغلوا عليها، وهل تقدر تقرا الكود المصدري، وهل بيشتغلوا بالعربي.
        </Lead>

        <div className="overflow-x-auto rounded-xl border border-white/10">
          <table className="w-full min-w-[600px] border-collapse text-[13px]">
            <thead>
              <tr className="bg-[#0C0D12] text-right">
                <th className="p-3 font-semibold text-white"></th>
                <th className="p-3 font-semibold text-white">نيترو كود</th>
                <th className="p-3 font-semibold text-white">Claude Code</th>
                <th className="p-3 font-semibold text-white">Cursor</th>
                <th className="p-3 font-semibold text-white">opencode</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((row) => (
                <tr key={row.label} className="border-t border-white/[0.07] align-top">
                  <th scope="row" className="p-3 text-right font-medium text-[#8E8E98]">
                    {row.label}
                  </th>
                  <td className="p-3 text-[#D4D4DA]">{row.nitro}</td>
                  <td className="p-3 text-[#B4B4BE]">{row.claude}</td>
                  <td className="p-3 text-[#B4B4BE]">{row.cursor}</td>
                  <td className="p-3 text-[#B4B4BE]">{row.opencode}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <P>
          الأسعار والخطط بتتغير. الصفوف فوق بتوصف شكل كل منتج؛ للسعر النهارده اقرا صفحة المنتج نفسه.
        </P>

        <H2 id="claude">نيترو كود مقابل كلود كود</H2>
        <P>
          الاتنين وكلاء في التيرمينال بيخطّطوا للتغيير ويعدّلوا عدة ملفات ويشغّلوا اختباراتك. كلود
          كود منتج Anthropic نفسه، مربوط بنماذج Anthropic وبخطة مدفوعة، ومصقول لأنه من فريق واحد
          بيملك المنظومة كلها.
        </P>
        <P>
          نيترو كود بياخد المقايضة التانية: مجاني دلوقتي، ورخصة MIT، وبيوجّه نفسه للنموذج اللي بتدفع
          فيه أصلاً أو لنموذج محلي بدون تكلفة للتوكن. وكمان بيضيف تطبيق سطح مكتب وشاشة محرّر وواجهة
          عربية كاملة. لو عايز أرخص طريقة تشغّل بيها وكيل بالشكل ده، ده الفرق اللي يهم.
        </P>

        <H2 id="cursor">نيترو كود مقابل Cursor</H2>
        <P>
          Cursor محرّر. أنت عايش جواه، والذكاء الاصطناعي بيعدّل الملف اللي قدامك مع إكمال تلقائي
          ولوحة محادثة. نيترو كود وكيل بيشتغل من وصف مهمة وتيرمينال، بيعدّل على مستوى المشروع،
          ويسلّمك الفروق؛ وشاشة المحرّر موجودة لمراجعة الشغل مش للكتابة.
        </P>
        <P>
          لو يومك أكتره كتابة كود بإيدك بمساعدة ذكاء اصطناعي، محرّر ذكي أنسب. لو يومك أكتره تسليم
          مهام كاملة ومراجعة النتيجة، الوكيل أنسب.
        </P>

        <H2 id="opencode">نيترو كود مقابل opencode</H2>
        <P>
          نيترو كود مبني على opencode، والمشروع الأصلي بيفضل طبقة رقيقة جواه. اختار opencode لو عايز
          الوكيل المفتوح المجرّد بدون منتج حواليه. اختار نيترو كود لو عايز نفس المحرّك مجمّع: مثبّت
          ويندوز، ونافذة سطح مكتب، وملفات ذاكرة، وفهرس مهارات، وشاشة محرّر، وPWA، وواجهة عربية.
        </P>

        <H2 id="pick">فأختار مين؟</H2>
        <UL>
          <li>
            <strong className="text-white">مجاني ومفتوح المصدر وأي نموذج:</strong> نيترو كود أو
            opencode. نيترو كود بيضيف سطح المكتب والعربي.
          </li>
          <li>
            <strong className="text-white">نماذج Anthropic بدعم رسمي:</strong> كلود كود.
          </li>
          <li>
            <strong className="text-white">محرّر تعيش جواه طول اليوم:</strong> Cursor.
          </li>
          <li>
            <strong className="text-white">شغل بالعربي أو من اليمين للشمال:</strong> نيترو كود هو
            الوحيد بين الأربعة بواجهة عربية كاملة.
          </li>
        </UL>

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
            <A href="/ar/nitrocode-ai/">ما هو نيترو كود (NitroCode AI)؟</A>
          </li>
          <li>
            <A href="/ar/">الصفحة الرئيسية</A>: المميزات والتحميل.
          </li>
          <li>
            <A href="/vs/claude-code/">The same comparison in English</A>
          </li>
          <li>
            <A href={REPO_URL}>الكود على GitHub</A> · <Code>nitro</Code> بيتثبّت من الصفحة الرئيسية
          </li>
        </UL>
      </InfoPage>
    </>
  )
}
