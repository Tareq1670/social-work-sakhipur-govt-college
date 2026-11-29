"use client";

import Link from "next/link";
import Image from "next/image";
import Icon from "@/components/Icon";
import Reveal from "@/components/home/Reveal";
import SectionHeading from "@/components/home/SectionHeading";
import { activities } from "@/data/home";

export default function ActivitiesSection() {
  return (
    <section id="activities" className="section activities-section">
      <div className="page-width">
        <Reveal as="div" className="section-top">
          <SectionHeading
            eyebrow="বাস্তব কার্যক্রম"
            title="সাম্প্রতিক মাঠকর্ম ও আয়োজন"
            text="শ্রেণিকক্ষের শিক্ষা ছাড়িয়ে আমরা সমাজের মাটিতে কাজ করি — ক্যাম্প, সেমিনার ও স্বেচ্ছাসেবা কার্যক্রমে।"
          />
          <Link className="text-link" href="/blogs">
            সব কার্যক্রম দেখুন <Icon name="arrow" size={18} />
          </Link>
        </Reveal>

        <div className="activity-grid">
          {activities.map((item, index) => (
            <Reveal as="article" className="activity-card" key={item.title} delay={index * 0.09}>
              <div className="activity-image">
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  loading="lazy"
                />
                <span className="activity-tag">{item.tag}</span>
              </div>
              <div className="activity-content">
                <div className="activity-meta">
                  <Icon name="calendar" size={15} />
                  <span>{item.date}</span>
                </div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
