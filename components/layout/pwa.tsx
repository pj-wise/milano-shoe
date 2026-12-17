"use client";

import { SerwistProvider, useSerwist } from "@serwist/turbopack/react";
import { useTranslations } from "next-intl";
import { useEffect, useState, type ReactNode } from "react";

/** Registers the service worker in production and offers a non-blocking refresh when a new version is waiting. */
export function PwaProvider({ children }: { children: ReactNode }) {
  return (
    <SerwistProvider swUrl="/serwist/sw.js" disable={process.env.NODE_ENV !== "production"} reloadOnOnline={false}>
      {children}
      <UpdatePrompt />
    </SerwistProvider>
  );
}

function UpdatePrompt() {
  const t = useTranslations("pwa");
  const { serwist } = useSerwist();
  const [waiting, setWaiting] = useState(false);

  useEffect(() => {
    if (!serwist) return;
    const onWaiting = () => setWaiting(true);
    serwist.addEventListener("waiting", onWaiting);
    return () => serwist.removeEventListener("waiting", onWaiting);
  }, [serwist]);

  if (!waiting) return null;
  return (
    <div role="status" className="fixed inset-x-0 bottom-20 z-50 flex justify-center px-4 lg:bottom-6">
      <div className="flex items-center gap-4 rounded-panel bg-white px-4 py-3 text-espresso shadow-raised">
        <p className="t-small">{t("update")}</p>
        <button
          type="button"
          className="btn btn-primary min-h-11"
          onClick={() => {
            serwist?.addEventListener("controlling", () => window.location.reload());
            serwist?.messageSkipWaiting();
          }}
        >
          {t("reload")}
        </button>
      </div>
    </div>
  );
}
