import DepartmentSectionEditor from "@/components/dashboard/department-info/DepartmentSectionEditor";

export const metadata = { title: "সাধারণ প্রশ্ন — বিভাগ পরিচিতি" };

export default function Page() {
  return <DepartmentSectionEditor sectionId="faq" basePath="/dashboard/moderator" />;
}
