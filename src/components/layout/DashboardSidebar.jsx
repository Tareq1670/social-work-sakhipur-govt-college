"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  FaTachometerAlt,
  FaBullhorn,
  FaClipboardList,
  FaNewspaper,
  FaUserGraduate,
  FaChalkboardTeacher,
  FaUserShield,
  FaFlag,
  FaCheckCircle,
  FaClock,
  FaKey,
  FaCog,
  FaUser,
  FaUserCog,
  FaSignOutAlt,
  FaUniversity,
  FaImages,
} from "react-icons/fa";
import { authClient } from "@/lib/auth-client";
import { ROLE_LABELS } from "@/utils/constants";
import ConfirmDialog from "@/components/shared/ConfirmDialog";

const group = (base) => [
  {
    label: "নোটিশ",
    icon: FaBullhorn,
    children: [
      { label: "সকল নোটিশ", href: `${base}/notices` },
      { label: "নতুন নোটিশ", href: `${base}/notices/create` },
    ],
  },
  {
    label: "অ্যাসাইনমেন্ট",
    icon: FaClipboardList,
    children: [
      { label: "সকল অ্যাসাইনমেন্ট", href: `${base}/assignments` },
      { label: "নতুন অ্যাসাইনমেন্ট", href: `${base}/assignments/create` },
    ],
  },
];

const NAV = {
  teacher: [
    { label: "ওভারভিউ", href: "/dashboard/teacher/overview", icon: FaTachometerAlt },
    ...group("/dashboard/teacher"),
    { label: "আমার ব্লগ", href: "/dashboard/teacher/blogs", icon: FaNewspaper },
    { label: "শিক্ষার্থী", href: "/dashboard/teacher/students", icon: FaUserGraduate },
    { label: "রিপোর্ট", href: "/dashboard/teacher/reports", icon: FaFlag },
    {
      label: "ক্লাস রুটিন",
      icon: FaClock,
      children: [
        { label: "ক্লাস রুটিন", href: "/dashboard/teacher/routine" },
        { label: "নতুন রুটিন", href: "/dashboard/teacher/routine/create" },
      ],
    },
  ],
  moderator: [
    { label: "ওভারভিউ", href: "/dashboard/moderator/overview", icon: FaTachometerAlt },
    ...group("/dashboard/moderator"),
    { label: "আমার ব্লগ", href: "/dashboard/moderator/blogs", icon: FaNewspaper },
    { label: "শিক্ষার্থী", href: "/dashboard/moderator/students", icon: FaUserGraduate },
    { label: "শিক্ষক", href: "/dashboard/moderator/teachers", icon: FaChalkboardTeacher },
    { label: "রিপোর্ট", href: "/dashboard/moderator/reports", icon: FaFlag },
    { label: "অনুমোদন", href: "/dashboard/moderator/approvals", icon: FaCheckCircle },
    {
      label: "বিভাগ পরিচিতি",
      icon: FaUniversity,
      children: [
        { label: "সারসংক্ষেপ", href: "/dashboard/moderator/department-info" },
        { label: "পরিচিতি", href: "/dashboard/moderator/department-info/overview" },
        { label: "শিক্ষকমণ্ডলী", href: "/dashboard/moderator/department-info/faculty" },
        { label: "একাডেমিক", href: "/dashboard/moderator/department-info/academic" },
        { label: "সুযোগ-সুবিধা", href: "/dashboard/moderator/department-info/facilities" },
        { label: "কার্যক্রম", href: "/dashboard/moderator/department-info/activities" },
        { label: "গ্যালারি ও মতামত", href: "/dashboard/moderator/department-info/gallery" },
        { label: "নোটিশ ও যোগাযোগ", href: "/dashboard/moderator/department-info/contact" },
        { label: "প্রশ্নোত্তর", href: "/dashboard/moderator/department-info/faq" },
        { label: "শিক্ষক পরিচিতি", href: "/dashboard/moderator/faculty-management" },
      ],
    },
    { label: "সেটিংস", href: "/dashboard/moderator/settings", icon: FaCog },
  ],
  admin: [
    { label: "ওভারভিউ", href: "/dashboard/admin/overview", icon: FaTachometerAlt },
    ...group("/dashboard/admin"),
    { label: "সকল ব্লগ", href: "/dashboard/admin/blogs", icon: FaNewspaper },
    { label: "হিরো সেকশন", href: "/dashboard/admin/hero-management", icon: FaImages },
    { label: "শিক্ষার্থী", href: "/dashboard/admin/students", icon: FaUserGraduate },
    { label: "শিক্ষক", href: "/dashboard/admin/teachers", icon: FaChalkboardTeacher },
    { label: "মডারেটর", href: "/dashboard/admin/moderators", icon: FaUserShield },
    { label: "অ্যাডমিন", href: "/dashboard/admin/admins", icon: FaUserCog },
    { label: "অনুমোদন", href: "/dashboard/admin/approvals", icon: FaCheckCircle },
    { label: "রিপোর্ট", href: "/dashboard/admin/reports", icon: FaFlag },
    {
      label: "ক্লাস রুটিন",
      icon: FaClock,
      children: [
        { label: "ক্লাস রুটিন", href: "/dashboard/admin/routine" },
        { label: "নতুন রুটিন", href: "/dashboard/admin/routine/create" },
      ],
    },
    { label: "ভূমিকা ব্যবস্থাপনা", href: "/dashboard/admin/roles", icon: FaKey },
    {
      label: "বিভাগ পরিচিতি",
      icon: FaUniversity,
      children: [
        { label: "সারসংক্ষেপ", href: "/dashboard/admin/department-info" },
        { label: "পরিচিতি", href: "/dashboard/admin/department-info/overview" },
        { label: "শিক্ষকমণ্ডলী", href: "/dashboard/admin/department-info/faculty" },
        { label: "একাডেমিক", href: "/dashboard/admin/department-info/academic" },
        { label: "সুযোগ-সুবিধা", href: "/dashboard/admin/department-info/facilities" },
        { label: "কার্যক্রম", href: "/dashboard/admin/department-info/activities" },
        { label: "গ্যালারি ও মতামত", href: "/dashboard/admin/department-info/gallery" },
        { label: "নোটিশ ও যোগাযোগ", href: "/dashboard/admin/department-info/contact" },
        { label: "প্রশ্নোত্তর", href: "/dashboard/admin/department-info/faq" },
        { label: "শিক্ষক পরিচিতি", href: "/dashboard/admin/faculty-management" },
      ],
    },
    { label: "সেটিংস", href: "/dashboard/admin/settings", icon: FaCog },
  ],
};

export default function DashboardSidebar({ user, open, onClose }) {
  const pathname = usePathname();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);
  const [signOutOpen, setSignOutOpen] = useState(false);

  const role = user?.role;
  const sections = NAV[role] ?? [];

  const isActive = (href) => pathname === href;

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await authClient.signOut();
    } finally {
      setSigningOut(false);
      setSignOutOpen(false);
      router.replace("/");
    }
  };

  return (
    <>
      <aside
        className={`dash-sidebar${open ? " open" : ""}`}
        aria-label="ড্যাশবোর্ড নেভিগেশন"
      >
        <Link href="/" className="dash-brand" onClick={onClose}>
          <Image src="/Images/Logo-Social.jpg" alt="" width={40} height={40} />
          <span>
            <strong>সমাজকর্ম বিভাগ</strong>
            <small>{ROLE_LABELS[role] ?? ""} প্যানেল</small>
          </span>
        </Link>

        <nav className="dash-nav">
          {sections.map((item) => {
            const ItemIcon = item.icon;

            if (item.children) {
              return (
                <div className="dash-group" key={item.label}>
                  <span className="dash-group-label">
                    <ItemIcon className="dash-ic" />
                    {item.label}
                  </span>
                  <div className="dash-sub">
                    {item.children.map((child) => (
                      <Link
                        key={child.href}
                        href={child.href}
                        onClick={onClose}
                        className={`dash-link${isActive(child.href) ? " active" : ""}`}
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                </div>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`dash-link${isActive(item.href) ? " active" : ""}`}
              >
                <ItemIcon className="dash-ic" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="dash-sidebar-foot">
          <Link href="/profile" onClick={onClose} className="dash-link">
            <FaUser className="dash-ic" />
            আমার প্রোফাইল
          </Link>
          <button
            type="button"
            className="dash-link dash-logout"
            onClick={() => setSignOutOpen(true)}
            disabled={signingOut}
          >
            <FaSignOutAlt className="dash-ic" />
            {signingOut ? "লগ আউট হচ্ছে…" : "লগ আউট"}
          </button>
        </div>
      </aside>

      {open && (
        <button
          type="button"
          className="dash-scrim"
          aria-label="মেনু বন্ধ করুন"
          onClick={onClose}
        />
      )}

      <ConfirmDialog
        isOpen={signOutOpen}
        onOpenChange={setSignOutOpen}
        status="accent"
        title="অ্যাকাউন্ট থেকে লগ আউট করবেন?"
        description="ড্যাশবোর্ড ব্যবহার করতে আবার লগইন করতে হবে। অসংরক্ষিত পরিবর্তন হারিয়ে যাবে।"
        confirmLabel="লগ আউট"
        cancelLabel="বাতিল"
        pendingLabel="লগ আউট হচ্ছে…"
        isPending={signingOut}
        onConfirm={handleSignOut}
      />
    </>
  );
}
