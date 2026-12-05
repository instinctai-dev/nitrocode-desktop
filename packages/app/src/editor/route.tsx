import { useParams, useSearchParams } from "@solidjs/router"
import { Show } from "solid-js"
import { FileProvider } from "@/workspaces/files/model"
import { ModelsProvider } from "@/providers/models/models"
import { LocationProvider } from "@/workspaces/location"
import { SessionUIProvider } from "@/shell/routes/session-ui-provider"
import { requireServerKey } from "@/shell/routes/session"
import { SessionPanelFrame } from "@/session/session-frame"
import { EditorScreen } from "./screen"

/** The editor for one project folder of one server. It runs inside the server route, like a session does. */
export function EditorRoute() {
  const params = useParams<{ serverKey: string }>()
  const [search] = useSearchParams<{ dir?: string }>()
  const directory = () => (Array.isArray(search.dir) ? search.dir[0] : search.dir)

  return (
    <Show when={directory()} keyed>
      {(dir) => (
        <ModelsProvider directory={dir}>
          <LocationProvider directory={dir}>
            <SessionUIProvider directory={dir} server={requireServerKey(params.serverKey)}>
              <FileProvider>
                <div class="flex min-h-0 flex-1 px-[var(--shell-inline-inset,8px)] pb-[var(--shell-bottom-inset,8px)] pt-[var(--shell-top-inset,8px)]">
                  <SessionPanelFrame raised>
                    <EditorScreen />
                  </SessionPanelFrame>
                </div>
              </FileProvider>
            </SessionUIProvider>
          </LocationProvider>
        </ModelsProvider>
      )}
    </Show>
  )
}
