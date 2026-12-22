"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export function CagClickAnalytics() {
  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const control = target.closest("a, button");
      if (!control) return;

      const path = window.location.pathname;
      // Avoid collecting activity inside recruiter pages or candidate application forms.
      if (path.startsWith("/admin") || /\/jobs\/[^/]+\/apply\/?$/.test(path)) return;

      const href = control instanceof HTMLAnchorElement ? control.href : undefined;
      const label = (control.textContent || "").replace(/\s+/g, " ").trim().slice(0, 100);
      const destination = href ? new URL(href).pathname : undefined;
      const params = {
        element_type: control.tagName.toLowerCase(),
        element_text: label || "(unlabelled)",
        link_url: href,
        page_path: path,
      };

      window.gtag?.("event", "cag_click", params);

      if (destination && /\/jobs\/[^/]+\/apply\/?$/.test(destination)) {
        window.gtag?.("event", "job_apply_click", params);
      } else if (destination && /^\/jobs\/[^/]+\/?$/.test(destination)) {
        window.gtag?.("event", "job_listing_click", params);
      }
    };

    document.addEventListener("click", handleClick, true);
    return () => document.removeEventListener("click", handleClick, true);
  }, []);

  return null;
}
