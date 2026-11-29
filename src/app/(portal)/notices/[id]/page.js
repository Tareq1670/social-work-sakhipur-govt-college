"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, notFound } from "next/navigation";
import { Button } from "@heroui/react";
import { useQuery } from "@tanstack/react-query";
import {
  FaArrowLeft,
  FaBullhorn,
  FaCheck,
  FaHome,
  FaLink,
  FaPrint,
} from "react-icons/fa";

import NoticeDetailSkeleton from "@/components/portal/notices/NoticeDetailSkeleton";
import NoticeDocument from "@/components/portal/notices/NoticeDocument";
import EmptyState from "@/components/shared/EmptyState";
import { apiFetch } from "@/utils/api";
import { BANGLA_MONTHS_SHORT } from "@/utils/banglaDate";
import { bn } from "@/utils/digits";
import { noticeDateISO } from "@/utils/notice";

import "./notice-detail.css";

async function fetchNotice(id) {
  const res = await apiFetch(`/api/notices/${id}`);
  if (!res?.success) throw new Error(res?.message || "নোটিশ লোড করা যায়নি");
  return res.data;
}

function relatedDate(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return { day: "--", month: "" };
  return { day: bn(date.getDate()), month: BANGLA_MONTHS_SHORT[date.getMonth()] };
}

const shortExcerpt = (text = "") =>
  text.length > 96 ? `${text.slice(0, 96)}…` : text;

export default function NoticeDetailPage() {
  const params = useParams();
  const noticeId = String(params.id);
  const [copied, setCopied] = useState(false);

  const { data: notice, isPending, isError, error, refetch } = useQuery({
    queryKey: ["notices", noticeId],
    queryFn: () => fetchNotice(noticeId),
    staleTime: 5 * 60 * 1000,
  });

  // Marks the document for print isolation even on engines without :has().
  useEffect(() => {
    document.body.classList.add("print-notice-active");
    return () => document.body.classList.remove("print-notice-active");
  }, []);

  useEffect(() => {
    if (!copied) return undefined;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  // `apiFetch` throws on non-2xx responses, so a missing/invalid id shows up
  // here as an error with a status — not as an empty `data` value.
  if (isError && (error?.status === 404 || error?.status === 400)) notFound();

  const related = notice?.related ?? [];

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
    } catch {
      /* clipboard unavailable — nothing to report */
    }
  };

  return (
    <section className="portal-section page-width ndc-page">
      {isPending ? (
        <NoticeDetailSkeleton />
      ) : isError ? (
        <EmptyState
          icon="⚠️"
          title="নোটিশ লোড করা যায়নি"
          text={error?.message || "সার্ভারে সমস্যা হয়েছে, আবার চেষ্টা করুন।"}
          actionLabel="আবার চেষ্টা করুন"
          onAction={() => refetch()}
        />
      ) : (
        <div className="ndc-layout">
          <div className="ndc-main">
            <div className="ndc-toolbar ndc-no-print">
              <div>
                <nav className="ndc-breadcrumb" aria-label="ব্রেডক্রাম্ব">
                  <Link href="/">
                    <FaHome aria-hidden="true" /> হোম
                  </Link>
                  <span aria-hidden="true">/</span>
                  <Link href="/notices">নোটিশ বোর্ড</Link>
                  <span aria-hidden="true">/</span>
                  <span aria-current="page">বিবরণ</span>
                </nav>
                <Link href="/notices" className="ndc-back">
                  <FaArrowLeft aria-hidden="true" /> সকল নোটিশে ফিরে যান
                </Link>
              </div>
            </div>

            {notice?.important && (
              <p className="ndc-important ndc-no-print">
                <FaBullhorn aria-hidden="true" /> এটি একটি গুরুত্বপূর্ণ নোটিশ।
              </p>
            )}

            <NoticeDocument notice={notice} />

            <div className="ndc-action-bar ndc-no-print">
              <p className="ndc-action-hint">
                অফিশিয়াল নোটিশটি সংরক্ষণ বা শেয়ার করুন
              </p>
              <div className="ndc-actions">
                <Button
                  variant="primary"
                  onPress={() => window.print()}
                  aria-label="এই নোটিশ প্রিন্ট করুন"
                >
                  <span className="inline-flex items-center gap-2">
                    <FaPrint aria-hidden="true" /> প্রিন্ট করুন
                  </span>
                </Button>
                <Button
                  variant="outline"
                  onPress={copyLink}
                  aria-label={copied ? "লিংক ইতিমধ্যে কপি হয়েছে" : "নোটিশের লিংক কপি করুন"}
                >
                  <span className="inline-flex items-center gap-2">
                    {copied ? <FaCheck aria-hidden="true" /> : <FaLink aria-hidden="true" />}
                    {copied ? "লিংক কপি হয়েছে" : "লিংক কপি করুন"}
                  </span>
                </Button>
              </div>
            </div>
          </div>

          <aside className="detail-aside ndc-aside ndc-no-print" aria-labelledby="recent-notices-heading">
            <h2 id="recent-notices-heading" className="aside-title">
              সাম্প্রতিক নোটিশ
            </h2>
            {related.length === 0 ? (
              <p style={{ color: "var(--c-muted)", fontSize: "var(--fs-sm)", marginTop: 12 }}>
                এখনো অন্য কোনো নোটিশ নেই।
              </p>
            ) : (
              <nav className="recent-list" aria-label="সাম্প্রতিক নোটিশ তালিকা">
                {related.map((item) => {
                  const { day, month } = relatedDate(noticeDateISO(item));
                  return (
                    <Link
                      key={item._id}
                      href={`/notices/${item._id}`}
                      className="recent-item"
                    >
                      <time className="recent-date" dateTime={noticeDateISO(item)}>
                        <b>{day}</b>
                        <small>{month}</small>
                      </time>
                      <span className="recent-title">{shortExcerpt(item.title)}</span>
                    </Link>
                  );
                })}
              </nav>
            )}
          </aside>
        </div>
      )}
    </section>
  );
}
