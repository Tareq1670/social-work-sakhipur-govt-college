"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import ImageUpload from "@/components/shared/ImageUpload";
import AppSelect from "@/components/shared/AppSelect";
import AppDateField from "@/components/shared/AppDateField";
import AppTimeField from "@/components/shared/AppTimeField";
import { apiFetchAuthed } from "@/utils/api";

const ASSIGNMENT_YEARS = ["1st", "2nd", "3rd", "4th/final", "প্রাক্তন"];

const DEFAULT_DEADLINE_TIME = "23:59";

const pad = (n) => String(n).padStart(2, "0");

// The API stores a UTC ISO string, but the two inputs work in local time.
// Split it into local calendar parts so the date never drifts by a day.
function splitDeadline(value) {
  if (!value) return { date: "", time: "" };
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return { date: "", time: "" };
  return {
    date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
    time: `${pad(d.getHours())}:${pad(d.getMinutes())}`,
  };
}

// Build one local Date from the two halves (never Date.parse("YYYY-MM-DD"),
// which is parsed as UTC midnight) and hand the API an ISO string.
function combineDeadline(date, time) {
  if (!date || !time) return "";
  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  if ([year, month, day, hour, minute].some((n) => !Number.isFinite(n))) {
    return "";
  }
  const d = new Date(year, month - 1, day, hour, minute, 0, 0);
  return Number.isNaN(d.getTime()) ? "" : d.toISOString();
}

const YEAR_LABELS = {
  "1st": "১ম বর্ষ",
  "2nd": "২য় বর্ষ",
  "3rd": "৩য় বর্ষ",
  "4th/final": "৪র্থ বর্ষ",
  "প্রাক্তন": "প্রাক্তন শিক্ষার্থী",
};

export default function AssignmentForm({
  defaultValues = {},
  assignmentId = null,
  base = "/dashboard/teacher",
}) {
  const router = useRouter();
  const isEdit = Boolean(assignmentId);

  const [title, setTitle] = useState(defaultValues.title ?? "");
  const [targetYear, setTargetYear] = useState(defaultValues.targetYear ?? "1st");
  const [deadlineDate, setDeadlineDate] = useState(
    () => splitDeadline(defaultValues.deadline).date
  );
  const [deadlineTime, setDeadlineTime] = useState(
    () =>
      splitDeadline(defaultValues.deadline).time ||
      (assignmentId ? "" : DEFAULT_DEADLINE_TIME)
  );
  const [description, setDescription] = useState(defaultValues.description ?? "");
  const [additionalInstructions, setAdditionalInstructions] = useState(
    defaultValues.additionalInstructions ?? ""
  );
  const [images, setImages] = useState(defaultValues.images ?? []);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (event) => {
    event.preventDefault();
    setError("");
    if (!title.trim() || !description.trim()) {
      setError("শিরোনাম ও বিবরণ দুটোই প্রয়োজন।");
      return;
    }
    if (!deadlineDate) {
      setError("জমার শেষ তারিখ নির্বাচন করুন।");
      return;
    }
    if (!deadlineTime) {
      setError("জমার শেষ সময় নির্বাচন করুন।");
      return;
    }
    const deadlineIso = combineDeadline(deadlineDate, deadlineTime);
    if (!deadlineIso) {
      setError("জমার শেষ তারিখ ও সময় সঠিকভাবে নির্বাচন করুন।");
      return;
    }
    setLoading(true);
    try {
      await apiFetchAuthed(
        isEdit ? `/api/assignments/${assignmentId}` : "/api/assignments",
        {
          method: isEdit ? "PATCH" : "POST",
          body: JSON.stringify({
            title: title.trim(),
            targetYear,
            deadline: deadlineIso,
            description: description.trim(),
            additionalInstructions: additionalInstructions.trim(),
            images,
          }),
        }
      );
      toast.success(isEdit ? "অ্যাসাইনমেন্ট হালনাগাদ করা হয়েছে।" : "অ্যাসাইনমেন্ট প্রকাশ করা হয়েছে।");
      router.push(`${base}/assignments`);
    } catch (err) {
      setError(err?.message || "সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="portal-form dash-form" onSubmit={onSubmit}>
      <label>
        অ্যাসাইনমেন্টের শিরোনাম
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="শিরোনাম লিখুন"
          required
        />
      </label>

      <div className="field">
        <span className="field-label">বর্ষ</span>
        <AppSelect
          ariaLabel="বর্ষ"
          value={targetYear}
          onChange={(key) => setTargetYear(key)}
          items={ASSIGNMENT_YEARS.map((y) => ({
            value: y,
            label: YEAR_LABELS[y] ?? y,
          }))}
        />
      </div>

      <div className="dash-form-row">
        <div className="field">
          <span className="field-label">জমার শেষ তারিখ</span>
          <AppDateField
            ariaLabel="জমার শেষ তারিখ"
            value={deadlineDate}
            onChange={(next) => setDeadlineDate(next)}
          />
        </div>

        <div className="field">
          <span className="field-label">জমার শেষ সময়</span>
          <AppTimeField
            ariaLabel="জমার শেষ সময়"
            value={deadlineTime}
            onChange={(next) => setDeadlineTime(next)}
          />
          <p className="dash-form-hint">২৪ ঘণ্টার ফরম্যাট (যেমন: 23:59)</p>
        </div>
      </div>

      <label>
        বিবরণ
        <textarea
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="অ্যাসাইনমেন্টের বিবরণ লিখুন..."
          rows={5}
          required
        />
      </label>

      <label>
        অতিরিক্ত নির্দেশনা (ঐচ্ছিক, প্রতি লাইনে একটি)
        <textarea
          value={additionalInstructions}
          onChange={(event) => setAdditionalInstructions(event.target.value)}
          placeholder={"প্রতিটি নির্দেশনা আলাদা লাইনে লিখুন"}
          rows={4}
        />
      </label>

      <div>
        <p className="field-label">প্রশ্ন ও নির্দেশনা ছবি (ঐচ্ছিক)</p>
        <ImageUpload multiple onUpload={setImages} value={images} />
      </div>

      {error && <p className="form-error">{error}</p>}

      <div className="dash-form-actions">
        <button className="solid-action" type="submit" disabled={loading}>
          {loading
            ? "সংরক্ষণ করা হচ্ছে..."
            : isEdit
              ? "হালনাগাদ করুন"
              : "অ্যাসাইনমেন্ট প্রকাশ করুন"}
        </button>
      </div>
    </form>
  );
}
