import FacultyManageList from "@/components/dashboard/FacultyManageList";

export const metadata = {
  title: "শিক্ষক পরিচিতি ব্যবস্থাপনা",
};

// /dashboard/admin/faculty-management — the teacher directory that feeds the
// শিক্ষকমণ্ডলী band of the public /department-info page. Deleting is admin-only;
// the list derives that from the signed-in role.
export default function AdminFacultyManagementPage() {
  return <FacultyManageList base="/dashboard/admin" />;
}
