"use client";

import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { FaFacebookF, FaLink, FaMobileAlt, FaShareAlt } from "react-icons/fa";
import { apiFetch } from "@/utils/api";

export default function ShareButton({ blogId, title }) {
  const [open, setOpen] = useState(false);
  const [count, setCount] = useState(null);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const handleClick = (event) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  const shareUrl = () =>
    typeof window !== "undefined" ? window.location.href : "";

  // Fire-and-forget counter bump; sharing must never be blocked by the API.
  const record = () => {
    apiFetch(`/api/blogs/${blogId}/share`, { method: "POST" })
      .then((res) => {
        if (res?.success) setCount(res.data?.shareCount ?? null);
      })
      .catch(() => {});
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl());
      toast.success("লিংক কপি হয়েছে!");
      record();
    } catch {
      toast.error("লিংক কপি করা যায়নি।");
    }
    setOpen(false);
  };

  const shareToFacebook = () => {
    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl())}`,
      "_blank",
      "noopener,noreferrer,width=640,height=520"
    );
    record();
    setOpen(false);
  };

  const shareNative = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title, url: shareUrl() });
        record();
      } catch {
        // User dismissed the native share sheet — nothing to do.
      }
    } else {
      await copy();
      return;
    }
    setOpen(false);
  };

  return (
    <div className="share-wrap" ref={wrapRef}>
      <button
        type="button"
        className="share-trigger"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <FaShareAlt /> Share{count != null ? ` · ${count}` : ""}
      </button>

      {open && (
        <div className="share-menu" role="menu">
          <button type="button" role="menuitem" onClick={shareToFacebook}>
            <FaFacebookF /> Share on Facebook
          </button>
          <button type="button" role="menuitem" onClick={copy}>
            <FaLink /> Copy link
          </button>
          <button type="button" role="menuitem" onClick={shareNative}>
            <FaMobileAlt /> Share directly
          </button>
        </div>
      )}
    </div>
  );
}
