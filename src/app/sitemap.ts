import type { MetadataRoute } from "next";
import appConfig from "@config/app_config.json";
import { listPublishedEvents } from "@/modules/calendar-panchang/repositories/calendar.repository";
import { listPublishedPatrons } from "@/modules/patrons-spotlight/repositories/patrons.repository";
import { listDeities, listPujaServices } from "@/modules/worship-pujas/repositories/worship.repository";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = appConfig.siteDomain;
  const staticPaths = [
    "",
    "/live",
    "/needs",
    "/sponsorships",
    "/donate",
    "/calendar",
    "/deities",
    "/pujas",
    "/puja-samagri",
    "/facilities-rental",
    "/programs",
    "/gallery",
    "/patrons",
    "/about",
    "/governance",
  ];

  const [deities, events, pujas, patrons] = await Promise.all([
    listDeities("en"),
    listPublishedEvents("en"),
    listPujaServices("en"),
    listPublishedPatrons(),
  ]);

  const dynamicPaths = [
    ...deities.map((d) => `/deities/${d.slug}`),
    ...events.map((e) => `/events/${e.slug}`),
    ...pujas.map((p) => `/pujas/${p.slug}`),
    ...patrons.map((p) => `/patrons/${p.slug}`),
  ];

  return [...staticPaths, ...dynamicPaths].map((p) => ({
    url: `${base}${p}`,
    lastModified: new Date(),
  }));
}
