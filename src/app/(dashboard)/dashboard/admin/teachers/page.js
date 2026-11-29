import UserTable from "@/components/dashboard/UserTable";

export default function AdminTeachersPage() {
  return <UserTable kind="teacher" base="/dashboard/admin" />;
}
