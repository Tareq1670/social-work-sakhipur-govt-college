"use client";

import { useState } from "react";
import Icon from "@/components/Icon";
import { optimizedImageUrl } from "@/utils/image";
import { effectiveCta } from "./heroData";

// A pixel-faithful mini replica of components/home/HeroSection.jsx. The landing
// hero lives inside `.site-shell` and its styles are loaded only on `(main)`,
// so the dashboard cannot borrow them directly — this component mirrors the
// same DOM order (image -> overlay -> pattern -> copy -> quote note) and the
// `.hps-*` rules in hero-management.css mirror home.css values 1:1.
//
// One stage is shared by the page-level live preview and the editor modal, so
// what an admin sees while typing is exactly what the preview card renders.

function StageImage({ slide, width }) {
  const [failed, setFailed] = useState(false);

  if (!slide.image || failed) {
    return (
      <div className="hps-image-fallback" aria-hidden="true">
        <span className="hps-fallback-kicker">সখিপুর সরকারি কলেজ</span>
        <strong>{slide.image && failed ? "ছবি লোড হয়নি" : "হিরো ছবি যোগ করুন"}</strong>
        <span className="hps-fallback-hint">১৯২০ × ৮০০ px · JPG, PNG, WEBP</span>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className="hps-image"
      src={optimizedImageUrl(slide.image, width, 75)}
      alt={slide.alt || slide.title || "হিরো প্রিভিউ"}
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}

function StageCta({ text, href, variant }) {
  if (!text) return null;
  return (
    <span
      className={`hps-btn hps-btn-${variant}`}
      title={href ? `লিংক: ${href}` : undefined}
    >
      {text}
      {variant === "primary" ? <Icon name="arrow" size={18} /> : null}
    </span>
  );
}

export default function HeroSlideStage({
  slide,
  shared,
  compact = false,
  placeholder = false,
  imageWidth = 1200,
}) {
  const cta = effectiveCta(slide, shared);
  const hasHeading = Boolean((slide.title ?? "").trim() || (slide.titleEm ?? "").trim());

  return (
    <div className={`hps-stage${compact ? " is-compact" : ""}`}>
      <StageImage key={slide.image} slide={slide} width={imageWidth} />
      <div className="hps-overlay" aria-hidden="true" />
      <div className="hps-pattern" aria-hidden="true" />

      <div className="hps-content">
        <div className="hps-copy">
          {slide.eyebrow ? (
            <div className="hps-kicker">{slide.eyebrow}</div>
          ) : placeholder ? (
            <div className="hps-kicker is-placeholder">ট্যাগলাইন / ব্যাজ</div>
          ) : null}

          {hasHeading ? (
            <h3>
              {slide.title}
              {slide.titleEm ? (
                <>
                  {slide.title ? <br /> : null}
                  <em>{slide.titleEm}</em>
                </>
              ) : null}
            </h3>
          ) : placeholder ? (
            <h3 className="is-placeholder">শিরোনাম এখানে দেখাবে</h3>
          ) : null}

          {slide.text ? (
            <p>{slide.text}</p>
          ) : placeholder ? (
            <p className="is-placeholder">সাবটাইটেল বা বিবরণ এখানে দেখাবে।</p>
          ) : null}

          <div className="hps-actions">
            <StageCta text={cta.primaryText} href={cta.primaryHref} variant="primary" />
            <StageCta text={cta.secondaryText} href={cta.secondaryHref} variant="secondary" />
          </div>
        </div>

        {slide.quote ? (
          <aside className="hps-note">
            <Icon name="quote" size={24} />
            <p>“{slide.quote}”</p>
            <span>{cta.attribution}</span>
          </aside>
        ) : null}
      </div>
    </div>
  );
}
