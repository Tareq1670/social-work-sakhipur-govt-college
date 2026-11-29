import DepartmentSectionEditor from "@/components/dashboard/department-info/DepartmentSectionEditor";

export const metadata = { title: "সারসংক্ষেপ — বিভাগ পরিচিতি" };

export default function Page() {
  return <DepartmentSectionEditor sectionId="overview" basePath="/dashboard/moderator" />;
}
