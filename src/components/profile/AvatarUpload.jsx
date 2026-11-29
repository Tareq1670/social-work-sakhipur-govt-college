"use client";

import { useEffect, useId, useRef, useState } from "react";
import toast from "react-hot-toast";
import { FaCamera, FaLink, FaSpinner } from "react-icons/fa";
import { imageUploader } from "@/lib/imageUploader";
import { optimizedImageUrl } from "@/utils/image";
import { bn } from "@/utils/digits";

// Profile-picture picker for the edit page: circular live preview, click or
// drag-and-drop upload to ImageBB, or paste an image URL. The URL only reaches
// the database when the user presses Save.
//
// Constraints: JPG/PNG/WEBP only, max 2 MB. URL input accepts http/https.

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILE_BYTES = 2 * 1024 * 1024;

const formatMb = (bytes) => {
  const mb = bytes / (1024 * 1024);
  return mb >= 10 ? String(Math.round(mb)) : mb.toFixed(1);
};

function isValidImageUrl(raw) {
  const text = String(raw || "").trim();
  if (!text) return false;
  try {
    const url = new URL(text);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export default function AvatarUpload({
  value = "",
  onChange,
  name = "",
  disabled = false,
  onUploadingChange,
}) {
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [failedSrc, setFailedSrc] = useState("");
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [urlDraft, setUrlDraft] = useState("");
  const inputRef = useRef(null);
  const inputId = useId();
  const urlInputId = useId();

  const initial = (name || "?").trim().charAt(0).toUpperCase() || "?";
  const busy = uploading || disabled;
  const hasValue = typeof value === "string" && value.trim().length > 0;
  const previewSrc = hasValue ? optimizedImageUrl(value.trim(), 256) : "";
  const imgError = hasValue && failedSrc === previewSrc;

  useEffect(() => {
    onUploadingChange?.(uploading);
  }, [uploading, onUploadingChange]);

  const resetInput = () => {
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleFile = async (file) => {
    if (!file || busy) return;

    if (!ACCEPTED_TYPES.includes(file.type)) {
      resetInput();
      toast.error("শুধু JPG, PNG বা WEBP ফরম্যাটের ছবি আপলোড করা যাবে।");
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      resetInput();
      toast.error(
        `ছবিটি ${bn(formatMb(file.size))} MB — সর্বোচ্চ ${bn(2)} MB পর্যন্ত অনুমোদিত।`
      );
      return;
    }

    setUploading(true);
    const loading = toast.loading("ছবি আপলোড হচ্ছে…");
    try {
      const data = await imageUploader(file);
      if (!data?.url) throw new Error("no url");
      onChange?.(data.url);
      setShowUrlInput(false);
      setUrlDraft("");
      toast.success("ছবি আপলোড হয়েছে — পরিবর্তন সংরক্ষণ করতে ভুলবেন না।");
    } catch {
      toast.error("আপলোড ব্যর্থ হয়েছে। আবার চেষ্টা করুন।");
    } finally {
      toast.dismiss(loading);
      setUploading(false);
      resetInput();
    }
  };

  const onDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    if (busy) return;
    handleFile(event.dataTransfer?.files?.[0]);
  };

  const applyUrl = () => {
    const next = urlDraft.trim();
    if (!next) {
      toast.error("ছবির URL লিখুন।");
      return;
    }
    if (!isValidImageUrl(next)) {
      toast.error("সঠিক ছবি URL লিখুন (http/https)।");
      return;
    }
    onChange?.(next);
    setShowUrlInput(false);
    setUrlDraft("");
    toast.success("ছবির URL যোগ করা হয়েছে — পরিবর্তন সংরক্ষণ করতে ভুলবেন না।");
  };

  const clearAvatar = () => {
    onChange?.("");
    setFailedSrc("");
    setUrlDraft("");
  };

  const openPicker = () => {
    if (!busy) inputRef.current?.click();
  };

  return (
    <div className={`avatar-upload${dragging ? " is-dragging" : ""}`}>
      <div className="avatar-upload-stage">
        <label
          className={`avatar-upload-circle${busy ? " is-busy" : ""}`}
          htmlFor={inputId}
          onDragOver={(event) => {
            event.preventDefault();
            if (!busy) setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          title="প্রোফাইল ছবি নির্বাচন করুন"
        >
          <input
            id={inputId}
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
            className="avatar-upload-input"
            onChange={(event) => handleFile(event.target.files?.[0])}
            disabled={busy}
            aria-label="প্রোফাইল ছবি নির্বাচন করুন"
          />

          <span className="avatar-upload-frame">
            {hasValue && !imgError ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewSrc}
                alt="প্রোফাইল ছবি"
                decoding="async"
                loading="eager"
                onError={() => setFailedSrc(previewSrc)}
              />
            ) : (
              <span className="avatar-upload-initial" aria-hidden="true">
                {initial}
              </span>
            )}
          </span>

          <span className="avatar-upload-badge" aria-hidden="true">
            <FaCamera size={11} />
          </span>

          {uploading && (
            <span className="avatar-upload-loading" aria-live="polite">
              <FaSpinner className="avatar-upload-spin" aria-hidden="true" />
              <span className="visually-hidden">আপলোড হচ্ছে</span>
            </span>
          )}
        </label>

        {hasValue && !busy && (
          <button
            type="button"
            className="avatar-upload-remove"
            onClick={clearAvatar}
            aria-label="প্রোফাইল ছবি সরান"
            title="ছবি সরান"
          >
            <span aria-hidden="true">×</span>
          </button>
        )}
      </div>

      <div className="avatar-upload-meta">
        <button
          type="button"
          className="avatar-upload-btn"
          onClick={openPicker}
          disabled={busy}
        >
          {uploading
            ? "আপলোড হচ্ছে…"
            : hasValue
              ? "ছবি পরিবর্তন করুন"
              : "প্রোফাইল ছবি যোগ করুন"}
        </button>
        <button
          type="button"
          className="avatar-upload-btn"
          onClick={() => setShowUrlInput((v) => !v)}
          disabled={busy}
          aria-expanded={showUrlInput}
          aria-controls={urlInputId}
        >
          <FaLink aria-hidden="true" /> URL
        </button>
        {hasValue && (
          <button
            type="button"
            className="avatar-upload-clear"
            onClick={clearAvatar}
            disabled={busy}
          >
            মুছুন
          </button>
        )}
      </div>

      {showUrlInput && (
        <div className="avatar-upload-url" id={urlInputId}>
          <label className="avatar-upload-url-label" htmlFor={`${urlInputId}-input`}>
            ছবির URL
          </label>
          <div className="avatar-upload-url-row">
            <input
              id={`${urlInputId}-input`}
              type="url"
              inputMode="url"
              autoComplete="off"
              spellCheck="false"
              placeholder="https://..."
              value={urlDraft}
              onChange={(e) => setUrlDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  applyUrl();
                }
              }}
              disabled={busy}
            />
            <button
              type="button"
              className="btn btn-outline avatar-upload-url-apply"
              onClick={applyUrl}
              disabled={busy}
            >
              যোগ করুন
            </button>
          </div>
        </div>
      )}

      <p className="avatar-upload-hint">
        JPG, PNG, WEBP · সর্বোচ্চ {bn(2)} MB · টেনে আনা যায়
        {imgError && hasValue ? " · ছবিটি লোড হয়নি, বিকল্প দেখানো হচ্ছে" : ""}
      </p>
    </div>
  );
}
