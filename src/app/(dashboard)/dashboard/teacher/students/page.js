import UserTable from "@/components/dashboard/UserTable";

export default function TeacherStudentsPage() {
  return <UserTable kind="student" base="/dashboard/teacher" />;
}
