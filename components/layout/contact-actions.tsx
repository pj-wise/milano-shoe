import { Navigation, Phone } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { business, directionsUrl, telHref } from "@/lib/business/facts";

/** Primary "Call the workshop" + secondary "Get directions". Real tel: and Google Maps links; work without JS. */
export async function ContactActions({
  className,
  variant = "light",
  showDirections = true,
}: {
  className?: string;
  variant?: "light" | "dark";
  showDirections?: boolean;
}) {
  const t = await getTranslations();
  const phone = business.telephone.value.display;
  return (
    <div className={`flex flex-wrap gap-3 ${className ?? ""}`}>
      <a
        href={telHref}
        className={variant === "dark" ? "btn btn-light" : "btn btn-primary"}
        data-track="call_click"
      >
        <Phone aria-hidden="true" size={18} strokeWidth={1.75} />
        {t("cta.call")}
        <span className="sr-only">, {phone}</span>
      </a>
      {showDirections ? (
        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={variant === "dark" ? "btn btn-outline" : "btn btn-secondary"}
          data-track="directions_click"
        >
          <Navigation aria-hidden="true" size={18} strokeWidth={1.75} />
          {t("cta.directions")}
          <span className="sr-only"> {t("a11y.newTab")}</span>
        </a>
      ) : null}
    </div>
  );
}
