"use client";

import Icon from "@/components/Icon";
import Reveal from "@/components/home/Reveal";
import SectionHeading from "@/components/home/SectionHeading";
import { testimonials } from "@/data/home";

export default function TestimonialsSection() {
  return (
    <section id="voices" className="section voices-section green-pattern">
      <div className="page-width">
        <Reveal as="div" className="section-top center">
          <SectionHeading
            eyebrow="শিক্ষার্থীদের কথা"
            title="তাদের অভিজ্ঞতা, তাদের অনুভূতি"
            text="বিভাগের বর্তমান ও প্রাক্তন শিক্ষার্থীদের চোখে সমাজকর্ম বিভাগের পাঠ ও পরিবেশ।"
          />
        </Reveal>

        <div className="voice-grid">
          {testimonials.map((item, index) => (
            <Reveal as="figure" className="voice-card" key={item.name} delay={index * 0.1}>
              <Icon name="quote" size={30} className="voice-quote-icon" />
              <blockquote>{item.quote}</blockquote>
              <figcaption>
                <span className="voice-avatar">{item.initial}</span>
                <span className="voice-person">
                  <strong>{item.name}</strong>
                  <small>{item.role}</small>
                </span>
              </figcaption>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
