import UserTable from "@/components/dashboard/UserTable";

export default function ModeratorTeachersPage() {
  return <UserTable kind="teacher" base="/dashboard/moderator" />;
}
