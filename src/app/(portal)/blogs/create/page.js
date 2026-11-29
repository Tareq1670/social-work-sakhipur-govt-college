"use client";

import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import BlogForm from "@/components/blogs/BlogForm";
import BlogFormPage from "@/components/blogs/BlogFormPage";

export default function CreateBlogPage() {
  const { data, isPending } = authClient.useSession();
  const currentUser = data?.user ?? null;

  if (isPending) {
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
        title="ব্লগ প্রকাশ করতে লগইন করুন"
        text="নিবন্ধিত শিক্ষার্থী ও শিক্ষকরা বিভাগীয় ব্লগে লিখতে পারবেন।"
      >
        <Link className="solid-action centered-action" href="/auth/login">
          লগ ইন
        </Link>
      </BlogFormPage>
    );
  }

  return (
    <BlogFormPage
      title="নতুন ব্লগ লিখুন"
      text={`${currentUser.name} হিসেবে প্রকাশ হবে`}
    >
      <BlogForm />
    </BlogFormPage>
  );
}
