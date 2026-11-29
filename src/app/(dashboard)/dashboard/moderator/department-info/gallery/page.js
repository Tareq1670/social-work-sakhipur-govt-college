import DepartmentSectionEditor from "@/components/dashboard/department-info/DepartmentSectionEditor";

export const metadata = { title: "গ্যালারি — বিভাগ পরিচিতি" };

export default function Page() {
  return <DepartmentSectionEditor sectionId="gallery" basePath="/dashboard/moderator" />;
}
