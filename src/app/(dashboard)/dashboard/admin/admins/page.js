import UserTable from "@/components/dashboard/UserTable";

export default function AdminAdminsPage() {
  return <UserTable kind="admin" base="/dashboard/admin" />;
}
