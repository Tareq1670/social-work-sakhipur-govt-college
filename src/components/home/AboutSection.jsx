"use client";

import Image from "next/image";
import Icon from "@/components/Icon";
import Reveal from "@/components/home/Reveal";
import SectionHeading from "@/components/home/SectionHeading";

export default function AboutSection() {
  return (
    <section className="section about-section" id="about">
      <div className="page-width about-grid">
        <Reveal className="about-visual" y={24}>
          <Image
            src="https://images.unsplash.com/photo-1549630552-4cfaf858cb03?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&q=85&w=1000"
            alt="সমাজকর্ম বিভাগ, সখীপুর সরকারি কলেজ (Social Work Sakhipur Government College) — ক্যাম্পাসে শিক্ষার্থীদের কার্যক্রম"
            width={1000}
            height={520}
            sizes="(max-width: 1024px) 92vw, 530px"
            loading="lazy"
            decoding="async"
          />
          <div className="about-badge"><strong>১৯৯৮</strong><span>থেকে পথচলা</span></div>
          <div className="leaf-shape" aria-hidden="true" />
        </Reveal>
        <Reveal className="about-copy" delay={0.12} y={24}>
          <SectionHeading eyebrow="আমাদের পরিচয়" title="শিক্ষা থেকে সমাজসেবা—একটি মানবিক যাত্রা" />
          <p>
            সমাজকর্ম বিভাগ, সখীপুর সরকারি কলেজ (Social Work Sakhipur Government College;
            সরকারি মুজিব কলেজ / Govt. Mujib College) শিক্ষার্থীদের পেশাগত জ্ঞানের পাশাপাশি
            সহমর্মিতা, নেতৃত্ব ও সামাজিক দায়বদ্ধতায় সমৃদ্ধ করে। আমাদের পাঠদান
            বাস্তবমুখী, গবেষণানির্ভর এবং স্থানীয় জনগোষ্ঠীর প্রযোজনের সঙ্গে যুক্ত।
          </p>
          <div className="feature-list">
            <div><span>০১</span><p><strong>অভিজ্ঞ শিক্ষক মণ্ডলী</strong>মানবিক ও গবেষণাভিত্তিক পাঠদান</p></div>
            <div><span>০২</span><p><strong>ফিল্ড ওয়ার্ক</strong>বাস্তব অভিজ্ঞতার মাধ্যমে দক্ষতা অর্জন</p></div>
            <div><span>০৩</span><p><strong>সমৃদ্ধ পাঠাগার</strong>শিক্ষা ও গবেষণার আধুনিক রিসোর্স</p></div>
          </div>
          <a className="text-link" href="department-info">সমাজকর্ম বিভাগ, সখীপুর সরকারি কলেজ সম্পর্কে বিস্তারিত জানুন <Icon name="arrow" /></a>
        </Reveal>
      </div>
    </section>
  );
}
