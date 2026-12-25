"use client";

import { useState } from "react";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@heroui/react";
import { FaGraduationCap } from "react-icons/fa";
import EmptyState from "@/components/shared/EmptyState";
import { apiFetch } from "@/utils/api";

// Static showcase read: the published faculty, in the order the department set
// (featured first, then `order`). No filters, no pagination controls — this is
// a presentation section, not a directory listing.
const LIMIT = 60;

async function fetchFaculty() {
  const res = await apiFetch(`/api/faculty?limit=${LIMIT}`);
  if (!res.success) throw new Error(res.message || "শিক্ষক তালিকা লোড করা যায়নি");
  return res;
}

const initials = (name) => (name ?? "?").trim().charAt(0) || "?";

// The two documented badge values get their own colour, anything else falls
// back to a neutral grey pill instead of guessing.
function statusTone(value) {
  if (/(অবসর|retir)/i.test(value)) return "is-retired";
  if (/(ট্রান্সফার|বদলি|transfer)/i.test(value)) return "is-transferred";
  return "is-neutral";
}

function FacultyAvatar({ src, name }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const showImage = Boolean(src) && failedSrc !== src;

  return (
    <span className="faculty-avatar-frame">
      {showImage ? (
        <Image
          src={src}
          alt={`${name} — সমাজকর্ম বিভাগ, সখিপুর সরকারি কলেজের শিক্ষক-শিক্ষিকা`}
          width={208}
          height={208}
          sizes="112px"
          className="faculty-card-img"
          onError={() => setFailedSrc(src)}
        />
      ) : (
        <span className="faculty-avatar-fallback" aria-hidden="true">
          {initials(name)}
        </span>
      )}
    </span>
  );
}

function FacultyCard({ member }) {
  // The reference card prints one subject line, not a stack of chips: prefer
  // the taught subjects, then specializations. Designation and qualifications
  // are separate lines below the name so they are never lost when a teacher
  // also has subjects.
  const subjects =
    member.subjects?.length > 0
      ? member.subjects
      : (member.specializations ?? []);
  const subjectLine = subjects.length > 0 ? subjects.join(", ") : "";
  const designation = (member.designation ?? "").trim();
  const qualifications = (
    Array.isArray(member.qualifications) ? member.qualifications : []
  ).filter((item) => typeof item === "string" && item.trim());
  const status = member.statusBadge?.trim();

  return (
    <article className="faculty-card">
      <div className="faculty-card-cover">
        <span className="faculty-card-monogram" aria-hidden="true">
          {initials(member.name)}
        </span>
        {member.featured && <span className="faculty-pin">প্রধান</span>}
      </div>

      <FacultyAvatar src={member.avatar} name={member.name} />

      <h3 className="faculty-card-name">{member.name}</h3>

      {designation && (
        <span className="faculty-designation">{designation}</span>
      )}

      {subjectLine && <span className="faculty-subject">{subjectLine}</span>}

      {qualifications.length > 0 && (
        <span
          className="faculty-qualifications"
          title={qualifications.join(", ")}
        >
          <FaGraduationCap aria-hidden="true" />
          <span>{qualifications.join(" · ")}</span>
        </span>
      )}

      {status && (
        <span className={`faculty-status ${statusTone(status)}`}>{status}</span>
      )}
    </article>
  );
}

function FacultyCardSkeleton() {
  return (
    <div className="faculty-card faculty-card-skeleton" aria-hidden="true">
      <Skeleton className="faculty-skeleton-avatar rounded-full" />
      <Skeleton className="faculty-skeleton-line is-title" />
      <Skeleton className="faculty-skeleton-line is-subject" />
      <Skeleton className="faculty-skeleton-line is-quals" />
      <Skeleton className="faculty-skeleton-line is-badge" />
    </div>
  );
}

// The surrounding section owns the heading (and the `#faculty` anchor), so this
// renders the grid only — no nested `<section>`/`id` to collide with the caller.
export default function FacultyDirectory() {
  const { data, isPending, isFetching, isError, error, refetch } = useQuery({
    queryKey: ["faculty", "public-showcase"],
    queryFn: fetchFaculty,
  });

  const faculty = data?.data ?? [];

  return (
    <section className="dept-block" aria-label="শিক্ষক-শিক্ষিকা পরিচিতি">
      {isPending ? (
        <div className="faculty-grid">
          {Array.from({ length: 10 }).map((_, index) => (
            <FacultyCardSkeleton key={index} />
          ))}
        </div>
      ) : isError ? (
        <EmptyState
          icon="⚠️"
          title="শিক্ষক তালিকা লোড করা যায়নি"
          text={error?.message || "সার্ভারে সমস্যা হয়েছে, আবার চেষ্টা করুন।"}
          actionLabel="আবার চেষ্টা করুন"
          onAction={() => refetch()}
        />
      ) : faculty.length === 0 ? (
        <EmptyState
          icon="🎓"
          title="শিক্ষক তথ্য শীঘ্রই যুক্ত করা হবে"
          text="বিভাগের শিক্ষক-শিক্ষিকাদের পরিচিতি খুব শীঘ্রই এখানে প্রকাশ করা হবে।"
        />
      ) : (
        <div className={`faculty-grid${isFetching ? " faculty-grid-fetching" : ""}`}>
          {faculty.map((member) => (
            <FacultyCard key={member._id} member={member} />
          ))}
        </div>
      )}
    </section>
  );
}
