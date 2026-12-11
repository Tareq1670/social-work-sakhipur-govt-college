"use client";

import Image from "next/image";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Autoplay, EffectFade } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/effect-fade";
import Icon from "@/components/Icon";
import { heroSlides as fallbackSlides } from "@/data/home";
import { apiFetch } from "@/utils/api";

const DEFAULT_CTA = {
  primaryCtaText: "বিভাগ সম্পর্কে জানুন",
  primaryCtaHref: "#about",
  secondaryCtaText: "সর্বশেষ নোটিশ",
  secondaryCtaHref: "/notices",
  noteAttribution: "— সমাজকর্ম বিভাগ",
};

function CtaLink({ href, className, children }) {
  const value = href || "#";
  const internal = value.startsWith("/");
  if (internal) {
    return (
      <Link className={className} href={value}>
        {children}
      </Link>
    );
  }
  return (
    <a className={className} href={value}>
      {children}
    </a>
  );
}

function HeroSkeleton() {
  return (
    <section id="home" className="hero" aria-hidden="true">
      <div className="hero-slide" style={{ position: "absolute", inset: 0 }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(110deg, #0f3d2e 8%, #1a5c45 18%, #0f3d2e 33%)",
            backgroundSize: "200% 100%",
            animation: "hero-skeleton-shimmer 1.6s linear infinite",
          }}
        />
        <div className="hero-overlay" />
        <div className="hero-pattern" />
        <div className="page-width hero-content">
          <div className="hero-copy" style={{ width: "min(680px, 100%)" }}>
            <div
              style={{
                width: 180,
                height: 14,
                borderRadius: 999,
                background: "rgba(255,255,255,0.16)",
                marginBottom: 24,
              }}
            />
            <div
              style={{
                width: "88%",
                height: 52,
                borderRadius: 10,
                background: "rgba(255,255,255,0.18)",
                marginBottom: 14,
              }}
            />
            <div
              style={{
                width: "72%",
                height: 52,
                borderRadius: 10,
                background: "rgba(255,255,255,0.14)",
                marginBottom: 24,
              }}
            />
            <div
              style={{
                width: "100%",
                height: 14,
                borderRadius: 8,
                background: "rgba(255,255,255,0.12)",
                marginBottom: 10,
              }}
            />
            <div
              style={{
                width: "78%",
                height: 14,
                borderRadius: 8,
                background: "rgba(255,255,255,0.1)",
                marginBottom: 32,
              }}
            />
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <div
                style={{
                  width: 180,
                  height: 48,
                  borderRadius: 999,
                  background: "rgba(255,255,255,0.18)",
                }}
              />
              <div
                style={{
                  width: 150,
                  height: 48,
                  borderRadius: 999,
                  background: "rgba(255,255,255,0.1)",
                }}
              />
            </div>
          </div>
        </div>
      </div>
      <style>{`@keyframes hero-skeleton-shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>
    </section>
  );
}

export default function HeroSection() {
  const { data, isPending } = useQuery({
    queryKey: ["hero"],
    queryFn: () => apiFetch("/api/hero"),
    staleTime: 60_000,
  });

  const hero = data?.data;
  const sourceSlides =
    Array.isArray(hero?.slides) && hero.slides.length > 0
      ? hero.slides
      : fallbackSlides;
  const activeSlides = sourceSlides.filter((slide) => slide?.isActive !== false);
  const slides = activeSlides.length > 0 ? activeSlides : sourceSlides;

  const sharedCta = {
    primaryCtaText: hero?.primaryCtaText || DEFAULT_CTA.primaryCtaText,
    primaryCtaHref: hero?.primaryCtaHref || DEFAULT_CTA.primaryCtaHref,
    secondaryCtaText: hero?.secondaryCtaText || DEFAULT_CTA.secondaryCtaText,
    secondaryCtaHref: hero?.secondaryCtaHref || DEFAULT_CTA.secondaryCtaHref,
    noteAttribution: hero?.noteAttribution || DEFAULT_CTA.noteAttribution,
  };

  if (isPending) return <HeroSkeleton />;

  return (
    <section id="home" className="hero">
      <Swiper
        className="hero-swiper"
        modules={[Autoplay, EffectFade]}
        effect="fade"
        fadeEffect={{ crossFade: true }}
        loop={slides.length > 1}
        speed={1200}
        autoplay={
          slides.length > 1
            ? { delay: 6000, disableOnInteraction: false }
            : false
        }
        onResize={(swiper) => {
          swiper.autoplay?.stop?.();
          swiper.autoplay?.start?.();
        }}
        allowTouchMove={false}
      >
        {slides.map((slide, index) => {
          const primaryCtaText = slide.primaryCtaText || sharedCta.primaryCtaText;
          const primaryCtaHref = slide.primaryCtaHref || sharedCta.primaryCtaHref;
          const secondaryCtaText =
            slide.secondaryCtaText || sharedCta.secondaryCtaText;
          const secondaryCtaHref =
            slide.secondaryCtaHref || sharedCta.secondaryCtaHref;

          return (
            <SwiperSlide className="hero-slide" key={slide.id || `${slide.image}-${index}`}>
              <Image
                className="hero-image"
                src={slide.image}
                alt={slide.alt || slide.eyebrow || slide.title || "হিরো স্লাইড"}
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
                  {slide.eyebrow ? (
                    <div className="hero-kicker">{slide.eyebrow}</div>
                  ) : null}
                  {(slide.title || slide.titleEm) && (
                    <h1>
                      {slide.title}
                      {slide.titleEm ? (
                        <>
                          {slide.title ? <br /> : null}
                          <em>{slide.titleEm}</em>
                        </>
                      ) : null}
                    </h1>
                  )}
                  {slide.text ? <p>{slide.text}</p> : null}
                  <div className="hero-actions">
                    <CtaLink className="primary-button" href={primaryCtaHref}>
                      {primaryCtaText} <Icon name="arrow" />
                    </CtaLink>
                    <CtaLink className="secondary-button" href={secondaryCtaHref}>
                      {secondaryCtaText}
                    </CtaLink>
                  </div>
                </div>
                {slide.quote ? (
                  <aside className="hero-note">
                    <Icon name="quote" />
                    <p>“{slide.quote}”</p>
                    <span>{sharedCta.noteAttribution}</span>
                  </aside>
                ) : null}
              </div>
            </SwiperSlide>
          );
        })}
      </Swiper>
    </section>
  );
}
