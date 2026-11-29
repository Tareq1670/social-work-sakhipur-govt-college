"use client";

import Link from "next/link";
import { useEffect } from "react";
import { FaHome, FaRedo } from "react-icons/fa";

export default function Error({ error, retry }) {
  useEffect(() => {
    // Surface the error for local debugging / future reporting hook.
    console.error(error);
  }, [error]);

  return (
    <div className="not-found-page">
      <div className="not-found-inner">
        <div className="not-found-code">৫০০</div>
        <h2>কিছু ভুল হয়েছে</h2>
        <p>
          পেজটি লোড করার সময় একটি অপ্রত্যাশিত সমস্যা হয়েছে। অনুগ্রহ করে আবার
          চেষ্টা করুন।
        </p>
        {error?.digest && (
          <p className="error-digest">ত্রুটি কোড: {error.digest}</p>
        )}
        <div
          style={{
            display: "flex",
            gap: "10px",
            justifyContent: "center",
            flexWrap: "wrap",
          }}
        >
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => retry()}
          >
            <FaRedo /> আবার চেষ্টা করুন
          </button>
          <Link href="/" className="btn btn-outline">
            <FaHome /> হোমে যান
          </Link>
        </div>
      </div>
    </div>
  );
}
