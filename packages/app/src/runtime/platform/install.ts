import { createSignal } from "solid-js"
import {
  createInstallState,
  selectInstallBusy,
  selectInstallVisible,
  transitionInstall,
  type InstallEvent,
} from "./install-machine"
import { isStandalone } from "./pwa"

type InstallPrompt = Event & {
  prompt(): Promise<void>
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>
}

// The browser sends its offer once per page load, often before any component mounts, so the listener lives at module
// level and the signal outlives the screens that read it.
const [state, setState] = createSignal(createInstallState(typeof window === "undefined" ? false : isStandalone()))

let offer: InstallPrompt | undefined

const dispatch = (event: InstallEvent) => setState((current) => transitionInstall(current, event))

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault()
    offer = event as InstallPrompt
    dispatch({ type: "offer.received" })
  })

  window.addEventListener("appinstalled", () => {
    offer = undefined
    dispatch({ type: "installed" })
  })
}

async function ask() {
  const prompt = offer

  if (!prompt) return
  offer = undefined
  dispatch({ type: "ask.started" })
  // Chrome spends the prompt on the first call, so a failure ends the ask the same way a dismissal does.
  const choice = await prompt.prompt().then(
    () => prompt.userChoice,
    () => ({ outcome: "dismissed" as const }),
  )

  dispatch({ type: choice.outcome === "accepted" ? "ask.accepted" : "ask.dismissed" })
}

/** The install button's view of the browser's offer to put the web app on the home screen. */
export function useInstall() {
  // Reading the signals subscribes the caller; nothing needs cleanup because the listeners are module wide.
  return {
    visible: () => selectInstallVisible(state()),
    busy: () => selectInstallBusy(state()),
    ask,
  }
}
