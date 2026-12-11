"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  FaChevronDown,
  FaChevronLeft,
  FaChevronRight,
  FaDesktop,
  FaExternalLinkAlt,
  FaEye,
  FaImage,
  FaMobileAlt,
  FaPause,
  FaPlay,
  FaTabletAlt,
} from "react-icons/fa";
import { bn } from "@/utils/digits";
import { effectiveCta } from "./heroData";
import HeroSlideStage from "./HeroSlideStage";

const VIEWPORTS = [
  { id: "desktop", label: "ডেস্কটপ", icon: FaDesktop },
  { id: "tablet", label: "ট্যাবলেট", icon: FaTabletAlt },
  { id: "mobile", label: "মোবাইল", icon: FaMobileAlt },
];

const AUTOPLAY_MS = 6000;

function ctaSource(slide, textField, hrefField) {
  const custom =
    (slide?.[textField] ?? "").trim() || (slide?.[hrefField] ?? "").trim();
  return custom ? "কাস্টম" : "ডিফল্ট";
}

export default function HeroLivePreview({ slides, shared }) {
  const [isOpen, setIsOpen] = useState(true);
  const [viewport, setViewport] = useState("desktop");
  const [selectedId, setSelectedId] = useState(null);
  const [playing, setPlaying] = useState(false);

  const activeSlides = useMemo(() => slides.filter((slide) => slide.isActive), [slides]);
  const inactiveCount = slides.length - activeSlides.length;

  // Selecting by id keeps the preview pinned to the same slide across reorders
  // and optimistic cache updates; falling back to the first slide covers
  // deletion and deactivation of the selected one.
  const selectedIndex = Math.max(
    0,
    activeSlides.findIndex((slide) => slide.id === selectedId)
  );
  const current = activeSlides[selectedIndex] ?? null;
  const cta = current ? effectiveCta(current, shared) : null;

  const goTo = useCallback(
    (nextIndex) => {
      if (activeSlides.length === 0) return;
      const wrapped = (nextIndex + activeSlides.length) % activeSlides.length;
      setSelectedId(activeSlides[wrapped].id);
    },
    [activeSlides]
  );

  useEffect(() => {
    if (!playing || activeSlides.length < 2) return undefined;
    const timer = window.setInterval(() => {
      setSelectedId((previous) => {
        const index = activeSlides.findIndex((slide) => slide.id === previous);
        return activeSlides[(index + 1) % activeSlides.length].id;
      });
    }, AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [playing, activeSlides]);

  const isPlaying = playing && activeSlides.length > 1;

  const onFrameKeyDown = (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goTo(selectedIndex - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      goTo(selectedIndex + 1);
    }
  };

  const viewportLabel = VIEWPORTS.find((item) => item.id === viewport)?.label ?? "ডেস্কটপ";

  return (
    <section className="hero-preview-card" aria-labelledby="hero-preview-title">
      <div className="hp-head">
        <div className="hp-heading">
          <span className="hp-heading-icon" aria-hidden="true">
            <FaEye />
          </span>
          <div>
            <p className="hp-kicker">লাইভ প্রিভিউ</p>
            <h2 id="hero-preview-title">হোমপেজ হিরো প্রিভিউ</h2>
            <p className="hp-sub">
              সক্রিয় স্লাইডগুলো ভিজিটররা যেভাবে দেখবে তার হুবহু প্রিভিউ — ডেস্কটপ, ট্যাবলেট ও
              মোবাইল প্রস্থে যাচাই করুন।
            </p>
          </div>
        </div>

        <div className="hp-head-actions">
          <span className="hp-count">
            <i aria-hidden="true" />
            {bn(activeSlides.length)} টি সক্রিয়
          </span>
          <Link className="hp-open-page" href="/" target="_blank" rel="noreferrer">
            <FaExternalLinkAlt aria-hidden="true" />
            হোমপেজ দেখুন
          </Link>
          <button
            type="button"
            className="hp-collapse"
            aria-expanded={isOpen}
            aria-controls="hero-preview-body"
            onClick={() => setIsOpen((open) => !open)}
          >
            {isOpen ? "প্রিভিউ লুকান" : "প্রিভিউ দেখুন"}
            <FaChevronDown className={isOpen ? "is-open" : ""} aria-hidden="true" />
          </button>
        </div>
      </div>

      {isOpen ? (
        <div className="hp-body" id="hero-preview-body">
          {!current ? (
            <div className="hp-empty">
              <FaImage aria-hidden="true" />
              <strong>কোনো সক্রিয় স্লাইড নেই</strong>
              <p>প্রিভিউ দেখতে নিচের তালিকা থেকে অন্তত একটি স্লাইড সক্রিয় করুন।</p>
            </div>
          ) : (
            <>
              <div className="hp-toolbar">
                <div className="hp-segmented" role="group" aria-label="প্রিভিউ প্রস্থ">
                  {VIEWPORTS.map(({ id, label, icon: ViewportIcon }) => (
                    <button
                      key={id}
                      type="button"
                      className={`hp-segment${viewport === id ? " is-active" : ""}`}
                      aria-pressed={viewport === id}
                      onClick={() => setViewport(id)}
                    >
                      <ViewportIcon aria-hidden="true" />
                      <span>{label}</span>
                    </button>
                  ))}
                </div>

                <div className="hp-toolbar-right">
                  <button
                    type="button"
                    className={`hp-autoplay${isPlaying ? " is-playing" : ""}`}
                    aria-pressed={isPlaying}
                    disabled={activeSlides.length < 2}
                    title={
                      activeSlides.length < 2
                        ? "অটো-প্লে চালাতে অন্তত দুটি সক্রিয় স্লাইড দরকার"
                        : `${bn(AUTOPLAY_MS / 1000)} সেকেন্ড পর পর স্লাইড বদলাবে`
                    }
                    onClick={() => setPlaying((value) => !value)}
                  >
                    {isPlaying ? <FaPause aria-hidden="true" /> : <FaPlay aria-hidden="true" />}
                    {isPlaying ? "অটো-প্লে বন্ধ" : "অটো-প্লে চালান"}
                  </button>
                  <span className="hp-viewport-note">
                    প্রিভিউ প্রস্থ: <strong>{viewportLabel}</strong>
                  </span>
                </div>
              </div>

              <div className="hp-layout">
                <div className="hp-viewport" data-viewport={viewport}>
                  <div className="hp-chrome">
                    <span className="hp-chrome-dots" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                    </span>
                    <span className="hp-chrome-path">sakhapursocial.site / হোমপেজ</span>
                    <span className="hp-chrome-badge">হিরো সেকশন</span>
                  </div>

                  <div className="hp-canvas" tabIndex={0} onKeyDown={onFrameKeyDown}>
                    <HeroSlideStage slide={current} shared={shared} />

                    {activeSlides.length > 1 ? (
                      <>
                        <button
                          type="button"
                          className="hp-nav hp-nav-prev"
                          aria-label="আগের স্লাইড"
                          onClick={() => goTo(selectedIndex - 1)}
                        >
                          <FaChevronLeft aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="hp-nav hp-nav-next"
                          aria-label="পরের স্লাইড"
                          onClick={() => goTo(selectedIndex + 1)}
                        >
                          <FaChevronRight aria-hidden="true" />
                        </button>
                      </>
                    ) : null}
                  </div>

                  <div className="hp-caption">
                    <span className="hp-caption-count">
                      {bn(selectedIndex + 1)} / {bn(activeSlides.length)}
                    </span>
                    <div className="hp-caption-dots" role="group" aria-label="স্লাইড নির্বাচন">
                      {activeSlides.map((slide, index) => (
                        <button
                          key={slide.id}
                          type="button"
                          className={`hp-caption-dot${index === selectedIndex ? " is-current" : ""}`}
                          aria-label={`স্লাইড ${bn(index + 1)}: ${slide.title || slide.eyebrow || "শিরোনামহীন"}`}
                          aria-pressed={index === selectedIndex}
                          onClick={() => setSelectedId(slide.id)}
                        />
                      ))}
                    </div>
                    <span className="hp-caption-hint" aria-live="polite">
                      {isPlaying ? "অটো-প্লে চলছে" : "← → দিয়ে স্লাইড বদলান"}
                    </span>
                  </div>
                </div>

                <aside className="hp-side" aria-label="নির্বাচিত স্লাইড তথ্য">
                  <div className="hp-side-block">
                    <div className="hp-side-topline">
                      <p className="hp-side-label">নির্বাচিত স্লাইড</p>
                      <span className="hp-side-order">#{bn(selectedIndex + 1)}</span>
                    </div>
                    <p className="hp-side-title">
                      {current.title || current.titleEm || "শিরোনামহীন স্লাইড"}
                    </p>
                    <p className="hp-side-meta">{current.eyebrow || "ট্যাগলাইন যোগ করা হয়নি"}</p>
                    <div className="hp-side-badges">
                      <span className="hp-badge hp-badge-live">
                        <i aria-hidden="true" />
                        সক্রিয়
                      </span>
                      <span className="hp-badge">
                        {ctaSource(current, "primaryCtaText", "primaryCtaHref")} CTA
                      </span>
                    </div>
                  </div>

                  <div className="hp-side-block">
                    <p className="hp-side-label">বাটনের অবস্থা</p>
                    <ul className="hp-cta-list">
                      <li>
                        <span>প্রাইমারি</span>
                        <strong>{cta.primaryText}</strong>
                        <em>{cta.primaryHref}</em>
                      </li>
                      <li>
                        <span>সেকেন্ডারি</span>
                        <strong>{cta.secondaryText}</strong>
                        <em>{cta.secondaryHref}</em>
                      </li>
                    </ul>
                    <p className="hp-side-foot">
                      খালি ঘর থাকলে ডিফল্ট CTA সেটিংস থেকে নেওয়া হয়।
                    </p>
                  </div>

                  <div className="hp-side-block">
                    <div className="hp-side-topline">
                      <p className="hp-side-label">স্লাইড বেছে নিন</p>
                      <span className="hp-side-order">{bn(activeSlides.length)}</span>
                    </div>
                    <div className="hp-switcher" role="group" aria-label="সক্রিয় স্লাইড নির্বাচন">
                      {activeSlides.map((slide, index) => (
                        <button
                          key={slide.id}
                          type="button"
                          className={`hp-dot${index === selectedIndex ? " is-current" : ""}`}
                          aria-pressed={index === selectedIndex}
                          aria-label={`স্লাইড ${bn(index + 1)}`}
                          onClick={() => setSelectedId(slide.id)}
                        >
                          <span className="hp-dot-num">{bn(index + 1)}</span>
                          <span className="hp-dot-text">
                            {slide.title || slide.eyebrow || "হিরো স্লাইড"}
                          </span>
                          <FaChevronRight className="hp-dot-arrow" aria-hidden="true" />
                        </button>
                      ))}
                    </div>
                  </div>

                  <p className="hp-side-note">
                    {inactiveCount > 0
                      ? `${bn(inactiveCount)} টি নিষ্ক্রিয় স্লাইড প্রিভিউ ও হোমপেজে দেখানো হচ্ছে না। CTA লিংক এখানে ক্লিকযোগ্য নয়।`
                      : "শুধু সক্রিয় স্লাইড প্রিভিউ ও হোমপেজে দেখানো হয়। CTA লিংক এখানে ক্লিকযোগ্য নয়।"}
                  </p>
                </aside>
              </div>
            </>
          )}
        </div>
      ) : null}
    </section>
  );
}
