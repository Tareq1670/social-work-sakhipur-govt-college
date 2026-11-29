import Link from "next/link";
import { FaMapMarkerAlt } from "react-icons/fa";
import { sideLink } from "@/data/seed";

export default function PortalFooter() {
  return (
    <footer className="portal-footer">
      <div className="portal-footer-main">
        <div className="portal-footer-brand">
          <h4>সখিপুর সরকারি কলেজ</h4>
          <p className="fs-6 mb-1 fw-semibold">সমাজকর্ম বিভাগ</p>
          <p>
            জ্ঞান, দক্ষতা ও মানবিক মূল্যবোধের সমন্বয়ে দক্ষ সমাজকর্মী তৈরির
            প্রতিশ্রুতি। এই পোর্টাল থেকে নোটিশ, ব্লগ, অ্যাসাইনমেন্ট ও ক্লাস রুটিন
            সহজে পাওয়া যায়।
          </p>
        </div>

        <div>
          <h4>গুরুত্বপূর্ণ লিংক</h4>
          <div className="portal-footer-links">
            {sideLink.map((link) => (
              <Link key={link.href} href={link.href}>
                {link.label}
              </Link>
            ))}
          </div>
        </div>

        <div>
          <h4>শিক্ষার্থী সেবা</h4>
          <div className="portal-footer-links">
            <Link href="/dashboard">শিক্ষার্থী ড্যাশবোর্ড</Link>
            <Link href="/auth/login">লগ ইন</Link>
            <Link href="/auth/register">নিবন্ধন</Link>
            <Link href="/developer">ডেভেলপার</Link>
          </div>
        </div>

        <div>
          <h4>যোগাযোগ</h4>
          <div className="portal-footer-contact">
            <span>
              <FaMapMarkerAlt /> সখিপুর (ব্যবস্থাপনা ও কলেজ রোড) – ১৯০০, টাঙ্গাইল, বাংলাদেশ
            </span>
          </div>
        </div>
      </div>

      <div className="portal-footer-bottom">
        © ২০২৬ <b>সমাজকর্ম বিভাগ</b>, সখিপুর সরকারি কলেজ — সর্বস্বত্ব সংরক্ষিত
      </div>
    </footer>
  );
}