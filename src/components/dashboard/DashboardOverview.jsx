"use client";

import { Suspense } from "react";
import { useQuery } from "@tanstack/react-query";
import { FaExclamationTriangle } from "react-icons/fa";
import { authClient } from "@/lib/auth-client";
import { apiFetchAuthed } from "@/utils/api";
import { useUrlListState } from "@/hooks/useUrlListState";
import { ROLE_LABELS_BN } from "@/utils/constants";
import OverviewWelcome from "./overview/OverviewWelcome";
import OverviewMetrics, {
  OverviewMetricsSkeleton,
} from "./overview/OverviewMetrics";
import OverviewActions from "./overview/OverviewActions";
import OverviewActivity from "./overview/OverviewActivity";
import OverviewCharts from "./overview/OverviewCharts";

const BASE = {
  teacher: "/dashboard/teacher",
  moderator: "/dashboard/moderator",
  admin: "/dashboard/admin",
};

const RANGE_OPTIONS = ["3", "6", "12"];

function OverviewBody({ role }) {
  const base = BASE[role] ?? `/dashboard/${role}`;
  const { data: session } = authClient.useSession();
  const user = session?.user ?? null;

  // The search term, the selected chart and the chart window all live in the
  // query string, so a refresh or a shared link reproduces the same view.
  const { values, set, searchInput, setSearchInput } = useUrlListState({
    search: "",
    chart: "students",
    months: "6",
  });

  const months = RANGE_OPTIONS.includes(values.months) ? values.months : "6";
  const chart = values.chart === "activity" ? "activity" : "students";

  const { data, isPending, isError, error } = useQuery({
    queryKey: ["stats", "overview", values.search, months],
    queryFn: async () => {
      const params = new URLSearchParams({ months });
      if (values.search) params.set("search", values.search);
      const res = await apiFetchAuthed(
        `/api/stats/overview?${params.toString()}`
      );
      if (!res?.success) {
        throw new Error(res?.message || "ড্যাশবোর্ড সারসংক্ষেপ লোড করা যায়নি।");
      }
      return res.data;
    },
    staleTime: 30 * 1000,
  });

  const metrics = data?.metrics;
  const charts = data?.charts;
  const activity = data?.activity;

  return (
    <div className="dash-overview">
      <OverviewWelcome
        name={user?.name}
        panelLabel={ROLE_LABELS_BN[role] ?? ""}
      />

      {isError ? (
        <div className="dash-card">
          <div className="dash-empty dash-empty-error">
            <FaExclamationTriangle className="dash-empty-ic" aria-hidden="true" />
            <p>{error?.message || "ড্যাশবোর্ড সারসংক্ষেপ লোড করা যায়নি।"}</p>
          </div>
        </div>
      ) : (
        <>
          <OverviewMetrics
            role={role}
            metrics={metrics}
            base={base}
            loading={isPending}
          />

          <OverviewActions role={role} base={base} />

          <div className="dash-panel-grid">
            <OverviewActivity
              items={activity?.items ?? []}
              total={activity?.total ?? 0}
              search={values.search}
              searchInput={searchInput}
              onSearchInput={setSearchInput}
              loading={isPending}
            />
            <OverviewCharts
              charts={charts}
              chart={chart}
              onChartChange={(next) => set({ chart: next })}
              months={months}
              onMonthsChange={(next) => set({ months: next })}
              loading={isPending}
            />
          </div>
        </>
      )}
    </div>
  );
}

/**
 * Dashboard overview for the staff roles.
 *
 * `useUrlListState` reads `useSearchParams`, so the body lives behind a
 * Suspense boundary and the page can still be prerendered.
 */
export default function DashboardOverview({ role }) {
  return (
    <Suspense fallback={<OverviewMetricsSkeleton />}>
      <OverviewBody role={role} />
    </Suspense>
  );
}
