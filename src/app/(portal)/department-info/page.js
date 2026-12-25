"use client";

// /department-info — বিভাগ পরিচিতি.
//
// This page is a long landing-style scroll: every section renders one after
// another, top to bottom, with no tabs, filters or "show more" controls. It is
// composed the way the landing page composes its sections (alternating cream /
// white / green bands, a shared heading rhythm, photo cards), so it reads as a
// continuation of the home page rather than a separate portal app.
//
// The section order matches the spec: পরিচিতি → শিক্ষকমণ্ডলী → একাডেমিক →
// সুযোগ-সুবিধা → কার্যক্রম → অ্যালুমনাই → গ্যালারি ও মতামত → নোটিশ ও যোগাযোগ →
// প্রশ্নোত্তর.
//
// Each band's body lives in its own component under
// `components/portal/department/` — the dashboard preview renders the very same
// components, so an editor always sees the real thing.
import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import Reveal from "@/components/home/Reveal";
import LoadingSkeleton from "@/components/shared/LoadingSkeleton";
import { apiFetch } from "@/utils/api";
import { bn } from "@/utils/digits";
import {
  DepartmentAcademic,
  DepartmentActivities,
  DepartmentContact,
  DepartmentFacilities,
  DepartmentFaculty,
  DepartmentFaq,
  DepartmentGallery,
  DepartmentHero,
  DepartmentOverview,
} from "@/components/portal/department";
import "@/components/portal/department-info.css";

// One singleton document drives the whole narrative. The faculty grid and the
// notice board own their own queries so a slow one never blocks the page.
async function fetchDepartmentInfo() {
  const res = await apiFetch("/api/department-info");
  if (!res.success) throw new Error(res.message || "বিভাগ পরিচিতি লোড করা যায়নি");
  return res;
}

// Public counters for the stats band. Failing silently is correct here — the
// band is decoration, and an error box for it would be noise.
async function fetchPublicStats() {
  try {
    const res = await apiFetch("/api/stats/public");
    return res?.success ? res.data : null;
  } catch {
    return null;
  }
}

// Every section is wrapped in this band so backgrounds alternate exactly the
// way the landing page alternates them. `id` is the deep-link target.
function Band({ id, tone = "cream", className = "", children, reveal = true }) {
  return (
    <section id={id} className={`dept-band dept-band-${tone} ${className}`.trim()}>
      <div className="dept-band-inner">
        {reveal ? <Reveal y={24}>{children}</Reveal> : children}
      </div>
    </section>
  );
}

// A thin progress rule pinned under the header. It is pure CSS (scroll-driven
// `animation-timeline` where supported, a static rule elsewhere) so it costs no
// React renders while the user scrolls a very long page.
function ScrollProgress() {
  return <span className="dept-scroll-progress" aria-hidden="true" />;
}

export default function DepartmentInfoPage() {
  const { data, isPending, isError, error } = useQuery({
    queryKey: ["department-info"],
    queryFn: fetchDepartmentInfo,
  });

  const { data: publicStats } = useQuery({
    queryKey: ["stats", "public"],
    queryFn: fetchPublicStats,
    staleTime: 60_000,
  });

  const info = data?.data ?? null;

  // The manual counters are admin-authored; the student count is always live,
  // so it leads the band and never needs hand-maintaining.
  const stats = [
    publicStats?.students ? { label: "মোট শিক্ষার্থী", value: bn(publicStats.students) } : null,
    ...(info?.stats ?? []),
  ].filter(Boolean);

  // Deep links like /department-info#faculty must land on the section even
  // though the page is no longer tabbed. The hash arrives either on first load
  // (before the sections exist) or via an in-page jump, so both are handled —
  // and the sticky header would otherwise cover the heading.
  useEffect(() => {
    if (isPending) return;
    const hash = window.location.hash.replace(/^#/, "");
    if (!hash) return;
    const target = document.getElementById(hash);
    if (target) target.scrollIntoView({ block: "start" });
  }, [isPending]);

  return (
    <div className="dept-page">
      <ScrollProgress />

      {/* ------------------------- Hero ------------------------- */}
      <DepartmentHero info={info} />

      {isPending ? (
        <Band>
          <div className="dept-card dept-card-pad">
            <LoadingSkeleton variant="text" count={8} />
          </div>
        </Band>
      ) : isError ? (
        <Band>
          <div className="dept-card dept-card-pad dept-error">
            {error?.message || "বিভাগ পরিচিতি লোড করা যায়নি।"}
          </div>
        </Band>
      ) : (
        <>
          {/* ======================= ১. পরিচিতি ======================= */}
          <Band id="overview" tone="cream" className="dept-band-green-dots">
            <DepartmentOverview info={info} />
          </Band>

          {/* ===================== ২. শিক্ষকমণ্ডলী ===================== */}
          <Band id="faculty" tone="white">
            <DepartmentFaculty info={info} />
          </Band>

          {/* ====================== ৩. একাডেমিক ====================== */}
          <Band id="academic" tone="soft">
            <DepartmentAcademic info={info} />
          </Band>

          {/* ==================== ৪. সুযোগ-সুবিধা ==================== */}
          <Band id="facilities" tone="white">
            <DepartmentFacilities info={info} />
          </Band>

          {/* ===================== ৫. কার্যক্রম ===================== */}
          <Band id="activities" tone="cream" className="dept-band-green-dots">
            <DepartmentActivities info={info} />
          </Band>

          {/* ============== ৬. গ্যালারি ও শিক্ষার্থীদের মতামত ============== */}
          <Band id="gallery" tone="dark" className="dept-band-green-pattern">
            <DepartmentGallery info={info} stats={stats} />
          </Band>

          {/* ================= ৭. নোটিশ ও যোগাযোগ ================= */}
          <Band id="contact" tone="soft">
            <DepartmentContact info={info} />
          </Band>

          {/* ===================== ৮. প্রশ্নোত্তর ===================== */}
          <Band id="faq" tone="white">
            <DepartmentFaq info={info} />
          </Band>
        </>
      )}
    </div>
  );
}
