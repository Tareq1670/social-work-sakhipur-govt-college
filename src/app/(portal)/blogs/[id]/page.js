"use client";

import { useParams, notFound } from "next/navigation";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Navigation, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { apiFetch } from "@/utils/api";
import { BLOG_TYPE_LABELS } from "@/utils/constants";
import { getTimeAgo } from "@/utils/timeAgo";
import { optimizedImageUrl } from "@/utils/image";
import ReactionBar from "@/components/blogs/ReactionBar";
import ShareButton from "@/components/blogs/ShareButton";
import CommentSection from "@/components/blogs/CommentSection";

async function fetchBlog({ queryKey }) {
  const [, id] = queryKey;
  const res = await apiFetch(`/api/blogs/${id}`);
  if (!res.success && (res.status === 404 || res.status === 400)) {
    notFound();
  }
  if (!res.success) throw new Error(res.message || "ব্লগ লোড করা যায়নি");
  return res.data;
}

export default function BlogDetailPage() {
  const params = useParams();
  const { data: blog, isPending, isError, error } = useQuery({
    queryKey: ["blog", params.id],
    queryFn: fetchBlog,
  });

  if (isPending) {
    return (
      <article className="article-page page-width blog-article">
        <Link className="back-link" href="/blogs">
          ← সকল ব্লগ
        </Link>
        <div className="h-6 w-24 animate-pulse rounded bg-gray-200" />
        <div className="mt-4 h-10 w-3/4 animate-pulse rounded bg-gray-200" />
        <div className="mt-3 h-8 w-1/2 animate-pulse rounded bg-gray-200" />
      </article>
    );
  }

  if (isError) {
    return (
      <article className="article-page page-width blog-article">
        <Link className="back-link" href="/blogs">
          ← সকল ব্লগ
        </Link>
        <h1>ব্লগ লোড করা যায়নি</h1>
        <p>{error?.message || "সার্ভারে সমস্যা হয়েছে, আবার চেষ্টা করুন।"}</p>
      </article>
    );
  }

  const paragraphs = blog.description
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    <article className="article-page page-width blog-article">
      <Link className="back-link" href="/blogs">
        ← সকল ব্লগ
      </Link>

      <div className="article-label">
        {BLOG_TYPE_LABELS[blog.type] ?? blog.type}
      </div>
      <h1>{blog.title}</h1>
      <div className="article-meta">
        {blog.author.name} · {blog.author.role} · {getTimeAgo(blog.createdAt)}
      </div>

      {blog.images?.length > 1 ? (
        <div className="blog-gallery">
          <Swiper
            modules={[Navigation, Pagination]}
            navigation
            pagination={{ clickable: true }}
            spaceBetween={8}
            loop
          >
            {blog.images.map((src, index) => (
              <SwiperSlide key={`${src}-${index}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={optimizedImageUrl(src, 1080)} alt={`${blog.title} — ${index + 1}`} />
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      ) : (
        blog.images?.[0] && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            className="article-cover"
            src={optimizedImageUrl(blog.images[0], 1200)}
            alt={blog.title}
            fetchPriority="high"
            decoding="async"
          />
        )
      )}

      <div className="article-body">
        {paragraphs.map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>

      <div className="blog-engagement">
        <ReactionBar blogId={blog._id} />
        <ShareButton blogId={blog._id} title={blog.title} />
      </div>

      <CommentSection blogId={blog._id} />

      {blog.related?.length > 0 && (
        <section className="related-blogs">
          <h2>সম্পর্কিত ব্লগ</h2>
          <div className="portal-card-grid related-grid">
            {blog.related.map((item) => (
              <article className="dynamic-blog-card" key={item._id}>
                {item.images?.[0] && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={optimizedImageUrl(item.images[0], 640)}
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                  />
                )}
                <div className="dynamic-blog-card-body">
                  <span>{BLOG_TYPE_LABELS[item.type] ?? item.type}</span>
                  <h3>{item.title}</h3>
                  <div className="dynamic-card-footer">
                    <small>{getTimeAgo(item.createdAt)}</small>
                    <Link href={`/blogs/${item._id}`}>পড়ুন →</Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}