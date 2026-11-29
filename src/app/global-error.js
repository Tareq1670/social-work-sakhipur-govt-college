"use client";

// Replaces the root layout when an error escapes it, so this file must render
// its own document and cannot rely on the app's global styles.
export default function GlobalError({ error, retry }) {
  return (
    <html lang="bn">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif" }}>
        <title>সমস্যা হয়েছে — সমাজকর্ম বিভাগ</title>
        <div
          style={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            padding: "64px 20px",
            background: "#f0fdf4",
            color: "#052e16",
          }}
        >
          <div style={{ maxWidth: 480 }}>
            <div
              style={{
                fontSize: 120,
                fontWeight: 800,
                lineHeight: 1,
                letterSpacing: 2,
                color: "#0d7a50",
              }}
            >
              ৫০০
            </div>
            <h2 style={{ fontSize: 26, fontWeight: 700, margin: "8px 0 10px" }}>
              কিছু ভুল হয়েছে
            </h2>
            <p style={{ color: "#4b5563", marginBottom: 24 }}>
              অ্যাপ্লিকেশন লোড করার সময় একটি গুরুতর সমস্যা হয়েছে। অনুগ্রহ করে
              আবার চেষ্টা করুন।
            </p>
            <button
              type="button"
              onClick={() => retry()}
              style={{
                border: 0,
                borderRadius: 10,
                padding: "12px 20px",
                background: "#0d7a50",
                color: "#ffffff",
                fontWeight: 700,
                fontSize: 15,
                cursor: "pointer",
              }}
            >
              আবার চেষ্টা করুন
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
