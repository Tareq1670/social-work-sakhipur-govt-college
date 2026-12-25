"use client";

import Link from "next/link";
import Icon from "@/components/Icon";
import Reveal from "./Reveal";

const quickLinks = [
  { icon: "document", href: "/assignments", label: "অ্যাসাইনমেন্ট", detail: "সকল বর্ষের কাজ ও নির্দেশনা" },
  { icon: "calendar", href: "/routine", label: "ক্লাস রুটিন", detail: "আপডেটেড সাপ্তাহিক সময়সূচি" },
  { icon: "book", href: "/blogs", label: "ব্লগ ও রিসোর্স", detail: "শিক্ষামূলক লেখা ও গবেষণা" },
  { icon: "graduation", href: "/department-info", label: "বিভাগ পরিচিতি", detail: "বিভাগের ইতিহাস, লক্ষ্য ও শিক্ষকমণ্ডলী" },
];

export default function QuickSection() {
  return (
    <section id="routine" className="quick-section">
      <div id="quick-access" className="page-width quick-grid">
        {quickLinks.map((item, index) => (
          <Reveal key={item.label} delay={index * 0.08} y={22}>
            <Link className="quick-card" href={item.href}>
              <span className="quick-icon">
                <Icon name={item.icon} />
              </span>
              <span>
                <strong>{item.label}</strong>
                <small>{item.detail}</small>
              </span>
              <Icon name="arrow" className="card-arrow" />
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
