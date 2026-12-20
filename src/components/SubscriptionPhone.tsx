"use client";

import { AnimatePresence, motion, useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";

// Google Play real-time developer notification types, and what the backend does with each.
const EVENTS = [
  { type: "SUBSCRIPTION_PURCHASED", action: "verify token, grant Pro", status: "Active", sub: "Renews 14 Jan" },
  { type: "SUBSCRIPTION_RENEWED", action: "extend expiry by 1 month", status: "Active", sub: "Renews 14 Feb" },
  { type: "SUBSCRIPTION_IN_GRACE_PERIOD", action: "payment failed, keep access", status: "Grace period", sub: "Update payment by 21 Feb" },
  { type: "SUBSCRIPTION_RECOVERED", action: "payment fixed, restore", status: "Active", sub: "Renews 14 Mar" },
  { type: "SUBSCRIPTION_CANCELED", action: "keep access to period end", status: "Cancelled", sub: "Access until 14 Apr" },
  { type: "SUBSCRIPTION_EXPIRED", action: "revoke entitlement", status: "Expired", sub: "Resubscribe any time" },
];

export default function SubscriptionPhone() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-80px" });
  const [n, setN] = useState(0); // number of events delivered so far

  useEffect(() => {
    if (!inView) return;
    const id = window.setInterval(() => setN((x) => x + 1), 2200);
    return () => clearInterval(id);
  }, [inView]);

  const cur = n === 0 ? null : EVENTS[(n - 1) % EVENTS.length];
  const log = Array.from({ length: Math.min(n, 4) }, (_, i) => {
    const k = n - 1 - i;
    return { k, ...EVENTS[k % EVENTS.length] };
  });
  const tone =
    cur?.status === "Active" || !cur ? "ok" : cur.status === "Grace period" ? "warn" : "off";

  return (
    <div className="phone" ref={ref}>
      <div className="phone-notch" />
      <div className="phone-screen">
        <div className="app-top">
          <span>Subscription</span>
          <span className={`pill ${tone}`}>{cur?.status ?? "Free"}</span>
        </div>
        <motion.div className={`plan ${tone}`} layout>
          <span className="plan-name">Pro · monthly</span>
          <AnimatePresence mode="wait">
            <motion.span
              key={cur?.sub ?? "start"}
              className="plan-sub"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
            >
              {cur?.sub ?? "Tap to subscribe"}
            </motion.span>
          </AnimatePresence>
        </motion.div>
        <p className="feed-label">
          <span className="live" /> pub/sub → backend
        </p>
        <ul className="feed">
          <AnimatePresence initial={false} mode="popLayout">
            {log.map((e) => (
              <motion.li
                key={e.k}
                layout
                initial={{ opacity: 0, y: -14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.1 } }}
                transition={{ duration: 0.35 }}
              >
                <span className="ev">{e.type}</span>
                <span className="act">→ {e.action}</span>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>
    </div>
  );
}
