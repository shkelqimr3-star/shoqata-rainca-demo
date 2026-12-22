import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://shoqata-rainca-demo.vercel.app";
  const paths = ["", "/rreth-shoqates", "/projektet", "/antaret", "/diaspora", "/transparenca", "/galeria", "/eventet", "/dokumentet", "/donacionet", "/propozo-projekt", "/behu-anetar", "/raporto-problem"];
  return paths.map((path) => ({ url: `${base}${path}`, lastModified: new Date(), changeFrequency: path === "" ? "weekly" : "monthly", priority: path === "" ? 1 : 0.75 }));
}
