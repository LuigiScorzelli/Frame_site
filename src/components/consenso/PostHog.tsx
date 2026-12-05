"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import type { PostHog } from "posthog-js";
import { collegaPostHog } from "@/lib/analytics";
import { CONFIG_POSTHOG } from "@/lib/posthog";

/**
 * Starts PostHog (cookieless, EU) and sends a page view on every route, client-side navigations included.
 * Rendered by Statistiche only after "Misurazione" consent: when consent is withdrawn this unmounts and both
 * page views and traccia() events stop, without writing an opt-out flag to the browser's storage.
 */
export default function StatistichePostHog({ chiave }: { chiave: string }) {
  const [client, setClient] = useState<PostHog | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    let attivo = true;
    // Loaded on demand: visitors without consent never download the SDK.
    import("posthog-js").then(({ default: posthog }) => {
      if (!attivo) return;
      if (!posthog.__loaded) posthog.init(chiave, CONFIG_POSTHOG);
      collegaPostHog(posthog);
      setClient(posthog);
    });
    return () => {
      attivo = false;
      collegaPostHog(null);
    };
  }, [chiave]);

  useEffect(() => {
    if (client && pathname) client.capture("$pageview");
  }, [client, pathname]);

  return null;
}
