"use client";

import { useState } from "react";
import { optimizedImageUrl } from "@/utils/image";

export default function UserAvatar({
  src = "",
  name = "",
  size = 256,
  className = "",
  alt,
}) {
  const [failedSrc, setFailedSrc] = useState("");
  const cleanSrc = typeof src === "string" ? src.trim() : "";
  const previewSrc = cleanSrc ? optimizedImageUrl(cleanSrc, size) : "";
  const initial = (name || "?").trim().charAt(0).toUpperCase() || "?";
  const imgError = Boolean(previewSrc) && failedSrc === previewSrc;

  if (previewSrc && !imgError) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={previewSrc}
        alt={alt || name || "প্রোফাইল ছবি"}
        className={className}
        decoding="async"
        loading="lazy"
        onError={() => setFailedSrc(previewSrc)}
      />
    );
  }

  return (
    <span className={className} aria-hidden={alt ? undefined : "true"}>
      {initial}
    </span>
  );
}