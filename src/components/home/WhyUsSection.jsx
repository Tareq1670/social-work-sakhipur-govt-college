"use client";

import Link from "next/link";
import Icon from "@/components/Icon";
import Reveal from "@/components/home/Reveal";
import SectionHeading from "@/components/home/SectionHeading";
import { whyUs } from "@/data/home";

export default function WhyUsSection() {
  return (
    <section id="why" className="section why-section green-dots">
      <div className="page-width">
        <Reveal as="div" className="section-top">
          <SectionHeading
            eyebrow="কেন আমাদের বিভাগ"
            title="শিক্ষা, দক্ষতা ও মূল্যবোধের সমন্বয়"
            text="সমাজকর্ম বিভাগ শিক্ষার্থীদের জন্য তত্ত্ব, ব্যবহারিক অনুশীলন ও মানবিক মূল্যবোধের এক সামগ্রিক পরিবেশ নিশ্চিত করে।"
          />
          <Link className="text-link" href="/department-info">
            বিভাগ সম্পর্কে <Icon name="arrow" size={18} />
          </Link>
        </Reveal>

        <div className="why-grid">
          {whyUs.map((item, index) => (
            <Reveal as="article" className="why-card" key={item.title} delay={(index % 3) * 0.08}>
              <span className="why-icon">
                <Icon name={item.icon} size={24} />
              </span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
