import React from "react";
import { trackEvent, type AnalyticsEventName } from "@/lib/analytics";

type Props = {
  className?: string;
  children?: React.ReactNode;
  url?: string;
  analyticsEvent?: AnalyticsEventName;
  onClick?: () => void;
};

const ALLOWED_HOSTS: string[] = []; // ACTION REQUIRED: Add your allowed hosts before merging

function isSafeExternalUrl(url: string, allowedHosts: string[]): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(String(url).replace(/[\t\n\r]/g, ""));
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return false;
    return allowedHosts.some(function (h) {
      return parsed.hostname === h || parsed.hostname.endsWith("." + h);
    });
  } catch (e) {
    return false;
  }
}

export function ScheduleButton({
  className,
  children,
  url,
  analyticsEvent,
  onClick,
}: Props) {

  const handleClick = () => {
    if (analyticsEvent) {
      trackEvent(analyticsEvent, { cta_text: typeof children === "string" ? children : undefined });
    }

    onClick?.();

    if (url?.startsWith("/")) {
      window.location.assign(url);
    } else if (url) {
      if (isSafeExternalUrl(url, ALLOWED_HOSTS)) {
        window.open(url, "_blank", "noopener,noreferrer");
      }
    } else {
      window.location.assign("/contact?interest=consultation");
    }
  };

  return (
    <button type="button" onClick={handleClick} className={className}>
      {children ?? "Contact Us"}
    </button>
  );
}

export default ScheduleButton;
