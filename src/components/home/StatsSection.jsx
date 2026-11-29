"use client";

import { useEffect, useState } from "react";
import { animate } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import Icon from "@/components/Icon";
import { apiFetch } from "@/utils/api";
import { bn } from "@/utils/digits";

// Sensible baseline so the section never renders empty/zero before the API
// responds; replaced by live counts once `/api/stats/public` resolves.
const FALLBACK_STATS = { students: 580, teachers: 12, notices: 120, blogs: 85 };

function Counter({ value, suffix = "" }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const controls = animate(0, Number(value) || 0, {
      duration: 1.2,
      ease: "easeOut",
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    return () => controls.stop();
  }, [value]);

  return (
    <>
      {bn(display)}
      {suffix}
    </>
  );
}

export default function StatsSection() {
  const { data } = useQuery({
    queryKey: ["public-stats"],
    queryFn: async () => {
      const res = await apiFetch("/api/stats/public");
      return res?.success ? res.data : null;
    },
  });

  const stats = { ...FALLBACK_STATS, ...(data ?? {}) };

  return (
    <section id="stats" className="stats-section">
      <div className="container stats-content">
        <div className="stats-intro">
          <span>এক নজরে সমাজকর্ম বিভাগ</span>
          <h2>সংখ্যায় আমাদের অগ্রযাত্রা</h2>
        </div>
        <div className="stats-grid">
          <div>
            <Icon name="graduation" size={29} />
            <strong>
              <Counter value={stats.students} suffix="+" />
            </strong>
            <span>শিক্ষার্থী</span>
          </div>
          <div>
            <Icon name="teacher" size={29} />
            <strong>
              <Counter value={stats.teachers} />
            </strong>
            <span>শিক্ষক</span>
          </div>
          <div>
            <Icon name="document" size={29} />
            <strong>
              <Counter value={stats.notices} suffix="+" />
            </strong>
            <span>নোটিশ</span>
          </div>
          <div>
            <Icon name="book" size={29} />
            <strong>
              <Counter value={stats.blogs} suffix="+" />
            </strong>
            <span>ব্লগ পোস্ট</span>
          </div>
        </div>
      </div>
    </section>
  );
}
