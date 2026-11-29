"use client";

import Image from "next/image";
import Link from "next/link";
import { Autoplay, EffectFade } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/effect-fade";
import Icon from "@/components/Icon";
import { heroSlides } from "@/data/home";

export default function HeroSection() {
  return (
    <section id="home" className="hero">
      <Swiper
        className="hero-swiper"
        modules={[Autoplay, EffectFade]}
        effect="fade"
        fadeEffect={{ crossFade: true }}
        loop
        speed={1200}
        autoplay={{ delay: 6000, disableOnInteraction: false }}
        onResize={(swiper) => {
          swiper.autoplay.stop();
          swiper.autoplay.start();
        }}
        allowTouchMove={false}
      >
        {heroSlides.map((slide, index) => (
          <SwiperSlide className="hero-slide" key={index}>
            <Image
              className="hero-image"
              src={slide.image}
              alt={slide.alt || slide.eyebrow}
              fill
              sizes="100vw"
              fetchPriority={index === 0 ? "high" : "auto"}
              loading={index === 0 ? "eager" : "lazy"}
              decoding="async"
            />
            <div className="hero-overlay" />
            <div className="hero-pattern" />
            <div className="page-width hero-content">
              <div className="hero-copy">
                <div className="hero-kicker">{slide.eyebrow}</div>
                <h1>
                  {slide.title}
                  <br />
                  <em>{slide.titleEm}</em>
                </h1>
                <p>{slide.text}</p>
                <div className="hero-actions">
                  <a className="primary-button" href="#about">
                    বিভাগ সম্পর্কে জানুন <Icon name="arrow" />
                  </a>
                  <Link className="secondary-button" href="/notices">
                    সর্বশেষ নোটিশ
                  </Link>
                </div>
              </div>
              <aside className="hero-note">
                <Icon name="quote" />
                <p>“{slide.quote}”</p>
                <span>— সমাজকর্ম বিভাগ</span>
              </aside>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </section>
  );
}
