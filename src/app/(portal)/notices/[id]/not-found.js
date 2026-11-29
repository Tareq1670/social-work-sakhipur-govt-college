import Link from "next/link";
import { FaArrowLeft, FaSearch } from "react-icons/fa";

/** Shown when `notFound()` fires for a missing/invalid notice id. */
export default function NoticeNotFound() {
  return (
    <section className="portal-section page-width">
      <div className="empty-state">
        <div className="empty-icon">🗒️</div>
        <h3>নোটিশ পাওয়া যায়নি</h3>
        <p>
          এই নোটিশটি সরানো হয়েছে অথবা লিংকটি সঠিক নয়। নোটিশ বোর্ড থেকে
          সর্বশেষ প্রজ্ঞাপনগুলো দেখতে পারেন।
        </p>
        <div className="detail-actions" style={{ justifyContent: "center" }}>
          <Link href="/notices" className="btn btn-primary">
            <FaArrowLeft aria-hidden="true" /> সকল নোটিশ
          </Link>
          <Link href="/" className="btn btn-outline">
            <FaSearch aria-hidden="true" /> হোমে যান
          </Link>
        </div>
      </div>
    </section>
  );
}
