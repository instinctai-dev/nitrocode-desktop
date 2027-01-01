import { Button } from "@opencode/ui/button"
import { useDialog } from "@opencode/ui/context/dialog"
import { Dialog, DialogTitle } from "@opencode/ui/dialog"
import { Schema } from "effect"
import { createMemo, createSignal, Show, type Accessor } from "solid-js"
import { useProviders } from "@/providers/catalog/providers"
import { useLanguage } from "@/runtime/i18n/language"
import { Persistence } from "@/runtime/persistence/schema"
import { Persist, persisted } from "@/runtime/persistence/storage"

export const WelcomeSchema = Persistence.struct({ seenAt: Schema.Finite })

/**
 * The first-run welcome: a fresh install has nothing connected, and Nitro Code still works because its free models
 * need no key and no signup. It is shown once, so an existing install never sees it.
 */
export function createWelcome(directory: Accessor<string | undefined>) {
  const providers = useProviders(directory)
  const [state, setState, , ready] = persisted(Persist.global("nitro.welcome"), WelcomeSchema, { seenAt: 0 })

  return {
    visible: createMemo(() => ready() && state.seenAt === 0 && providers.anyConnection() === false),
    seen: () => setState("seenAt", Date.now()),
  }
}

export function DialogWelcome(props: {
  welcome: ReturnType<typeof createWelcome>
  onAddKey: () => void
}) {
  const dialog = useDialog()
  const language = useLanguage()
  const providers = useProviders(() => undefined)
  const [step, setStep] = createSignal<"free" | "key">("free")

  // The first model the app offers is the free default, so it is the one a new user starts on. Home sits outside the
  // models context, so it comes from the provider catalog the same way the tip reads it.
  const free = () => {
    const opencode = providers.connected().find((item) => item.id === "opencode")
    const first = opencode ? Object.values(opencode.models)[0] : undefined
    return first?.name ?? first?.id
  }

  const done = () => {
    props.welcome.seen()
    dialog.close()
  }

  return (
    <Dialog fit containerClass="!rounded-xl">
      <div class="flex w-full flex-col items-center px-8 pb-8 pt-9 text-center [font-family:var(--v2-font-family-sans)]">
        <Show when={step() === "free"} fallback={
          <>
            <div class="max-w-[270px] text-[20px] font-[530] leading-7 tracking-[-0.3px] text-v2-text-text-base">
              <DialogTitle>
                <bdi dir="auto">{language.t("welcome.key.title")}</bdi>
              </DialogTitle>
            </div>
            <p class="mt-3 text-[13px] leading-5 text-v2-text-text-muted">
              <bdi dir="auto">{language.t("welcome.key.body")}</bdi>
            </p>
            <Button
              variant="contrast"
              size="large"
              class="mt-8 w-full"
              autofocus
              onClick={() => {
                done()
                props.onAddKey()
              }}
            >
              {language.t("welcome.key.add")}
            </Button>
            <Button variant="ghost" size="large" class="mt-2 w-full" onClick={done}>
              {language.t("welcome.key.later")}
            </Button>
          </>
        }>
          <div class="max-w-[270px] text-[20px] font-[530] leading-7 tracking-[-0.3px] text-v2-text-text-base">
            <DialogTitle>
              <bdi dir="auto">{language.t("welcome.title")}</bdi>
            </DialogTitle>
          </div>
          <p class="mt-3 text-[13px] leading-5 text-v2-text-text-muted">
            <Show when={free()} fallback={<bdi dir="auto">{language.t("welcome.free.bodyGeneric")}</bdi>}>
              <bdi dir="auto">{language.t("welcome.free.body", { model: free() ?? "" })}</bdi>
            </Show>
          </p>
          <Button variant="contrast" size="large" class="mt-8 w-full" autofocus onClick={done}>
            {language.t("welcome.free.continue")}
          </Button>
          <Button variant="ghost" size="large" class="mt-2 w-full" onClick={() => setStep("key")}>
            {language.t("welcome.free.addKey")}
          </Button>
        </Show>
      </div>
    </Dialog>
  )
}
