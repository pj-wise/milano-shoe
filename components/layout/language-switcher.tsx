"use client";

import { Check, ChevronDown, Globe } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { localeNames, localeShort, localeTags, locales } from "@/lib/i18n/config";
import { Link } from "@/lib/i18n/navigation";
import { rememberLocale, useLocaleHrefs } from "./use-locale-hrefs";

/**
 * Square, bordered language menu (no flags). Disclosure button + list of links to the equivalent route.
 * Keyboard: Enter/Space/ArrowDown opens and focuses the first option; Arrow keys move; Escape closes and returns focus.
 */
export function LanguageSwitcher({ tone = "light" }: { tone?: "light" | "dark" }) {
  const t = useTranslations("lang");
  const { current, hrefs } = useLocaleHrefs();
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  const items = () => Array.from(listRef.current?.querySelectorAll<HTMLAnchorElement>("a") ?? []);

  const close = useCallback((restoreFocus: boolean) => {
    setOpen(false);
    if (restoreFocus) buttonRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) close(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open, close]);

  const onButtonKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(true);
      requestAnimationFrame(() => {
        const list = items();
        (e.key === "ArrowDown" ? list[0] : list[list.length - 1])?.focus();
      });
    }
  };

  const onListKey = (e: KeyboardEvent) => {
    const list = items();
    const i = list.indexOf(document.activeElement as HTMLAnchorElement);
    if (e.key === "Escape") {
      e.preventDefault();
      close(true);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      list[(i + 1) % list.length]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      list[(i - 1 + list.length) % list.length]?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      list[0]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      list[list.length - 1]?.focus();
    } else if (e.key === "Tab") {
      close(false);
    }
  };

  const dark = tone === "dark";
  return (
    <div ref={wrapRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={onButtonKey}
        className={`inline-flex min-h-11 min-w-11 items-center gap-2 rounded-control border px-3 text-sm font-bold transition-colors duration-[160ms] ${
          dark
            ? "border-brass text-parchment hover:bg-parchment/10"
            : "border-espresso/60 text-espresso hover:bg-espresso/5"
        }`}
      >
        <Globe aria-hidden="true" size={16} strokeWidth={1.75} />
        <span>
          {localeShort[current]}
          <span aria-hidden="true" className="px-1 font-normal opacity-60">/</span>
          <span className="sr-only">, </span>
          {t("button")}
        </span>
        <ChevronDown aria-hidden="true" size={16} strokeWidth={1.75} className={open ? "rotate-180" : ""} />
      </button>
      <ul
        ref={listRef}
        id={listId}
        hidden={!open}
        aria-label={t("menuLabel")}
        onKeyDown={onListKey}
        className="absolute right-0 z-50 mt-2 min-w-52 rounded-panel border border-saddle/25 bg-white p-1 text-espresso shadow-raised"
      >
        {locales.map((l) => (
          <li key={l}>
            <Link
              href={hrefs[l] as never}
              locale={l}
              hrefLang={localeTags[l].lang}
              lang={localeTags[l].lang}
              aria-current={l === current ? "true" : undefined}
              onClick={() => {
                rememberLocale(l);
                setOpen(false);
              }}
              className="flex min-h-11 items-center justify-between gap-4 rounded-control px-3 no-underline hover:bg-parchment focus-visible:bg-parchment"
            >
              <span>{localeNames[l]}</span>
              {l === current ? (
                <>
                  <Check aria-hidden="true" size={16} strokeWidth={2} className="text-saddle" />
                  <span className="sr-only">({t("current")})</span>
                </>
              ) : null}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Plain list of language links (no JS required). Used in the footer and mobile menu. */
export function LocaleLinks({ className, onNavigate }: { className?: string; onNavigate?: () => void }) {
  const t = useTranslations("lang");
  const { current, hrefs } = useLocaleHrefs();
  return (
    <ul className={className}>
      {locales.map((l) => (
        <li key={l}>
          <Link
            href={hrefs[l] as never}
            locale={l}
            hrefLang={localeTags[l].lang}
            lang={localeTags[l].lang}
            aria-current={l === current ? "true" : undefined}
            onClick={() => {
              rememberLocale(l);
              onNavigate?.();
            }}
            className={`inline-flex min-h-11 items-center gap-2 ${l === current ? "font-bold underline underline-offset-4" : "link-underline"}`}
          >
            {localeNames[l]}
            {l === current ? <span className="sr-only">({t("current")})</span> : null}
          </Link>
        </li>
      ))}
    </ul>
  );
}
