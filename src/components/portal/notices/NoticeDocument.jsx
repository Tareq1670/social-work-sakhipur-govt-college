import { FaCheckCircle, FaDownload } from "react-icons/fa";

import { ROLE_LABELS_BN } from "@/utils/constants";
import { bn } from "@/utils/digits";
import { optimizedImageUrl } from "@/utils/image";
import {
  noticeAttachments,
  noticeDateISO,
  noticeFullDate,
  noticeReference,
} from "@/utils/notice";

/**
 * The official notice sheet — the full-page counterpart of the notice board's
 * `.ntc-detail-card` preview. It reuses that component's institutional layout
 * exactly (centred letterhead, memo/date strip, prose, seal and signature) so a
 * reader moving from the board to /notices/[id] sees the same document, only
 * larger. The published date appears once, in the letterhead strip.
 *
 * Everything meant for paper lives inside this single <article>. The print
 * rules in notice-detail.css isolate #notice-print-area so surrounding chrome
 * never reaches the printed page.
 */
export default function NoticeDocument({ notice }) {
  const issuedAt = noticeDateISO(notice);
  const issuedLabel = noticeFullDate(issuedAt);
  const attachments = noticeAttachments(notice);
  const paragraphs = String(notice?.description ?? "")
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
  const publisher = notice?.publishedBy?.name ?? "সমাজকর্ম বিভাগ";
  const publisherRole =
    ROLE_LABELS_BN[notice?.publishedBy?.role] ?? "বিভাগীয় অফিস";

  return (
    <article
      id="notice-print-area"
      className="ndc-sheet"
      aria-label="অফিশিয়াল নোটিশ"
    >
      <span className="ndc-watermark" aria-hidden="true">
        <FaCheckCircle />
      </span>

      <header className="ndc-letterhead">
        <span className="ndc-government">গণপ্রজাতন্ত্রী বাংলাদেশ সরকার</span>
        <h2 className="ndc-department">সমাজকর্ম বিভাগ — সখিপুর সরকারি কলেজ</h2>
        <p className="ndc-college">
          সখিপুর, টাঙ্গাইল | জাতীয় বিশ্ববিদ্যালয় কোড: ৫৩১০
        </p>
        <div className="ndc-letterhead-meta">
          <span>
            স্মারক নং:{" "}
            <code className="ndc-reference">{noticeReference(notice)}</code>
          </span>
          <span className="ndc-letterhead-date">
            তারিখ: <time dateTime={issuedAt || undefined}>{issuedLabel}</time>
          </span>
        </div>
      </header>

      <div className="ndc-detail-body">
        <h1 className="ndc-title">{notice?.title}</h1>

        <div className="ndc-prose">
          {paragraphs.length > 0 ? (
            paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))
          ) : (
            <p>—</p>
          )}
        </div>

        {attachments.length > 0 && (
          <section className="ndc-attachments" aria-labelledby="ndc-attachments-title">
            <h2 className="ndc-section-title" id="ndc-attachments-title">
              সংযুক্তি ({bn(attachments.length)})
            </h2>
            <div className="ndc-detail-media">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={optimizedImageUrl(attachments[0], 960)}
                alt={`${notice?.title ?? "নোটিশ"} — সংযুক্ত ছবি`}
                loading="lazy"
                decoding="async"
              />
              {attachments.length > 1 && (
                <span className="ndc-media-count">
                  +{bn(attachments.length - 1)}টি ছবি
                </span>
              )}
            </div>
            {attachments.length > 1 && (
              <ul className="ndc-attachment-list">
                {attachments.slice(1).map((src, index) => (
                  <li key={`${src}-${index}`} className="ndc-attachment">
                    <figure className="ndc-figure">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={optimizedImageUrl(src, 640)}
                        alt={`${notice?.title ?? "নোটিশ"} — সংযুক্তি ${bn(
                          index + 2
                        )}`}
                        loading="lazy"
                        decoding="async"
                      />
                      <figcaption>
                        <span>সংযুক্তি {bn(index + 2)}</span>
                        <a
                          className="ndc-download"
                          href={src}
                          target="_blank"
                          rel="noopener noreferrer"
                          download
                          aria-label={`সংযুক্তি ${bn(index + 2)} ডাউনলোড করুন`}
                        >
                          <FaDownload aria-hidden="true" /> ডাউনলোড
                        </a>
                      </figcaption>
                    </figure>
                  </li>
                ))}
              </ul>
            )}
            <a
              className="ndc-primary-download"
              href={attachments[0]}
              target="_blank"
              rel="noopener noreferrer"
              download
            >
              <FaDownload aria-hidden="true" /> প্রথম সংযুক্তি ডাউনলোড করুন
            </a>
          </section>
        )}

        <footer className="ndc-sign">
          <span className="ndc-stamp" aria-hidden="true">
            <b>OFFICIAL SEAL</b>
            <span>সমাজকর্ম বিভাগ</span>
            <span>সখিপুর কলেজ</span>
          </span>
          <div className="ndc-sign-copy">
            <p className="ndc-sign-name">{publisher}</p>
            <p className="ndc-sign-role">
              {publisherRole} · সমাজকর্ম বিভাগ
            </p>
            <p className="ndc-sign-role">সখিপুর সরকারি কলেজ</p>
          </div>
        </footer>
      </div>
    </article>
  );
}
