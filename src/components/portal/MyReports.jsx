"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetchAuthed } from "@/utils/api";
import { ROLE_LABELS_BN } from "@/utils/constants";
import { bn } from "@/utils/digits";
import { Skeleton } from "@heroui/react";

function formatDate(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("bn-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

async function fetchMyReports() {
  const res = await apiFetchAuthed("/api/reports/mine");
  if (!res.success) throw new Error(res.message || "রিপোর্ট লোড করা যায়নি");
  // Derive the remaining-days countdown here (outside render) so the component
  // stays pure — `Date.now()` is not allowed during render.
  const now = Date.now();
  return (res.data ?? []).map((report) => ({
    ...report,
    daysLeft: Math.max(
      0,
      Math.ceil((new Date(report.expiresAt).getTime() - now) / 86400000)
    ),
  }));
}

export default function MyReports() {
  const { data, isPending, isError } = useQuery({
    queryKey: ["my-reports"],
    queryFn: fetchMyReports,
    retry: false,
  });

  const reports = data ?? [];

  if (isError || (!isPending && reports.length === 0)) return null;

  return (
    <div className="info-section">
      <h3>সক্রিয় রিপোর্ট</h3>
      {isPending ? (
        <div className="space-y-3" aria-hidden="true">
          {[0, 1].map((i) => (
            <div key={i} className="report-card">
              <div className="report-card-top">
                <Skeleton className="h-5 w-24 rounded-full" />
                <Skeleton className="h-3 w-28 rounded" />
              </div>
              <Skeleton className="h-4 w-full rounded" />
              <Skeleton className="mt-2 h-4 w-5/6 rounded" />
              <div className="report-card-foot mt-3">
                <Skeleton className="h-3 w-36 rounded" />
                <Skeleton className="h-3 w-44 rounded" />
              </div>
            </div>
          ))}
        </div>) : (
        reports.map((report) => {
          return (
            <div key={report._id} className="report-card">
              <div className="report-card-top">
                <span className="badge badge-gold">
                  {ROLE_LABELS_BN[report.reportedBy?.role] ?? report.reportedBy?.role}
                </span>
                <small>{formatDate(report.createdAt)}</small>
              </div>
              <p>{report.message}</p>
              <div className="report-card-foot">
                <span>প্রদানকারী: {report.reportedBy?.name || "—"}</span>
                <span>
                  মেয়াদ শেষ হবে: {formatDate(report.expiresAt)} ({bn(report.daysLeft)} দিন বাকি)
                </span>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
