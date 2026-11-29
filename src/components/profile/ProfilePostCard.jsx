"use client";

import Link from "next/link";
import {
  FaEye,
  FaHeart,
  FaPen,
  FaRegCommentAlt,
  FaShareAlt,
  FaTrash,
} from "react-icons/fa";
import { BLOG_TYPE_LABELS } from "@/utils/constants";
import { getTimeAgo } from "@/utils/timeAgo";
import { bn } from "@/utils/digits";
import { optimizedImageUrl } from "@/utils/image";

const initialOf = (name) => (name ?? "?").trim().charAt(0) || "?";

export default function ProfilePostCard({ blog, author, onDelete, isDeleting }) {
  const images = blog.images ?? [];
  const tiles = images.slice(0, 4);
  const extra = images.length - tiles.length;
  const hasStats =
    (blog.reactionCount ?? 0) > 0 ||
    (blog.commentCount ?? 0) > 0 ||
    (blog.shareCount ?? 0) > 0;

  const name = author?.name || blog.author?.name || "—";
  const avatar = author?.avatar || blog.author?.avatar || "";

  return (
    <article className="profile-post">
      <header className="profile-post-head">
        <div className="profile-post-avatar" aria-hidden="true">
          {avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={optimizedImageUrl(avatar, 128)} alt="" loading="lazy" decoding="async" />
          ) : (
            initialOf(name)
          )}
        </div>
        <div className="profile-post-author">
          <span className="profile-post-name">{name}</span>
          <span className="profile-post-meta">
            <span className="profile-post-type">
              {BLOG_TYPE_LABELS[blog.type] ?? blog.type}
            </span>
            <span className="profile-post-dot" aria-hidden="true">
              •
            </span>
            <time dateTime={blog.createdAt}>{getTimeAgo(blog.createdAt, "bn")}</time>
          </span>
        </div>
      </header>

      <div className="profile-post-body">
        <Link href={`/blogs/${blog._id}`}>
          <h3 className="profile-post-title">{blog.title}</h3>
        </Link>
        {blog.description && (
          <p className="profile-post-text">{blog.description}</p>
        )}
      </div>

      {tiles.length > 0 && (
        <Link
          className="profile-post-media"
          href={`/blogs/${blog._id}`}
          aria-label="ছবি সহ পোস্ট খুলুন"
        >
          <div
            className="profile-post-media-grid"
            data-count={tiles.length}
          >
            {tiles.map((src, index) => (
              <span className="profile-post-media-cell" key={`${src}-${index}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={optimizedImageUrl(src, 640)}
                  alt={`${blog.title} — ছবি ${bn(index + 1)}`}
                  loading="lazy"
                  decoding="async"
                />
                {extra > 0 && index === tiles.length - 1 && (
                  <span className="profile-post-media-more">+{bn(extra)}</span>
                )}
              </span>
            ))}
          </div>
        </Link>
      )}

      {hasStats && (
        <div className="profile-post-stats">
          {(blog.reactionCount ?? 0) > 0 && (
            <span>
              <FaHeart aria-hidden="true" />
              {bn(blog.reactionCount)} প্রতিক্রিয়া
            </span>
          )}
          {(blog.commentCount ?? 0) > 0 && (
            <span>
              <FaRegCommentAlt aria-hidden="true" />
              {bn(blog.commentCount)} মন্তব্য
            </span>
          )}
          {(blog.shareCount ?? 0) > 0 && (
            <span>
              <FaShareAlt aria-hidden="true" />
              {bn(blog.shareCount)} শেয়ার
            </span>
          )}
        </div>
      )}

      <footer className="profile-post-actions">
        <Link className="profile-post-action" href={`/blogs/${blog._id}`}>
          <FaEye aria-hidden="true" /> দেখুন
        </Link>
        <Link
          className="profile-post-action"
          href={`/blogs/${blog._id}/edit`}
        >
          <FaPen aria-hidden="true" /> সম্পাদনা
        </Link>
        <button
          type="button"
          className="profile-post-action danger"
          onClick={() => onDelete(blog)}
          disabled={isDeleting}
        >
          <FaTrash aria-hidden="true" /> মুছে ফেলুন
        </button>
      </footer>
    </article>
  );
}
