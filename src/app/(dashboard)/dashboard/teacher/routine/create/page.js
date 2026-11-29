import Link from "next/link";
import RoutineForm from "@/components/dashboard/RoutineForm";

export default function TeacherCreateRoutinePage() {
  return (
    <>
      <div className="dash-page-head">
        <Link className="back-link" href="/dashboard/teacher/routine">
          ← রুটিন তালিকা
        </Link>
        <h1>নতুন রুটিন এন্ট্রি</h1>
        <p>বর্ষ, শাখা, বার ও সময় দিয়ে ক্লাস রুটিন যোগ করুন।</p>
      </div>
      <div className="dash-card dash-card-pad">
        <RoutineForm base="/dashboard/teacher" />
      </div>
    </>
  );
}
