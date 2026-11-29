import { redirect } from "next/navigation";

export default function ModeratorIndexPage() {
  redirect("/dashboard/moderator/overview");
}
