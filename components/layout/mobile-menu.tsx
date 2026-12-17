"use client";

import { Menu, Navigation, Phone, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { business, directionsUrl, telHref } from "@/lib/business/facts";
import { LocaleLinks } from "./language-switcher";
import { NavLinks } from "./nav-links";

const EASE = [0.22, 1, 0.36, 1] as const;
const noopSubscribe = () => () => {};

/** Mobile drawer: focus trap, Escape to close, scroll lock, focus returns to the trigger. */
export function MobileMenu() {
  const t = useTranslations();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const titleId = useId();

  // true only on the client, without a hydration mismatch.
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);

  const close = useCallback(() => {
    setOpen(false);
    triggerRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    const panel = panelRef.current;
    const focusables = () =>
      Array.from(panel?.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])') ?? []);
    requestAnimationFrame(() => focusables()[0]?.focus());
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
        return;
      }
      if (e.key !== "Tab") return;
      const list = focusables();
      const first = list[0];
      const last = list[list.length - 1];
      if (!first || !last) return;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  const duration = reduce ? 0 : 0.28;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-control border border-espresso/60 px-3 text-sm font-bold"
      >
        <Menu aria-hidden="true" size={18} strokeWidth={1.75} />
        <span>{t("a11y.menu")}</span>
      </button>
      {mounted
        ? createPortal(
            <AnimatePresence>
              {open ? (
                <div className="fixed inset-0 z-[60] lg:hidden">
                  <motion.div
                    className="absolute inset-0 bg-espresso/50"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration, ease: EASE }}
                    onClick={close}
                    aria-hidden="true"
                  />
                  <motion.div
                    ref={panelRef}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby={titleId}
                    className="on-dark absolute inset-y-0 right-0 flex w-full max-w-sm flex-col overflow-y-auto bg-espresso text-parchment shadow-raised"
                    style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
                    initial={reduce ? { opacity: 0 } : { x: "100%" }}
                    animate={reduce ? { opacity: 1 } : { x: 0 }}
                    exit={reduce ? { opacity: 0 } : { x: "100%" }}
                    transition={{ duration, ease: EASE }}
                  >
                    <div className="flex items-center justify-between border-b border-brass/30 px-5 py-3">
                      <h2 id={titleId} className="t-eyebrow text-brass">
                        {t("a11y.menu")}
                      </h2>
                      <button
                        type="button"
                        onClick={close}
                        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-control border border-brass/60"
                      >
                        <X aria-hidden="true" size={20} strokeWidth={1.75} />
                        <span className="sr-only">{t("a11y.closeMenu")}</span>
                      </button>
                    </div>
                    <nav aria-label={t("a11y.mainNav")} className="px-5 py-6">
                      <NavLinks
                        className="flex flex-col gap-1"
                        linkClassName="font-display text-3xl leading-tight inline-flex min-h-12 items-center"
                        onNavigate={() => setOpen(false)}
                      />
                    </nav>
                    <div className="flex flex-col gap-3 px-5">
                      <a href={telHref} className="btn btn-light" data-track="call_click">
                        <Phone aria-hidden="true" size={18} strokeWidth={1.75} />
                        {t("cta.call")}
                      </a>
                      <a
                        href={directionsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-outline"
                        data-track="directions_click"
                      >
                        <Navigation aria-hidden="true" size={18} strokeWidth={1.75} />
                        {t("cta.directions")}
                        <span className="sr-only"> {t("a11y.newTab")}</span>
                      </a>
                      <p className="t-small text-parchment/85">{business.telephone.value.display}</p>
                    </div>
                    <div className="mt-auto border-t border-brass/30 px-5 py-5">
                      <p className="t-eyebrow mb-2 text-brass">{t("footer.language")}</p>
                      <LocaleLinks className="flex flex-wrap gap-x-5" onNavigate={() => setOpen(false)} />
                    </div>
                  </motion.div>
                </div>
              ) : null}
            </AnimatePresence>,
            document.body,
          )
        : null}
    </>
  );
}
