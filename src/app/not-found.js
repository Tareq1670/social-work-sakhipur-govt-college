import Link from "next/link";
import { FaHome, FaSearch } from "react-icons/fa";

export default function NotFound() {
  return (
    <div className="not-found-page">
      <div className="not-found-inner">
        <div className="not-found-code">৪০৪</div>
        <h2>পেজটি পাওয়া যায়নি</h2>
        <p>
          যে পেজটি আপনি খুঁজছেন সেটি সরানো হয়েছে, নাম পরিবর্তন হয়েছে বা
          অস্থায়ীভাবে অনুপলব্ধ।
        </p>
        <div style={{ display: "flex", gap: "10px", justifyContent: "center", flexWrap: "wrap" }}>
          <Link href="/" className="btn btn-primary">
            <FaHome /> হোমে যান
          </Link>
          <Link href="/notices" className="btn btn-outline">
            <FaSearch /> নোটিশ খুঁজুন
          </Link>
        </div>
      </div>
    </div>
  );
}