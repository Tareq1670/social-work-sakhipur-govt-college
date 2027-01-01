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
import { Skeleton } from "@heroui/react";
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
    <section id="home" className="hero">
      {/* The hero slides are client-fetched; give crawlers and pre-hydration
          visitors the page's single semantic <h1> while the query resolves. */}
      <h1 className="visually-hidden">
        সমাজকর্ম বিভাগ, সখীপুর সরকারি কলেজ (সরকারি মুজিব কলেজ) — Social Work Department, Sakhipur Govt. College
      </h1>
      <div className="hero-slide" style={{ position: "absolute", inset: 0 }} aria-hidden="true">
        <Skeleton
          animationType="shimmer"
          className="absolute inset-0 rounded-none"
          style={{ backgroundColor: "rgba(15, 61, 46, 0.92)" }}
        />
        <div className="hero-overlay" />
        <div className="hero-pattern" />
        <div className="page-width hero-content">
          <div className="hero-copy" style={{ width: "min(680px, 100%)" }}>
            <Skeleton className="mb-6 h-3.5 w-[180px] rounded-full bg-white/15" />
            <Skeleton className="mb-3 h-[52px] w-[88%] rounded-[10px] bg-white/15" />
            <Skeleton className="mb-6 h-[52px] w-[72%] rounded-[10px] bg-white/10" />
            <Skeleton className="mb-2.5 h-3.5 w-full rounded-lg bg-white/10" />
            <Skeleton className="mb-8 h-3.5 w-[78%] rounded-lg bg-white/10" />
            <div className="flex flex-wrap gap-3">
              <Skeleton className="h-12 w-[180px] rounded-full bg-white/15" />
              <Skeleton className="h-12 w-[150px] rounded-full bg-white/10" />
            </div>
          </div>
        </div>
      </div>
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
          // One semantic <h1> for the page; later slides are <h2> but keep the
          // exact same `.hero-title` styling.
          const Heading = index === 0 ? "h1" : "h2";

          return (
            <SwiperSlide className="hero-slide" key={slide.id || `${slide.image}-${index}`}>
              <Image
                className="hero-image"
                src={slide.image}
                alt={slide.alt || slide.eyebrow || slide.title || "সমাজকর্ম বিভাগ, সখিপুর সরকারি কলেজ ক্যাম্পাস"}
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
                    <Heading className="hero-title">
                      {index === 0 && (
                        <span className="visually-hidden">
                          Social Work Department, Sakhipur Government College — সমাজকর্ম বিভাগ, সখীপুর সরকারি কলেজ।{" "}
                        </span>
                      )}
                      {slide.title}
                      {slide.titleEm ? (
                        <>
                          {slide.title ? <br /> : null}
                          <em>{slide.titleEm}</em>
                        </>
                      ) : null}
                    </Heading>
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
