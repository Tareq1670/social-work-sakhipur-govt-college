"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  FaSearch,
  FaPlus,
  FaPen,
  FaTrash,
  FaEye,
  FaClipboardList,
} from "react-icons/fa";
import { Pagination } from "@heroui/react";
import { apiFetchAuthed } from "@/utils/api";
import { authClient } from "@/lib/auth-client";
import { bn } from "@/utils/digits";
import LoadingSkeleton from "@/components/shared/LoadingSkeleton";
import { useUrlListState } from "@/hooks/useUrlListState";
import AppSelect from "@/components/shared/AppSelect";
import ConfirmDialog from "@/components/shared/ConfirmDialog";

const LIMIT = 10;

const YEAR_LABELS = {
  "1st": "১ম বর্ষ",
  "2nd": "২য় বর্ষ",
  "3rd": "৩য় বর্ষ",
  "4th/final": "৪র্থ বর্ষ",
  "প্রাক্তন": "প্রাক্তন শিক্ষার্থী",
};

const YEAR_OPTIONS = ["1st", "2nd", "3rd", "4th/final", "প্রাক্তন"];

const STATUS_OPTIONS = [
  { value: "all", label: "সকল অবস্থা" },
  { value: "active", label: "সক্রিয়" },
  { value: "expired", label: "মেয়াদোত্তীর্ণ" },
];

const MONTHS = [
  "জানু", "ফেব", "মার্চ", "এপ্রি", "মে", "জুন",
  "জুলা", "আগ", "সেপ্টে", "অক্টো", "নভে", "ডিসে",
];

function formatDate(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return `${bn(date.getDate())} ${MONTHS[date.getMonth()]}, ${bn(date.getFullYear())}`;
}

async function fetchAssignments({ queryKey }) {
  const [, params] = queryKey;
  const qs = new URLSearchParams();
  if (params.search) qs.set("search", params.search);
  if (params.year && params.year !== "all") qs.set("year", params.year);
  if (params.status && params.status !== "all") qs.set("status", params.status);
  if (params.mine) qs.set("mine", "1");
  qs.set("page", String(params.page));
  qs.set("limit", String(params.limit));
  const res = await apiFetchAuthed(`/api/assignments?${qs.toString()}`);
  if (!res.success) throw new Error(res.message || "অ্যাসাইনমেন্ট লোড করা যায়নি");
  return res;
}

// URL-synced list state requires a Suspense boundary (see hooks/useUrlListState.js).
export default function AssignmentManageList(props) {
  return (
    <Suspense fallback={<LoadingSkeleton variant="table" />}>
      <AssignmentManageListContent {...props} />
    </Suspense>
  );
}

function AssignmentManageListContent({
  role = "teacher",
  base = "/dashboard/teacher",
}) {
  const queryClient = useQueryClient();
  const { data: session } = authClient.useSession();
  const currentUser = session?.user ?? null;
  const mine = role === "teacher";

  // search / year / status / page all live in the URL (?search=&year=&status=&page=)
  const { values, set, searchInput, setSearchInput } = useUrlListState({
    search: "",
    year: "all",
    status: "all",
    page: 1,
  });
  const { search, year, status, page } = values;

  const { data, isPending, isFetching, isError, error } = useQuery({
    queryKey: [
      "manage-assignments",
      { search, year, status, page, limit: LIMIT, mine },
    ],
    queryFn: fetchAssignments,
  });

  const deleteMutation = useMutation({
    mutationFn: (id) =>
      apiFetchAuthed(`/api/assignments/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      toast.success("অ্যাসাইনমেন্ট মুছে ফেলা হয়েছে।");
      queryClient.invalidateQueries({ queryKey: ["manage-assignments"] });
    },
    onError: (err) => toast.error(err?.message || "মুছে ফেলা যায়নি।"),
  });

  const [assignmentToDelete, setAssignmentToDelete] = useState(null);

  const confirmDelete = (assignment) => setAssignmentToDelete(assignment);

  const handleDelete = () => {
    if (!assignmentToDelete) return;
    deleteMutation.mutate(assignmentToDelete._id, {
      onSettled: () => setAssignmentToDelete(null),
    });
  };

  const canManage = (assignment) =>
    Boolean(currentUser) &&
    (currentUser.role === "admin" ||
      String(assignment?.createdBy?.userId) === String(currentUser.id));

  const assignments = data?.data ?? [];
  const total = data?.pagination?.total ?? 0;
  const totalPages = data?.pagination?.totalPages ?? 1;

  return (
    <>
      <div className="dash-page-head dash-head-row">
        <div>
          <h1>{mine ? "আমার অ্যাসাইনমেন্ট" : "অ্যাসাইনমেন্ট ব্যবস্থাপনা"}</h1>
          <p>
            {mine
              ? "আপনার প্রকাশিত অ্যাসাইনমেন্ট দেখুন, সম্পাদনা করুন বা মুছে ফেলুন।"
              : "বিভাগের সকল অ্যাসাইনমেন্ট দেখুন, সম্পাদনা করুন বা মুছে ফেলুন।"}
          </p>
        </div>
        <Link
          className="solid-action dash-create-btn"
          href={`${base}/assignments/create`}
        >
          <FaPlus /> নতুন অ্যাসাইনমেন্ট
        </Link>
      </div>

      <div className="dash-toolbar">
        <div className="route-search">
          <FaSearch />
          <input
            type="search"
            placeholder="অ্যাসাইনমেন্ট খুঁজুন..."
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
          />
        </div>
        <AppSelect
          className="filter-select"
          ariaLabel="বর্ষ অনুযায়ী ফিল্টার"
          value={year}
          onChange={(key) => set({ year: key })}
          items={[
            { value: "all", label: "সকল বর্ষ" },
            ...YEAR_OPTIONS.map((y) => ({ value: y, label: YEAR_LABELS[y] ?? y })),
          ]}
        />
        <AppSelect
          className="filter-select"
          ariaLabel="অবস্থা অনুযায়ী ফিল্টার"
          value={status}
          onChange={(key) => set({ status: key })}
          items={STATUS_OPTIONS}
        />
        <span className="result-count">{bn(total)}টি অ্যাসাইনমেন্ট</span>
      </div>

      <div className="dash-card">
        {isPending ? (
          <LoadingSkeleton variant="table" />
        ) : isError ? (
          <div className="dash-empty dash-empty-error">
            {error?.message || "অ্যাসাইনমেন্ট লোড করা যায়নি।"}
          </div>
        ) : assignments.length === 0 ? (
          <div className="dash-empty">
            <FaClipboardList className="dash-empty-ic" />
            <p>
              {mine
                ? "আপনি এখনো কোনো অ্যাসাইনমেন্ট প্রকাশ করেননি।"
                : "কোনো অ্যাসাইনমেন্ট পাওয়া যায়নি।"}
            </p>
            <Link className="solid-action" href={`${base}/assignments/create`}>
              প্রথম অ্যাসাইনমেন্ট প্রকাশ করুন
            </Link>
          </div>
        ) : (
          <div className={`dash-table-wrap${isFetching ? " is-fetching" : ""}`}>
            <table className="dash-table">
              <thead>
                <tr>
                  <th>শিরোনাম</th>
                  <th>বর্ষ</th>
                  <th>জমার শেষ তারিখ</th>
                  <th>অবস্থা</th>
                  <th className="dash-col-actions">কার্যক্রম</th>
                </tr>
              </thead>
              <tbody>
                {assignments.map((assignment) => (
                  <tr key={assignment._id}>
                    <td>
                      <span className="dash-row-title">{assignment.title}</span>
                    </td>
                    <td>{YEAR_LABELS[assignment.targetYear] ?? assignment.targetYear}</td>
                    <td>{formatDate(assignment.deadline)}</td>
                    <td>
                      <span
                        className={
                          assignment.status === "expired"
                            ? "dash-status ended"
                            : "dash-status active"
                        }
                      >
                        {assignment.status === "expired" ? "মেয়াদোত্তীর্ণ" : "সক্রিয়"}
                      </span>
                    </td>
                    <td>
                      <div className="dash-actions">
                        <Link
                          className="dash-icon-btn"
                          href={`/assignments/${assignment._id}`}
                          title="View"
                          aria-label="View"
                        >
                          <FaEye />
                        </Link>
                        {canManage(assignment) ? (
                          <>
                            <Link
                              className="dash-icon-btn"
                              href={`${base}/assignments/edit/${assignment._id}`}
                              title="Edit"
                              aria-label="Edit"
                            >
                              <FaPen />
                            </Link>
                            <button
                              type="button"
                              className="dash-icon-btn danger"
                              title="Delete"
                              aria-label="Delete"
                              disabled={
                                deleteMutation.isPending &&
                                deleteMutation.variables === assignment._id
                              }
                              onClick={() => confirmDelete(assignment)}
                            >
                              <FaTrash />
                            </button>
                          </>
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
        isOpen={Boolean(assignmentToDelete)}
        onOpenChange={(open) => {
          if (!open) setAssignmentToDelete(null);
        }}
        status="danger"
        title="এই অ্যাসাইনমেন্টটি মুছে ফেলবেন?"
        description={
          <>
            এটি <strong>{assignmentToDelete?.title}</strong> স্থায়ীভাবে মুছে ফেলবে।
            এই কাজটি ফিরিয়ে আনা যাবে না।
          </>
        }
        confirmLabel="অ্যাসাইনমেন্ট মুছুন"
        cancelLabel="বাতিল"
        pendingLabel="মুছে ফেলা হচ্ছে…"
        isPending={deleteMutation.isPending}
        onConfirm={handleDelete}
      />

      {!isPending && totalPages > 1 && (
        <div className="pagination-wrap">
          <Pagination.Root aria-label="অ্যাসাইনমেন্ট পেজিনেশন">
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
