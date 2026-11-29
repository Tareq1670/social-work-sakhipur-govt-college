import Link from "next/link";
import AssignmentForm from "@/components/dashboard/AssignmentForm";

export default function ModeratorCreateAssignmentPage() {
  return (
    <>
      <div className="dash-page-head">
        <Link className="back-link" href="/dashboard/moderator/assignments">
          ← অ্যাসাইনমেন্ট তালিকা
        </Link>
        <h1>নতুন অ্যাসাইনমেন্ট</h1>
        <p>বর্ষ, জমার শেষ তারিখ ও নির্দেশনা দিয়ে অ্যাসাইনমেন্ট প্রকাশ করুন।</p>
      </div>
      <div className="dash-card dash-card-pad">
        <AssignmentForm base="/dashboard/moderator" />
      </div>
    </>
  );
}
