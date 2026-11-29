import UserTable from "@/components/dashboard/UserTable";

export default function ModeratorStudentsPage() {
  return <UserTable kind="student" base="/dashboard/moderator" />;
}
