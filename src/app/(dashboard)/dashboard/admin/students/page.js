import UserTable from "@/components/dashboard/UserTable";

export default function AdminStudentsPage() {
  return <UserTable kind="student" base="/dashboard/admin" />;
}
