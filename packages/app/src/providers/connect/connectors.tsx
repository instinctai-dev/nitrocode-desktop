import { ConnectorPresets, type Preset } from "@opencode/schema/connector"
import { Button } from "@opencode/ui/button"
import { For, Show, createSignal } from "solid-js"
import { useLanguage } from "@/runtime/i18n/language"
import { useServerSDK } from "@/runtime/server/client"
import { showToast } from "@/shell/notifications/toast"

const field =
  "w-full rounded-sm border border-v2-border-border-base bg-v2-background-bg-base px-2 py-1 text-[12px] text-v2-text-text-base outline-none focus-visible:border-v2-border-border-focus"

/**
 * The connector catalog, above the MCP server list: adding one writes it into mcp.servers and the MCP layer takes
 * over from there. Notion needs nothing (its server runs OAuth), GitHub takes a token, Drive takes the person's own
 * Google Cloud OAuth client.
 */
export function Connectors() {
  const language = useLanguage()
  const serverSdk = useServerSDK()
  const [open, setOpen] = createSignal<string>()
  const [token, setToken] = createSignal("")
  const [clientID, setClientID] = createSignal("")
  const [clientSecret, setClientSecret] = createSignal("")
  const [busy, setBusy] = createSignal<string>()

  const add = (preset: Preset) => {
    setBusy(preset.id)
    void serverSdk.api.config
      .update({
        mcp_servers: {
          [preset.id]: preset.server({ token: token(), clientID: clientID(), clientSecret: clientSecret() }),
        },
      })
      .then(() => {
        showToast(language.t("connectors.added", { name: preset.name }))
        setOpen(undefined)
        setToken("")
        setClientID("")
        setClientSecret("")
      })
      .catch((error) => showToast(String(error)))
      .finally(() => setBusy(undefined))
  }

  return (
    <div class="flex flex-col gap-1 border-b border-v2-border-border-base px-2 pb-2">
      <div class="px-1 pt-1 text-[11px] font-[530] uppercase tracking-wide text-v2-text-text-muted">
        {language.t("connectors.title")}
      </div>
      <For each={ConnectorPresets.all}>
        {(preset) => (
          <div class="rounded-sm px-1 py-1">
            <div class="flex items-center justify-between gap-2">
              <div class="min-w-0">
                <div class="text-[13px] text-v2-text-text-base">{preset.name}</div>
                <div class="text-[11px] leading-4 text-v2-text-text-muted">
                  <bdi dir="auto">{preset.description}</bdi>
                </div>
              </div>
              <Button
                variant="neutral"
                disabled={busy() === preset.id}
                onClick={() => (preset.auth === "oauth" ? add(preset) : setOpen(open() === preset.id ? undefined : preset.id))}
              >
                {language.t(
                  preset.auth === "oauth"
                    ? "connectors.add"
                    : preset.auth === "token"
                      ? "connectors.addWithToken"
                      : "connectors.addWithClient",
                )}
              </Button>
            </div>
            <Show when={open() === preset.id}>
              <div class="mt-2 flex flex-col gap-2">
                <Show
                  when={preset.auth === "token"}
                  fallback={
                    <>
                      <input
                        class={field}
                        placeholder={language.t("connectors.clientIdPlaceholder")}
                        value={clientID()}
                        onInput={(event) => setClientID(event.currentTarget.value)}
                      />
                      <input
                        class={field}
                        type="password"
                        placeholder={language.t("connectors.clientSecretPlaceholder")}
                        value={clientSecret()}
                        onInput={(event) => setClientSecret(event.currentTarget.value)}
                      />
                    </>
                  }
                >
                  <input
                    class={field}
                    type="password"
                    placeholder={language.t("connectors.tokenPlaceholder")}
                    value={token()}
                    onInput={(event) => setToken(event.currentTarget.value)}
                  />
                </Show>
                <div class="text-[11px] leading-4 text-v2-text-text-muted">
                  <bdi dir="auto">{preset.token?.hint ?? preset.client?.hint}</bdi>
                </div>
                <div class="flex gap-2">
                  <Button variant="contrast" disabled={busy() === preset.id} onClick={() => add(preset)}>
                    {language.t("connectors.save")}
                  </Button>
                  <Button variant="ghost" onClick={() => setOpen(undefined)}>
                    {language.t("connectors.cancel")}
                  </Button>
                </div>
              </div>
            </Show>
          </div>
        )}
      </For>
    </div>
  )
}
