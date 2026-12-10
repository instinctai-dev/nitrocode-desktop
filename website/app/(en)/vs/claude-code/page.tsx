import type { Metadata } from "next"
import JsonLd from "@/components/JsonLd"
import InfoPage, { A, Code, H2, H3, Lead, P, UL } from "@/components/InfoPage"
import { REPO_URL, vsMetadata } from "@/lib/seo"

export const metadata: Metadata = vsMetadata("en")

const PAGE_FAQ = [
  {
    q: "Is NitroCode AI a good replacement for Claude Code?",
    a: "For the everyday loop — describe a change, let the agent edit several files, run the tests, review the diff — yes, and it costs nothing for the app itself. If you specifically want Anthropic's newest models with Anthropic's own tooling and support, Claude Code is the direct route; Nitro Code can still use Anthropic models through a provider key, but it is not made by Anthropic.",
  },
  {
    q: "Can NitroCode AI use Claude models?",
    a: "Yes. Nitro Code is model agnostic: add a key from a provider that serves Claude models, or any other provider, and pick it per session. Nothing is hard-coded to one vendor, and local models through Ollama work too.",
  },
  {
    q: "Is NitroCode AI the same as opencode?",
    a: "No. Nitro Code is built on the open-source opencode agent and keeps it as a thin upstream layer, then adds its own name, desktop app, editor screen, memory, skills, Arabic right-to-left interface and website. If you want the plain upstream project, use opencode; if you want the packaged product, use Nitro Code.",
  },
  {
    q: "Which is cheaper, NitroCode AI or Cursor?",
    a: "Nitro Code is free with no subscription for a limited time and no card. Cursor and Claude Code are paid products; their plans and prices change, so check their own pricing pages rather than a third-party summary.",
  },
]

const ROWS: { label: string; nitro: string; claude: string; cursor: string; opencode: string }[] = [
  {
    label: "What it is",
    nitro: "AI coding agent: desktop app, terminal command, local browser UI",
    claude: "Terminal coding agent made by Anthropic",
    cursor: "AI-first code editor (a VS Code fork)",
    opencode: "Open-source terminal coding agent",
  },
  {
    label: "Price for the app",
    nitro: "Free for a limited time, no card, no account",
    claude: "Paid plan from Anthropic",
    cursor: "Paid subscription, with a limited free tier",
    opencode: "Free and open source",
  },
  {
    label: "Models",
    nitro: "Any provider, several accounts per provider, or local models via Ollama",
    claude: "Anthropic models",
    cursor: "A set of hosted models chosen inside the editor",
    opencode: "Any provider, or local models",
  },
  {
    label: "Source and licence",
    nitro: "MIT core, public on GitHub",
    claude: "Closed source",
    cursor: "Closed source",
    opencode: "MIT, public on GitHub",
  },
  {
    label: "Desktop app",
    nitro: "Yes, plus a code editor screen and live preview",
    claude: "No, terminal first",
    cursor: "It is the editor itself",
    opencode: "No, terminal and web UI",
  },
  {
    label: "Arabic interface",
    nitro: "Full right-to-left UI and Arabic site",
    claude: "No",
    cursor: "No",
    opencode: "No",
  },
  {
    label: "Platforms",
    nitro: "Windows now, Linux beta, macOS soon, Android via Termux",
    claude: "macOS and Linux",
    cursor: "Windows, macOS and Linux",
    opencode: "macOS, Linux and Windows",
  },
]

export default function VsClaudeCodePage() {
  return (
    <>
      <JsonLd
        locale="en"
        pagePath="/vs/claude-code/"
        pageName="NitroCode AI vs Claude Code, Cursor and opencode"
        pageDescription="A comparison of NitroCode AI, Claude Code, Cursor and opencode: price, models, licence, Arabic support and platforms."
        breadcrumbs={[
          { name: "NitroCode AI", path: "/" },
          { name: "vs Claude Code, Cursor and opencode", path: "/vs/claude-code/" },
        ]}
        faq={PAGE_FAQ}
      />
      <InfoPage locale="en" enHref="/vs/claude-code/" arHref="/ar/vs/claude-code/">
        <p className="text-xs font-medium tracking-[0.12em] text-[#E5192D]">
          Comparison · Claude Code alternative · Cursor alternative
        </p>

        <h1 className="font-[family-name:var(--font-display)] text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
          NitroCode AI vs Claude Code, Cursor and opencode
        </h1>

        <Lead>
          All four tools can take a plain-language task and change your code for you. What separates
          them is price, which models they will run, whether you can read the source, and whether
          they work in Arabic.
        </Lead>

        <div className="overflow-x-auto rounded-xl border border-white/10">
          <table className="w-full min-w-[600px] border-collapse text-[13px]">
            <thead>
              <tr className="bg-[#0C0D12] text-left">
                <th className="p-3 font-semibold text-white"></th>
                <th className="p-3 font-semibold text-white">NitroCode AI</th>
                <th className="p-3 font-semibold text-white">Claude Code</th>
                <th className="p-3 font-semibold text-white">Cursor</th>
                <th className="p-3 font-semibold text-white">opencode</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((row) => (
                <tr key={row.label} className="border-t border-white/[0.07] align-top">
                  <th scope="row" className="p-3 text-left font-medium text-[#8E8E98]">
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
          Prices and plans change. The rows above describe each product&apos;s shape; for exact
          pricing today, read the vendor&apos;s own page.
        </P>

        <H2 id="claude">NitroCode AI vs Claude Code</H2>
        <P>
          Both are terminal-style agents that plan a change, edit several files and run your tests.
          Claude Code is Anthropic&apos;s own product, tied to Anthropic models and a paid plan, and
          it is polished precisely because one team owns the whole stack.
        </P>
        <P>
          Nitro Code takes the other trade: it is free for now, MIT licensed, and points at whatever
          model you already pay for, or at local weights that cost nothing per token. It also adds a
          desktop app, an editor screen and a full Arabic interface. If you want the cheapest way to
          run this kind of agent, that is the difference that matters.
        </P>

        <H2 id="cursor">NitroCode AI vs Cursor</H2>
        <P>
          Cursor is an editor. You live inside it, and the AI edits the file you are looking at with
          autocomplete plus a chat panel. Nitro Code is an agent that works from a task description
          and a terminal, edits across the project, and hands you a diff; the editor screen exists
          to review that work, not to be where you type.
        </P>
        <P>
          If your day is mostly writing code by hand with AI help, an AI editor fits better. If your
          day is mostly delegating whole tasks and reviewing the result, an agent fits better.
        </P>

        <H2 id="opencode">NitroCode AI vs opencode</H2>
        <P>
          Nitro Code is built on opencode, and the upstream project stays a thin layer inside it.
          Choose opencode if you want the plain open-source agent with no product around it. Choose
          Nitro Code if you want that engine packaged: a Windows installer, a desktop window, memory
          files, a skills index, an editor screen, a PWA, and an Arabic interface.
        </P>

        <H2 id="pick">So which one?</H2>
        <UL>
          <li>
            <strong className="text-white">Free, open source, any model:</strong> NitroCode AI or
            opencode. Nitro Code adds the desktop app and Arabic.
          </li>
          <li>
            <strong className="text-white">Anthropic models with first-party support:</strong> Claude
            Code.
          </li>
          <li>
            <strong className="text-white">An editor you work inside all day:</strong> Cursor.
          </li>
          <li>
            <strong className="text-white">Arabic or right-to-left work:</strong> NitroCode AI is the
            only one of the four with a full Arabic interface.
          </li>
        </UL>

        <H2 id="faq">Questions people ask</H2>
        <div className="space-y-4">
          {PAGE_FAQ.map((item) => (
            <div key={item.q} className="rounded-lg border border-white/[0.07] bg-[#0A0B0F] p-4">
              <H3>{item.q}</H3>
              <P>{item.a}</P>
            </div>
          ))}
        </div>

        <H2 id="more">Keep reading</H2>
        <UL>
          <li>
            <A href="/nitrocode-ai/">What is NitroCode AI?</A>
          </li>
          <li>
            <A href="/">Nitro Code home</A>: features and the download.
          </li>
          <li>
            <A href="/ar/vs/claude-code/">نفس المقارنة بالعربي</A>
          </li>
          <li>
            <A href={REPO_URL}>Source on GitHub</A> · <Code>nitro</Code> installs from the home page
          </li>
        </UL>
      </InfoPage>
    </>
  )
}
