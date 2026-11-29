import UserTable from "@/components/dashboard/UserTable";

export default function AdminModeratorsPage() {
  return <UserTable kind="moderator" base="/dashboard/admin" />;
}
