"use client";

import Link from "next/link";
import {
  FaArrowDown,
  FaArrowRight,
  FaArrowUp,
  FaBullhorn,
  FaChalkboardTeacher,
  FaClipboardList,
  FaMinus,
  FaUserCheck,
  FaUserGraduate,
} from "react-icons/fa";
import { bn } from "@/utils/digits";

const TREND_ICON = { up: FaArrowUp, down: FaArrowDown, flat: FaMinus };

// One card set per role. The four slots are the PRD's metric grid, with the
// third slot swapped for the call to action each role can actually own: a
// teacher has no approval queue, a moderator has no class routine.
function buildCards(role, metrics) {
  const { students, staff, pending, content, mine } = metrics;

  // `growthPct` is null when the previous 30 days held no accounts, so there
  // is no base to divide by. The chip then carries the absolute delta rather
  // than a made-up percentage.
  const growth = {
    trend: students.trend,
    value:
      students.growthPct === null
        ? `+${bn(students.added)}`
        : `${students.growthPct > 0 ? "+" : ""}${bn(students.growthPct)}%`,
    hint: "গত ৩০ দিনের তুলনায়",
    title: `গত ৩০ দিনে ${bn(students.added)} জন নতুন, আগের ৩০ দিনে ${bn(
      students.previous
    )} জন`,
  };

  const studentCard = {
    key: "students",
    icon: FaUserGraduate,
    label: "মোট শিক্ষার্থী",
    value: students.total,
    growth,
  };

  if (role === "teacher") {
    return [
      studentCard,
      {
        key: "staff",
        icon: FaChalkboardTeacher,
        label: "শিক্ষকমণ্ডলী",
        value: staff.total,
        hint: "অনুমোদিত শিক্ষক",
      },
      {
        key: "myAssignments",
        icon: FaClipboardList,
        label: "আমার সক্রিয় অ্যাসাইনমেন্ট",
        value: mine.activeAssignments,
        hint: `মোট ${bn(mine.assignments)}টি অ্যাসাইনমেন্ট জমা হয়েছে`,
      },
      {
        key: "myNotices",
        icon: FaBullhorn,
        label: "আমার নোটিশ",
        value: mine.notices,
        hint: `${bn(mine.blogs)}টি ব্লগ প্রকাশ করেছেন`,
      },
    ];
  }

  const staffCard = staff.detailed
    ? {
        key: "staff",
        icon: FaChalkboardTeacher,
        label: "শিক্ষক ও কর্মকর্তা",
        value: staff.total,
        hint: `শিক্ষক ${bn(staff.teachers)}, মডারেটর ${bn(
          staff.moderators
        )}, অ্যাডমিন ${bn(staff.admins)}`,
      }
    : {
        key: "staff",
        icon: FaChalkboardTeacher,
        label: "শিক্ষক",
        value: staff.teachers,
        hint: "অনুমোদিত শিক্ষক",
      };

  const pendingCard = {
    key: "pending",
    icon: FaUserCheck,
    label: "অনুমোদনের অপেক্ষায়",
    value: pending.total,
    tone: "gold",
    hint: "নতুন শিক্ষক রেজিস্ট্রেশন",
    action: { label: "অনুমোদন দিন", href: "/approvals" },
  };

  const contentCard = {
    key: "notices",
    icon: FaBullhorn,
    label: "সক্রিয় নোটিশ",
    value: content.notices,
    hint: `অ্যাসাইনমেন্ট ${bn(content.activeAssignments)}টি সক্রিয়`,
  };

  return [studentCard, staffCard, pendingCard, contentCard];
}

export function OverviewMetricsSkeleton() {
  return (
    <div className="dash-metric-grid" aria-hidden="true">
      {[0, 1, 2, 3].map((index) => (
        <div className="dash-metric is-skeleton" key={index}>
          <span className="dash-skel dash-skel-ic" />
          <span className="dash-skel dash-skel-value" />
          <span className="dash-skel dash-skel-label" />
        </div>
      ))}
    </div>
  );
}

export default function OverviewMetrics({ role, metrics, base, loading }) {
  const cards = metrics ? buildCards(role, metrics) : [];

  if (loading) return <OverviewMetricsSkeleton />;

  return (
    <div className="dash-metric-grid">
      {cards.map((card) => {
        const Icon = card.icon;
        const TrendIcon = card.growth ? TREND_ICON[card.growth.trend] : null;

        return (
          <article
            className={`dash-metric tone-${card.tone ?? "green"}`}
            key={card.key}
          >
            <div className="dash-metric-top">
              <span className="dash-metric-ic">
                <Icon aria-hidden="true" />
              </span>
              {card.growth ? (
                <span
                  className={`dash-growth ${card.growth.trend}`}
                  title={card.growth.title}
                >
                  <TrendIcon aria-hidden="true" />
                  {card.growth.value}
                </span>
              ) : null}
            </div>

            <b className="dash-metric-value">{bn(card.value)}</b>
            <span className="dash-metric-label">{card.label}</span>

            {card.hint ? (
              <small className="dash-metric-hint line-clamp-2">
                {card.hint}
              </small>
            ) : null}

            {card.action ? (
              <Link
                className="dash-metric-action"
                href={`${base}${card.action.href}`}
              >
                {card.action.label}
                <FaArrowRight className="dash-metric-action-arrow" aria-hidden="true" />
              </Link>
            ) : null}
          </article>
        );
      })}
    </div>
  );
}
