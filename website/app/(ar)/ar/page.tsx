import NitroCodeLanding from "@/components/NitroCodeLanding"
import JsonLd from "@/components/JsonLd"

export default function ArabicHomePage() {
  return (
    <>
      <JsonLd locale="ar" />
      <NitroCodeLanding initialLocale="ar" />
    </>
  )
}
