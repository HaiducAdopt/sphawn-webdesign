
import type { Metadata } from "next";
import WebdesignHeerlenPage from "../../webdesign-heerlen/page";

const siteUrl = "https://www.sphawn.nl";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: "nl" | "en" }>;
}): Promise<Metadata> {
  const { locale } = await params;

  const isNL = locale === "nl";

  const canonicalUrl = `${siteUrl}/${locale}/webdesign-heerlen`;

  const title = isNL
    ? "Professioneel Webdesign in Heerlen | Sphawn"
    : "Professional Web Design in Heerlen | Sphawn";

  const description = isNL
    ? "Een professionele website laten maken in Heerlen? Sphawn ontwikkelt snelle, gebruiksvriendelijke en veilige websites voor ondernemers en het MKB."
    : "Looking for professional web design in Heerlen? Sphawn develops fast, user-friendly and secure websites for entrepreneurs and small businesses.";

  return {
    metadataBase: new URL(siteUrl),

    title,
    description,

    alternates: {
      canonical: canonicalUrl,
      languages: {
        nl: `${siteUrl}/nl/webdesign-heerlen`,
        en: `${siteUrl}/en/webdesign-heerlen`,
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
            ? "Professioneel webdesign in Heerlen"
            : "Professional web design in Heerlen",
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
  return <WebdesignHeerlenPage />;
}
