
import type { Metadata } from "next";
import WebdesignLimburgPage from "../../webdesign-limburg/page";

const siteUrl = "https://www.sphawn.nl";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: "nl" | "en" }>;
}): Promise<Metadata> {
  const { locale } = await params;

  const isNL = locale === "nl";

  const canonicalUrl = `${siteUrl}/${locale}/webdesign-limburg`;

  const title = isNL
    ? "Webdesign Limburg | Professionele Websites | Sphawn"
    : "Web Design Limburg | Professional Websites | Sphawn";

  const description = isNL
    ? "Professioneel webdesign in Limburg voor ondernemers en het MKB. Sphawn ontwikkelt snelle, moderne websites en webshops met aandacht voor SEO en veiligheid."
    : "Professional web design in Limburg for entrepreneurs and small businesses. Sphawn builds fast, modern websites and online stores with a focus on SEO and security.";

  return {
    metadataBase: new URL(siteUrl),

    title,
    description,

    alternates: {
      canonical: canonicalUrl,
      languages: {
        nl: `${siteUrl}/nl/webdesign-limburg`,
        en: `${siteUrl}/en/webdesign-limburg`,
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
            ? "Professioneel webdesign in Limburg"
            : "Professional web design in Limburg",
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
  return <WebdesignLimburgPage />;
}
