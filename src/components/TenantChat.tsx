"use client";

import { AnimatePresence, motion, useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";

type Msg = { kind: "user" | "bot" | "intent" | "typing"; text: string };
type Tenant = "bakery" | "gym";

const SCRIPTS: Record<Tenant, Msg[]> = {
  bakery: [
    { kind: "user", text: "What are your timings?" },
    { kind: "intent", text: "faq → RAG · kb = bakery" },
    { kind: "bot", text: "We're open 8 am to 9 pm, every day except Monday." },
    { kind: "user", text: "Do you make eggless cakes?" },
    { kind: "intent", text: "faq → RAG · kb = bakery" },
    { kind: "bot", text: "Yes, any cake on the menu can be made eggless. Give us 24 hours for custom orders." },
    { kind: "user", text: "Can I talk to someone?" },
    { kind: "intent", text: "handoff → human agent" },
    { kind: "bot", text: "Connecting you to the shop. Someone will reply here shortly." },
  ],
  gym: [
    { kind: "user", text: "What are your timings?" },
    { kind: "intent", text: "faq → RAG · kb = gym" },
    { kind: "bot", text: "The floor is open 5 am to 11 pm on weekdays, 6 am to 8 pm on weekends." },
    { kind: "user", text: "Can I freeze my membership?" },
    { kind: "intent", text: "faq → RAG · kb = gym" },
    { kind: "bot", text: "Yes, for up to 30 days a year. You can request it at the front desk." },
    { kind: "user", text: "Can I talk to someone?" },
    { kind: "intent", text: "handoff → human agent" },
    { kind: "bot", text: "Connecting you to a trainer. Someone will reply here shortly." },
  ],
};

export default function TenantChat() {
  const ref = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-80px" });
  const [tenant, setTenant] = useState<Tenant>("bakery");
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const script = SCRIPTS[tenant];
    const timers: number[] = [window.setTimeout(() => setMsgs([]), 0)];
    let t = 500;
    script.forEach((m) => {
      if (m.kind === "bot") {
        timers.push(window.setTimeout(() => setMsgs((x) => [...x, { kind: "typing", text: "" }]), t));
        t += 1100;
        timers.push(
          window.setTimeout(() => setMsgs((x) => [...x.filter((y) => y.kind !== "typing"), m]), t),
        );
        t += 1500;
      } else {
        timers.push(window.setTimeout(() => setMsgs((x) => [...x, m]), t));
        t += m.kind === "user" ? 700 : 500;
      }
    });
    timers.push(
      window.setTimeout(() => {
        setMsgs([]);
        setCycle((c) => c + 1);
      }, t + 3500),
    );
    return () => timers.forEach(clearTimeout);
  }, [inView, tenant, cycle]);

  useEffect(() => {
    const el = body.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [msgs]);

  const pick = (t: Tenant) => {
    if (t === tenant) return;
    setMsgs([]);
    setTenant(t);
  };

  return (
    <div className="cq-demo" ref={ref}>
      <div className="tenant-switch" role="tablist">
        {(["bakery", "gym"] as Tenant[]).map((t, i) => (
          <button
            key={t}
            role="tab"
            aria-selected={tenant === t}
            className={tenant === t ? "on" : ""}
            onClick={() => pick(t)}
          >
            {tenant === t && <motion.span layoutId="tenant-bg" className="tenant-bg" />}
            <span className="label">
              Tenant {i === 0 ? "A" : "B"} · {t === "bakery" ? "Bakery" : "Gym"}
            </span>
          </button>
        ))}
      </div>
      <div className="chat">
        <div className="chat-top">
          <span className="live" />
          <span>ws://api/chat?tenant={tenant}</span>
        </div>
        <div className="chat-body" ref={body}>
          <AnimatePresence initial={false}>
            {msgs.map((m, i) => (
              <motion.div
                key={`${tenant}-${cycle}-${i}-${m.kind}`}
                className={`msg ${m.kind}`}
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
              >
                {m.kind === "typing" ? (
                  <span className="dots">
                    <i />
                    <i />
                    <i />
                  </span>
                ) : (
                  m.text
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
      <p className="demo-cap">Scripted demo conversation.</p>
    </div>
  );
}
