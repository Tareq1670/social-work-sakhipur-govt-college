import DepartmentInfoShell from "@/components/dashboard/department-info/DepartmentInfoShell";

// /dashboard/admin/department-info/* — the whole বিভাগ পরিচিতি management
// surface. The shell owns the singleton query, the progress header and the
// section tabs, so every static section route below is a thin, bookmarkable
// page that only chooses which section it edits.
export default function AdminDepartmentInfoLayout({ children }) {
  return (
    <DepartmentInfoShell basePath="/dashboard/admin">
      {children}
    </DepartmentInfoShell>
  );
}
