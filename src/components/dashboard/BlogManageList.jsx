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
  FaNewspaper,
} from "react-icons/fa";
import { Pagination } from "@heroui/react";
import { apiFetchAuthed } from "@/utils/api";
import { authClient } from "@/lib/auth-client";
import { BLOG_TYPES, BLOG_TYPE_LABELS } from "@/utils/constants";
import { bn } from "@/utils/digits";
import LoadingSkeleton from "@/components/shared/LoadingSkeleton";
import { useUrlListState } from "@/hooks/useUrlListState";
import AppSelect from "@/components/shared/AppSelect";
import ConfirmDialog from "@/components/shared/ConfirmDialog";

const LIMIT = 10;

const SORT_OPTIONS = [
  { value: "-createdAt", label: "নতুন আগে" },
  { value: "createdAt", label: "পুরাতন আগে" },
  { value: "-reactionCount", label: "সর্বাধিক প্রতিক্রিয়া" },
  { value: "title", label: "শিরোনাম (A-Z)" },
];

const TYPE_FILTERS = [
  { value: "all", label: "সকল ধরণ" },
  ...BLOG_TYPES.map((t) => ({ value: t, label: BLOG_TYPE_LABELS[t] ?? t })),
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

async function fetchBlogs({ queryKey }) {
  const [, params] = queryKey;
  const qs = new URLSearchParams();
  if (params.search) qs.set("search", params.search);
  if (params.type && params.type !== "all") qs.set("type", params.type);
  if (params.sort) qs.set("sort", params.sort);
  if (params.mine) qs.set("mine", "1");
  qs.set("page", String(params.page));
  qs.set("limit", String(params.limit));
  const res = await apiFetchAuthed(`/api/blogs?${qs.toString()}`);
  if (!res.success) throw new Error(res.message || "ব্লগ লোড করা যায়নি");
  return res;
}

// URL-synced list state requires a Suspense boundary (see hooks/useUrlListState.js).
export default function BlogManageList(props) {
  return (
    <Suspense fallback={<LoadingSkeleton variant="table" />}>
      <BlogManageListContent {...props} />
    </Suspense>
  );
}

function BlogManageListContent({ role = "teacher" }) {
  const queryClient = useQueryClient();
  const { data: session } = authClient.useSession();
  const currentUser = session?.user ?? null;
  const mine = role !== "admin";

  // search / type / sort / page all live in the URL (?search=&type=&sort=&page=)
  const { values, set, searchInput, setSearchInput } = useUrlListState({
    search: "",
    type: "all",
    sort: "-createdAt",
    page: 1,
  });
  const { search, type, sort, page } = values;

  const { data, isPending, isFetching, isError, error } = useQuery({
    queryKey: ["manage-blogs", { search, type, sort, page, limit: LIMIT, mine }],
    queryFn: fetchBlogs,
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => apiFetchAuthed(`/api/blogs/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      toast.success("ব্লগ মুছে ফেলা হয়েছে।");
      queryClient.invalidateQueries({ queryKey: ["manage-blogs"] });
    },
    onError: (err) => toast.error(err?.message || "মুছে ফেলা যায়নি।"),
  });

  const [blogToDelete, setBlogToDelete] = useState(null);

  const confirmDelete = (blog) => setBlogToDelete(blog);

  const handleDelete = () => {
    if (!blogToDelete) return;
    deleteMutation.mutate(blogToDelete._id, {
      onSettled: () => setBlogToDelete(null),
    });
  };

  const canManage = (blog) =>
    Boolean(currentUser) &&
    (currentUser.role === "admin" ||
      String(blog?.author?.userId) === String(currentUser.id));

  const blogs = data?.data ?? [];
  const total = data?.pagination?.total ?? 0;
  const totalPages = data?.pagination?.totalPages ?? 1;

  return (
    <>
      <div className="dash-page-head dash-head-row">
        <div>
          <h1>{mine ? "আমার ব্লগ" : "সকল ব্লগ"}</h1>
          <p>
            {mine
              ? "আপনার প্রকাশিত ব্লগগুলো দেখুন, সম্পাদনা করুন বা মুছে ফেলুন।"
              : "বিভাগের সকল ব্লগ দেখুন, সম্পাদনা করুন বা মুছে ফেলুন।"}
          </p>
        </div>
        <Link className="solid-action dash-create-btn" href="/blogs/create">
          <FaPlus /> নতুন ব্লগ
        </Link>
      </div>

      <div className="dash-toolbar">
        <div className="route-search">
          <FaSearch />
          <input
            type="search"
            aria-label="ব্লগ খুঁজুন"
            placeholder="ব্লগ খুঁজুন..."
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
          />
        </div>
        <AppSelect
          className="filter-select"
          ariaLabel="ধরণ অনুযায়ী ফিল্টার"
          value={type}
          onChange={(key) => set({ type: key })}
          items={TYPE_FILTERS}
        />
        <AppSelect
          className="filter-select"
          ariaLabel="সাজানোর ধরন"
          value={sort}
          onChange={(key) => set({ sort: key })}
          items={SORT_OPTIONS}
        />
        <span className="result-count" role="status" aria-live="polite">
          {bn(total)}টি ব্লগ
        </span>
      </div>

      <div className="dash-card" aria-busy={isFetching}>
        {isPending ? (
          <LoadingSkeleton variant="table" />
        ) : isError ? (
          <div className="dash-empty dash-empty-error">
            {error?.message || "ব্লগ লোড করা যায়নি।"}
          </div>
        ) : blogs.length === 0 ? (
          <div className="dash-empty">
            <FaNewspaper className="dash-empty-ic" />
            <p>{mine ? "আপনি এখনো কোনো ব্লগ প্রকাশ করেননি।" : "কোনো ব্লগ পাওয়া যায়নি।"}</p>
            <Link className="solid-action" href="/blogs/create">
              প্রথম ব্লগ লিখুন
            </Link>
          </div>
        ) : (
          <div className={`dash-table-wrap${isFetching ? " is-fetching" : ""}`}>
            <table className="dash-table" aria-label="ব্লগের তালিকা">
              <thead>
                <tr>
                  <th>শিরোনাম</th>
                  {!mine && <th>লেখক</th>}
                  <th>প্রকাশের তারিখ</th>
                  <th>প্রতিক্রিয়া</th>
                  <th className="dash-col-actions">কার্যক্রম</th>
                </tr>
              </thead>
              <tbody>
                {blogs.map((blog) => (
                  <tr key={blog._id}>
                    <td>
                      <span className="dash-row-title">{blog.title}</span>
                      <span className="tag-row" style={{ marginTop: 4 }}>
                        <span className="pill">
                          {BLOG_TYPE_LABELS[blog.type] ?? blog.type}
                        </span>
                      </span>
                    </td>
                    {!mine && (
                      <td>
                        <span className="dash-row-title">{blog.author?.name || "—"}</span>
                        <span className="dash-muted-note">{blog.author?.role || ""}</span>
                      </td>
                    )}
                    <td>{formatDate(blog.createdAt)}</td>
                    <td>
                      <span className="dash-muted-note">
                        {bn(blog.reactionCount ?? 0)} প্রতিক্রিয়া ·{" "}
                        {bn(blog.commentCount ?? 0)} মন্তব্য
                      </span>
                    </td>
                    <td>
                      <div className="dash-actions">
                        <Link
                          className="dash-icon-btn"
                          href={`/blogs/${blog._id}`}
                          title="ব্লগ দেখুন"
                          aria-label="ব্লগ দেখুন"
                        >
                          <FaEye />
                        </Link>
                        {canManage(blog) ? (
                          <>
                            <Link
                              className="dash-icon-btn"
                              href={`/blogs/${blog._id}/edit`}
                              title="ব্লগ সম্পাদনা করুন"
                              aria-label="ব্লগ সম্পাদনা করুন"
                            >
                              <FaPen />
                            </Link>
                            <button
                              type="button"
                              className="dash-icon-btn danger"
                              title="ব্লগ মুছুন"
                              aria-label="ব্লগ মুছুন"
                              disabled={
                                deleteMutation.isPending &&
                                deleteMutation.variables === blog._id
                              }
                              onClick={() => confirmDelete(blog)}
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
        isOpen={Boolean(blogToDelete)}
        onOpenChange={(open) => {
          if (!open) setBlogToDelete(null);
        }}
        status="danger"
        title="এই ব্লগটি মুছে ফেলবেন?"
        description={
          <>
            এটি <strong>{blogToDelete?.title}</strong> স্থায়ীভাবে মুছে ফেলবে। এই কাজটি
            ফিরিয়ে আনা যাবে না।
          </>
        }
        confirmLabel="ব্লগ মুছুন"
        cancelLabel="বাতিল"
        pendingLabel="মুছে ফেলা হচ্ছে…"
        isPending={deleteMutation.isPending}
        onConfirm={handleDelete}
      />

      {!isPending && totalPages > 1 && (
        <div className="pagination-wrap">
          <Pagination.Root aria-label="ব্লগ পেজিনেশন">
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
