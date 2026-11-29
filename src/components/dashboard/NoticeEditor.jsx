"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/utils/api";
import { authClient } from "@/lib/auth-client";
import NoticeForm from "@/components/dashboard/NoticeForm";

export default function NoticeEditor({ base = "/dashboard/teacher" }) {
  const { id } = useParams();
  const { data: session } = authClient.useSession();
  const user = session?.user ?? null;

  const { data, isPending, isError, error } = useQuery({
    queryKey: ["notice", id],
    queryFn: () => apiFetch(`/api/notices/${id}`),
    enabled: Boolean(id),
  });

  const notice = data?.data ?? null;

  if (isPending) {
    return <div className="dash-empty">লোড হচ্ছে...</div>;
  }

  if (isError || !notice) {
    return (
      <div className="dash-empty dash-empty-error">
        <p>{error?.message || "নোটিশ পাওয়া যায়নি।"}</p>
        <Link className="solid-action" href={`${base}/notices`}>
          তালিকায় ফিরে যান
        </Link>
      </div>
    );
  }

  const allowed =
    Boolean(user) &&
    (user.role === "admin" ||
      String(notice.publishedBy?.userId) === String(user.id));

  if (!allowed) {
    return (
      <div className="dash-empty dash-empty-error">
        <p>এই নোটিশ সম্পাদনা করার অনুমতি আপনার নেই।</p>
        <Link className="solid-action" href={`${base}/notices`}>
          তালিকায় ফিরে যান
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="dash-page-head">
        <h1>নোটিশ সম্পাদনা</h1>
        <p>প্রয়োজনীয় তথ্য হালনাগাদ করে সংরক্ষণ করুন।</p>
      </div>
      <div className="dash-card dash-card-pad">
        <NoticeForm defaultValues={notice} noticeId={id} base={base} />
      </div>
    </>
  );
}
