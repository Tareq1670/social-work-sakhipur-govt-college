"use client";

import { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { Button } from "@heroui/react";
import { FaTimes, FaPlus } from "react-icons/fa";
import ImageUpload from "@/components/shared/ImageUpload";
import { apiFetchAuthed } from "@/utils/api";
import "./faculty-dashboard.css";

// Mirrors MAX_LISTS / MAX_LIST_ITEM in server/controllers/facultyController.js
// so the editor can never build a payload the API would silently truncate.
const MAX_QUALIFICATIONS = 12;
const MAX_QUALIFICATION_LENGTH = 200;

// Only the fields this page owns. Everything else on the Faculty document
// (bio, phone, office hours, specializations, subjects, …) is left untouched:
// the API PATCH is partial, so omitting a key preserves the stored value.
const EMPTY_FORM = {
  name: "",
  designation: "প্রভাষক",
  statusBadge: "",
  avatar: "",
  qualifications: [],
  featured: false,
  isPublic: true,
};

const toForm = (row) => ({
  ...EMPTY_FORM,
  name: row?.name ?? "",
  designation: row?.designation ?? "প্রভাষক",
  statusBadge: row?.statusBadge ?? "",
  avatar: row?.avatar ?? "",
  qualifications: Array.isArray(row?.qualifications) ? row.qualifications : [],
  featured: Boolean(row?.featured),
  isPublic: row?.isPublic !== false,
});

// Add/remove row editor for the qualifications list. Values are kept as raw
// strings (including empty ones) so a blank row can be typed into before being
// filtered out on save.
function ListEditor({ label, value, onChange }) {
  const items = Array.isArray(value) ? value : [];
  const full = items.length >= MAX_QUALIFICATIONS;

  return (
    <div className="dept-list-editor" role="group" aria-label={label}>
      {items.map((item, index) => (
        <div className="dept-list-row" key={index}>
          <input
            type="text"
            value={item}
            maxLength={MAX_QUALIFICATION_LENGTH}
            aria-label={`${label} — আইটেম ${index + 1}`}
            onChange={(event) => {
              const next = items.slice();
              next[index] = event.target.value;
              onChange(next);
            }}
          />
          <button
            type="button"
            className="dash-icon-btn danger"
            aria-label={`${label} — ${index + 1} নম্বর আইটেম সরান`}
            onClick={() => onChange(items.filter((_, i) => i !== index))}
          >
            <FaTimes />
          </button>
        </div>
      ))}
      {!full && (
        <button
          type="button"
          className="dept-add-row"
          aria-label={`${label} — নতুন আইটেম যোগ করুন`}
          onClick={() => onChange([...items, ""])}
        >
          <FaPlus /> আইটেম যোগ করুন
        </button>
      )}
    </div>
  );
}

export default function FacultyEditor({ row = null, onClose, onSaved }) {
  const isEdit = Boolean(row) && Boolean(row?._id);
  const linked = Boolean(row?.userId);

  const [form, setForm] = useState(() => toForm(row));

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const setField = (name, value) => setForm((prev) => ({ ...prev, [name]: value }));

  const mutation = useMutation({
    mutationFn: (payload) => {
      const path = isEdit ? `/api/faculty/${row._id}` : "/api/faculty";
      return apiFetchAuthed(path, {
        method: isEdit ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      });
    },
    onSuccess: (res) => {
      if (!res.success) throw new Error(res.message);
      toast.success(isEdit ? "শিক্ষক প্রোফাইল হালনাগাদ হয়েছে।" : "শিক্ষক যোগ করা হয়েছে।");
      onSaved?.();
    },
    onError: (err) => toast.error(err?.message || "সংরক্ষণ করা যায়নি।"),
  });

  const handleSubmit = (event) => {
    event.preventDefault();

    const name = form.name.trim();
    if (!name) {
      toast.error("শিক্ষকের নাম আবশ্যক।");
      return;
    }

    // Empty list rows are dropped rather than stored as "".
    const clean = (list) => list.map((item) => item.trim()).filter(Boolean);

    mutation.mutate({
      name,
      designation: form.designation.trim() || "প্রভাষক",
      statusBadge: form.statusBadge.trim(),
      avatar: form.avatar,
      qualifications: clean(form.qualifications),
      featured: form.featured,
      isPublic: form.isPublic,
    });
  };

  return (
    <div
      className="dash-modal dept-modal"
      role="dialog"
      aria-modal="true"
      aria-label="শিক্ষক প্রোফাইল"
    >
      <button
        type="button"
        className="dash-modal-scrim"
        aria-label="বন্ধ করুন"
        onClick={() => !mutation.isPending && onClose()}
      />
      <div className="dash-modal-panel dept-modal-panel">
        <button
          type="button"
          className="dash-modal-close"
          aria-label="বন্ধ করুন"
          disabled={mutation.isPending}
          onClick={onClose}
        >
          <FaTimes />
        </button>

        <div className="dash-modal-head">
          <div>
            <h3>{isEdit ? "শিক্ষক প্রোফাইল সম্পাদনা" : "নতুন শিক্ষক যোগ করুন"}</h3>
            <p>
              {linked
                ? "এই প্রোফাইলটি একটি শিক্ষক অ্যাকাউন্টের সাথে যুক্ত — এখানে করা পরিবর্তন কেবল প্রদর্শনের প্রোফাইলে প্রভাব ফেলে।"
                : "বিভাগ পরিচিতি পাতায় দেখানোর জন্য শিক্ষকের তথ্য দিন।"}
            </p>
          </div>
        </div>

        <form className="portal-form dept-modal-form" onSubmit={handleSubmit}>
          <div className="dept-field">
            <label htmlFor="faculty-name">পুরো নাম *</label>
            <input
              id="faculty-name"
              type="text"
              autoComplete="name"
              maxLength={120}
              value={form.name}
              onChange={(event) => setField("name", event.target.value)}
            />
          </div>

          <div className="dept-field">
            <label htmlFor="faculty-designation">পদবি</label>
            <input
              id="faculty-designation"
              type="text"
              maxLength={200}
              value={form.designation}
              placeholder="যেমন: সহকারী অধ্যাপক"
              onChange={(event) => setField("designation", event.target.value)}
            />
          </div>

          <div className="dept-field">
            <label htmlFor="faculty-status">স্ট্যাটাস</label>
            <input
              id="faculty-status"
              type="text"
              list="faculty-status-options"
              maxLength={200}
              value={form.statusBadge}
              placeholder="যেমন: অবসরপ্রাপ্ত / ট্রান্সফার"
              onChange={(event) => setField("statusBadge", event.target.value)}
            />
            <datalist id="faculty-status-options">
              <option value="অবসরপ্রাপ্ত" />
              <option value="ট্রান্সফার" />
              <option value="প্রেষণে কর্মরত" />
            </datalist>
            <small className="dept-field-help">
              কার্ডে রঙিন পিল হিসেবে দেখা যাবে। খালি রাখলে কোনো ব্যাজ থাকবে না।
            </small>
          </div>

          <div className="dept-field">
            <span className="dept-field-label">শিক্ষাগত যোগ্যতা</span>
            <ListEditor
              label="শিক্ষাগত যোগ্যতা"
              value={form.qualifications}
              onChange={(next) => setField("qualifications", next)}
            />
            <small className="dept-field-help">
              একাধিক যোগ্যতা যোগ করতে পারেন (যেমন: এম.এস.এস., পিএইচডি)।
            </small>
          </div>

          <div className="dept-field dept-field-wide">
            <span className="dept-field-label">ছবি</span>
            <ImageUpload
              key={`avatar-${form.avatar ? "1" : "0"}`}
              value={form.avatar ? [form.avatar] : []}
              onUpload={(urls) => setField("avatar", urls[0] ?? "")}
            />
            <small className="dept-field-help">
              বর্গাকার (১:১) ছবি সবচেয়ে ভালো দেখায়। আপলোড করা ছবি এখানেই
              প্রিভিউ হিসেবে দেখা যাবে এবং পাবলিক কার্ডে গোল ফ্রেমে দেখানো হবে।
            </small>
          </div>

          <div className="dept-field dept-check-field">
            <label className="dash-check">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(event) => setField("featured", event.target.checked)}
              />
              প্রধান হিসেবে প্রদর্শন করুন
            </label>
            <label className="dash-check">
              <input
                type="checkbox"
                checked={form.isPublic}
                onChange={(event) => setField("isPublic", event.target.checked)}
              />
              পাবলিক পাতায় দেখান
            </label>
          </div>

          <div className="dash-modal-actions">
            <Button variant="tertiary" isDisabled={mutation.isPending} onPress={onClose}>
              বাতিল
            </Button>
            <Button
              variant="primary"
              type="submit"
              isPending={mutation.isPending}
              isDisabled={mutation.isPending}
            >
              {mutation.isPending ? "সংরক্ষণ হচ্ছে…" : "সংরক্ষণ করুন"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
