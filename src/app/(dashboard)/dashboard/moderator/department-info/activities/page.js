import DepartmentSectionEditor from "@/components/dashboard/department-info/DepartmentSectionEditor";

export const metadata = { title: "কার্যক্রম — বিভাগ পরিচিতি" };

export default function Page() {
  return <DepartmentSectionEditor sectionId="activities" basePath="/dashboard/moderator" />;
}
