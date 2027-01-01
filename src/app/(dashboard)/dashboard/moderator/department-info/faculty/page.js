import DepartmentSectionEditor from "@/components/dashboard/department-info/DepartmentSectionEditor";
import FacultyManageList from "@/components/dashboard/FacultyManageList";

export const metadata = { title: "শিক্ষকমণ্ডলী — বিভাগ ব্যবস্থাপনা" };

export default function Page() {
  return (
    <div className="space-y-6">
      <FacultyManageList base="/dashboard/moderator" embedded />
      <DepartmentSectionEditor sectionId="faculty" basePath="/dashboard/moderator" />
    </div>
  );
}
