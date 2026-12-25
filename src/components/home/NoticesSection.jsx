"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import Icon from "@/components/Icon";
import Reveal from "@/components/home/Reveal";
import SectionHeading from "@/components/home/SectionHeading";
import { apiFetch } from "@/utils/api";
import { banglaDateParts } from "@/utils/banglaDate";
import LoadingSkeleton from "@/components/shared/LoadingSkeleton";

export default function NoticesSection() {
  const { data, isPending } = useQuery({
    queryKey: ["home-notices"],
    queryFn: async () => {
      const res = await apiFetch("/api/notices?page=1&limit=3");
      return res?.success ? res.data : [];
    },
  });
  const notices = (data ?? []).slice(0, 3);

  return (
    <section id="notices" className="section notices-section green-dots">
      <div className="page-width">
        <Reveal as="div" className="section-top">
          <SectionHeading
            eyebrow="আপডেট থাকুন"
            title="সর্বশেষ নোটিশ"
            text="বিভাগের সকল গুরুত্বপূর্ণ ঘোষণা ও একাডেমিক আপডেট এক জায়গায়।"
          />
          <Link className="text-link" href="/notices">
            সব নোটিশ দেখুন <Icon name="arrow" size={18} />
          </Link>
        </Reveal>
        <div className="notice-grid">
          {isPending ? (
            <LoadingSkeleton variant="home-notice" count={3} />
          ) : (
            notices.map((notice, index) => {
            const { day, month } = banglaDateParts(
              notice.publishDate ?? notice.createdAt
            );
            return (
              <Reveal
                key={notice._id}
                className="notice-reveal"
                delay={(index % 3) * 0.08}
              >
                <Link
                  href={`/notices/${notice._id}`}
                  className="notice-card"
                  aria-label={`${notice.title} — বিস্তারিত দেখুন`}
                >
                  <div className="notice-date">
                    <strong>{day}</strong>
                    <span>{month}</span>
                  </div>
                  <div className="notice-body">
                    <span className="pill">{notice.category}</span>
                    <h3 className="line-clamp-3">{notice.title}</h3>
                    <p className="line-clamp-4">{notice.description}</p>
                    <span className="notice-card-cta">
                      বিস্তারিত দেখুন <Icon name="arrow" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            );
          })
          )}
        </div>
      </div>
    </section>
  );
}
