
import type { MetadataRoute } from "next";
import {
  collection,
  getDocs,
  query,
  where,
} from "firebase/firestore";

import { db } from "@/lib/firestore";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://www.sphawn.nl";

  const locales = ["en", "nl"] as const;

  const staticRoutes = [
    "",
    "/offers",
    "/portfolio",
    "/process",
    "/contact",
    "/privacy-policy",
    "/terms",
    "/lab",
    "/webdesign-heerlen",
    "/webdesign-limburg",
    "/siteaudit",
    "/security-audit",
    "/technologies/nextjs",
    "/technologies/tailwindcss",
    "/technologies/wordpress",
  ];

  const staticEntries: MetadataRoute.Sitemap =
    staticRoutes.flatMap((route) =>
      locales.map((locale) => ({
        url: `${baseUrl}/${locale}${route}`,

        changeFrequency:
          route === "" || route === "/lab"
            ? "monthly"
            : "yearly",

        priority:
          route === ""
            ? 1
            : route === "/offers" ||
                route === "/siteaudit" ||
                route === "/security-audit"
              ? 0.9
              : 0.7,
      }))
    );

  const labSnap = await getDocs(
    query(
      collection(db, "labArticles"),
      where("status", "==", "published")
    )
  );

  const labEntries: MetadataRoute.Sitemap =
    labSnap.docs.flatMap((doc) => {
      const data = doc.data();

      if (
        !data.slug ||
        (data.locale !== "en" &&
          data.locale !== "nl")
      ) {
        return [];
      }

      return [
        {
          url: `${baseUrl}/${data.locale}/lab/${data.slug}`,

          lastModified:
            data.updatedAt?.toDate?.() ??
            data.publishedAt?.toDate?.() ??
            data.createdAt?.toDate?.(),

          changeFrequency: "monthly",

          priority: 0.8,
        },
      ];
    });

  return [...staticEntries, ...labEntries];
}
