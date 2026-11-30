"use client";

import type { BeforeSend } from "@vercel/analytics/react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useRef, useState, useSyncExternalStore } from "react";
import Footer from "./Footer";
import LocaleLink from "./LocaleLink";

const STORAGE_KEY = "sphawn-cookie-preferences";
const VERSION = 1;
const CHANGE_EVENT = "sphawn-cookie-preferences-change";
const excludedPath = /^\/(?:en|nl)\/(?:siteaudit\/report|gps-lab)(?:\/|$)/;
const Analytics = dynamic(() => import("@vercel/analytics/react").then((module) => module.Analytics), { ssr: false });

let pageChoice: boolean | undefined;

function readChoice(): boolean | null {
  if (pageChoice !== undefined) return pageChoice;
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    return stored?.version === VERSION && typeof stored.analytics === "boolean"
      ? stored.analytics
      : null;
  } catch {
    return null;
  }
}

function subscribe(onChange: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === STORAGE_KEY || event.key === null) {
      pageChoice = undefined;
      onChange();
    }
  }

  window.addEventListener("storage", onStorage);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

const beforeSend: BeforeSend = (event) => {
  if (readChoice() !== true) return null;

  const url = new URL(event.url, window.location.origin);
  if (excludedPath.test(url.pathname)) {
    return null;
  }

  url.search = "";
  url.hash = "";
  return { ...event, url: url.href };
};

const buttonClass = "rounded-lg border border-slate-500 bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300";

export default function CookieConsent() {
  const locale = useLocale();
  const t = useTranslations("cookieConsent");
  const pathname = usePathname();
  const choice = useSyncExternalStore(subscribe, readChoice, () => undefined);
  const [draft, setDraft] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const footerButton = useRef<HTMLButtonElement>(null);

  function save(analytics: boolean) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: VERSION, analytics }));
      pageChoice = undefined;
    } catch {
      // The choice still applies to the current page when storage is unavailable.
      pageChoice = analytics;
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }

  function openPreferences(button: HTMLButtonElement) {
    opener.current = button;
    setDraft(choice === true);
    dialog.current?.showModal();
  }

  function restoreFocus() {
    const button = opener.current;
    (button?.isConnected ? button : footerButton.current)?.focus();
  }

  return (
    <>
      <Footer settings={
        <button
          ref={footerButton}
          lang={locale}
          type="button"
          onClick={(event) => openPreferences(event.currentTarget)}
          className="text-[11px] font-light text-slate-400 transition-colors hover:text-slate-200 focus-visible:outline-2 focus-visible:outline-cyan-300 sm:text-xs"
        >
          {t("settings")}
        </button>
      } />
      {choice === null && (
        <section
          lang={locale}
          aria-labelledby="cookie-banner-title"
          className="pointer-events-none fixed inset-x-0 bottom-0 z-50 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
        >
          <div className="pointer-events-auto mx-auto flex max-w-5xl flex-col gap-4 rounded-2xl border border-slate-600 bg-[#0A1A2F] p-4 text-white shadow-2xl lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 id="cookie-banner-title" className="font-semibold">{t("title")}</h2>
              <p className="mt-1 text-sm text-slate-200">
                {t("intro")}{" "}
                <LocaleLink className="text-cyan-200 underline" href="/cookie-statement">
                  {t("policy")}
                </LocaleLink>
              </p>
            </div>
            <div className="grid gap-2 sm:flex lg:shrink-0">
              <button type="button" className={buttonClass} onClick={() => save(true)}>
                {t("accept")}
              </button>
              <button type="button" className={buttonClass} onClick={() => save(false)}>
                {t("reject")}
              </button>
              <button type="button" className={buttonClass} onClick={(event) => openPreferences(event.currentTarget)}>
                {t("preferences")}
              </button>
            </div>
          </div>
        </section>
      )}
      <dialog
        ref={dialog}
        lang={locale}
        onClose={restoreFocus}
        aria-labelledby="cookie-preferences-title"
        className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-2xl border border-slate-600 bg-[#0A1A2F] p-5 text-white backdrop:bg-slate-950/80 sm:p-6"
      >
        <h2 id="cookie-preferences-title" className="text-lg font-semibold">{t("preferences")}</h2>
        <p className="mt-2 text-sm text-slate-200">{t("necessary")}</p>
        <label className="my-5 flex items-start gap-3 rounded-lg border border-slate-600 p-3">
          <input
            type="checkbox"
            checked={draft}
            onChange={(event) => setDraft(event.target.checked)}
            className="mt-1 h-4 w-4 accent-cyan-400"
          />
          <span>
            <span className="block font-semibold">{t("analytics")}</span>
            <span className="text-sm text-slate-200">{t("analyticsDescription")}</span>
          </span>
        </label>
        <form
          method="dialog"
          className="flex flex-wrap gap-2"
          onSubmit={(event) => {
            const submitter = (event.nativeEvent as SubmitEvent).submitter;
            if (submitter?.getAttribute("value") === "save") save(draft);
          }}
        >
          <button type="submit" value="save" className={buttonClass}>{t("save")}</button>
          <button type="submit" value="cancel" className={buttonClass}>{t("cancel")}</button>
        </form>
      </dialog>
      {choice === true && !excludedPath.test(pathname) && <Analytics beforeSend={beforeSend} />}
    </>
  );
}
