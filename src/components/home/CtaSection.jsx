"use client";

import Link from "next/link";
import Icon from "@/components/Icon";
import Reveal from "@/components/home/Reveal";

export default function CtaSection() {
  return (
    <section className="cta-section section">
      <div className="page-width">
        <Reveal y={28}>
          <div className="cta-card green-pattern">
            <div>
              <span>আজই শুরু করুন</span>
              <h2>
                আমাদের সঙ্গে যুক্ত হোন,
                <br />
                সমাজ বদলের যাত্রায় অংশ নিন
              </h2>
              <p>
                শিক্ষা, মাঠকর্ম ও পেশাগত দক্ষতা গড়তে বিভাগীয় পোর্টালে নিবন্ধন করুন এবং সর্বশেষ নোটিশ, ব্লগ ও
                অ্যাসাইনমেন্টের সঙ্গে যুক্ত থাকুন।
              </p>
            </div>
            <Link className="cta-button" href="/auth/register">
              নিবন্ধন <Icon name="arrow" size={18} />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}