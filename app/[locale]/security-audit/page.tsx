
import type { Metadata } from "next";
import SecurityAuditPageClient from "@/app/components/SecurityAuditPageClient";

const siteUrl = "https://www.sphawn.nl";

type Props = {
  params: Promise<{
    locale: string;
  }>;
};

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { locale } = await params;

  const isDutch = locale === "nl";

  const canonicalUrl =
    `${siteUrl}/${locale}/security-audit`;

  return {
    metadataBase: new URL(siteUrl),

    title: isDutch
      ? "Gratis Website Security Audit | SSL, Headers & DNS Controle | Sphawn"
      : "Free Website Security Audit | SSL, Headers & DNS Check | Sphawn",

    description: isDutch
      ? "Controleer HTTPS, security headers, WordPress-blootstelling en DNS-bescherming met de gratis Security Audit tool van Sphawn."
      : "Check HTTPS, security headers, WordPress exposure and DNS protection with the free Security Audit tool from Sphawn.",

    alternates: {
      canonical: canonicalUrl,

      languages: {
        en: `${siteUrl}/en/security-audit`,
        nl: `${siteUrl}/nl/security-audit`,
        "x-default": `${siteUrl}/en/security-audit`,
      },
    },

    openGraph: {
      title: isDutch
        ? "Gratis Website Security Audit | Sphawn"
        : "Free Website Security Audit | Sphawn",

      description: isDutch
        ? "Controleer HTTPS, security headers, WordPress-blootstelling en DNS-bescherming."
        : "Check HTTPS, security headers, WordPress exposure and DNS protection.",

      url: canonicalUrl,

      siteName: "Sphawn",

      images: [
        {
          url: "/og-security-audit.jpg",
          width: 1200,
          height: 630,
          alt: "Sphawn Security Audit",
        },
      ],

      locale: isDutch ? "nl_NL" : "en_US",

      alternateLocale: [
        isDutch ? "en_US" : "nl_NL",
      ],

      type: "website",
    },

    twitter: {
      card: "summary_large_image",

      title: isDutch
        ? "Gratis Website Security Audit | Sphawn"
        : "Free Website Security Audit | Sphawn",

      description: isDutch
        ? "Controleer HTTPS, security headers en DNS-bescherming."
        : "Check HTTPS, security headers and DNS protection.",

      images: ["/og-security-audit.jpg"],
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
  };
}

export default function LocalizedSecurityAuditPage() {
  return <SecurityAuditPageClient />;
}
