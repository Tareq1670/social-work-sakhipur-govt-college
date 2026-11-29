"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import ImageUpload from "@/components/shared/ImageUpload";
import AppSelect from "@/components/shared/AppSelect";
import { apiFetchAuthed } from "@/utils/api";
import { YEARS } from "@/utils/constants";

const CATEGORIES = [
  "সাধারণ নোটিশ",
  "পরীক্ষা",
  "ভর্তি",
  "ক্লাস",
  "সেমিনার",
  "ফিল্ড ওয়ার্ক",
  "অনুষ্ঠান",
  "জরুরি",
];

const YEAR_LABELS = {
  all: "সকল বর্ষ",
  "1st": "১ম বর্ষ",
  "2nd": "২য় বর্ষ",
  "3rd": "৩য় বর্ষ",
  "4th/final": "৪র্থ বর্ষ",
  "প্রাক্তন": "প্রাক্তন শিক্ষার্থী",
};

export default function NoticeForm({
  defaultValues = {},
  noticeId = null,
  base = "/dashboard/teacher",
}) {
  const router = useRouter();
  const isEdit = Boolean(noticeId);

  const [title, setTitle] = useState(defaultValues.title ?? "");
  const [category, setCategory] = useState(defaultValues.category ?? "সাধারণ নোটিশ");
  const [year, setYear] = useState(defaultValues.year ?? "all");
  const [important, setImportant] = useState(Boolean(defaultValues.important));
  const [description, setDescription] = useState(defaultValues.description ?? "");
  const [images, setImages] = useState(defaultValues.images ?? []);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const categoryOptions = CATEGORIES.includes(category)
    ? CATEGORIES
    : [category, ...CATEGORIES];

  const onSubmit = async (event) => {
    event.preventDefault();
    setError("");
    if (!title.trim() || !description.trim()) {
      setError("শিরোনাম ও বিস্তারিত বিবরণ দুটোই প্রয়োজন।");
      return;
    }
    setLoading(true);
    try {
      await apiFetchAuthed(isEdit ? `/api/notices/${noticeId}` : "/api/notices", {
        method: isEdit ? "PATCH" : "POST",
        body: JSON.stringify({
          title: title.trim(),
          category: category.trim() || "সাধারণ নোটিশ",
          year,
          important,
          description: description.trim(),
          images,
        }),
      });
      toast.success(isEdit ? "নোটিশ হালনাগাদ করা হয়েছে।" : "নোটিশ প্রকাশ করা হয়েছে।");
      router.push(`${base}/notices`);
    } catch (err) {
      setError(err?.message || "সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="portal-form dash-form" onSubmit={onSubmit}>
      <label>
        নোটিশের শিরোনাম
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="নোটিশের শিরোনাম লিখুন"
          required
        />
      </label>

      <div className="dash-form-row">
        <div className="field">
          <span className="field-label">ক্যাটাগরি</span>
          <AppSelect
            ariaLabel="ক্যাটাগরি"
            value={category}
            onChange={(key) => setCategory(key)}
            items={categoryOptions.map((c) => ({ value: c, label: c }))}
          />
        </div>

        <div className="field">
          <span className="field-label">বর্ষ</span>
          <AppSelect
            ariaLabel="বর্ষ"
            value={year}
            onChange={(key) => setYear(key)}
            items={["all", ...YEARS].map((y) => ({
              value: y,
              label: YEAR_LABELS[y] ?? y,
            }))}
          />
        </div>
      </div>

      <label className="dash-check">
        <input
          type="checkbox"
          checked={important}
          onChange={(event) => setImportant(event.target.checked)}
        />
        গুরুত্বপূর্ণ নোটিশ হিসেবে চিহ্নিত করুন
      </label>

      <div>
        <p className="field-label">ছবি (ঐচ্ছিক, একাধিক সম্ভব)</p>
        <ImageUpload multiple onUpload={setImages} value={images} />
      </div>

      <label>
        বিস্তারিত
        <textarea
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="নোটিশের বিস্তারিত বিবরণ লিখুন..."
          rows={7}
          required
        />
      </label>

      {error && <p className="form-error">{error}</p>}

      <div className="dash-form-actions">
        <button className="solid-action" type="submit" disabled={loading}>
          {loading
            ? "সংরক্ষণ করা হচ্ছে..."
            : isEdit
              ? "হালনাগাদ করুন"
              : "নোটিশ প্রকাশ করুন"}
        </button>
      </div>
    </form>
  );
}
