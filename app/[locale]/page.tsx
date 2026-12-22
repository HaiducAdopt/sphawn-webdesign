
import type { Metadata } from "next";
import Hero from "../components/Hero";

const siteUrl = "https://www.sphawn.nl";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: "nl" | "en" }>;
}): Promise<Metadata> {
  const { locale } = await params;

  const isNL = locale === "nl";

  const canonicalUrl = `${siteUrl}/${locale}`;

  const title = isNL
    ? "Webdesign Heerlen | Sphawn"
    : "Web Design Heerlen | Sphawn";

  const description = isNL
    ? "Professioneel webdesign in Heerlen. Moderne websites, webshops en maatwerk development in WordPress, Shopify en Next.js."
    : "Professional web design in Heerlen. Modern websites, webshops and custom development in WordPress, Shopify and Next.js.";

  return {
    metadataBase: new URL(siteUrl),

    title,
    description,

    alternates: {
      canonical: canonicalUrl,
      languages: {
        nl: `${siteUrl}/nl`,
        en: `${siteUrl}/en`,
      },
    },

    robots: {
      index: true,
      follow: true,

      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },

    openGraph: {
      type: "website",
      url: canonicalUrl,
      title,
      description,
      siteName: "Sphawn Webdesign",

      locale: isNL ? "nl_NL" : "en_GB",

      alternateLocale: [
        isNL ? "en_GB" : "nl_NL",
      ],

      images: [
        {
          url: `${siteUrl}/sphawn-og-cover.jpg`,
          width: 1200,
          height: 630,
          alt: isNL
            ? "Sphawn Webdesign Heerlen"
            : "Sphawn Web Design Heerlen",
        },
      ],
    },

    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [
        `${siteUrl}/sphawn-og-cover.jpg`,
      ],
    },
  };
}

export default function Home() {
  return <Hero />;
}
