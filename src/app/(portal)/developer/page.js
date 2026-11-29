import { FaHeart, FaUsers, FaGraduationCap, FaDatabase } from "react-icons/fa";
import PageHero from "@/components/portal/PageHero";
import { developer } from "@/data/seed";

const highlights = [
  { icon: <FaGraduationCap />, label: "শিক্ষা" },
  { icon: <FaUsers />, label: "সম্প্রদায়" },
  { icon: <FaDatabase />, label: "তথ্য" },
  { icon: <FaHeart />, label: "সেবা" },
];

export default function DeveloperPage() {
  return (
    <>
      <PageHero eyebrow="ডেভেলপার" title="ডেভেলপার">
        <p>এই পোর্টাল তৈরির পেছনে থাকা প্রযুক্তি ও পরিচিতি।</p>
      </PageHero>

      <div className="dev-card" style={{ marginBottom: "26px" }}>
        <div className="dev-avatar">SW</div>
        <h3>{developer.name}</h3>
        <span className="dev-role">{developer.role}</span>
        <p>{developer.bio}</p>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: "10px",
            marginTop: "20px",
          }}
        >
          {highlights.map((h) => (
            <span key={h.label} className="badge badge-green">
              {h.icon} {h.label}
            </span>
          ))}
        </div>
      </div>

      <div className="portal-section">
        <div className="portal-section-head">
          <div className="portal-section-title">প্রযুক্তি স্ট্যাক</div>
        </div>
        <div className="stack-grid">
          {developer.stack.map((item) => (
            <div key={item.name} className="stack-item">
              <div className="stack-icon">{item.icon}</div>
              <div>
                <b style={{ display: "block" }}>{item.name}</b>
              </div>
              <span>{item.role}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="callout" style={{ marginTop: "26px" }}>
        কোনোরকম বাগ, ফিচার সাজেশন বা কন্টেন্ট আপডেটের জন্য{" "}
        <b>বিভাগীয় কার্যালয়</b>-এ যোগাযোগ করুন অথবা ইমেইল করুন{" "}
        <b>socialworksgc.edu.bd</b>-এ।
      </div>
    </>
  );
}