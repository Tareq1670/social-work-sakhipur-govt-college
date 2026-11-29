"use client";

import { useState } from "react";
import Icon from "@/components/Icon";
import Reveal from "@/components/home/Reveal";
import SectionHeading from "@/components/home/SectionHeading";
import { faqs } from "@/data/home";

export default function FaqSection() {
  const [open, setOpen] = useState(0);

  return (
    <section id="faq" className="section faq-section">
      <div className="page-width faq-layout">
        <Reveal className="faq-intro" y={30}>
          <SectionHeading
            eyebrow="সাধারণ জিজ্ঞাসা"
            title="আপনার প্রশ্নের উত্তর"
            text="ভর্তি, মাঠকর্ম, ইন্টার্নশিপ ও পোর্টাল ব্যবহার নিয়ে শিক্ষার্থীদের সবচেয়ে বেশি জিজ্ঞাসিত প্রশ্নগুলো এখানে সাজানো হয়েছে।"
          />
          <a className="text-link faq-contact" href="#contact">
            আরও সহায়তা প্রয়োজন? <Icon name="arrow" size={18} />
          </a>
        </Reveal>

        <div className="faq-list">
          {faqs.map((item, index) => {
            const isOpen = open === index;
            return (
              <Reveal key={item.q} delay={index * 0.05}>
                <div className={`faq-item${isOpen ? " open" : ""}`}>
                  <button
                    type="button"
                    className="faq-question"
                    aria-expanded={isOpen}
                    onClick={() => setOpen(isOpen ? -1 : index)}
                  >
                    <span>{item.q}</span>
                    <Icon name="chevron" size={18} />
                  </button>
                  <div className="faq-answer">
                    <p>{item.a}</p>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
