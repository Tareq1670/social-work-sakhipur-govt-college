"use client";

// Presentational building blocks for /department-info.
//
// The page is a long landing-style scroll, not a tabbed app: every section is a
// server-rendered block stacked in one flow, exactly like the landing page's
// sections. Nothing here filters, paginates or hides content behind controls —
// interactivity is limited to the gallery lightbox, CSS-only `<details>`
// accordions and anchor links.
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@heroui/react";
import {
  FaQuoteLeft,
  FaMapMarkerAlt,
  FaClock,
  FaExternalLinkAlt,
  FaChevronDown,
  FaChevronLeft,
  FaChevronRight,
  FaFileAlt,
  FaCalendarAlt,
  FaNewspaper,
  FaTimes,
  FaPlay,
  FaExpand,
  FaImages,
} from "react-icons/fa";
import { apiFetch } from "@/utils/api";
import { optimizedImageUrl } from "@/utils/image";
import { bn } from "@/utils/digits";

// Only http(s) links become real anchors; a stored `javascript:` (or anything a
// future field might slip in) degrades to plain text.
export function safeHref(url) {
  return typeof url === "string" && /^https?:\/\//i.test(url) ? url : null;
}

// Google Maps only accepts a `google.com/maps/embed` URL in an iframe; anything
// else (a share link, a `javascript:` payload) is refused.
export function safeMapEmbed(url) {
  try {
    const parsed = new URL(url);
    const isGoogle = /(^|\.)google\.[a-z.]+$/i.test(parsed.hostname);
    return isGoogle && parsed.pathname.startsWith("/maps/embed") ? parsed.href : null;
  } catch {
    return null;
  }
}

export const initials = (name) => (name ?? "?").trim().charAt(0) || "?";

// A gallery/cover image that degrades to a soft placeholder instead of the
// browser's broken-image glyph. Every image on the page goes through here, so a
// half-finished admin upload (or an empty URL) can never render as a torn icon —
// which is what made the page look broken before.
export function Photo({
  src,
  alt = "",
  size = 640,
  className = "",
  icon: FallbackIcon,
  fallbackLabel,
  eager = false,
}) {
  const [broken, setBroken] = useState(false);
  const url = src ? optimizedImageUrl(src, size) : null;

  if (!url || broken) {
    if (!FallbackIcon && !fallbackLabel) return null;
    return (
      <span className={`dept-photo-fallback ${className}`.trim()} aria-hidden="true">
        {FallbackIcon ? <FallbackIcon /> : <span>{fallbackLabel}</span>}
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url}
      alt={alt}
      className={className}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onError={() => setBroken(true)}
    />
  );
}

// Avatar slot: the photo when there is one, otherwise the person's initial. The
// initial is the fallback here (not a torn icon), so an empty avatar still reads
// as a deliberate design choice rather than missing data.
export function Avatar({ src, name, size = 128, className = "" }) {
  const url = src ? optimizedImageUrl(src, size) : null;
  if (url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={url} alt={name || ""} className={className} loading="lazy" decoding="async" />
    );
  }
  return (
    <span className={`${className} dept-avatar-fallback`} aria-hidden="true">
      {initials(name)}
    </span>
  );
}

// A titled paragraph block. Renders nothing when the field is empty, so the
// page degrades to a shorter version instead of a heading over whitespace.
export function TextBlock({ icon, title, text, id, className = "" }) {
  if (!text) return null;
  return (
    <section id={id} className={`dept-block ${className}`.trim()}>
      <h3 className="dept-block-title">
        {icon}
        {title}
      </h3>
      <p className="dept-prose">{text}</p>
    </section>
  );
}

// Landing-style section heading: gold-dashed eyebrow, large green title, muted
// intro paragraph. Mirrors `components/home/SectionHeading` so a section on
// this page reads exactly like a landing section.
export function SectionHeading({ eyebrow, title, text, icon, lead }) {
  return (
    <div className="dept-section-heading">
      {eyebrow && (
        <span className="dept-eyebrow-line">
          {icon}
          {eyebrow}
        </span>
      )}
      <h2>{title}</h2>
      {text && <p>{text}</p>}
      {lead && <p className="dept-section-lead">{lead}</p>}
    </div>
  );
}

export function MessageCard({ message, fallbackRole }) {
  if (!message?.message) return null;
  return (
    <figure className="dept-message">
      <FaQuoteLeft className="dept-message-quote" aria-hidden="true" />
      <blockquote className="dept-prose">{message.message}</blockquote>
      <figcaption className="dept-message-author">
        <Avatar
          src={message.avatar}
          name={message.name || fallbackRole}
          className="dept-message-avatar"
        />
        <span>
          <strong>{message.name || fallbackRole}</strong>
          {message.designation && <small>{message.designation}</small>}
        </span>
      </figcaption>
    </figure>
  );
}

// Vision + Mission (or any two shorter blocks) side by side.
export function TwoUp({ blocks }) {
  const visible = blocks.filter((block) => block.text);
  if (visible.length === 0) return null;
  return (
    <div className="dept-two-up">
      {visible.map((block) => (
        <article className="dept-pillar" key={block.title}>
          {block.icon && <span className="dept-pillar-icon">{block.icon}</span>}
          <h3 className="dept-pillar-title">{block.title}</h3>
          <p className="dept-prose">{block.text}</p>
        </article>
      ))}
    </div>
  );
}

// Generic "title + description (+ optional image)" card grid. Used for
// programs, facilities, clubs and staff profiles. Renders its own
// heading so a caller never has to invent a text body just to get a title.
// Any card with an image becomes a photo card (landing "activity card" shape).
export function CardGrid({ items, title, icon, eyebrow, className = "", renderMeta, emptyHint }) {
  if (!items?.length) {
    if (!emptyHint) return null;
    return (
      <section className="dept-block">
        {title && (
          <h3 className="dept-block-title">
            {icon}
            {title}
          </h3>
        )}
        <p className="dept-prose dept-muted">{emptyHint}</p>
      </section>
    );
  }

  return (
    <section className="dept-block">
      {title && (
        <h3 className="dept-block-title">
          {icon}
          {title}
        </h3>
      )}
      {eyebrow && <p className="dept-block-eyebrow">{eyebrow}</p>}
      <div className={`dept-card-grid ${className}`.trim()}>
        {items.map((item, index) => {
          const hasImage = Boolean(item.image || item.avatar);
          return (
            <article
              className={`dept-info-card${hasImage ? " dept-info-card-photo" : ""}`}
              key={`${item.title || item.name}-${index}`}
            >
              {hasImage && (
                <div className="dept-info-card-media">
                  <Photo
                    src={item.image || item.avatar}
                    alt={item.title || item.name || ""}
                    size={640}
                    icon={FaExpand}
                  />
                </div>
              )}
              <div className="dept-info-card-body">
                <h4 className="dept-info-card-title">{item.title || item.name}</h4>
                {renderMeta?.(item)}
                {(item.description || item.message) && (
                  <p className="dept-prose">{item.description || item.message}</p>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

// CSS-only accordion (native `<details>`), so it works even before hydration.
// Two columns on wide screens, one on phones — no "show more" button anywhere.
export function FaqList({ items, emptyHint }) {
  if (!items?.length) {
    if (!emptyHint) return null;
    return <p className="dept-prose dept-muted">{emptyHint}</p>;
  }

  // Preserve the author's order while grouping by their `group` label.
  const groups = [];
  for (const item of items) {
    const name = item.group?.trim() || "সাধারণ";
    let bucket = groups.find((entry) => entry.name === name);
    if (!bucket) {
      bucket = { name, items: [] };
      groups.push(bucket);
    }
    bucket.items.push(item);
  }

  return (
    <div className="dept-faq">
      {groups.map((group) => (
        <div className="dept-faq-group" key={group.name}>
          <h4 className="dept-faq-group-title">{group.name}</h4>
          {group.items.map((item, index) => (
            <details className="dept-faq-item" key={`${item.question}-${index}`}>
              <summary>
                <span>{item.question}</span>
                <FaChevronDown className="dept-faq-caret" aria-hidden="true" />
              </summary>
              <p className="dept-prose">{item.answer}</p>
            </details>
          ))}
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Gallery: mosaic grid + full lightbox modal.
//
// The grid is a CSS-grid mosaic rather than a column masonry: the first tile
// claims a 2×2 feature slot, then the rest flow into a fixed gap, so the block
// always has a deliberate, magazine-like rhythm instead of a ragged bottom
// edge. Every tile keeps a stable aspect ratio, so nothing shifts as images
// load. The modal is a proper viewer (prev/next, keyboard, focus trap, video
// support) and video tiles open in a 16:9 stage rather than an image frame.
// ---------------------------------------------------------------------------

// Turn a YouTube/Vimeo watch/share URL (or a direct media URL) into something an
// <iframe>/<video> can actually load. Anything it cannot recognise opens as an
// image, which is the safe default for an admin-uploaded still.
function toEmbed(url) {
  if (typeof url !== "string" || !url) return null;
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "");
    if (host === "youtu.be") {
      return { kind: "iframe", src: `https://www.youtube.com/embed${parsed.pathname}` };
    }
    if (host.endsWith("youtube.com")) {
      const id = parsed.searchParams.get("v");
      if (id) return { kind: "iframe", src: `https://www.youtube.com/embed/${id}` };
      if (parsed.pathname.startsWith("/embed/")) return { kind: "iframe", src: parsed.href };
    }
    if (host.endsWith("vimeo.com")) {
      const id = parsed.pathname.split("/").filter(Boolean)[0];
      if (id && /^\d+$/.test(id)) return { kind: "iframe", src: `https://player.vimeo.com/video/${id}` };
    }
    if (/\.(mp4|webm|ogg|mov)$/i.test(parsed.pathname)) {
      return { kind: "video", src: parsed.href };
    }
  } catch {
    return null;
  }
  return null;
}

export function GalleryGrid({ items, emptyHint }) {
  // Keep only rows that can actually render, so an admin's half-finished upload
  // never leaves an empty frame (or an index that points at nothing).
  const photos = useMemo(
    () =>
      (items ?? [])
        .map((item, index) => ({ ...item, _key: `${item.url}-${index}` }))
        .filter((item) => safeHref(item.url)),
    [items]
  );

  const [openIndex, setOpenIndex] = useState(-1);
  const [broken, setBroken] = useState(() => new Set());
  const closeRef = useRef(null);
  const lastFocused = useRef(null);

  const open = openIndex >= 0;
  const current = open ? photos[openIndex] : null;

  const close = useCallback(() => setOpenIndex(-1), []);
  const step = useCallback(
    (delta) => {
      setOpenIndex((prev) => {
        if (prev < 0) return prev;
        return (prev + delta + photos.length) % photos.length;
      });
    },
    [photos.length]
  );

  // Escape closes, arrows navigate. Registered only while the modal is open.
  useEffect(() => {
    if (!open) return;
    const onKey = (event) => {
      if (event.key === "Escape") close();
      else if (event.key === "ArrowRight") step(1);
      else if (event.key === "ArrowLeft") step(-1);
      else if (event.key === "Tab") {
        // Simple focus trap: the modal only exposes a handful of controls, and
        // cycling between the first and last keeps focus inside the dialog.
        const nodes = closeRef.current?.parentElement?.querySelectorAll("button, a, iframe");
        if (!nodes?.length) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open, close, step]);

  if (photos.length === 0) {
    return emptyHint ? <p className="dept-prose dept-muted">{emptyHint}</p> : null;
  }

  const embed = current?.type === "video" ? toEmbed(current.url) : null;

  return (
    <div className="dept-gallery">
      <div className="dept-gallery-bar">
        <span className="dept-gallery-count">
          <FaImages aria-hidden="true" />
          {bn(photos.length)} টি ছবি ও ভিডিও
        </span>
        <span className="dept-gallery-hint">ছবিতে ক্লিক করে বড় করে দেখুন</span>
      </div>

      <div className="dept-mosaic">
        {photos.map((item, index) => {
          const isVideo = item.type === "video";
          const isBroken = broken.has(item._key);
          return (
            <figure
              className={`dept-mosaic-item${index === 0 ? " is-feature" : ""}`}
              key={item._key}
            >
              <button
                type="button"
                className="dept-mosaic-btn"
                onClick={() => {
                  lastFocused.current = document.activeElement;
                  setOpenIndex(index);
                }}
                aria-label={item.caption ? `${item.caption} — বড় করে দেখুন` : "বড় করে দেখুন"}
              >
                {!isVideo && !isBroken ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={optimizedImageUrl(item.url, index === 0 ? 1280 : 828)}
                    alt={item.caption || "বিভাগীয় গ্যালারি"}
                    loading={index < 3 ? "eager" : "lazy"}
                    decoding="async"
                    onError={() => setBroken((prev) => new Set(prev).add(item._key))}
                  />
                ) : (
                  <span className={`dept-mosaic-placeholder${isVideo ? " is-video" : ""}`}>
                    {isVideo ? <FaPlay aria-hidden="true" /> : <FaFileAlt aria-hidden="true" />}
                  </span>
                )}

                <span className="dept-mosaic-veil" aria-hidden="true" />
                <span className="dept-mosaic-tools" aria-hidden="true">
                  <FaExpand />
                </span>
                {isVideo && (
                  <span className="dept-mosaic-play" aria-hidden="true">
                    <FaPlay />
                  </span>
                )}
                {item.caption && (
                  <span className="dept-mosaic-caption">{item.caption}</span>
                )}
              </button>
            </figure>
          );
        })}
      </div>

      {open && (
        <div
          className="dept-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={current.caption || "গ্যালারি ছবি"}
          onClick={(event) => {
            if (event.target === event.currentTarget) close();
          }}
        >
          <button
            type="button"
            ref={closeRef}
            className="dept-lightbox-btn dept-lightbox-close"
            onClick={() => {
              close();
              lastFocused.current?.focus?.();
            }}
            aria-label="বন্ধ করুন"
          >
            <FaTimes />
          </button>

          {photos.length > 1 && (
            <>
              <button
                type="button"
                className="dept-lightbox-btn dept-lightbox-prev"
                onClick={() => step(-1)}
                aria-label="আগের ছবি"
              >
                <FaChevronLeft />
              </button>
              <button
                type="button"
                className="dept-lightbox-btn dept-lightbox-next"
                onClick={() => step(1)}
                aria-label="পরের ছবি"
              >
                <FaChevronRight />
              </button>
            </>
          )}

          <div className="dept-lightbox-stage">
            {embed?.kind === "iframe" ? (
              <iframe
                className="dept-lightbox-frame"
                src={embed.src}
                title={current.caption || "ভিডিও"}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : embed?.kind === "video" ? (
              <video className="dept-lightbox-frame" src={embed.src} controls autoPlay />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                className="dept-lightbox-img"
                src={optimizedImageUrl(current.url, 1920)}
                alt={current.caption || "বিভাগীয় গ্যালারি"}
              />
            )}
          </div>

          <div className="dept-lightbox-bar">
            <p className="dept-lightbox-caption">{current.caption || "বিভাগীয় গ্যালারি"}</p>
            <span className="dept-lightbox-count">
              {bn(openIndex + 1)} / {bn(photos.length)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

export function TestimonialList({ items, emptyHint }) {
  if (!items?.length) {
    return emptyHint ? <p className="dept-prose dept-muted">{emptyHint}</p> : null;
  }
  return (
    <div className="dept-testimonials">
      {items.map((item, index) => (
        <figure className="dept-testimonial" key={`${item.name}-${index}`}>
          <FaQuoteLeft className="dept-testimonial-quote" aria-hidden="true" />
          <blockquote className="dept-prose">{item.message}</blockquote>
          <figcaption className="dept-testimonial-author">
            <Avatar src={item.avatar} name={item.name} size={128} className="dept-testimonial-avatar" />
            <span>
              <strong>{item.name}</strong>
              {item.batch && <small>{item.batch}</small>}
            </span>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

// Manual counters only. The live "মোট শিক্ষার্থী" figure is prepended by the
// page from the public stats endpoint, so an admin never has to keep it in sync.
export function StatStrip({ items }) {
  if (!items?.length) return null;
  return (
    <div className="dept-stats">
      {items.map((item, index) => (
        <div className="dept-stat" key={`${item.label}-${index}`}>
          <strong>{item.value}</strong>
          <span>{item.label}</span>
        </div>
      ))}
    </div>
  );
}

// Contact details rendered as landing-style cards rather than a run-on row.
export function ContactCards({ info }) {
  const cards = [];
  if (info?.departmentBuilding || info?.departmentRoom) {
    cards.push({
      key: "room",
      icon: <FaMapMarkerAlt aria-hidden="true" />,
      label: "বিভাগীয় ভবন",
      value: [info.departmentBuilding, info.departmentRoom].filter(Boolean).join(", "),
    });
  }
  if (info?.officeHours) {
    cards.push({
      key: "hours",
      icon: <FaClock aria-hidden="true" />,
      label: "অফিস সময়",
      value: info.officeHours,
    });
  }
  if (info?.contactAddress) {
    cards.push({
      key: "address",
      icon: <FaMapMarkerAlt aria-hidden="true" />,
      label: "ঠিকানা",
      value: info.contactAddress,
    });
  }
  if (cards.length === 0) return null;

  return (
    <div className="dept-contact-cards">
      {cards.map((card) => (
        <div className="dept-contact-card" key={card.key}>
          <span className="dept-contact-icon">{card.icon}</span>
          <span className="dept-contact-copy">
            <small>{card.label}</small>
            {card.href ? <a href={card.href}>{card.value}</a> : <strong>{card.value}</strong>}
          </span>
        </div>
      ))}
    </div>
  );
}

export function ContactRows({ info }) {
  const rows = [];
  if (info?.departmentBuilding || info?.departmentRoom) {
    rows.push(
      <span key="room">
        <FaMapMarkerAlt aria-hidden="true" />
        {[info.departmentBuilding, info.departmentRoom].filter(Boolean).join(", ")}
      </span>
    );
  }
  if (info?.officeHours) {
    rows.push(
      <span key="hours">
        <FaClock aria-hidden="true" /> {info.officeHours}
      </span>
    );
  }
  if (info?.contactAddress) {
    rows.push(
      <span key="address">
        <FaMapMarkerAlt aria-hidden="true" /> {info.contactAddress}
      </span>
    );
  }
  if (rows.length === 0) return null;
  return <div className="dept-contact-grid">{rows}</div>;
}

// Social / external link list (rendered as chips, not a stacked list, so it
// reads as part of the section rather than another panel).
export function LinkList({ items }) {
  const links = (items ?? []).filter((item) => item.value);
  if (links.length === 0) return null;
  return (
    <ul className="dept-links">
      {links.map((item, index) => {
        const href = safeHref(item.value);
        const label = item.name || item.value;
        return (
          <li key={`${item.value}-${index}`}>
            {href ? (
              <a href={href} target="_blank" rel="noreferrer noopener">
                {label}
                <FaExternalLinkAlt aria-hidden="true" />
              </a>
            ) : (
              <span>{label}</span>
            )}
            {item.designation && <small>{item.designation}</small>}
          </li>
        );
      })}
    </ul>
  );
}

// ---------------------------------------------------------------------------
// Live notice board — the only network read in the sections. It owns its own
// query so a slow notices endpoint cannot hold up the rest of the page.
// ---------------------------------------------------------------------------
const NOTICE_LIMIT = 5;

async function fetchNotices() {
  const res = await apiFetch(`/api/notices?limit=${NOTICE_LIMIT}`);
  if (!res.success) throw new Error(res.message || "নোটিশ লোড করা যায়নি");
  return res;
}

export function NoticeBoard({ title, note }) {
  const { data, isPending, isError } = useQuery({
    queryKey: ["notices", "dept-board"],
    queryFn: fetchNotices,
  });

  const notices = data?.data ?? [];

  return (
    <div className="dept-notice-board">
      <div className="dept-notice-head">
        <h3 className="dept-block-title">
          <FaNewspaper aria-hidden="true" />
          {title || "সাম্প্রতিক নোটিশ"}
        </h3>
        <Link className="dept-notice-all" href="/notices">
          সব নোটিশ
        </Link>
      </div>

      {note && <p className="dept-prose dept-notice-note">{note}</p>}

      {isPending ? (
        <div className="space-y-3 py-2" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex items-start gap-3">
              <Skeleton className="mt-1 h-4 w-4 shrink-0 rounded" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-full rounded" />
                <Skeleton className="h-3 w-2/5 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : isError ? (
        <p className="dept-prose dept-muted">নোটিশ তালিকা এখন দেখানো যাচ্ছে না।</p>
      ) : notices.length === 0 ? (
        <p className="dept-prose dept-muted">এখন কোনো নোটিশ নেই।</p>
      ) : (
        <ul className="dept-notice-list">
          {notices.map((notice) => (
            <li key={notice._id}>
              <Link href={`/notices/${notice._id}`}>
                <FaFileAlt aria-hidden="true" />
                <span>
                  <strong>{notice.title}</strong>
                  <small>
                    <FaCalendarAlt aria-hidden="true" />
                    {formatDate(notice.publishDate || notice.createdAt)}
                    {notice.category && ` · ${notice.category}`}
                  </small>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// Bengali month names — `Intl` in a client bundle would otherwise pull in the
// full Bengali locale data for one short date.
const BN_MONTHS = [
  "জানুয়ারি",
  "ফেব্রুয়ারি",
  "মার্চ",
  "এপ্রিল",
  "মে",
  "জুন",
  "জুলাই",
  "আগস্ট",
  "সেপ্টেম্বর",
  "অক্টোবর",
  "নভেম্বর",
  "ডিসেম্বর",
];

export function formatDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return `${bn(date.getDate())} ${BN_MONTHS[date.getMonth()]}, ${bn(date.getFullYear())}`;
}
