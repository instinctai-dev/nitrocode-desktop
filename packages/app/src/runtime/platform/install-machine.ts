/** The browser's install offer for the web app: unavailable, offered, asking, or already installed. */
export type InstallState =
  | { readonly type: "unavailable" }
  | { readonly type: "offered" }
  | { readonly type: "asking" }
  | { readonly type: "installed" }

export type InstallEvent =
  | { readonly type: "offer.received" }
  | { readonly type: "ask.started" }
  | { readonly type: "ask.accepted" }
  | { readonly type: "ask.dismissed" }
  | { readonly type: "installed" }

export const UNAVAILABLE: InstallState = { type: "unavailable" }
const OFFERED: InstallState = { type: "offered" }
const ASKING: InstallState = { type: "asking" }
const INSTALLED: InstallState = { type: "installed" }

export function createInstallState(standalone: boolean): InstallState {
  return standalone ? INSTALLED : UNAVAILABLE
}

export function transitionInstall(state: InstallState, event: InstallEvent): InstallState {
  if (event.type === "installed") return state.type === "installed" ? state : INSTALLED

  // Once installed, a late offer or answer changes nothing.
  if (state.type === "installed") return state

  if (event.type === "offer.received") return state.type === "offered" ? state : OFFERED

  if (event.type === "ask.started") return state.type === "offered" ? ASKING : state

  if (event.type === "ask.accepted") return state.type === "asking" ? INSTALLED : state

  // The browser spends its prompt on a dismissal, so the offer is gone until it sends a new one.
  return state.type === "asking" ? UNAVAILABLE : state
}

/** Only an offered, not yet installed app shows the install button. */
export const selectInstallVisible = (state: InstallState) => state.type === "offered" || state.type === "asking"

export const selectInstallBusy = (state: InstallState) => state.type === "asking"
