import { type ComponentProps } from "solid-js"

// Nitro Code: text wordmark replaces the upstream opencode pixel wordmark everywhere it is used.
export function Wordmark(
  props: Pick<ComponentProps<"svg">, "class"> & { fade?: boolean; muted?: boolean; outline?: boolean },
) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 720 129"
      fill="none"
      classList={{ [props.class ?? ""]: !!props.class }}
    >
      <text
        x="360"
        y="100"
        text-anchor="middle"
        font-family="system-ui, 'Segoe UI', Tahoma, sans-serif"
        font-size="104"
        font-weight="800"
        textLength="680"
        lengthAdjust="spacingAndGlyphs"
        fill="var(--icon-strong-base, #888)"
        opacity={props.muted ? 0.5 : 1}
      >
        <tspan fill="#e11d2e">NITRO</tspan> CODE
      </text>
    </svg>
  )
}
