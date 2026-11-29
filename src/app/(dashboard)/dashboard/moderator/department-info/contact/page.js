import DepartmentSectionEditor from "@/components/dashboard/department-info/DepartmentSectionEditor";

export const metadata = { title: "যোগাযোগ — বিভাগ পরিচিতি" };

export default function Page() {
  return <DepartmentSectionEditor sectionId="contact" basePath="/dashboard/moderator" />;
}
