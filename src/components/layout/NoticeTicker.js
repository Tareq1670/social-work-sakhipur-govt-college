"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import Marquee from "react-fast-marquee";
import { apiFetch } from "@/utils/api";
import { usePublicSettings } from "@/hooks/usePublicSettings";

const TICKER_STALE_TIME = 5 * 60 * 1000;

async function fetchTicker() {
  const res = await apiFetch("/api/notices/ticker");
  return res?.data ?? [];
}

export default function NoticeTicker() {
  const { data: portalSettings } = usePublicSettings();
  const tickerEnabled = portalSettings?.noticeTickerEnabled !== false;

  const { data: items = [], isPending } = useQuery({
    queryKey: ["notices", "ticker"],
    queryFn: fetchTicker,
    staleTime: TICKER_STALE_TIME,
    enabled: tickerEnabled,
  });

  if (!tickerEnabled) return null;

  return (
    <div className="site-header">
      <div className="ticker">
        <div className="ticker-label">
          <span className="pulse-dot" /> সর্বশেষ নোটিশ
        </div>

        {isPending ? (
          <div className="ticker-track ticker-skeleton" aria-hidden="true">
            <span className="h-3 w-40 animate-pulse rounded-full bg-white/20" />
            <span className="h-3 w-56 animate-pulse rounded-full bg-white/20" />
            <span className="h-3 w-32 animate-pulse rounded-full bg-white/20" />
          </div>
        ) : items.length > 0 ? (
          <Marquee className="ticker-track" speed={40} autoFill pauseOnHover>
            {items.map((notice) => (
              <Link
                key={notice.id}
                href={notice.slug || `/notices/${notice.id}`}
                title={notice.title}
              >
                {notice.title}
                <span aria-hidden="true">•</span>
              </Link>
            ))}
          </Marquee>
        ) : (
          <Marquee className="ticker-track" speed={40} autoFill pauseOnHover>
            <span className="ticker-empty">সমাজকর্ম বিভাগে স্বাগতম</span>
          </Marquee>
        )}
      </div>
    </div>
  );
}
