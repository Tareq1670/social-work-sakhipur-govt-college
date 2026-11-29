"use client";

import { useQuery } from "@tanstack/react-query";
import { FaFlag, FaUserCheck, FaUserSlash, FaUsers } from "react-icons/fa";
import { bn } from "@/utils/digits";
import { fetchUserStats } from "./userDirectory";

// Summary band above the directory table. Numbers come from four bounded
// `limit=1` count reads (see fetchUserStats) so no new stats endpoint is
// needed. Rendered with the shared `.dash-stat` cards (same family as
// RoleManager / SettingsPanel) so the directory reads as part of the
// dashboard, not a separate design.

const CARDS = [
  { key: "total", label: "মোট", Icon: FaUsers },
  { key: "active", label: "সক্রিয়", Icon: FaUserCheck, tone: "success" },
  { key: "blocked", label: "ব্লক করা", Icon: FaUserSlash, tone: "danger" },
  { key: "reports", label: "সক্রিয় রিপোর্ট", Icon: FaFlag, tone: "warning" },
];

export default function UserStatsCards({ kind = "student" }) {
  const { data, isPending, isError } = useQuery({
    queryKey: ["user-stats", kind],
    queryFn: fetchUserStats,
    staleTime: 60_000,
  });

  const cards =
    kind === "student" ? CARDS : CARDS.filter((card) => card.key !== "reports");

  return (
    <div className="dash-stats">
      {cards.map(({ key, label, Icon, tone }) => {
        const value = data?.[key];
        const display = isPending
          ? "…"
          : isError
            ? "—"
            : typeof value === "number"
              ? bn(value)
              : "—";

        return (
          <div className="dash-stat" key={key}>
            <span className={`dash-stat-ic${tone ? ` ${tone}` : ""}`}>
              <Icon aria-hidden="true" />
            </span>
            <div>
              <b>{display}</b>
              <span>{label}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
