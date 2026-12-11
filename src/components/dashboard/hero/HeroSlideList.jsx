"use client";

import { useState } from "react";
import {
  FaArrowDown,
  FaArrowUp,
  FaChevronDown,
  FaEdit,
  FaGripVertical,
  FaImage,
  FaTrash,
} from "react-icons/fa";
import { bn } from "@/utils/digits";
import { optimizedImageUrl } from "@/utils/image";

function SlideThumb({ slide }) {
  const [failed, setFailed] = useState(false);
  if (!slide.image || failed) {
    return (
      <div className="hero-thumb hero-thumb-fallback" aria-label="ছবি উপলব্ধ নেই">
        <FaImage aria-hidden="true" />
        <span>ছবি নেই</span>
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className="hero-thumb"
      src={optimizedImageUrl(slide.image, 384, 75)}
      alt={slide.alt || slide.title || "হিরো থাম্বনেইল"}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}

function StatusToggle({ slide, disabled, onToggle }) {
  const active = Boolean(slide.isActive);
  return (
    <button
      type="button"
      className="hero-status-toggle"
      role="switch"
      aria-checked={active}
      aria-label={`${slide.title || "স্লাইড"} ${active ? "নিষ্ক্রিয় করুন" : "সক্রিয় করুন"}`}
      disabled={disabled}
      onClick={() => onToggle(slide)}
    >
      <span className="hero-switch-track" aria-hidden="true">
        <span className="hero-switch-thumb" />
      </span>
      <span className="hero-status-label">{active ? "সক্রিয়" : "নিষ্ক্রিয়"}</span>
    </button>
  );
}

function HeroSlideRow({ slide, index, total, busy, onMove, onToggle, onEdit, onDelete }) {
  const [expanded, setExpanded] = useState(false);
  const hasLongText = (slide.text ?? "").length > 90 || (slide.quote ?? "").length > 70;
  const hasCustomCta = Boolean(
    (slide.primaryCtaText ?? "").trim() ||
      (slide.primaryCtaHref ?? "").trim() ||
      (slide.secondaryCtaText ?? "").trim() ||
      (slide.secondaryCtaHref ?? "").trim()
  );

  return (
    <div className={`hero-row${slide.isActive ? "" : " is-inactive"}`} role="row">
      <div className="hero-cell hero-cell-order" role="cell" data-label="ক্রম">
        <span className="hero-order-number" aria-hidden="true">
          <FaGripVertical />
          {bn(index + 1)}
        </span>
        <span className="hero-order-buttons">
          <button
            type="button"
            className="hero-order-btn"
            aria-label={`${slide.title || "স্লাইড"} উপরে সরান`}
            title="উপরে সরান"
            disabled={index === 0 || busy}
            onClick={() => onMove(index, -1)}
          >
            <FaArrowUp aria-hidden="true" />
          </button>
          <button
            type="button"
            className="hero-order-btn"
            aria-label={`${slide.title || "স্লাইড"} নিচে সরান`}
            title="নিচে সরান"
            disabled={index === total - 1 || busy}
            onClick={() => onMove(index, 1)}
          >
            <FaArrowDown aria-hidden="true" />
          </button>
        </span>
      </div>

      <div className="hero-cell hero-cell-image" role="cell" data-label="ছবি">
        <SlideThumb key={slide.id} slide={slide} />
      </div>

      <div className="hero-cell hero-cell-title" role="cell" data-label="শিরোনাম ও ট্যাগলাইন">
        <div className="hero-title-lines">
          <strong title={slide.title || slide.titleEm}>{slide.title || slide.titleEm || "—"}</strong>
          {slide.titleEm && slide.title ? (
            <em className="hero-title-em" title={slide.titleEm}>{slide.titleEm}</em>
          ) : null}
          {slide.eyebrow ? (
            <span className="hero-tagline">{slide.eyebrow}</span>
          ) : (
            <span className="hero-tagline is-empty">ট্যাগলাইন নেই</span>
          )}
          {hasCustomCta ? <span className="hero-cta-flag">কাস্টম CTA</span> : null}
        </div>
      </div>

      <div className="hero-cell hero-cell-copy" role="cell" data-label="সাবটাইটেল ও কোট">
        <div className={`hero-copy-lines${expanded ? " is-expanded" : ""}`}>
          <p title={slide.text}>{slide.text || "বিবরণ যোগ করা হয়নি।"}</p>
          {slide.quote ? (
            <p className="hero-copy-quote" title={slide.quote}>“{slide.quote}”</p>
          ) : null}
        </div>
        {hasLongText ? (
          <button
            type="button"
            className="hero-expand"
            aria-expanded={expanded}
            onClick={() => setExpanded((value) => !value)}
          >
            {expanded ? "সংক্ষিপ্ত" : "বিস্তারিত"}
            <FaChevronDown className={expanded ? "is-open" : ""} aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <div className="hero-cell hero-cell-status" role="cell" data-label="অবস্থা">
        <StatusToggle slide={slide} disabled={busy} onToggle={onToggle} />
      </div>

      <div className="hero-cell hero-cell-actions" role="cell" data-label="কার্যক্রম">
        <div className="hero-actions">
          <button
            type="button"
            className="hero-action"
            disabled={busy}
            onClick={() => onEdit(slide)}
          >
            <FaEdit aria-hidden="true" />
            <span>সম্পাদনা</span>
          </button>
          <button
            type="button"
            className="hero-action is-danger"
            disabled={busy}
            onClick={() => onDelete(slide)}
          >
            <FaTrash aria-hidden="true" />
            <span>মুছুন</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default function HeroSlideList({
  slides,
  busy,
  onMove,
  onToggle,
  onEdit,
  onDelete,
}) {
  return (
    <div className="hero-list" role="table" aria-label="হিরো আইটেম তালিকা">
      <div className="hero-list-head" role="row">
        <span role="columnheader">ক্রম</span>
        <span role="columnheader">ছবি</span>
        <span role="columnheader">শিরোনাম ও ট্যাগলাইন</span>
        <span role="columnheader">সাবটাইটেল ও কোট</span>
        <span role="columnheader">অবস্থা</span>
        <span role="columnheader" className="hero-head-actions">কার্যক্রম</span>
      </div>
      {slides.map((slide, index) => (
        <HeroSlideRow
          key={slide.id}
          slide={slide}
          index={index}
          total={slides.length}
          busy={busy}
          onMove={onMove}
          onToggle={onToggle}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
