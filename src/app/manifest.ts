import type { MetadataRoute } from "next"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "CozyTask",
    short_name: "CozyTask",
    description: "A cozy, gamified daily planner with a pixel companion.",
    start_url: "/",
    display: "standalone",
    background_color: "#fff6ea",
    theme_color: "#fff6ea",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  }
}
