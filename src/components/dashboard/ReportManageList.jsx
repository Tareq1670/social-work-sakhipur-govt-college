"use client";

import { Suspense, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { FaSearch, FaTrash, FaFlag } from "react-icons/fa";
import { Pagination } from "@heroui/react";
import { apiFetchAuthed } from "@/utils/api";
import { authClient } from "@/lib/auth-client";
import { ROLE_LABELS } from "@/utils/constants";
import { bn } from "@/utils/digits";
import LoadingSkeleton from "@/components/shared/LoadingSkeleton";
import { useUrlListState } from "@/hooks/useUrlListState";
import ConfirmDialog from "@/components/shared/ConfirmDialog";

const LIMIT = 10;

const MONTHS = [
  "জানু", "ফেব", "মার্চ", "এপ্রি", "মে", "জুন",
  "জুলা", "আগ", "সেপ্টে", "অক্টো", "নভে", "ডিসে",
];

function formatDate(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return `${bn(date.getDate())} ${MONTHS[date.getMonth()]}, ${bn(date.getFullYear())}`;
}

async function fetchReports({ queryKey }) {
  const [, params] = queryKey;
  const qs = new URLSearchParams();
  if (params.search) qs.set("search", params.search);
  qs.set("page", String(params.page));
  qs.set("limit", String(params.limit));
  const res = await apiFetchAuthed(`/api/reports?${qs.toString()}`);
  if (!res.success) throw new Error(res.message || "রিপোর্ট লোড করা যায়নি");
  return res;
}

// URL-synced list state requires a Suspense boundary (see hooks/useUrlListState.js).
export default function ReportManageList(props) {
  return (
    <Suspense fallback={<LoadingSkeleton variant="table" />}>
      <ReportManageListContent {...props} />
    </Suspense>
  );
}

function ReportManageListContent({ role = "teacher", head = true }) {
  const queryClient = useQueryClient();
  const { data: session } = authClient.useSession();
  const currentUser = session?.user ?? null;
  const mine = role === "teacher";

  // search / page live in the URL (?search=&page=)
  const { values, set, searchInput, setSearchInput } = useUrlListState({
    search: "",
    page: 1,
  });
  const { search, page } = values;

  const { data, isPending, isFetching, isError, error } = useQuery({
    queryKey: ["manage-reports", { search, page, limit: LIMIT }],
    queryFn: fetchReports,
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => apiFetchAuthed(`/api/reports/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      toast.success("রিপোর্ট মুছে ফেলা হয়েছে।");
      queryClient.invalidateQueries({ queryKey: ["manage-reports"] });
    },
    onError: (err) => toast.error(err?.message || "মুছে ফেলা যায়নি।"),
  });

  const [reportToDelete, setReportToDelete] = useState(null);

  const confirmDelete = (report) => setReportToDelete(report);

  const handleDelete = () => {
    if (!reportToDelete) return;
    deleteMutation.mutate(reportToDelete._id, {
      onSettled: () => setReportToDelete(null),
    });
  };

  const canManage = (report) =>
    Boolean(currentUser) &&
    (currentUser.role === "admin" ||
      String(report?.reportedBy?.userId) === String(currentUser.id));

  const reports = data?.data ?? [];
  const total = data?.pagination?.total ?? 0;
  const totalPages = data?.pagination?.totalPages ?? 1;

  return (
    <>
      {head && (
        <div className="dash-page-head">
          <h1>{mine ? "আমার রিপোর্ট" : "শিক্ষার্থী রিপোর্ট"}</h1>
          <p>
            রিপোর্ট ৭ দিন সক্রিয় থাকে, এরপর স্বয়ংক্রিয়ভাবে মুছে যায়।
          </p>
        </div>
      )}

      <div className="dash-toolbar">
        <label htmlFor="dash-report-search" className="visually-hidden">
          রিপোর্ট খুঁজুন
        </label>
        <div className="route-search">
          <FaSearch aria-hidden="true" />
          <input
            id="dash-report-search"
            type="search"
            placeholder="শিক্ষার্থী বা বিবরণ দিয়ে খুঁজুন..."
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
          />
        </div>
        <span className="result-count" aria-live="polite">
          {bn(total)}টি রিপোর্ট
        </span>
      </div>

      <div className="dash-card">
        {isPending ? (
          <LoadingSkeleton variant="table" />
        ) : isError ? (
          <div className="dash-empty dash-empty-error">
            {error?.message || "রিপোর্ট লোড করা যায়নি।"}
          </div>
        ) : reports.length === 0 ? (
          <div className="dash-empty">
            <FaFlag className="dash-empty-ic" />
            <p>কোনো সক্রিয় রিপোর্ট নেই।</p>
          </div>
        ) : (
          <div className={`dash-table-wrap${isFetching ? " is-fetching" : ""}`}>
            <table className="dash-table dash-table-wide dash-report-table">
              <thead>
                <tr>
                  <th>শিক্ষার্থী</th>
                  <th>বিবরণ</th>
                  <th>দাখিলকারী</th>
                  <th>দাখিলের তারিখ</th>
                  <th className="dash-col-actions">কার্যক্রম</th>
                </tr>
              </thead>
              <tbody>
                {reports.map((report) => (
                  <tr key={report._id}>
                    <td>
                      <span className="dash-row-title">
                        {report.reportedStudent?.name || "—"}
                      </span>
                    </td>
                    <td>
                      <p className="dash-report-message" title={report.message}>
                        {report.message}
                      </p>
                    </td>
                    <td>
                      <span className="dash-row-title">
                        {report.reportedBy?.name || "—"}
                      </span>
                      <span className="dash-muted-note dash-report-role">
                        {ROLE_LABELS[report.reportedBy?.role] ??
                          report.reportedBy?.role ??
                          "—"}
                      </span>
                    </td>
                    <td className="dash-report-date">
                      {formatDate(report.createdAt)}
                    </td>
                    <td>
                      <div className="dash-actions">
                        {canManage(report) ? (
                          <button
                            type="button"
                            className="dash-icon-btn danger"
                            title="Delete"
                            aria-label="Delete"
                            disabled={
                              deleteMutation.isPending &&
                              deleteMutation.variables === report._id
                            }
                            onClick={() => confirmDelete(report)}
                          >
                            <FaTrash />
                          </button>
                        ) : (
                          <span className="dash-muted-note">পড়ুন</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={Boolean(reportToDelete)}
        onOpenChange={(open) => {
          if (!open) setReportToDelete(null);
        }}
        status="danger"
        title="এই রিপোর্টটি মুছে ফেলবেন?"
        description={
          <>
            <strong>{reportToDelete?.reportedStudent?.name}</strong>-এর বিরুদ্ধে
            রিপোর্টটি স্থায়ীভাবে মুছে ফেলা হবে। এই কাজটি ফিরিয়ে আনা যাবে না।
          </>
        }
        confirmLabel="রিপোর্ট মুছুন"
        cancelLabel="বাতিল"
        pendingLabel="মুছে ফেলা হচ্ছে…"
        isPending={deleteMutation.isPending}
        onConfirm={handleDelete}
      />

      {!isPending && totalPages > 1 && (
        <div className="pagination-wrap">
          <Pagination.Root aria-label="রিপোর্ট পেজিনেশন">
            <Pagination.Content>
              <Pagination.Item>
                <Pagination.Previous
                  aria-label="পূর্ববর্তী পৃষ্ঠা"
                  isDisabled={page === 1}
                  onPress={() => set({ page: (p) => Math.max(1, p - 1) })}
                >
                  <Pagination.PreviousIcon />
                </Pagination.Previous>
              </Pagination.Item>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <Pagination.Item key={p}>
                  <Pagination.Link isActive={p === page} onPress={() => set({ page: p })}>
                    {bn(p)}
                  </Pagination.Link>
                </Pagination.Item>
              ))}
              <Pagination.Item>
                <Pagination.Next
                  aria-label="পরবর্তী পৃষ্ঠা"
                  isDisabled={page === totalPages}
                  onPress={() => set({ page: (p) => Math.min(totalPages, p + 1) })}
                >
                  <Pagination.NextIcon />
                </Pagination.Next>
              </Pagination.Item>
            </Pagination.Content>
          </Pagination.Root>
        </div>
      )}
    </>
  );
}
