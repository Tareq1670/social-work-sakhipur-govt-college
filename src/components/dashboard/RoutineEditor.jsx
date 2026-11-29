"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/utils/api";
import { authClient } from "@/lib/auth-client";
import RoutineForm from "@/components/dashboard/RoutineForm";

export default function RoutineEditor({ base = "/dashboard/teacher" }) {
  const { id } = useParams();
  const { data: session } = authClient.useSession();
  const user = session?.user ?? null;

  const { data, isPending, isError, error } = useQuery({
    queryKey: ["routine", id],
    queryFn: () => apiFetch(`/api/routines/${id}`),
    enabled: Boolean(id),
  });

  const routine = data?.data ?? null;

  if (isPending) {
    return <div className="dash-empty">লোড হচ্ছে...</div>;
  }

  if (isError || !routine) {
    return (
      <div className="dash-empty dash-empty-error">
        <p>{error?.message || "রুটিন পাওয়া যায়নি।"}</p>
        <Link className="solid-action" href={`${base}/routine`}>
          তালিকায় ফিরে যান
        </Link>
      </div>
    );
  }

  const allowed =
    Boolean(user) &&
    (user.role === "admin" ||
      String(routine.createdBy?.userId) === String(user.id));

  if (!allowed) {
    return (
      <div className="dash-empty dash-empty-error">
        <p>এই রুটিন সম্পাদনা করার অনুমতি আপনার নেই।</p>
        <Link className="solid-action" href={`${base}/routine`}>
          তালিকায় ফিরে যান
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="dash-page-head">
        <h1>রুটিন সম্পাদনা</h1>
        <p>প্রয়োজনীয় তথ্য হালনাগাদ করে সংরক্ষণ করুন।</p>
      </div>
      <div className="dash-card dash-card-pad">
        <RoutineForm defaultValues={routine} routineId={id} base={base} />
      </div>
    </>
  );
}
