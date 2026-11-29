"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import ImageUpload from "@/components/shared/ImageUpload";
import AppSelect from "@/components/shared/AppSelect";
import { apiFetchAuthed } from "@/utils/api";
import { BLOG_TYPES, BLOG_TYPE_LABELS } from "@/utils/constants";

export default function BlogForm({ defaultValues = {}, blogId = null }) {
  const router = useRouter();
  const isEdit = Boolean(blogId);
  const fieldId = useId();
  const titleId = `${fieldId}-title`;
  const typeId = `${fieldId}-type`;
  const typeLabelId = `${fieldId}-type-label`;
  const imagesLabelId = `${fieldId}-images-label`;
  const descriptionId = `${fieldId}-description`;
  const errorId = `${fieldId}-error`;

  const [title, setTitle] = useState(defaultValues.title ?? "");
  const [type, setType] = useState(defaultValues.type ?? "academic");
  const [description, setDescription] = useState(
    defaultValues.description ?? ""
  );
  const [images, setImages] = useState(defaultValues.images ?? []);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (event) => {
    event.preventDefault();
    setError("");
    if (!title.trim() || !description.trim()) {
      setError("শিরোনাম ও বিস্তারিত বিবরণ দুটোই প্রয়োজন।");
      return;
    }
    setLoading(true);
    try {
      await apiFetchAuthed(isEdit ? `/api/blogs/${blogId}` : "/api/blogs", {
        method: isEdit ? "PATCH" : "POST",
        body: JSON.stringify({
          title: title.trim(),
          type,
          description: description.trim(),
          images,
        }),
      });
      toast.success(isEdit ? "ব্লগ হালনাগাদ করা হয়েছে!" : "ব্লগ প্রকাশ করা হয়েছে!");
      router.push(isEdit ? `/blogs/${blogId}` : "/blogs");
    } catch (err) {
      setError(
        err?.message ||
          (isEdit
            ? "ব্লগ হালনাগাদ করা যায়নি। আবার চেষ্টা করুন।"
            : "ব্লগ প্রকাশ করা যায়নি। আবার চেষ্টা করুন।")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      className="portal-form blog-form"
      onSubmit={onSubmit}
      aria-busy={loading}
      noValidate
    >
      <div className="blog-field">
        <label className="blog-field-label" htmlFor={titleId}>
          ব্লগের শিরোনাম
          <span className="blog-field-required" aria-hidden="true">
            *
          </span>
          <span className="sr-only"> (আবশ্যক)</span>
        </label>
        <input
          id={titleId}
          name="title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="নিবন্ধের শিরোনাম লিখুন"
          required
          aria-required="true"
          aria-invalid={error && !title.trim() ? "true" : undefined}
          aria-describedby={error ? errorId : undefined}
        />
      </div>

      <div className="blog-field">
        <span className="blog-field-label" id={typeLabelId}>
          ক্যাটাগরি
        </span>
        <AppSelect
          id={typeId}
          ariaLabelledBy={typeLabelId}
          value={type}
          onChange={(key) => setType(key ?? "academic")}
          items={BLOG_TYPES.map((t) => ({
            value: t,
            label: BLOG_TYPE_LABELS[t] ?? t,
          }))}
        />
      </div>

      <div
        className="blog-field"
        role="group"
        aria-labelledby={imagesLabelId}
      >
        <span className="blog-field-label" id={imagesLabelId}>
          ছবি
          <span className="blog-field-optional">
            {" "}
            (ঐচ্ছিক, একাধিক সম্ভব)
          </span>
        </span>
        <ImageUpload
          multiple
          onUpload={setImages}
          value={images}
          ariaLabel="ব্লগের ছবি আপলোড করুন"
        />
      </div>

      <div className="blog-field">
        <label className="blog-field-label" htmlFor={descriptionId}>
          বিস্তারিত
          <span className="blog-field-required" aria-hidden="true">
            *
          </span>
          <span className="sr-only"> (আবশ্যক)</span>
        </label>
        <textarea
          id={descriptionId}
          name="description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="আপনার লেখা এখানে লিখুন..."
          rows={7}
          required
          aria-required="true"
          aria-invalid={error && !description.trim() ? "true" : undefined}
          aria-describedby={error ? errorId : undefined}
        />
      </div>

      {error && (
        <p id={errorId} className="form-error" role="alert">
          {error}
        </p>
      )}

      <div className="blog-form-actions">
        <button
          className="solid-action"
          type="submit"
          disabled={loading}
          aria-busy={loading}
        >
          {loading
            ? isEdit
              ? "সংরক্ষণ হচ্ছে..."
              : "প্রকাশ হচ্ছে..."
            : isEdit
              ? "পরিবর্তন সংরক্ষণ করুন"
              : "ব্লগ প্রকাশ করুন"}
        </button>
        <Link
          className="btn btn-outline blog-form-cancel"
          href={isEdit ? `/blogs/${blogId}` : "/blogs"}
        >
          বাতিল
        </Link>
      </div>
    </form>
  );
}
