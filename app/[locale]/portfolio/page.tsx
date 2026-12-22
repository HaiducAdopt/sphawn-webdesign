
import type { Metadata } from "next";
import PortfolioPage from "../../portfolio/page";

const siteUrl = "https://www.sphawn.nl";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: "nl" | "en" }>;
}): Promise<Metadata> {
  const { locale } = await params;

  const isNL = locale === "nl";

  const canonicalUrl = `${siteUrl}/${locale}/portfolio`;

  const title = isNL
    ? "Webdesign Portfolio & Projecten | Sphawn"
    : "Web Design Portfolio & Projects | Sphawn";

  const description = isNL
    ? "Bekijk het portfolio van Sphawn: webdesign, webshops en maatwerk webdevelopment voor ondernemers in Heerlen en Limburg."
    : "Explore Sphawn's portfolio of websites, online stores and custom web development projects for businesses in Heerlen and Limburg.";

  return {
    metadataBase: new URL(siteUrl),

    title,
    description,

    alternates: {
      canonical: canonicalUrl,
      languages: {
        nl: `${siteUrl}/nl/portfolio`,
        en: `${siteUrl}/en/portfolio`,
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
          alt: "Sphawn Webdesign Portfolio",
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

export default function Page() {
  return <PortfolioPage />;
}
