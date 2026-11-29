"use client";

import Link from "next/link";
import {
  FaBullhorn,
  FaCalendarAlt,
  FaClipboardList,
  FaUserCheck,
} from "react-icons/fa";

// The toolbar only offers what the role can really reach: a teacher has no
// approval queue, a moderator has no class routine.
const ACTIONS = {
  teacher: [
    { key: "notice", label: "নোটিশ প্রকাশ", icon: FaBullhorn, href: "/notices/create" },
    { key: "assignment", label: "অ্যাসাইনমেন্ট যোগ", icon: FaClipboardList, href: "/assignments/create" },
    { key: "routine", label: "রুটিন আপডেট", icon: FaCalendarAlt, href: "/routine/create" },
  ],
  moderator: [
    { key: "notice", label: "নোটিশ প্রকাশ", icon: FaBullhorn, href: "/notices/create" },
    { key: "assignment", label: "অ্যাসাইনমেন্ট যোগ", icon: FaClipboardList, href: "/assignments/create" },
    { key: "approval", label: "অনুমোদন দিন", icon: FaUserCheck, href: "/approvals" },
  ],
  admin: [
    { key: "notice", label: "নোটিশ প্রকাশ", icon: FaBullhorn, href: "/notices/create" },
    { key: "assignment", label: "অ্যাসাইনমেন্ট যোগ", icon: FaClipboardList, href: "/assignments/create" },
    { key: "approval", label: "অনুমোদন দিন", icon: FaUserCheck, href: "/approvals" },
    { key: "routine", label: "রুটিন আপডেট", icon: FaCalendarAlt, href: "/routine/create" },
  ],
};

export default function OverviewActions({ role, base }) {
  const actions = ACTIONS[role] ?? [];
  if (actions.length === 0) return null;

  return (
    <section className="dash-card dash-actions-card">
      <div className="dash-card-pad">
        <h2 className="dash-panel-title">দ্রুত কাজ</h2>
        <div className="dash-quick-links">
          {actions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                className="dash-quick-link dash-quick-action"
                href={`${base}${action.href}`}
                key={action.key}
              >
                <span className="dash-quick-action-ic">
                  <Icon aria-hidden="true" />
                </span>
                {action.label}
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
