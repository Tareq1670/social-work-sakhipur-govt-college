import DepartmentSectionEditor from "@/components/dashboard/department-info/DepartmentSectionEditor";

export const metadata = { title: "একাডেমিক — বিভাগ পরিচিতি" };

export default function Page() {
  return <DepartmentSectionEditor sectionId="academic" basePath="/dashboard/moderator" />;
}
