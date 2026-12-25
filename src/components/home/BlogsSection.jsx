"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import Icon from "@/components/Icon";
import Reveal from "@/components/home/Reveal";
import SectionHeading from "@/components/home/SectionHeading";
import { apiFetch } from "@/utils/api";
import { BLOG_TYPE_LABELS } from "@/utils/constants";
import { getTimeAgo } from "@/utils/timeAgo";
import { optimizedImageUrl } from "@/utils/image";
import LoadingSkeleton from "@/components/shared/LoadingSkeleton";

// Author picture in the card footer. Falls back to the initial letter when the
// author has no avatar — or when the URL 404s/expired (ImageBB links do), so a
// broken image never shows in place of the name.
function AuthorAvatar({ name, src }) {
  const [failed, setFailed] = useState(false);
  const image = src && !failed ? optimizedImageUrl(src, 64) : "";

  if (!image) {
    return (
      <span className="avatar" aria-hidden="true">
        {(name || "?").trim().charAt(0)}
      </span>
    );
  }

  return (
    <span className="avatar">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={image}
        alt=""
        width={30}
        height={30}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
      />
    </span>
  );
}

export default function BlogsSection() {
  const { data, isPending } = useQuery({
    queryKey: ["home-blogs"],
    queryFn: async () => {
      const res = await apiFetch("/api/blogs?page=1&limit=3");
      return res?.success ? res.data : [];
    },
  });
  const blogs = (data ?? []).slice(0, 3);

  return (
    <section id="blogs" className="section blogs-section">
      <div className="page-width">
        <Reveal as="div" className="section-top">
          <SectionHeading
            eyebrow="জ্ঞান ও ভাবনা"
            title="সাম্প্রতিক ব্লগ"
            text="শিক্ষার্থী ও শিক্ষকদের লেখা, অভিজ্ঞতা এবং সমাজ ভাবনা।"
          />
          <Link className="text-link" href="/blogs">
            সব পোস্ট দেখুন <Icon name="arrow" />
          </Link>
        </Reveal>
        <div className="blog-grid">
          {isPending ? (
            <LoadingSkeleton variant="home-blog" count={3} />
          ) : (
            blogs.map((blog, index) => (
            <Reveal as="article" className="blog-card" key={blog._id} delay={index * 0.09}>
              <div className="blog-image">
                {blog.images?.[0] && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={optimizedImageUrl(blog.images[0], 640)}
                    alt={blog.title || "সমাজকর্ম বিভাগের ব্লগের ছবি"}
                    loading="lazy"
                    decoding="async"
                  />
                )}
                <span>{BLOG_TYPE_LABELS[blog.type] ?? blog.type}</span>
              </div>
              <div className="blog-content">
                <div className="blog-meta">
                  <Icon name="clock" /> {getTimeAgo(blog.createdAt)}
                </div>
                <h3>{blog.title}</h3>
                <div className="blog-footer">
                  <span>
                    <AuthorAvatar name={blog.author?.name} src={blog.author?.avatar} />
                    {blog.author?.name || "—"}
                  </span>
                  <Link href={`/blogs/${blog._id}`} aria-label={`${blog.title} পড়ুন`}>
                    <Icon name="arrow" />
                  </Link>
                </div>
              </div>
            </Reveal>
            ))
          )}
        </div>
      </div>
    </section>
  );
}