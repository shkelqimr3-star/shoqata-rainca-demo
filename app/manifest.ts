import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Shoqata Rainca",
    short_name: "Rainca",
    description: "Projektet, historia dhe transparenca e Shoqatës Rainca.",
    start_url: "/",
    display: "standalone",
    background_color: "#f4f3ed",
    theme_color: "#0c2018",
    lang: "sq",
    icons: [{ src: "/rainca-trees.svg", sizes: "373x238", type: "image/svg+xml" }]
  };
}
