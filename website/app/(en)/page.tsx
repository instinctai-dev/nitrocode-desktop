import NitroCodeLanding from "@/components/NitroCodeLanding"
import JsonLd from "@/components/JsonLd"

export default function HomePage() {
  return (
    <>
      <JsonLd locale="en" />
      <NitroCodeLanding initialLocale="en" />
    </>
  )
}
