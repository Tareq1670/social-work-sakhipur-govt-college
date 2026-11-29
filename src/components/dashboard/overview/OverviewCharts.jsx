"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BANGLA_MONTHS, BANGLA_MONTHS_SHORT } from "@/utils/banglaDate";
import { bn } from "@/utils/digits";
import { YEAR_LABELS_BN } from "@/utils/constants";

// Recharts writes SVG presentation attributes, and an attribute cannot read a
// CSS variable, so the chart palette repeats the portal token values.
const CHART = {
  bar: "#16a34a", // --c-accent
  barFocus: "#0c3823", // --c-primary
  gold: "#d6a64b", // --gold
  line: "#1f2937", // --c-text
  grid: "#e5e7eb", // --c-line
  axis: "#6b7280", // --c-muted
};

// Compact year labels for the axis; the full label lives in the tooltip.
const YEAR_AXIS = {
  "1st": "১ম",
  "2nd": "২য়",
  "3rd": "৩য়",
  "4th/final": "৪র্থ",
  "প্রাক্তন": "প্রাক্তন",
};

const RANGE_OPTIONS = ["3", "6", "12"];

const SERIES = [
  { key: "notices", label: "নোটিশ", color: CHART.bar },
  { key: "assignments", label: "অ্যাসাইনমেন্ট", color: CHART.gold },
  { key: "blogs", label: "ব্লগ", color: CHART.barFocus },
];

function YearTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload;
  if (!row) return null;
  const label = row.key ? (YEAR_LABELS_BN[row.key] ?? row.key) : "অনির্দিষ্ট";
  return (
    <div className="dash-chart-tip">
      <b>{label}</b>
      <span>{bn(payload[0].value)} জন শিক্ষার্থী</span>
    </div>
  );
}

function ActivityTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload;
  if (!row) return null;
  return (
    <div className="dash-chart-tip">
      <b>
        {BANGLA_MONTHS[row.month]} {bn(row.year)}
      </b>
      <span>নোটিশ {bn(row.notices)}</span>
      <span>অ্যাসাইনমেন্ট {bn(row.assignments)}</span>
      <span>ব্লগ {bn(row.blogs)}</span>
      <span className="dash-chart-tip-total">মোট {bn(row.total)}</span>
    </div>
  );
}

export default function OverviewCharts({
  charts,
  chart,
  onChartChange,
  months,
  onMonthsChange,
  loading,
}) {
  const studentsByYear = charts?.studentsByYear ?? [];
  const monthlyActivity = charts?.monthlyActivity ?? [];
  const hasStudents = studentsByYear.some((entry) => entry.value > 0);
  const hasActivity = monthlyActivity.some((entry) => entry.total > 0);
  const focusKey =
    studentsByYear.reduce(
      (best, entry) => (entry.value > (best?.value ?? -1) ? entry : best),
      null
    )?.key ?? null;

  return (
    <section className="dash-card dash-panel">
      <div className="dash-panel-head">
        <h2 className="dash-panel-title">দ্রুত পরিসংখ্যান</h2>

        <div className="dash-tabs" role="tablist" aria-label="পরিসংখ্যানের ধরন">
          <button
            type="button"
            role="tab"
            id="dash-tab-students"
            aria-controls="dash-tabpanel-chart"
            aria-selected={chart === "students"}
            className={`dash-tab${chart === "students" ? " active" : ""}`}
            onClick={() => onChartChange("students")}
          >
            শিক্ষার্থী বণ্টন
          </button>
          <button
            type="button"
            role="tab"
            id="dash-tab-activity"
            aria-controls="dash-tabpanel-chart"
            aria-selected={chart === "activity"}
            className={`dash-tab${chart === "activity" ? " active" : ""}`}
            onClick={() => onChartChange("activity")}
          >
            কার্যক্রমের ধারা
          </button>
        </div>
      </div>

      <div className="dash-panel-body">
        {chart === "activity" ? (
          <div className="dash-range" role="group" aria-label="সময়সীমা">
            {RANGE_OPTIONS.map((option) => (
              <button
                type="button"
                key={option}
                className={`dash-range-btn${months === option ? " active" : ""}`}
                aria-pressed={months === option}
                onClick={() => onMonthsChange(option)}
              >
                {bn(option)} মাস
              </button>
            ))}
          </div>
        ) : null}

        <div
          role="tabpanel"
          id="dash-tabpanel-chart"
          aria-labelledby={
            chart === "activity" ? "dash-tab-activity" : "dash-tab-students"
          }
        >
          {loading ? (
            <div className="dash-chart">
              <span className="dash-skel dash-skel-chart" />
            </div>
          ) : chart === "students" ? (
            hasStudents ? (
              <div className="dash-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={studentsByYear}
                    margin={{ top: 8, right: 6, left: -22, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke={CHART.grid}
                      vertical={false}
                    />
                    <XAxis
                      dataKey="key"
                      tickFormatter={(key) => YEAR_AXIS[key] ?? "অনির্দিষ্ট"}
                      tick={{ fill: CHART.axis, fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                      interval={0}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: CHART.axis, fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                      width={38}
                    />
                    <Tooltip
                      content={<YearTooltip />}
                      cursor={{ fill: "rgba(22, 163, 74, 0.07)" }}
                    />
                    <Bar dataKey="value" maxBarSize={46} radius={[6, 6, 0, 0]}>
                      {studentsByYear.map((entry) => (
                        <Cell
                          key={entry.key ?? "unknown"}
                          fill={
                            entry.key === focusKey ? CHART.barFocus : CHART.bar
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="dash-empty">
                <p>বর্ষভিত্তিক শিক্ষার্থীর তথ্য এখনো নেই।</p>
              </div>
            )
          ) : hasActivity ? (
            <>
              <div className="dash-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart
                    data={monthlyActivity}
                    margin={{ top: 8, right: 6, left: -22, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke={CHART.grid}
                      vertical={false}
                    />
                    <XAxis
                      dataKey="month"
                      tickFormatter={(month) => BANGLA_MONTHS_SHORT[month] ?? ""}
                      tick={{ fill: CHART.axis, fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: CHART.axis, fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                      width={38}
                    />
                    <Tooltip content={<ActivityTooltip />} />
                    <Bar
                      dataKey="notices"
                      stackId="a"
                      fill={CHART.bar}
                      maxBarSize={40}
                    />
                    <Bar
                      dataKey="assignments"
                      stackId="a"
                      fill={CHART.gold}
                      maxBarSize={40}
                    />
                    <Bar
                      dataKey="blogs"
                      stackId="a"
                      fill={CHART.barFocus}
                      maxBarSize={40}
                      radius={[6, 6, 0, 0]}
                    />
                    <Line
                      type="monotone"
                      dataKey="total"
                      stroke={CHART.line}
                      strokeWidth={2}
                      dot={{ r: 2.5, fill: CHART.line, strokeWidth: 0 }}
                      activeDot={{ r: 4 }}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>

              <ul className="dash-legend">
                {SERIES.map((series) => (
                  <li key={series.key}>
                    <span
                      className="dash-legend-swatch"
                      style={{ background: series.color }}
                      aria-hidden="true"
                    />
                    {series.label}
                  </li>
                ))}
                <li>
                  <span
                    className="dash-legend-swatch is-line"
                    style={{ background: CHART.line }}
                    aria-hidden="true"
                  />
                  মোট কার্যক্রম
                </li>
              </ul>
            </>
          ) : (
            <div className="dash-empty">
              <p>এই সময়সীমায় কোনো কার্যক্রম নেই।</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
