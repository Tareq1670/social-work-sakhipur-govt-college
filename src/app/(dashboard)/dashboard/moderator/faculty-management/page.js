import FacultyManageList from "@/components/dashboard/FacultyManageList";

export const metadata = {
  title: "শিক্ষক পরিচিতি ব্যবস্থাপনা",
};

// /dashboard/moderator/faculty-management — moderators may add, edit, feature,
// publish and reorder profiles. The delete control is hidden for non-admins
// inside the list, and the server enforces the same rule.
export default function ModeratorFacultyManagementPage() {
  return <FacultyManageList base="/dashboard/moderator" />;
}
