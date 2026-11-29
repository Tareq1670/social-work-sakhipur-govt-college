import DepartmentInfoShell from "@/components/dashboard/department-info/DepartmentInfoShell";

export default function ModeratorDepartmentInfoLayout({ children }) {
  return (
    <DepartmentInfoShell basePath="/dashboard/moderator">
      {children}
    </DepartmentInfoShell>
  );
}
