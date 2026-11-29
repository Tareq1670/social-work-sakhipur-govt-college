"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  FaCheck,
  FaBullhorn,
  FaUserGraduate,
  FaChalkboardTeacher,
  FaUserShield,
  FaFlag,
  FaCheckCircle,
  FaKey,
  FaClock,
  FaBan,
  FaExternalLinkAlt,
} from "react-icons/fa";
import { apiFetch, apiFetchAuthed } from "@/utils/api";
import { ROLE_LABELS } from "@/utils/constants";
import { bn } from "@/utils/digits";

const DB_LABELS = {
  connected: "সংযুক্ত",
  connecting: "সংযোগ হচ্ছে",
  disconnected: "বিচ্ছিন্ন",
  disconnecting: "বিচ্ছিন্ন হচ্ছে",
  uninitialized: "অচালু",
  unknown: "অজানা",
};

function formatUptime(seconds) {
  const s = Math.max(0, Math.floor(Number(seconds) || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const parts = [];
  if (h) parts.push(`${bn(h)} ঘণ্টা`);
  if (m) parts.push(`${bn(m)} মিনিট`);
  parts.push(`${bn(sec)} সেকেন্ড`);
  return parts.join(" ");
}

const CONFIG = {
  moderator: {
    title: "মডারেশন সেটিংস",
    subtitle: "মডারেশন কার্যক্রম, সিস্টেম স্ট্যাটাস ও আপনার অনুমতির সারসংক্ষেপ।",
    counts: [
      { key: "pendingTeachers", label: "অনুমোদনের অপেক্ষায়", icon: FaCheckCircle },
      { key: "reports", label: "সক্রিয় রিপোর্ট", icon: FaFlag },
      { key: "blockedUsers", label: "ব্লক করা ব্যবহারকারী", icon: FaUserShield },
      { key: "notices", label: "মোট নোটিশ", icon: FaBullhorn },
    ],
    capabilities: [
      "শিক্ষক রেজিস্ট্রেশন অনুমোদন বা প্রত্যাখ্যান করা",
      "সকল শিক্ষার্থী ও শিক্ষকের তালিকা দেখা",
      "শিক্ষার্থী ও শিক্ষককে ব্লক/আনব্লক করা",
      "শিক্ষার্থীর বিরুদ্ধে রিপোর্ট তৈরি করা",
      "নোটিশ ও অ্যাসাইনমেন্ট তৈরি, সম্পাদনা ও মুছে ফেলা",
      "নিজের ব্লগ ব্যবস্থাপনা করা",
    ],
    links: [
      { href: "/dashboard/moderator/approvals", label: "শিক্ষক অনুমোদন", icon: FaCheckCircle },
      { href: "/dashboard/moderator/reports", label: "রিপোর্ট", icon: FaFlag },
      { href: "/dashboard/moderator/students", label: "শিক্ষার্থী তালিকা", icon: FaUserGraduate },
      { href: "/dashboard/moderator/teachers", label: "শিক্ষক তালিকা", icon: FaChalkboardTeacher },
    ],
  },
  admin: {
    title: "সিস্টেম সেটিংস",
    subtitle: "সিস্টেম স্ট্যাটাস, বিভাগের তথ্য ও প্রশাসনিক সারসংক্ষেপ।",
    counts: [
      { key: "students", label: "শিক্ষার্থী", icon: FaUserGraduate },
      { key: "teachers", label: "শিক্ষক", icon: FaChalkboardTeacher },
      { key: "moderators", label: "মডারেটর", icon: FaUserShield },
      { key: "admins", label: "অ্যাডমিন", icon: FaKey },
      { key: "pendingTeachers", label: "অনুমোদনের অপেক্ষায়", icon: FaCheckCircle },
      { key: "blockedUsers", label: "ব্লক করা ব্যবহারকারী", icon: FaBan },
    ],
    capabilities: [
      "সকল ব্যবহারকারীর ভূমিকা পরিবর্তন করা",
      "শিক্ষক রেজিস্ট্রেশন অনুমোদন বা প্রত্যাখ্যান করা",
      "ক্লাস রুটিন তৈরি, সম্পাদনা ও মুছে ফেলা",
      "সকল নোটিশ, অ্যাসাইনমেন্ট ও ব্লগ ব্যবস্থাপনা করা",
      "মডারেটরসহ সকল ব্যবহারকারীর তালিকা দেখা",
      "যেকোনো ব্যবহারকারীকে ব্লক/আনব্লক করা",
    ],
    links: [
      { href: "/dashboard/admin/roles", label: "ভূমিকা ব্যবস্থাপনা", icon: FaKey },
      { href: "/dashboard/admin/approvals", label: "শিক্ষক অনুমোদন", icon: FaCheckCircle },
      { href: "/dashboard/admin/routine", label: "ক্লাস রুটিন", icon: FaClock },
      { href: "/dashboard/admin/reports", label: "রিপোর্ট", icon: FaFlag },
    ],
  },
};

function DetailRow({ label, value }) {
  return (
    <div className="dash-detail-row">
      <span>{label}</span>
      <b>{value}</b>
    </div>
  );
}

export default function SettingsPanel({ role }) {
  const config = CONFIG[role] ?? CONFIG.moderator;

  const healthQuery = useQuery({
    queryKey: ["health"],
    queryFn: () => apiFetch("/api/health"),
    refetchInterval: 30 * 1000,
  });

  const statsQuery = useQuery({
    queryKey: ["stats", "dashboard"],
    queryFn: () => apiFetchAuthed("/api/stats/dashboard"),
    staleTime: 30 * 1000,
  });

  const health = healthQuery.data ?? {};
  const stats = statsQuery.data?.data ?? {};
  const apiOk = health.status === "ok";

  return (
    <>
      <div className="dash-page-head">
        <h1>{config.title}</h1>
        <p>{config.subtitle}</p>
      </div>

      <div className="dash-stats">
        {config.counts.map(({ key, label, icon: Icon }) => (
          <div className="dash-stat" key={key}>
            <span className="dash-stat-ic">
              <Icon />
            </span>
            <div>
              <b>
                {statsQuery.isPending ? "—" : statsQuery.isError ? "!" : bn(stats[key] ?? 0)}
              </b>
              <span>{label}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="dash-settings-grid">
        <div className="dash-card">
          <div className="dash-card-pad">
            <h2 className="dash-card-title">সিস্টেম স্ট্যাটাস</h2>
            {healthQuery.isError ? (
              <div className="dash-empty dash-empty-error">
                সিস্টেম স্ট্যাটাস আনা যায়নি।
              </div>
            ) : (
              <div className="dash-detail-list">
                <div className="dash-detail-row">
                  <span>API অবস্থা</span>
                  <b>
                    {healthQuery.isPending ? (
                      "লোড হচ্ছে…"
                    ) : (
                      <span className={`badge ${apiOk ? "badge-green" : "badge-red"}`}>
                        {apiOk ? "সক্রিয়" : health.status || "ত্রুটি"}
                      </span>
                    )}
                  </b>
                </div>
                <DetailRow
                  label="ডেটাবেস"
                  value={
                    healthQuery.isPending
                      ? "—"
                      : DB_LABELS[health.db] ?? health.db ?? "—"
                  }
                />
                <DetailRow
                  label="সার্ভার আপটাইম"
                  value={
                    healthQuery.isPending ? "—" : formatUptime(health.uptime)
                  }
                />
                <DetailRow
                  label="আপনার ভূমিকা"
                  value={ROLE_LABELS[role] ?? role}
                />
              </div>
            )}
          </div>
        </div>

        <div className="dash-card">
          <div className="dash-card-pad">
            <h2 className="dash-card-title">বিভাগের তথ্য</h2>
            <div className="dash-detail-list">
              <DetailRow label="প্রতিষ্ঠান" value="সখিপুর সরকারি কলেজ" />
              <DetailRow label="বিভাগ" value="সমাজকর্ম বিভাগ" />
              <DetailRow label="ঠিকানা" value="সখিপুর, টাঙ্গাইল, ঢাকা" />
            </div>
          </div>
        </div>

        <div className="dash-card">
          <div className="dash-card-pad">
            <h2 className="dash-card-title">আপনার অনুমতিসমূহ</h2>
            <ul className="dash-cap-list">
              {config.capabilities.map((item) => (
                <li key={item}>
                  <FaCheck />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="dash-card">
          <div className="dash-card-pad">
            <h2 className="dash-card-title">দ্রুত লিংক</h2>
            <div className="dash-quick-links">
              {config.links.map(({ href, label, icon: Icon }) => (
                <Link key={href} href={href} className="dash-quick-link">
                  <Icon />
                  {label}
                  <FaExternalLinkAlt className="dash-quick-out" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      <p className="dash-muted-note" style={{ marginTop: 14 }}>
        দ্রষ্টব্য: সংরক্ষিত (persisted) সিস্টেম কনফিগারেশন এখনো যোগ করা হয়নি — এখানে
        শুধুমাত্র সিস্টেমের বর্তমান অবস্থা ও আপনার অনুমতির সারসংক্ষেপ দেখানো হচ্ছে।
      </p>
    </>
  );
}
