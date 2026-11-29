"use client";

import { useQuery } from "@tanstack/react-query";
import {
  DEPARTMENT_SECTION_COMPONENTS,
  DepartmentHero,
} from "@/components/portal/department";
import { apiFetch } from "@/utils/api";
import { bn } from "@/utils/digits";
import "@/components/portal/department-info.css";

// The band each section sits in on the public page — the preview repeats the
// tone so the editor reads the same colours the visitor will see.
const SECTION_TONES = {
  overview: { tone: "cream", extra: "dept-band-green-dots" },
  faculty: { tone: "white", extra: "" },
  academic: { tone: "soft", extra: "" },
  facilities: { tone: "white", extra: "" },
  activities: { tone: "cream", extra: "dept-band-green-dots" },
  gallery: { tone: "dark", extra: "dept-band-green-pattern" },
  contact: { tone: "soft", extra: "" },
  faq: { tone: "white", extra: "" },
};

async function fetchPublicStats() {
  try {
    const res = await apiFetch("/api/stats/public");
    return res?.success ? res.data : null;
  } catch {
    return null;
  }
}

function usePublicStats(enabled) {
  const { data } = useQuery({
    queryKey: ["stats", "public"],
    queryFn: fetchPublicStats,
    staleTime: 60_000,
    enabled,
  });
  return data;
}

export default function LivePreview({ sectionId, info }) {
  const Section = DEPARTMENT_SECTION_COMPONENTS[sectionId];
  const { tone, extra } = SECTION_TONES[sectionId] ?? SECTION_TONES.overview;
  const publicStats = usePublicStats(sectionId === "gallery");

  if (!Section) return null;

  const counters =
    sectionId === "gallery"
      ? [
          publicStats?.students
            ? { label: "মোট শিক্ষার্থী", value: bn(publicStats.students) }
            : null,
          ...(info?.stats ?? []),
        ].filter(Boolean)
      : undefined;

  return (
    <div className="dpi-preview-public">
      {sectionId === "overview" ? <DepartmentHero info={info} /> : null}

      <section className={`dept-band dept-band-${tone} ${extra}`.trim()}>
        <div className="dept-band-inner">
          <Section info={info} stats={counters} />
        </div>
      </section>
    </div>
  );
}
