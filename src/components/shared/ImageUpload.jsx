"use client";

import { useId, useRef, useState } from "react";
import toast from "react-hot-toast";
import {
  FaArrowDown,
  FaArrowUp,
  FaCloudUploadAlt,
  FaSpinner,
  FaTimes,
} from "react-icons/fa";
import { imageUploader } from "@/lib/imageUploader";
import { optimizedImageUrl } from "@/utils/image";

import { bn } from "@/utils/digits";

// `value` is the source of truth; the local copy exists only so an upload can be
// shown the instant it finishes, before the parent's state round-trips back.
//
// The parent re-syncs us whenever it hands down a genuinely different list
// (hydrating a saved document, a reset, another field's edit). That is done
// during render — comparing against the last value we saw — rather than in an
// effect, which is React's recommended "adjust state when a prop changes"
// pattern and avoids the cascading render an effect would cause. A content
// compare (not a reference compare) is required because `value` is a fresh array
// on every parent render.
//
// Two optional props turn the uploader into an ordered list (the department
// dashboard's cover strip needs "which image is the banner?" and "move it up"):
//   `onMove`   (index, direction) => void — renders the ▲/▼ buttons
//   `badgeFor` (index) => string|null  — renders a small label on an item
// Both are inert when absent, so the other callers are unaffected.
export default function ImageUpload({
  onUpload,
  multiple = false,
  value = [],
  onMove,
  badgeFor,
  ariaLabel,
  ariaDescribedBy,
  maxSizeMB,
}) {
  const incoming = Array.isArray(value) ? value : [];
  const [images, setImages] = useState(incoming);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);
  const inputId = useId();

  const [lastSeen, setLastSeen] = useState(() => JSON.stringify(incoming));
  const incomingKey = JSON.stringify(incoming);
  if (incomingKey !== lastSeen) {
    setLastSeen(incomingKey);
    setImages(incoming);
  }

  const commit = (next) => {
    setImages(next);
    setLastSeen(JSON.stringify(next));
    onUpload?.(next);
  };

  const handleFiles = async (fileList) => {
    const picked = Array.from(fileList || []).filter((file) =>
      file.type.startsWith("image/")
    );
    if (picked.length === 0) return;

    // Optional cap for hosts with a hard upload limit (the hero editor uses 2 MB).
    // Oversized files are rejected before they ever reach ImageBB.
    const limitBytes = maxSizeMB ? maxSizeMB * 1024 * 1024 : 0;
    const oversized = limitBytes
      ? picked.filter((file) => file.size > limitBytes)
      : [];
    const accepted = picked.filter((file) => !oversized.includes(file));
    if (oversized.length > 0) {
      toast.error(
        `${bn(oversized.length)} টি ছবি ${bn(maxSizeMB)} MB-এর বড়, তাই আপলোড করা যায়নি।`
      );
    }
    const files = multiple ? accepted : accepted.slice(0, 1);
    if (files.length === 0) return;

    setUploading(true);
    const loading = toast.loading("আপলোড হচ্ছে…");
    try {
      const uploaded = [];
      for (const file of files) {
        const data = await imageUploader(file);
        if (data?.url) uploaded.push(data.url);
      }
      if (uploaded.length === 0) throw new Error("no url");
      commit(multiple ? [...images, ...uploaded] : uploaded);
      toast.success(
        uploaded.length > 1
          ? `${bn(uploaded.length)} টি ছবি আপলোড হয়েছে`
          : "ছবি আপলোড হয়েছে"
      );
    } catch {
      toast.error("আপলোড ব্যর্থ হয়েছে। আবার চেষ্টা করুন।");
    } finally {
      toast.dismiss(loading);
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const remove = (index) => commit(images.filter((_, i) => i !== index));

  const onDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    if (uploading) return;
    handleFiles(event.dataTransfer?.files);
  };

  return (
    <div className={`img-upload${dragging ? " is-dragging" : ""}`}>
      {images.length > 0 && (
        <ul className="img-upload-grid">
          {images.map((src, i) => {
            const badge = badgeFor?.(i) ?? null;
            return (
              <li key={`${src}-${i}`} className="img-upload-item">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={optimizedImageUrl(src, 384)}
                  alt={`আপলোড করা ছবি ${bn(i + 1)}`}
                  loading="lazy"
                  decoding="async"
                />
                {badge ? <span className="img-upload-badge">{badge}</span> : null}
                {onMove ? (
                  <span className="img-upload-move">
                    <button
                      type="button"
                      onClick={() => onMove(i, -1)}
                      disabled={i === 0}
                      aria-label={`ছবি ${bn(i + 1)} উপরে সরান`}
                      title="উপরে সরান"
                    >
                      <FaArrowUp />
                    </button>
                    <button
                      type="button"
                      onClick={() => onMove(i, 1)}
                      disabled={i === images.length - 1}
                      aria-label={`ছবি ${bn(i + 1)} নিচে সরান`}
                      title="নিচে সরান"
                    >
                      <FaArrowDown />
                    </button>
                  </span>
                ) : null}
                <button
                  type="button"
                  className="img-upload-remove"
                  onClick={() => remove(i)}
                  aria-label={`ছবি ${bn(i + 1)} মুছুন`}
                >
                  <FaTimes size={11} />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <label
        className="img-upload-drop"
        htmlFor={inputId}
        onDragOver={(event) => {
          event.preventDefault();
          if (!uploading) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
      >
        <input
          id={inputId}
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple={multiple}
          className="img-upload-input"
          onChange={(event) => handleFiles(event.target.files)}
          disabled={uploading}
          aria-label={ariaLabel}
          aria-describedby={ariaDescribedBy}
          aria-busy={uploading}
        />
        <span className="img-upload-icon" aria-hidden="true">
          {uploading ? (
            <FaSpinner className="img-upload-spin" />
          ) : (
            <FaCloudUploadAlt />
          )}
        </span>
        <span className="img-upload-title">
          {uploading
            ? "আপলোড হচ্ছে…"
            : multiple
              ? "ছবি এখানে টেনে আনুন বা ব্রাউজ করতে ক্লিক করুন"
              : "ছবি আপলোড করতে ক্লিক করুন"}
        </span>
        <span className="img-upload-hint">
          {multiple
            ? `যত খুশি যোগ করুন · ${bn(images.length)} টি যোগ করা হয়েছে · JPG, PNG, WEBP${
                maxSizeMB ? ` · সর্বোচ্চ ${bn(maxSizeMB)} MB` : ""
              }`
            : `JPG, PNG, WEBP${maxSizeMB ? ` · সর্বোচ্চ ${bn(maxSizeMB)} MB` : ""}`}
        </span>
      </label>
    </div>
  );
}
