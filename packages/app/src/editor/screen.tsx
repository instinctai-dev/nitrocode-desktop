import { createEffect, createMemo, For, lazy, onCleanup, onMount, Show, Suspense, untrack } from "solid-js"
import { useNavigate, useParams } from "@solidjs/router"
import { createStore } from "solid-js/store"
import { Icon } from "@opencode/ui/icon"
import { useFile } from "@/workspaces/files/model"
import { useWorkspaceLocation } from "@/workspaces/location"
import { useLanguage } from "@/runtime/i18n/language"
import { closeTab, DEV_PORTS, fileBadge, fileLabel, lineCount, openTab, portUrl, previewUrl } from "./model"
import "./editor.css"

const File = lazy(() => import("@opencode/session-ui/file").then((module) => ({ default: module.File })))

type FileNode = { name: string; path: string; type: "file" | "directory" }

export function EditorScreen() {
  const file = useFile()
  const location = useWorkspaceLocation()
  const language = useLanguage()

  const navigate = useNavigate()
  const params = useParams<{ serverKey: string; id: string }>()
  const back = () => navigate(`/server/${params.serverKey}/session/${params.id}`)
  const directory = () => location().directory
  const project = () => directory().split("/").filter(Boolean).at(-1) ?? directory()
  const storageKey = () => `nitro.editor.preview:${directory()}`

  const [state, setState] = createStore({
    tabs: { open: [] as string[], active: undefined as string | undefined },
    preview: { shown: true, url: "", draft: "", nonce: 0, found: [] as number[], scanning: false },
  })

  onMount(() => {
    void file.tree.list("")
    file.tree.expand("", { list: false })
    const saved = localStorage.getItem(storageKey())

    if (saved) setState("preview", { url: saved, draft: saved })
    void scan()
  })

  const select = (path: string) => {
    setState("tabs", (tabs) => openTab(tabs, path))
    void file.load(path)
  }

  const close = (path: string) => setState("tabs", (tabs) => closeTab(tabs, path))

  const go = (input: string) => {
    const url = previewUrl(input)

    if (!url) return
    localStorage.setItem(storageKey(), url)
    setState("preview", (preview) => ({ ...preview, url, draft: url, nonce: preview.nonce + 1 }))
  }

  // A no-cors fetch settles when something listens on the port and rejects when nothing does.
  const scan = async () => {
    if (untrack(() => state.preview.scanning)) return
    setState("preview", "scanning", true)

    const hits = await Promise.all(
      DEV_PORTS.map((port) => {
        const abort = new AbortController()
        const timer = setTimeout(() => abort.abort(), 1500)

        return fetch(portUrl(port), { mode: "no-cors", signal: abort.signal, cache: "no-store" })
          .then(() => port)
          .catch(() => undefined)
          .finally(() => clearTimeout(timer))
      }),
    )

    const found = hits.filter((port): port is (typeof DEV_PORTS)[number] => port !== undefined)

    setState("preview", { found, scanning: false })

    if (!untrack(() => state.preview.url) && found[0]) go(portUrl(found[0]))
  }

  const active = () => state.tabs.active
  const current = createMemo(() => {
    const path = active()

    return path ? file.get(path) : undefined
  })

  const text = createMemo(() => {
    const content = current()?.content

    return content?.type === "text" ? content.content : undefined
  })

  createEffect(() => {
    const path = active()

    if (path) file.watch(path)
    onCleanup(() => {
      if (path) file.unwatch(path)
    })
  })

  return (
    <div data-component="editor" dir="ltr">
      <header data-slot="bar">
        <button type="button" data-slot="toggle" onClick={back}>
          {language.t("editor.back")}
        </button>
        <Icon name="code-lines" />
        <strong data-slot="project">{project()}</strong>
        <span data-slot="path">{directory()}</span>
        <span data-slot="spacer" />
        <button
          type="button"
          data-slot="toggle"
          data-on={state.preview.shown}
          onClick={() => setState("preview", "shown", (shown) => !shown)}
        >
          {language.t("editor.preview")}
        </button>
      </header>

      <div data-slot="body" data-preview={state.preview.shown}>
        <nav data-slot="tree" aria-label={language.t("editor.files")}>
          <div data-slot="title">
            <span>{language.t("editor.files")}</span>
            <button
              type="button"
              data-slot="reload"
              aria-label={language.t("editor.refresh")}
              onClick={() => void file.tree.refresh("")}
            >
              ↻
            </button>
          </div>
          <div data-slot="rows" role="tree">
            <Rows dir="" depth={0} selected={active()} onSelect={select} />
          </div>
        </nav>

        <section data-slot="code">
          <div data-slot="tabs" role="tablist">
            <For each={state.tabs.open}>
              {(path) => (
                <div data-slot="tab" role="tab" data-active={path === active()} aria-selected={path === active()}>
                  <button
                    type="button"
                    data-slot="tab-name"
                    onClick={() => setState("tabs", (tabs) => openTab(tabs, path))}
                  >
                    <span data-slot="badge">{fileBadge(path)}</span>
                    {fileLabel(path).name}
                  </button>
                  <button
                    type="button"
                    data-slot="tab-close"
                    aria-label={language.t("editor.close")}
                    onClick={() => close(path)}
                  >
                    ×
                  </button>
                </div>
              )}
            </For>
          </div>

          <Show
            when={active()}
            fallback={
              <div data-slot="empty">
                <Icon name="code-lines" size="large" />
                <p>{language.t("editor.empty")}</p>
              </div>
            }
          >
            {(path) => (
              <div data-slot="viewer">
                <div data-slot="crumb">
                  <span>{fileLabel(path()).dir || project()}</span>
                  <Show when={text() !== undefined}>
                    <span data-slot="meta">
                      {language.t("editor.lines", { count: String(lineCount(text() ?? "")) })}
                    </span>
                  </Show>
                </div>
                <Show when={!current()?.notFound} fallback={<div data-slot="note">{language.t("editor.missing")}</div>}>
                  <Show
                    when={text() !== undefined}
                    fallback={
                      <div data-slot="note">
                        {current()?.content ? language.t("editor.binary") : language.t("editor.loading")}
                      </div>
                    }
                  >
                    <div data-slot="scroll">
                      <Suspense fallback={<div data-slot="note">{language.t("editor.loading")}</div>}>
                        <File
                          mode="text"
                          file={{ name: path(), contents: text() ?? "", cacheKey: `${path()}:${text()?.length}` }}
                        />
                      </Suspense>
                    </div>
                  </Show>
                </Show>
              </div>
            )}
          </Show>
        </section>

        <Show when={state.preview.shown}>
          <aside data-slot="preview" aria-label={language.t("editor.preview")}>
            <form
              data-slot="address"
              onSubmit={(event) => {
                event.preventDefault()
                go(state.preview.draft)
              }}
            >
              <button
                type="button"
                data-slot="reload"
                aria-label={language.t("editor.reload")}
                onClick={() => setState("preview", "nonce", (nonce) => nonce + 1)}
              >
                ↻
              </button>
              <input
                value={state.preview.draft}
                onInput={(event) => setState("preview", "draft", event.currentTarget.value)}
                placeholder="http://localhost:5173"
                spellcheck={false}
                aria-label={language.t("editor.address")}
              />
              <Show when={state.preview.url}>
                <a
                  href={state.preview.url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={language.t("editor.openExternal")}
                >
                  <Icon name="arrow-up-right" />
                </a>
              </Show>
            </form>
            <div data-slot="ports">
              <For each={state.preview.found}>
                {(port) => (
                  <button
                    type="button"
                    data-active={state.preview.url === portUrl(port)}
                    onClick={() => go(portUrl(port))}
                  >
                    :{port}
                  </button>
                )}
              </For>
              <button type="button" data-slot="scan" disabled={state.preview.scanning} onClick={() => void scan()}>
                {state.preview.scanning ? language.t("editor.scanning") : language.t("editor.scan")}
              </button>
            </div>
            <Show
              when={state.preview.url}
              fallback={
                <div data-slot="empty">
                  <p>{language.t("editor.noServer")}</p>
                </div>
              }
            >
              <Show when={state.preview.nonce + 1} keyed>
                <iframe
                  data-slot="frame"
                  title={language.t("editor.preview")}
                  src={state.preview.url}
                  sandbox="allow-scripts allow-forms allow-same-origin allow-popups allow-modals"
                />
              </Show>
            </Show>
          </aside>
        </Show>
      </div>
    </div>
  )
}

function Rows(props: { dir: string; depth: number; selected: string | undefined; onSelect: (path: string) => void }) {
  const file = useFile()
  const nodes = createMemo(() =>
    [...(file.tree.children(props.dir) as FileNode[])]
      .filter((node) => node.name !== ".git")
      .sort((a, b) => (a.type === b.type ? a.name.localeCompare(b.name) : a.type === "directory" ? -1 : 1)),
  )

  return (
    <For each={nodes()}>
      {(node) => {
        const open = () => file.tree.state(node.path)?.expanded === true

        return (
          <>
            <button
              type="button"
              role="treeitem"
              data-slot="row"
              data-kind={node.type}
              data-selected={props.selected === node.path}
              aria-expanded={node.type === "directory" ? open() : undefined}
              style={{ "padding-inline-start": `${8 + props.depth * 14}px` }}
              onClick={() => {
                if (node.type === "file") return props.onSelect(node.path)
                if (open()) file.tree.collapse(node.path)
                else file.tree.expand(node.path)
              }}
            >
              <Show when={node.type === "directory"} fallback={<span data-slot="badge">{fileBadge(node.path)}</span>}>
                <span data-slot="chev">{open() ? "▾" : "▸"}</span>
              </Show>
              <span data-slot="name">{node.name}</span>
            </button>
            <Show when={node.type === "directory" && open()}>
              <Rows dir={node.path} depth={props.depth + 1} selected={props.selected} onSelect={props.onSelect} />
            </Show>
          </>
        )
      }}
    </For>
  )
}
