"use client";

import { useLocale, useTranslations } from "next-intl";
import LocaleLink from "./LocaleLink";

export default function PrivacyNotice({
  flow,
  className = "",
}: {
  flow: "contact" | "offers" | "siteaudit" | "securityAudit";
  className?: string;
}) {
  const locale = useLocale();
  const t = useTranslations("privacyNotices");

  return (
    <p lang={locale} className={`text-sm leading-relaxed text-slate-300 ${className}`}>
      {t(flow)}{" "}
      <LocaleLink href="/privacy-policy" className="text-cyan-200 underline">
        {t("policy")}
      </LocaleLink>
    </p>
  );
}
