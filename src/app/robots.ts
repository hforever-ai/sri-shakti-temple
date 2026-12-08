import type { MetadataRoute } from "next";
import appConfig from "@config/app_config.json";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api/"],
    },
    sitemap: `${appConfig.siteDomain}/sitemap.xml`,
  };
}
