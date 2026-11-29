"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import toast from "react-hot-toast";
import { FaCheck, FaTimes, FaUserCheck } from "react-icons/fa";
import { apiFetchAuthed } from "@/utils/api";
import { bn } from "@/utils/digits";
import LoadingSkeleton from "@/components/shared/LoadingSkeleton";
import ConfirmDialog from "@/components/shared/ConfirmDialog";

const MONTHS = [
  "জানু", "ফেব", "মার্চ", "এপ্রি", "মে", "জুন",
  "জুলা", "আগ", "সেপ্টে", "অক্টো", "নভে", "ডিসে",
];

function formatDate(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return `${bn(date.getDate())} ${MONTHS[date.getMonth()]}, ${bn(date.getFullYear())}`;
}

async function fetchPending() {
  const res = await apiFetchAuthed("/api/users/pending-teachers?limit=50");
  if (!res.success) throw new Error(res.message || "তালিকা লোড করা যায়নি");
  return res;
}

export default function ApprovalList({ base = "/dashboard/moderator" }) {
  const queryClient = useQueryClient();

  const { data, isPending, isError, error } = useQuery({
    queryKey: ["pending-teachers"],
    queryFn: fetchPending,
  });

  const decision = useMutation({
    mutationFn: ({ id, approved }) =>
      apiFetchAuthed(`/api/users/${id}/approve`, {
        method: "PATCH",
        body: JSON.stringify({ approved }),
      }),
    onSuccess: (_res, vars) => {
      toast.success(
        vars.approved ? "শিক্ষক অনুমোদিত হয়েছে।" : "আবেদন প্রত্যাখ্যান করা হয়েছে।"
      );
      queryClient.invalidateQueries({ queryKey: ["pending-teachers"] });
    },
    onError: (err) => toast.error(err?.message || "কার্যক্রম সম্পন্ন করা যায়নি।"),
  });

  const [rejectTarget, setRejectTarget] = useState(null);

  const confirmReject = (teacher) => setRejectTarget(teacher);

  const handleReject = () => {
    if (!rejectTarget) return;
    decision.mutate(
      { id: rejectTarget._id, approved: false },
      { onSettled: () => setRejectTarget(null) }
    );
  };

  const teachers = data?.data ?? [];

  return (
    <>
      <div className="dash-page-head">
        <h1>শিক্ষক অনুমোদন</h1>
        <p>নতুন শিক্ষক রেজিস্ট্রেশন পর্যালোচনা করে অনুমোদন বা প্রত্যাখ্যান করুন।</p>
      </div>

      <div className="dash-card">
        {isPending ? (
          <LoadingSkeleton variant="table" />
        ) : isError ? (
          <div className="dash-empty dash-empty-error">
            {error?.message || "তালিকা লোড করা যায়নি।"}
          </div>
        ) : teachers.length === 0 ? (
          <div className="dash-empty">
            <FaUserCheck className="dash-empty-ic" />
            <p>অনুমোদনের অপেক্ষায় কোনো শিক্ষক নেই।</p>
          </div>
        ) : (
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead>
                <tr>
                  <th>নাম</th>
                  <th>পদবি</th>
                  <th>যোগাযোগ</th>
                  <th>নিবন্ধনের তারিখ</th>
                  <th className="dash-col-actions">কার্যক্রম</th>
                </tr>
              </thead>
              <tbody>
                {teachers.map((teacher) => (
                  <tr key={teacher._id}>
                    <td>
                      <span className="dash-row-title">{teacher.name}</span>
                      {teacher.department && (
                        <span className="dash-muted-note">{teacher.department}</span>
                      )}
                    </td>
                    <td>{teacher.designation || "Teacher"}</td>
                    <td>
                      <span className="dash-muted-note">{teacher.email}</span>
                      {teacher.phone && (
                        <span className="dash-muted-note">{teacher.phone}</span>
                      )}
                    </td>
                    <td>{formatDate(teacher.createdAt)}</td>
                    <td>
                      <div className="dash-actions">
                        <button
                          type="button"
                          className="dash-icon-btn"
                          title="অনুমোদন করুন"
                          aria-label="অনুমোদন করুন"
                          disabled={decision.isPending}
                          onClick={() =>
                            decision.mutate({ id: teacher._id, approved: true })
                          }
                        >
                          <FaCheck />
                        </button>
                        <button
                          type="button"
                          className="dash-icon-btn danger"
                          title="প্রত্যাখ্যান করুন"
                          aria-label="প্রত্যাখ্যান করুন"
                          disabled={decision.isPending}
                          onClick={() => confirmReject(teacher)}
                        >
                          <FaTimes />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="dash-muted-note" style={{ marginTop: 12 }}>
        অনুমোদন পরিচালনা করতে <Link href={`${base}/teachers`}>শিক্ষক তালিকা</Link> দেখুন।
      </p>

      <ConfirmDialog
        isOpen={Boolean(rejectTarget)}
        onOpenChange={(open) => {
          if (!open) setRejectTarget(null);
        }}
        status="danger"
        title="এই শিক্ষকের আবেদন প্রত্যাখ্যান করবেন?"
        description={
          <>
            <strong>{rejectTarget?.name}</strong>-এর রেজিস্ট্রেশন প্রত্যাখ্যান করা হবে
            এবং কোনো Admin পুনরায় অনুমোদন না করা পর্যন্ত অ্যাকাউন্ট ব্লক থাকবে।
          </>
        }
        confirmLabel="আবেদন প্রত্যাখ্যান করুন"
        cancelLabel="বাতিল"
        pendingLabel="প্রত্যাখ্যান করা হচ্ছে…"
        isPending={decision.isPending}
        onConfirm={handleReject}
      />
    </>
  );
}
