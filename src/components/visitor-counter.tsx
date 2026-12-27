"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

type Totals = { visitors: number; views: number };

function label(n: number, one: string, many: string) {
  return `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`;
}

/** Records a view on every page change and shows the site totals. */
export function VisitorCounter() {
  const pathname = usePathname();
  const [totals, setTotals] = useState<Totals | null>(null);

  useEffect(() => {
    let current = true;
    fetch("/api/visit", { method: "POST", keepalive: true })
      .then((r) => (r.ok ? r.json() : null))
      .then((t: Totals | null) => {
        if (current && t) setTotals(t);
      })
      .catch(() => {}); // The counter is a nicety; never disturb the page.
    return () => {
      current = false;
    };
  }, [pathname]);

  if (!totals) return null;
  return (
    <>
      {label(totals.visitors, "visitor", "visitors")} · {label(totals.views, "page view", "page views")}
    </>
  );
}
