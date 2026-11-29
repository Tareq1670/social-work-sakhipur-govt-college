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
  FaBullhorn,
} from "react-icons/fa";
import { Pagination } from "@heroui/react";
import { apiFetchAuthed } from "@/utils/api";
import { authClient } from "@/lib/auth-client";
import { YEARS } from "@/utils/constants";
import { bn } from "@/utils/digits";
import LoadingSkeleton from "@/components/shared/LoadingSkeleton";
import { useUrlListState } from "@/hooks/useUrlListState";
import AppSelect from "@/components/shared/AppSelect";
import ConfirmDialog from "@/components/shared/ConfirmDialog";

const LIMIT = 10;

const YEAR_LABELS = {
  all: "সকল বর্ষ",
  "1st": "১ম বর্ষ",
  "2nd": "২য় বর্ষ",
  "3rd": "৩য় বর্ষ",
  "4th/final": "৪র্থ বর্ষ",
  "প্রাক্তন": "প্রাক্তন শিক্ষার্থী",
};

const SORT_OPTIONS = [
  { value: "-publishDate", label: "নতুন আগে" },
  { value: "publishDate", label: "পুরাতন আগে" },
  { value: "title", label: "শিরোনাম (A-Z)" },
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

async function fetchNotices({ queryKey }) {
  const [, params] = queryKey;
  const qs = new URLSearchParams();
  if (params.search) qs.set("search", params.search);
  if (params.year && params.year !== "all") qs.set("year", params.year);
  if (params.sort) qs.set("sort", params.sort);
  if (params.mine) qs.set("mine", "1");
  qs.set("page", String(params.page));
  qs.set("limit", String(params.limit));
  const res = await apiFetchAuthed(`/api/notices?${qs.toString()}`);
  if (!res.success) throw new Error(res.message || "নোটিশ লোড করা যায়নি");
  return res;
}

// URL-synced list state requires a Suspense boundary (see hooks/useUrlListState.js).
export default function NoticeManageList(props) {
  return (
    <Suspense fallback={<LoadingSkeleton variant="table" />}>
      <NoticeManageListContent {...props} />
    </Suspense>
  );
}

function NoticeManageListContent({ role = "teacher", base = "/dashboard/teacher" }) {
  const queryClient = useQueryClient();
  const { data: session } = authClient.useSession();
  const currentUser = session?.user ?? null;
  const mine = role === "teacher";

  // search / year / sort / page all live in the URL (?search=&year=&sort=&page=)
  const { values, set, searchInput, setSearchInput } = useUrlListState({
    search: "",
    year: "all",
    sort: "-publishDate",
    page: 1,
  });
  const { search, year, sort, page } = values;

  const { data, isPending, isFetching, isError, error } = useQuery({
    queryKey: [
      "manage-notices",
      { search, year, sort, page, limit: LIMIT, mine },
    ],
    queryFn: fetchNotices,
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => apiFetchAuthed(`/api/notices/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      toast.success("নোটিশ মুছে ফেলা হয়েছে।");
      queryClient.invalidateQueries({ queryKey: ["manage-notices"] });
    },
    onError: (err) => toast.error(err?.message || "মুছে ফেলা যায়নি।"),
  });

  const [noticeToDelete, setNoticeToDelete] = useState(null);

  const confirmDelete = (notice) => setNoticeToDelete(notice);

  const handleDelete = () => {
    if (!noticeToDelete) return;
    deleteMutation.mutate(noticeToDelete._id, {
      onSettled: () => setNoticeToDelete(null),
    });
  };

  const canManage = (notice) =>
    Boolean(currentUser) &&
    (currentUser.role === "admin" ||
      String(notice?.publishedBy?.userId) === String(currentUser.id));

  const notices = data?.data ?? [];
  const total = data?.pagination?.total ?? 0;
  const totalPages = data?.pagination?.totalPages ?? 1;

  return (
    <>
      <div className="dash-page-head dash-head-row">
        <div>
          <h1>{mine ? "আমার নোটিশ" : "নোটিশ ব্যবস্থাপনা"}</h1>
          <p>
            {mine
              ? "আপনার প্রকাশিত নোটিশগুলো দেখুন, সম্পাদনা করুন বা মুছে ফেলুন।"
              : "বিভাগের সকল নোটিশ দেখুন, সম্পাদনা করুন বা মুছে ফেলুন।"}
          </p>
        </div>
        <Link className="solid-action dash-create-btn" href={`${base}/notices/create`}>
          <FaPlus aria-hidden="true" /> নতুন নোটিশ
        </Link>
      </div>

      <div className="dash-toolbar">
        <label htmlFor="dash-notice-search" className="visually-hidden">নোটিশ খুঁজুন</label>
        <div className="route-search">
          <FaSearch aria-hidden="true" />
          <input
            id="dash-notice-search"
            type="search"
            placeholder="নোটিশ খুঁজুন..."
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            minWidth={0}
          />
        </div>
        <AppSelect
          className="filter-select"
          ariaLabel="বর্ষ অনুযায়ী ফিল্টার"
          value={year}
          onChange={(key) => set({ year: key })}
          items={["all", ...YEARS].map((y) => ({
            value: y,
            label: YEAR_LABELS[y] ?? y,
          }))}
        />
        <AppSelect
          className="filter-select"
          ariaLabel="সাজানোর ধরন"
          value={sort}
          onChange={(key) => set({ sort: key })}
          items={SORT_OPTIONS}
        />
        <span className="result-count" aria-live="polite">{bn(total)}টি নোটিশ</span>
      </div>

      <div className="dash-card">
        {isPending ? (
          <LoadingSkeleton variant="table" />
        ) : isError ? (
          <div className="dash-empty dash-empty-error">
            {error?.message || "নোটিশ লোড করা যায়নি।"}
          </div>
        ) : notices.length === 0 ? (
          <div className="dash-empty">
            <FaBullhorn className="dash-empty-ic" />
            <p>
              {mine
                ? "আপনি এখনো কোনো নোটিশ প্রকাশ করেননি।"
                : "কোনো নোটিশ পাওয়া যায়নি।"}
            </p>
            <Link className="solid-action" href={`${base}/notices/create`}>
              প্রথম নোটিশ প্রকাশ করুন
            </Link>
          </div>
        ) : (
          <div className={`dash-table-wrap${isFetching ? " is-fetching" : ""}`}>
            <table className="dash-table">
              <thead>
                <tr>
                  <th>শিরোনাম</th>
                  <th>বর্ষ</th>
                  <th>প্রকাশের তারিখ</th>
                  <th className="dash-col-actions">কার্যক্রম</th>
                </tr>
              </thead>
              <tbody>
                {notices.map((notice) => (
                  <tr key={notice._id}>
                    <td>
                      <span className="dash-row-title">{notice.title}</span>
                      <span className="tag-row" style={{ marginTop: 4 }}>
                        <span className="pill">{notice.category}</span>
                        {notice.important && (
                          <span className="tag-item">গুরুত্বপূর্ণ</span>
                        )}
                      </span>
                    </td>
                    <td>{YEAR_LABELS[notice.year] ?? notice.year}</td>
                    <td>{formatDate(notice.publishDate ?? notice.createdAt)}</td>
                    <td>
                      <div className="dash-actions">
                        <Link
                          className="dash-icon-btn"
                          href={`/notices/${notice._id}`}
                          title="View"
                          aria-label="View"
                        >
                          <FaEye />
                        </Link>
                        {canManage(notice) ? (
                          <>
                            <Link
                              className="dash-icon-btn"
                              href={`${base}/notices/edit/${notice._id}`}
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
                                deleteMutation.variables === notice._id
                              }
                              onClick={() => confirmDelete(notice)}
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
        isOpen={Boolean(noticeToDelete)}
        onOpenChange={(open) => {
          if (!open) setNoticeToDelete(null);
        }}
        status="danger"
        title="এই নোটিশটি মুছে ফেলবেন?"
        description={
          <>
            এটি <strong>{noticeToDelete?.title}</strong> স্থায়ীভাবে মুছে ফেলবে।
            এই কাজটি ফিরিয়ে আনা যাবে না।
          </>
        }
        confirmLabel="নোটিশ মুছুন"
        cancelLabel="বাতিল"
        pendingLabel="মুছে ফেলা হচ্ছে…"
        isPending={deleteMutation.isPending}
        onConfirm={handleDelete}
      />

      {!isPending && totalPages > 1 && (
        <div className="pagination-wrap">
          <Pagination.Root aria-label="নোটিশ পেজিনেশন">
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
