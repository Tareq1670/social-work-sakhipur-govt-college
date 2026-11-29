"use client";

import { useEffect, useState } from "react";
import { FaCalendarDay, FaClock } from "react-icons/fa";
import {
  banglaFullDate,
  banglaGreeting,
  banglaTime,
} from "@/utils/banglaDate";

/**
 * Dashboard welcome banner: greeting, department and a live clock.
 *
 * The clock starts on an interval only after mount, so the first paint never
 * depends on when the server rendered the page and the two can never disagree
 * during hydration.
 */
export default function OverviewWelcome({ name, panelLabel }) {
  const [now, setNow] = useState(null);

  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const timer = setInterval(tick, 30000);
    return () => clearInterval(timer);
  }, []);

  const firstName = String(name ?? "").trim().split(/\s+/)[0] ?? "";

  return (
    <section className="dash-welcome">
      <div className="dash-welcome-main">
        <h1>
          {now ? `${banglaGreeting(now)}` : "স্বাগতম"}
          {firstName ? `, ${firstName}` : ""}
        </h1>
        <p>
          সখিপুর সরকারি কলেজ · সমাজকর্ম বিভাগ
          {panelLabel ? ` · ${panelLabel} প্যানেল` : ""}
        </p>
      </div>

      <div className="dash-welcome-meta">
        <span className="dash-welcome-chip">
          <FaCalendarDay aria-hidden="true" />
          {now ? banglaFullDate(now) : "—"}
        </span>
        <span className="dash-welcome-chip">
          <FaClock aria-hidden="true" />
          {now ? banglaTime(now) : "—"}
        </span>
      </div>
    </section>
  );
}
