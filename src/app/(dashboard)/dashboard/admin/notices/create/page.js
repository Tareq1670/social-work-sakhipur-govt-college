import Link from "next/link";
import NoticeForm from "@/components/dashboard/NoticeForm";

export default function AdminCreateNoticePage() {
  return (
    <>
      <div className="dash-page-head">
        <Link className="back-link" href="/dashboard/admin/notices">
          ← নোটিশ তালিকা
        </Link>
        <h1>নতুন নোটিশ প্রকাশ</h1>
        <p>শিরোনাম, বর্ষ ও বিবরণ দিয়ে বিভাগীয় নোটিশ প্রকাশ করুন।</p>
      </div>
      <div className="dash-card dash-card-pad">
        <NoticeForm base="/dashboard/admin" />
      </div>
    </>
  );
}
