import DepartmentInfoHub from "@/components/dashboard/department-info/DepartmentInfoHub";

export const metadata = {
  title: "বিভাগ পরিচিতি ব্যবস্থাপনা",
};

// /dashboard/admin/department-info — the hub. Every card links to that
// section's own static route (/dashboard/admin/department-info/<section>) or to
// the faculty directory.
export default function AdminDepartmentInfoPage() {
  return <DepartmentInfoHub basePath="/dashboard/admin" />;
}
