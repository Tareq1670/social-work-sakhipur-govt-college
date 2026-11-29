import DepartmentInfoHub from "@/components/dashboard/department-info/DepartmentInfoHub";

export const metadata = {
  title: "বিভাগ পরিচিতি ব্যবস্থাপনা",
};

// Moderator and admin share the same editor: the server's partial PUT accepts
// both roles, so only the surrounding sidebar differs.
export default function ModeratorDepartmentInfoPage() {
  return <DepartmentInfoHub basePath="/dashboard/moderator" />;
}
