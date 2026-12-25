"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Pagination } from "@heroui/react";
import { FaSearch } from "react-icons/fa";
import PageHero from "@/components/portal/PageHero";
import EmptyState from "@/components/shared/EmptyState";
import LoadingSkeleton from "@/components/shared/LoadingSkeleton";
import AppSelect from "@/components/shared/AppSelect";
import { useUrlListState } from "@/hooks/useUrlListState";
import { apiFetch } from "@/utils/api";
import { BLOG_TYPES, BLOG_TYPE_LABELS } from "@/utils/constants";
import { getTimeAgo } from "@/utils/timeAgo";
import { optimizedImageUrl } from "@/utils/image";

const LIMIT = 9;

import { bn } from "@/utils/digits";

const SORT_OPTIONS = [
  { value: "-createdAt", label: "নতুন প্রথমে" },
  { value: "-reactionCount", label: "সর্বাধিক প্রতিক্রিয়া" },
  { value: "title", label: "শিরোনাম (A-Z)" },
];

async function fetchBlogs({ queryKey }) {
  const [, params] = queryKey;
  const qs = new URLSearchParams();
  if (params.search) qs.set("search", params.search);
  if (params.type && params.type !== "all") qs.set("type", params.type);
  if (params.sort) qs.set("sort", params.sort);
  qs.set("page", String(params.page));
  qs.set("limit", String(params.limit));
  const res = await apiFetch(`/api/blogs?${qs.toString()}`);
  if (!res.success) throw new Error(res.message || "ব্লগ লোড করা যায়নি");
  return res;
}

function BlogsContent() {
  // search / type / sort / page all live in the URL (?search=&type=&sort=&page=)
  const { values, set, searchInput, setSearchInput } = useUrlListState({
    search: "",
    type: "all",
    sort: "-createdAt",
    page: 1,
  });
  const { search, type, sort, page } = values;

  const { data, isPending, isFetching, isError, error } = useQuery({
    queryKey: ["blogs", { search, type, sort, page, limit: LIMIT }],
    queryFn: fetchBlogs,
  });

  const blogs = data?.data ?? [];
  const totalPages = data?.pagination?.totalPages ?? 1;

  return (
    <section className="portal-section page-width blogs-list">
        <div className="route-toolbar blogs-toolbar">
          <div className="route-search">
            <FaSearch />
            <input
              type="search"
              aria-label="ব্লগ খুঁজুন"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="ব্লগ খুঁজুন..."
            />
          </div>
          <AppSelect
            className="filter-select"
            ariaLabel="বিভাগ অনুযায়ী ফিল্টার"
            value={type}
            onChange={(key) => set({ type: key })}
            items={[
              { value: "all", label: "সকল বিভাগ" },
              ...BLOG_TYPES.map((item) => ({
                value: item,
                label: BLOG_TYPE_LABELS[item] ?? item,
              })),
            ]}
          />
          <AppSelect
            className="filter-select"
            ariaLabel="সাজানোর ধরন"
            value={sort}
            onChange={(key) => set({ sort: key })}
            items={SORT_OPTIONS}
          />
          <Link className="solid-action blogs-create" href="/blogs/create">
            নতুন ব্লগ লিখুন
          </Link>
        </div>

        {isPending ? (
          <div className="portal-card-grid"><LoadingSkeleton variant="blog" /></div>
        ) : isError ? (
          <EmptyState
            icon="⚠️"
            title="ব্লগ লোড করা যায়নি"
            text={error?.message || "সার্ভারে সমস্যা হয়েছে, আবার চেষ্টা করুন।"}
            actionLabel="আবার চেষ্টা করুন"
            actionHref="/blogs"
          />
        ) : blogs.length === 0 ? (
          <EmptyState
            icon="📝"
            title="কোনো ব্লগ পাওয়া যায়নি"
            text="সার্চ টার্ম বা ক্যাটাগরি পরিবর্তন করে আবার চেষ্টা করুন।"
            actionLabel="সব ব্লগ দেখুন"
            actionHref="/blogs"
          />
        ) : (
          <div className={`portal-card-grid${isFetching ? " opacity-60" : ""}`}>
            {blogs.map((blog) => (
              <article className="dynamic-blog-card" key={blog._id}>
                {blog.images?.[0] && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={optimizedImageUrl(blog.images[0], 640)}
                    alt={blog.title}
                    loading="lazy"
                    decoding="async"
                  />
                )}
                <div className="dynamic-blog-card-body">
                  <span>{BLOG_TYPE_LABELS[blog.type] ?? blog.type}</span>
                  <h2>{blog.title}</h2>
                  <p>{blog.description}</p>
                  <div className="dynamic-card-footer">
                    <small>
                      {blog.author.name} · {getTimeAgo(blog.createdAt)}
                    </small>
                    <Link href={`/blogs/${blog._id}`}>পড়ুন →</Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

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
    </section>
  );
}

export default function BlogsPage() {
  return (
    <>
      <PageHero eyebrow="বিভাগীয় ব্লগ" title="শেখা, ভাবনা ও অভিজ্ঞতা">
        <p>আমাদের শিক্ষক ও শিক্ষার্থীদের লেখা জ্ঞানভিত্তিক নিবন্ধ।</p>
      </PageHero>
      <Suspense fallback={<div className="page-width"><LoadingSkeleton variant="table" /></div>}>
        <BlogsContent />
      </Suspense>
    </>
  );
}
