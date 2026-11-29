"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/utils/api";
import BlogForm from "@/components/blogs/BlogForm";
import BlogFormPage from "@/components/blogs/BlogFormPage";

export default function EditBlogPage() {
  const params = useParams();
  const blogId = params?.id;
  const { data: sessionData, isPending: sessionPending } =
    authClient.useSession();
  const currentUser = sessionData?.user ?? null;

  const {
    data,
    isPending: blogPending,
    isError,
    error,
  } = useQuery({
    queryKey: ["blog-edit", blogId],
    queryFn: () => apiFetch(`/api/blogs/${blogId}`),
    enabled: Boolean(blogId) && Boolean(currentUser),
    retry: false,
  });

  const blog = data?.data ?? null;
  const isOwner =
    Boolean(blog) &&
    Boolean(currentUser) &&
    (String(blog.author?.userId) === String(currentUser.id) ||
      currentUser.role === "admin");

  if (sessionPending || (currentUser && blogPending)) {
    return (
      <BlogFormPage title="লোড হচ্ছে..." text="অনুগ্রহ করে একটু অপেক্ষা করুন।">
        <span className="form-status centered-action" role="status">
          অপেক্ষা করুন
        </span>
      </BlogFormPage>
    );
  }

  if (!currentUser) {
    return (
      <BlogFormPage
        title="এই ব্লগ সম্পাদনা করতে লগ ইন করুন"
        text="আপনার ব্লগ সম্পাদনা করার আগে লগ ইন করতে হবে।"
      >
        <Link className="solid-action centered-action" href="/auth/login">
          লগ ইন
        </Link>
      </BlogFormPage>
    );
  }

  if (isError || !blog) {
    return (
      <BlogFormPage
        title="ব্লগ পাওয়া যায়নি"
        text="এই ব্লগটি মুছে ফেলা হতে পারে, অথবা লিংকটি ভুল।"
      >
        <Link className="solid-action centered-action" href="/blogs">
          সকল ব্লগে ফিরে যান
        </Link>
      </BlogFormPage>
    );
  }

  if (!isOwner) {
    return (
      <BlogFormPage
        title="অনুমতি নেই"
        text="শুধুমাত্র লেখক নিজের ব্লগ সম্পাদনা করতে পারবেন।"
      >
        <Link className="solid-action centered-action" href={`/blogs/${blogId}`}>
          ব্লগ দেখুন
        </Link>
      </BlogFormPage>
    );
  }

  return (
    <BlogFormPage
      title="ব্লগ সম্পাদনা করুন"
      text="আপনার পরিবর্তনগুলো করে সংরক্ষণ করুন।"
    >
      <BlogForm
        blogId={blogId}
        defaultValues={{
          title: blog.title ?? "",
          type: blog.type ?? "academic",
          description: blog.description ?? "",
          images: Array.isArray(blog.images) ? blog.images : [],
        }}
      />
    </BlogFormPage>
  );
}
