import DepartmentSectionEditor from "@/components/dashboard/department-info/DepartmentSectionEditor";

export const metadata = { title: "সুবিধা — বিভাগ পরিচিতি" };

export default function Page() {
  return <DepartmentSectionEditor sectionId="facilities" basePath="/dashboard/moderator" />;
}
