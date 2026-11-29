"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/utils/api";
import { authClient } from "@/lib/auth-client";
import AssignmentForm from "@/components/dashboard/AssignmentForm";

export default function AssignmentEditor({ base = "/dashboard/teacher" }) {
  const { id } = useParams();
  const { data: session } = authClient.useSession();
  const user = session?.user ?? null;

  const { data, isPending, isError, error } = useQuery({
    queryKey: ["assignment", id],
    queryFn: () => apiFetch(`/api/assignments/${id}`),
    enabled: Boolean(id),
  });

  const assignment = data?.data ?? null;

  if (isPending) {
    return <div className="dash-empty">লোড হচ্ছে...</div>;
  }

  if (isError || !assignment) {
    return (
      <div className="dash-empty dash-empty-error">
        <p>{error?.message || "অ্যাসাইনমেন্ট পাওয়া যায়নি।"}</p>
        <Link className="solid-action" href={`${base}/assignments`}>
          তালিকায় ফিরে যান
        </Link>
      </div>
    );
  }

  const allowed =
    Boolean(user) &&
    (user.role === "admin" ||
      String(assignment.createdBy?.userId) === String(user.id));

  if (!allowed) {
    return (
      <div className="dash-empty dash-empty-error">
        <p>এই অ্যাসাইনমেন্ট সম্পাদনা করার অনুমতি আপনার নেই।</p>
        <Link className="solid-action" href={`${base}/assignments`}>
          তালিকায় ফিরে যান
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="dash-page-head">
        <h1>অ্যাসাইনমেন্ট সম্পাদনা</h1>
        <p>প্রয়োজনীয় তথ্য হালনাগাদ করে সংরক্ষণ করুন।</p>
      </div>
      <div className="dash-card dash-card-pad">
        <AssignmentForm
          defaultValues={assignment}
          assignmentId={id}
          base={base}
        />
      </div>
    </>
  );
}
