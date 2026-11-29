"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams, notFound } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  FaChevronLeft,
  FaChevronRight,
  FaDownload,
  FaTimes,
} from "react-icons/fa";
import { apiFetch } from "@/utils/api";
import { getTimeAgo } from "@/utils/timeAgo";

import { bn } from "@/utils/digits";

const YEAR_LABELS = {
  "1st": "১ম বর্ষ",
  "2nd": "২য় বর্ষ",
  "3rd": "৩য় বর্ষ",
  "4th/final": "৪র্থ বর্ষ",
  "প্রাক্তন": "প্রাক্তন শিক্ষার্থী",
};

function formatDeadline(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("bn-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

async function fetchAssignment({ queryKey }) {
  const [, id] = queryKey;
  const res = await apiFetch(`/api/assignments/${id}`);
  if (!res.success) throw new Error(res.message || "অ্যাসাইনমেন্ট লোড করা যায়নি");
  return res.data;
}

function Lightbox({ images, index, onNavigate, onClose }) {
  const [downloading, setDownloading] = useState(false);
  const src = images[index];

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft" && index > 0) onNavigate(index - 1);
      else if (e.key === "ArrowRight" && index < images.length - 1)
        onNavigate(index + 1);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [index, images.length, onNavigate, onClose]);

  const handleDownload = async () => {
    if (downloading) return;
    setDownloading(true);
    try {
      const res = await fetch(src);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `assignment-image-${index + 1}.jpg`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      window.open(src, "_blank", "noopener,noreferrer");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label="অ্যাসাইনমেন্ট ছবি"
      onClick={onClose}
    >
      <button
        type="button"
        className="lightbox-close"
        aria-label="বন্ধ করুন"
        onClick={onClose}
      >
        <FaTimes aria-hidden="true" />
      </button>

      {index > 0 && (
        <button
          type="button"
          className="lightbox-nav lightbox-prev"
          aria-label="পূর্ববর্তী ছবি"
          onClick={(e) => {
            e.stopPropagation();
            onNavigate(index - 1);
          }}
        >
          <FaChevronLeft aria-hidden="true" />
        </button>
      )}

      {index < images.length - 1 && (
        <button
          type="button"
          className="lightbox-nav lightbox-next"
          aria-label="পরবর্তী ছবি"
          onClick={(e) => {
            e.stopPropagation();
            onNavigate(index + 1);
          }}
        >
          <FaChevronRight aria-hidden="true" />
        </button>
      )}

      <figure className="lightbox-stage" onClick={(e) => e.stopPropagation()}>
        <div className="lightbox-frame">
          <Image
            src={src}
            alt={`অ্যাসাইনমেন্ট ছবি ${bn(index + 1)}`}
            fill
            unoptimized
            sizes="100vw"
            className="lightbox-image"
          />
        </div>
        <figcaption className="lightbox-bar">
          <span className="lightbox-count">
            {bn(index + 1)} / {bn(images.length)}
          </span>
          <button
            type="button"
            className="lightbox-download solid-action"
            onClick={handleDownload}
            disabled={downloading}
          >
            <FaDownload aria-hidden="true" />
            {downloading ? "ডাউনলোড হচ্ছে..." : "ডাউনলোড"}
          </button>
        </figcaption>
      </figure>
    </div>
  );
}

export default function AssignmentDetailPage() {
  const params = useParams();
  const [viewerIndex, setViewerIndex] = useState(null);

  const { data: assign, isPending, isError, error } = useQuery({
    queryKey: ["assignment", params.id],
    queryFn: fetchAssignment,
  });

  if (isError && (error?.status === 404 || error?.message?.includes("404"))) {
    notFound();
  }

  if (isPending) {
    return (
      <div className="detail-page page-width assignment-detail-page">
        <Link href="/assignments" className="back-link">
          ← অ্যাসাইনমেন্টে ফিরে যান
        </Link>
        <div className="assignment-detail-card" aria-busy="true" aria-live="polite">
          <div className="h-4 w-32 animate-pulse rounded bg-gray-200" />
          <div className="mt-4 h-9 w-3/4 animate-pulse rounded bg-gray-200" />
          <div className="mt-3 h-4 w-full animate-pulse rounded bg-gray-100" />
          <div className="mt-2 h-4 w-5/6 animate-pulse rounded bg-gray-100" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="detail-page page-width assignment-detail-page">
        <Link href="/assignments" className="back-link">
          ← অ্যাসাইনমেন্টে ফিরে যান
        </Link>
        <div className="assignment-detail-card">
          <h1>অ্যাসাইনমেন্ট লোড করা যায়নি</h1>
          <p>{error?.message || "সার্ভারে সমস্যা হয়েছে, আবার চেষ্টা করুন।"}</p>
        </div>
      </div>
    );
  }

  const images = Array.isArray(assign.images) ? assign.images : [];
  const instructions = (assign.additionalInstructions || "")
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    <div className="detail-page page-width assignment-detail-page">
      <Link href="/assignments" className="back-link">
        ← অ্যাসাইনমেন্টে ফিরে যান
      </Link>

      <div className="assignment-detail-card">
        <span>
          {YEAR_LABELS[assign.targetYear] ?? assign.targetYear} •{" "}
          {assign.createdBy?.name}
        </span>
        <h1>{assign.title}</h1>
        <p className="blog-lead">{assign.description}</p>

        {images.length > 0 && (
          <section className="assignment-images" aria-labelledby="assignment-images-heading">
            <h2 id="assignment-images-heading">প্রশ্ন ও নির্দেশনা ছবি</h2>
            <div className="assignment-images-grid">
              {images.map((src, i) => (
                <figure key={`${src}-${i}`} className="assignment-image">
                  <button
                    type="button"
                    className="assignment-image-btn"
                    onClick={() => setViewerIndex(i)}
                    aria-label={`${assign.title} — ছবি ${bn(i + 1)} বড় করে দেখুন`}
                  >
                    <Image
                      src={src}
                      alt={`${assign.title} — ছবি ${bn(i + 1)}`}
                      width={1200}
                      height={800}
                      sizes="(max-width: 559px) 100vw, (max-width: 959px) 50vw, 33vw"
                    />
                  </button>
                </figure>
              ))}
            </div>
          </section>
        )}

        {instructions.length > 0 && (
          <section className="assignment-brief" aria-labelledby="assignment-brief-heading">
            <h2 id="assignment-brief-heading">অ্যাসাইনমেন্ট নির্দেশনা</h2>
            <ol>
              {instructions.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ol>
          </section>
        )}

        <div className="submission-row">
          <span>
            <small>জমার শেষ তারিখ</small>
            {formatDeadline(assign.deadline)}
          </span>
          <span>
            <small>অবস্থা</small>
            {assign.status === "expired" ? "মেয়াদোত্তীর্ণ" : "সক্রিয়"}
          </span>
          <span>
            <small>প্রকাশক</small>
            {assign.createdBy?.name} · {getTimeAgo(assign.createdAt)}
          </span>
        </div>
      </div>

      {assign.related?.length > 0 && (
        <section className="related-blogs">
          <h2>সম্পর্কিত অ্যাসাইনমেন্ট</h2>
          <div className="portal-card-grid related-grid">
            {assign.related.map((item) => (
              <article className="dynamic-blog-card" key={item._id}>
                <div className="dynamic-blog-card-body">
                  <span>{YEAR_LABELS[item.targetYear] ?? item.targetYear}</span>
                  <h3>{item.title}</h3>
                  <div className="dynamic-card-footer">
                    <small>{getTimeAgo(item.createdAt)}</small>
                    <Link href={`/assignments/${item._id}`}>
                      দেখুন <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {viewerIndex !== null && (
        <Lightbox
          images={images}
          index={viewerIndex}
          onNavigate={setViewerIndex}
          onClose={() => setViewerIndex(null)}
        />
      )}
    </div>
  );
}
