import DepartmentSectionEditor from "@/components/dashboard/department-info/DepartmentSectionEditor";

export const metadata = { title: "শিক্ষকমণ্ডলী — বিভাগ পরিচিতি" };

export default function Page() {
  return <DepartmentSectionEditor sectionId="faculty" basePath="/dashboard/moderator" />;
}
