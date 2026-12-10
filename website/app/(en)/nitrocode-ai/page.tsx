import type { Metadata } from "next"
import JsonLd from "@/components/JsonLd"
import InfoPage, { A, Code, H2, H3, Lead, P, UL } from "@/components/InfoPage"
import { REPO_URL, RELEASES_URL, SITE_URL, whatIsMetadata } from "@/lib/seo"

export const metadata: Metadata = whatIsMetadata("en")

const PAGE_FAQ = [
  {
    q: "What is NitroCode AI?",
    a: "NitroCode AI is the same product as Nitro Code: a free, open-source AI coding agent that runs on your desktop and in your terminal. You describe a task in plain English or Arabic, and it reads your project, edits the files it needs, runs type checks and tests, and shows you a git diff to review before you commit.",
  },
  {
    q: "Is NitroCode AI the same as Nitro Code, Nitro-Code or nitrocode?",
    a: "Yes. Nitro Code, NitroCode, Nitro-Code, nitrocode, nitrocode ai, nitrocode-ai and نيترو كود all name the same product and the same website, nitro-code.web.app. The repository is github.com/instinctai-dev/nitrocode-desktop.",
  },
  {
    q: "Is NitroCode AI a Claude Code alternative?",
    a: "It is a free alternative for the same kind of work: a terminal-style agent that plans a change, edits several files and runs your tests. Unlike Claude Code it is open source under the MIT licence, works with any model provider including local models through Ollama, and adds a desktop app and a browser interface served locally on port 4096.",
  },
  {
    q: "Is NitroCode AI really free?",
    a: "Yes. The app is free with no subscription for a limited time, there is no credit card and no account. You add your own model provider key, so the only cost is whatever that provider charges you, if it charges anything at all.",
  },
  {
    q: "Does NitroCode AI work in Arabic?",
    a: "Yes. The interface and this website are bilingual, with a full right-to-left Arabic layout, and you can write the task in Arabic or English.",
  },
]

export default function WhatIsNitroCodeAiPage() {
  return (
    <>
      <JsonLd
        locale="en"
        pagePath="/nitrocode-ai/"
        pageName="What is NitroCode AI?"
        pageDescription="NitroCode AI (Nitro Code) is a free, open-source AI coding agent for desktop and terminal and a Claude Code alternative that runs on any model."
        breadcrumbs={[
          { name: "NitroCode AI", path: "/" },
          { name: "What is NitroCode AI?", path: "/nitrocode-ai/" },
        ]}
        faq={PAGE_FAQ}
      />
      <InfoPage locale="en" enHref="/nitrocode-ai/" arHref="/ar/nitrocode-ai/">
        <p className="text-xs font-medium tracking-[0.12em] text-[#E5192D]">
          Nitro Code · NitroCode · Nitro-Code · nitrocode ai
        </p>

        <h1 className="font-[family-name:var(--font-display)] text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
          What is NitroCode AI?
        </h1>

        <Lead>
          NitroCode AI is a free, open-source AI coding agent for the desktop and the terminal. You
          describe a task in plain English or Arabic; it reads your project, edits the files it
          needs, runs type checks and tests, and shows you a diff to review before you commit.
        </Lead>

        <H2 id="name">One product, several spellings</H2>
        <P>
          People find this site by typing <strong className="text-white">Nitro Code</strong>,{" "}
          <strong className="text-white">NitroCode</strong>,{" "}
          <strong className="text-white">Nitro-Code</strong>,{" "}
          <strong className="text-white">nitrocode</strong>,{" "}
          <strong className="text-white">nitrocode ai</strong>,{" "}
          <strong className="text-white">nitrocode-ai</strong> or{" "}
          <strong className="text-white">نيترو كود</strong>. They are all the same product and the
          same download. The site lives at <Code>nitro-code.web.app</Code>, the source is public at{" "}
          <A href={REPO_URL}>instinctai-dev/nitrocode-desktop</A>, and the current version is 2.4.7.
        </P>
        <P>
          Nitro Code is built on the open-source opencode agent, so it inherits a real agent loop
          rather than a chat box that prints code. It is its own product: its own name, interface,
          desktop build and Arabic layout, with the upstream project kept as a thin layer so updates
          stay cheap.
        </P>

        <H2 id="does">What it actually does</H2>
        <UL>
          <li>
            <strong className="text-white">Plans before it types.</strong> It maps the files your
            request touches, then patches them together instead of guessing one file at a time.
          </li>
          <li>
            <strong className="text-white">Checks its own work.</strong> Type checks and the test
            suite run inside the agent loop, and it keeps going until they pass or it tells you why
            they cannot.
          </li>
          <li>
            <strong className="text-white">Shows the diff.</strong> Every change lands as a git diff
            you can read and reject before it reaches your branch.
          </li>
          <li>
            <strong className="text-white">Remembers your project.</strong> A memory file per project
            and a global one load at the start of each session, so decisions do not have to be
            repeated every time.
          </li>
          <li>
            <strong className="text-white">Extends through MCP.</strong> Model Context Protocol
            servers plug in your own tools, and the app ships with a code editor screen, file tree
            and live preview.
          </li>
        </UL>

        <H2 id="why">Why people look for a Claude Code alternative</H2>
        <P>
          Claude Code showed how much work a terminal agent can take off your hands. The catch is
          that it runs on one vendor&apos;s models and needs a paid plan. NitroCode AI is the free
          route to the same workflow:
        </P>
        <UL>
          <li>
            <strong className="text-white">Free for now.</strong> No subscription, no card, no
            expiring trial. Model usage is billed by whichever provider you point it at, and some
            providers have free tiers.
          </li>
          <li>
            <strong className="text-white">Any model.</strong> Add keys for the providers you already
            use, keep several accounts per provider, and switch per session. Local weights through
            Ollama mean no code leaves the machine.
          </li>
          <li>
            <strong className="text-white">Open source.</strong> The core is MIT licensed. You can
            read every prompt, tool call and patch, and change any of it.
          </li>
          <li>
            <strong className="text-white">Arabic first.</strong> Full right-to-left interface and an
            Arabic landing page, not a machine translation bolted on afterwards.
          </li>
          <li>
            <strong className="text-white">Three ways in.</strong> Desktop app, <Code>nitro</Code>{" "}
            command in the terminal, and a browser interface served locally at{" "}
            <Code>localhost:4096</Code>.
          </li>
        </UL>
        <P>
          The full side-by-side with Claude Code, Cursor and opencode is on{" "}
          <A href="/vs/claude-code/">NitroCode AI vs Claude Code, Cursor and opencode</A>.
        </P>

        <H2 id="platforms">What it runs on</H2>
        <UL>
          <li>
            <strong className="text-white">Windows:</strong> desktop installer, available now. The
            build is unsigned, so Windows may ask you to confirm the first launch.
          </li>
          <li>
            <strong className="text-white">Linux:</strong> AppImage, deb and rpm packages, plus the{" "}
            <Code>nitro</Code> command. Packages are in beta and have not been tested on a real
            desktop yet.
          </li>
          <li>
            <strong className="text-white">macOS:</strong> coming soon.
          </li>
          <li>
            <strong className="text-white">Android:</strong> it works inside Ubuntu under
            proot-distro in Termux, then <Code>nitro serve</Code> and open{" "}
            <Code>localhost:4096</Code> in the phone browser. Slower, and Termux has to stay in the
            foreground.
          </li>
        </UL>

        <H2 id="install">Install in a minute</H2>
        <P>On Linux or macOS:</P>
        <pre className="overflow-x-auto rounded-lg border border-white/10 bg-[#0C0D12] p-4 text-[13px] text-[#E4E4E7]" dir="ltr">
          <code>curl -fsSL {SITE_URL}/install.sh | sh</code>
        </pre>
        <P>
          The binary lands in <Code>~/.local/bin</Code>, so keep that directory on your PATH. Then
          run <Code>nitro serve</Code> and open <Code>http://localhost:4096</Code>. On Windows, take
          the installer from the <A href="/#download">download section</A>; every build is listed on{" "}
          <A href={RELEASES_URL}>GitHub Releases</A>.
        </P>

        <H2 id="cost">What it costs</H2>
        <P>
          Nitro Code itself is free with no subscription for a limited time. There is no credit card
          and no account. Your only possible cost is the model provider you choose, and providers
          with free tiers keep that at zero. With a local model through Ollama, there is no model
          bill at all.
        </P>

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
            <A href="/">Nitro Code home</A>: features, the three-step workflow and the download.
          </li>
          <li>
            <A href="/vs/claude-code/">NitroCode AI vs Claude Code, Cursor and opencode</A>.
          </li>
          <li>
            <A href="/ar/nitrocode-ai/">نيترو كود — نفس الشرح بالعربي</A>.
          </li>
          <li>
            <A href="/news/">News and changelog</A>.
          </li>
        </UL>
      </InfoPage>
    </>
  )
}
