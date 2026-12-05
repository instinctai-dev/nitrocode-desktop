import { describe, expect, test } from "bun:test"
import {
  createInstallState,
  selectInstallBusy,
  selectInstallVisible,
  transitionInstall,
  UNAVAILABLE,
  type InstallEvent,
} from "./install-machine"

const run = (events: InstallEvent["type"][], from = createInstallState(false)) =>
  events.reduce((state, type) => transitionInstall(state, { type }), from)

describe("install offer", () => {
  test("starts installed when the app already runs standalone", () => {
    expect(createInstallState(true).type).toBe("installed")
    expect(selectInstallVisible(createInstallState(true))).toBe(false)
  })

  test("an offer shows the button, accepting it ends installed", () => {
    const offered = run(["offer.received"])

    expect(selectInstallVisible(offered)).toBe(true)

    const asking = run(["ask.started"], offered)

    expect(selectInstallBusy(asking)).toBe(true)
    expect(run(["ask.accepted"], asking).type).toBe("installed")
  })

  test("a dismissal spends the offer until the browser sends another", () => {
    const dismissed = run(["offer.received", "ask.started", "ask.dismissed"])

    expect(dismissed.type).toBe("unavailable")
    expect(run(["offer.received"], dismissed).type).toBe("offered")
  })

  test("asking without an offer does nothing", () => {
    expect(run(["ask.started"])).toBe(UNAVAILABLE)
    expect(run(["ask.accepted"])).toBe(UNAVAILABLE)
  })

  test("appinstalled wins from any state and stays", () => {
    expect(run(["installed"]).type).toBe("installed")
    expect(run(["offer.received", "installed", "offer.received", "ask.dismissed"]).type).toBe("installed")
  })

  test("repeated events return the same state object", () => {
    const offered = run(["offer.received"])

    expect(transitionInstall(offered, { type: "offer.received" })).toBe(offered)
  })
})
