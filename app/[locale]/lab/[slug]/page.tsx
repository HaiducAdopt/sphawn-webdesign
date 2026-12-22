
import type { Metadata } from "next";
import { cache } from "react";
import { notFound } from "next/navigation";
import {
  collection,
  getDocs,
  limit,
  query,
  where,
} from "firebase/firestore";

import { db } from "@/lib/firestore";
import ShareButtons from "@/app/components/ShareButtons";
import Link from "next/link";

const siteUrl = "https://www.sphawn.nl";

type Locale = "en" | "nl";

type LabArticle = {
  title: string;
  excerpt?: string;
  content: string;
  coverImage?: string;

  seoTitle?: string;
  seoDescription?: string;

  locale: Locale;
  slug: string;

  createdAt?: { toDate: () => Date };
  updatedAt?: { toDate: () => Date };
  publishedAt?: { toDate: () => Date };
};

type PageProps = {
  params: Promise<{
    locale: Locale;
    slug: string;
  }>;
};

// FIREBASE ARTICLE

const getArticle = cache(
  async (locale: Locale, slug: string) => {
    const q = query(
      collection(db, "labArticles"),
      where("status", "==", "published"),
      where("locale", "==", locale),
      where("slug", "==", slug),
      limit(1)
    );

    const snap = await getDocs(q);

    if (snap.empty) {
      return null;
    }

    return snap.docs[0].data() as LabArticle;
  }
);

// DYNAMIC SEO METADATA

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;

  if (locale !== "en" && locale !== "nl") {
    notFound();
  }

  const article = await getArticle(locale, slug);

  if (!article) {
    notFound();
  }

  const articleUrl = `${siteUrl}/${locale}/lab/${slug}`;

  const title =
    article.seoTitle?.trim() ||
    `${article.title} | Sphawn`;

  const description =
    article.seoDescription?.trim() ||
    article.excerpt?.trim() ||
    article.title;

  const image = new URL(
    article.coverImage || "/sphawn-og-cover.jpg",
    siteUrl
  ).href;

  const otherLocale: Locale =
    locale === "nl" ? "en" : "nl";

  const otherArticle = await getArticle(
    otherLocale,
    slug
  );

  const languages: Record<string, string> = {
    [locale]: articleUrl,
  };

  if (otherArticle) {
    languages[otherLocale] =
      `${siteUrl}/${otherLocale}/lab/${slug}`;
  }

  const publishedTime =
    article.publishedAt?.toDate?.().toISOString() ||
    article.createdAt?.toDate?.().toISOString();

  const modifiedTime =
    article.updatedAt?.toDate?.().toISOString();

  return {
    metadataBase: new URL(siteUrl),

    title,
    description,

    alternates: {
      canonical: articleUrl,
      languages,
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
      type: "article",

      url: articleUrl,

      title,
      description,

      siteName: "Sphawn",

      locale: locale === "nl" ? "nl_NL" : "en_GB",

      alternateLocale: otherArticle
        ? [otherLocale === "nl" ? "nl_NL" : "en_GB"]
        : undefined,

      publishedTime,
      modifiedTime,

      images: [
        {
          url: image,
          alt: article.title,
        },
      ],
    },

    twitter: {
      card: "summary_large_image",

      title,
      description,

      images: [image],
    },
  };
}

// ARTICLE PAGE

export default async function LabArticlePage({
  params,
}: PageProps) {
  const { locale, slug } = await params;

  if (locale !== "en" && locale !== "nl") {
    notFound();
  }

  const article = await getArticle(locale, slug);

  if (!article) {
    notFound();
  }

  const isNL = locale === "nl";

  const articleUrl = `${siteUrl}/${locale}/lab/${slug}`;

  const image = new URL(
    article.coverImage || "/sphawn-og-cover.jpg",
    siteUrl
  ).href;

  const description =
    article.seoDescription?.trim() ||
    article.excerpt?.trim() ||
    article.title;

  // STRUCTURED DATA - BLOG POSTING

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",

    "@id": `${articleUrl}#article`,

    url: articleUrl,

    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": articleUrl,
    },

    headline: article.title,

    description,

    image: [image],

    inLanguage: locale,

    datePublished:
      article.publishedAt?.toDate?.().toISOString() ||
      article.createdAt?.toDate?.().toISOString(),

    dateModified:
      article.updatedAt?.toDate?.().toISOString() ||
      article.publishedAt?.toDate?.().toISOString() ||
      article.createdAt?.toDate?.().toISOString(),

    author: {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "Sphawn Webdesign",
      url: siteUrl,
    },

    publisher: {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "Sphawn Webdesign",
      url: siteUrl,

      logo: {
        "@type": "ImageObject",
        url: `${siteUrl}/logo.png`,
      },
    },

    isAccessibleForFree: true,
  };

  // STRUCTURED DATA - BREADCRUMBS

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",

    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: isNL ? "Home" : "Home",
        item: `${siteUrl}/${locale}`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Sphawn Lab",
        item: `${siteUrl}/${locale}/lab`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: article.title,
        item: articleUrl,
      },
    ],
  };

  return (
    <main className="relative bg-[#0A1A2F] text-white overflow-hidden">

      {/* STRUCTURED DATA */}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(articleSchema).replace(
            /</g,
            "\\u003c"
          ),
        }}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbSchema).replace(
            /</g,
            "\\u003c"
          ),
        }}
      />

      {/* BG BLUR */}

      <div className="absolute top-[-200px] right-[-200px] w-[600px] h-[600px] rounded-full bg-[#00E1F0] opacity-30 blur-[160px]" />

      <div className="absolute top-[-250px] left-[-150px] w-[750px] h-[750px] rounded-full bg-[#BC4EF0] opacity-30 blur-[180px]" />

      {/* HERO */}

      <section className="relative z-10 max-w-6xl mx-auto px-6 pt-36 pb-16">

        <Link
          href={`/${locale}/lab`}
          className="inline-block text-sm text-white/60 hover:text-white mb-6"
        >
          {isNL
            ? "← Terug naar Sphawn Lab"
            : "← Back to Sphawn Lab"}
        </Link>

        <div
          className={`grid grid-cols-1 ${
            article.coverImage
              ? "lg:grid-cols-2"
              : ""
          } gap-12 items-start`}
        >

          {/* TEXT */}

          <div className="order-1">

            <p className="text-[12px] tracking-[0.4em] font-semibold opacity-60 mb-4">
              SPHAWN LAB
            </p>

            {/* SINGLE RESPONSIVE H1 */}

            <h1 className="font-bold text-[28px] sm:text-[56px] lg:text-[64px] leading-tight mb-6">
              {article.title}
            </h1>

            {article.excerpt && (
              <p className="text-[17px] sm:text-[19px] leading-relaxed text-white/80 mb-6 max-w-2xl">
                {article.excerpt}
              </p>
            )}

            <ShareButtons
              url={articleUrl}
              title={article.title}
            />

          </div>

          {/* COVER IMAGE */}

          {article.coverImage && (
            <div className="order-2">

              <img
                src={article.coverImage}
                alt={article.title}
                className="w-full h-auto rounded-xl object-contain bg-white/5"
              />

            </div>
          )}

        </div>

      </section>

      {/* CONTENT */}

      <section className="relative z-10 max-w-6xl mx-auto px-6 pb-24">

        <div className="bg-white/[0.05] border border-white/10 rounded-xl px-6 sm:px-10 py-10 sm:py-14">

          <article className="prose prose-invert prose-lg max-w-none">

            <div
              dangerouslySetInnerHTML={{
                __html: article.content,
              }}
            />

          </article>

        </div>

      </section>

      {/* CTA */}

      <section className="relative z-10 max-w-4xl mx-auto px-6 pb-32">

        <div className="flex flex-col sm:flex-row gap-4 border-t border-white/10 pt-10">

          <Link
            href={`/${locale}/offers`}
            className="flex-1 text-center px-6 py-3 rounded-md bg-white/5 border border-white/10 hover:bg-white hover:text-black transition"
          >
            {isNL
              ? "Bekijk onze diensten"
              : "View offers"}
          </Link>

          <Link
            href={`/${locale}/contact`}
            className="flex-1 text-center px-6 py-3 rounded-md border border-white/20 hover:bg-white hover:text-black transition"
          >
            Contact
          </Link>

        </div>

      </section>

    </main>
  );
}
