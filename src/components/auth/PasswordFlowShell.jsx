"use client";

import Link from "next/link";
import Image from "next/image";
import { FaCheck } from "react-icons/fa";
import { motion } from "framer-motion";

const points = [
  "নোটিশ, ব্লগ, অ্যাসাইনমেন্ট সব এক জায়গায়",
  "নিরাপদ লগইন ও সেশন ম্যানেজমেন্ট",
  "২৪/৭ এক্সেস, যেকোনো ডিভাইস থেকে",
];

export default function PasswordFlowShell({ title, subtitle, children }) {
  return (
    <div className="auth-page">
      <aside className="auth-left">
        <Link href="/" className="auth-brand">
          <span className="brand-icon">
            <Image
              src="/Images/main-logo.jpg"
              alt="সখিপুর সরকারি কলেজের প্রতীক"
              width={46}
              height={46}
              sizes="46px"
              loading="eager"
            />
          </span>
          <b>সখিপুর সরকারি কলেজ</b>
        </Link>

        <motion.div
          className="auth-hero"
          initial={{ opacity: 0, x: -18 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        >
          <h2>
            সমাজকর্ম বিভাগের
            <br />
            ডিজিটাল পোর্টালে
            <br />
            স্বাগতম
          </h2>
          <p>
            নোটিশ থেকে রুটিন, ব্লগ থেকে অ্যাসাইনমেন্ট — শিক্ষক ও শিক্ষার্থীদের
            জন্য সব তথ্য এক প্ল্যাটফর্মে।
          </p>
          <ul className="auth-points">
            {points.map((p, i) => (
              <motion.li
                key={p}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.45, delay: 0.15 + i * 0.08, ease: [0.22, 1, 0.36, 1] }}
              >
                <span className="tick">
                  <FaCheck />
                </span>
                {p}
              </motion.li>
            ))}
          </ul>
        </motion.div>

        <p className="auth-foot">© ২০২৬ — জ্ঞান, দক্ষতা ও মানবিক মূল্যবোধ</p>
      </aside>

      <section className="auth-right">
        <motion.div
          className="auth-box"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="auth-box-head">
            <h3>{title}</h3>
            <p>{subtitle}</p>
          </div>
          {children}
        </motion.div>
      </section>
    </div>
  );
}
