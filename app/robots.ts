import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/admin-v2", "/api/admin", "/api/v2-upload", "/portali"] }], sitemap: "https://shoqata-rainca-demo.vercel.app/sitemap.xml" };
}
