"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  FaPlus,
  FaPen,
  FaTrash,
  FaStar,
  FaRegStar,
  FaEye,
  FaEyeSlash,
  FaArrowUp,
  FaArrowDown,
  FaUserTie,
  FaLink,
  FaUserEdit,
} from "react-icons/fa";
import { apiFetchAuthed } from "@/utils/api";
import { authClient } from "@/lib/auth-client";
import { bn } from "@/utils/digits";
import { optimizedImageUrl } from "@/utils/image";
import LoadingSkeleton from "@/components/shared/LoadingSkeleton";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import FacultyEditor from "@/components/dashboard/FacultyEditor";

// The dashboard listing pulls every row (public + drafts) so the order controls
// operate on the same sequence the public page renders. Faculty counts are
// small, so a single generous page beats paginating an orderable list.
const LIMIT = 50;

async function fetchFaculty() {
  const res = await apiFetchAuthed(`/api/faculty?all=1&limit=${LIMIT}`);
  if (!res.success) throw new Error(res.message || "শিক্ষক তালিকা লোড করা যায়নি");
  return res;
}

function Avatar({ row }) {
  const initial = (row?.name ?? "?").trim().charAt(0) || "?";
  if (row?.avatar) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        className="dash-avatar-img"
        src={optimizedImageUrl(row.avatar, 128)}
        alt=""
        loading="lazy"
        decoding="async"
      />
    );
  }
  return <span className="dash-avatar-sm">{initial}</span>;
}

export default function FacultyManageList({ base = "/dashboard/admin", embedded = false }) {
  const queryClient = useQueryClient();
  const { data: session } = authClient.useSession();
  const role = session?.user?.role ?? null;
  const isAdmin = role === "admin";

  const [editing, setEditing] = useState(null); // row being edited | "new"
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { data, isPending, isFetching, isError, error } = useQuery({
    queryKey: ["manage-faculty"],
    queryFn: fetchFaculty,
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["manage-faculty"] });

  // Feature / publish toggles are a plain PATCH — no dialog, immediate feedback.
  const patchMutation = useMutation({
    mutationFn: ({ id, patch }) =>
      apiFetchAuthed(`/api/faculty/${id}`, {
        method: "PATCH",
        body: JSON.stringify(patch),
      }),
    onSuccess: (res) => {
      if (!res.success) throw new Error(res.message);
      invalidate();
    },
    onError: (err) => toast.error(err?.message || "পরিবর্তন সংরক্ষণ করা যায়নি।"),
  });

  // Reorder swaps this row's `order` with its neighbour's, then persists both.
  const reorderMutation = useMutation({
    mutationFn: ({ items }) =>
      apiFetchAuthed("/api/faculty/reorder", {
        method: "POST",
        body: JSON.stringify({ items }),
      }),
    onSuccess: (res) => {
      if (!res.success) throw new Error(res.message);
      invalidate();
    },
    onError: (err) => toast.error(err?.message || "ক্রম পরিবর্তন করা যায়নি।"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => apiFetchAuthed(`/api/faculty/${id}`, { method: "DELETE" }),
    onSuccess: (res) => {
      if (!res.success) throw new Error(res.message);
      toast.success("শিক্ষক প্রোফাইল মুছে ফেলা হয়েছে।");
      invalidate();
    },
    onError: (err) => toast.error(err?.message || "মুছে ফেলা যায়নি।"),
    onSettled: () => setDeleteTarget(null),
  });

  const rows = data?.data ?? [];
  const total = data?.pagination?.total ?? rows.length;

  const toggleFeatured = (row) =>
    patchMutation.mutate({ id: row._id, patch: { featured: !row.featured } });

  const togglePublic = (row) =>
    patchMutation.mutate({ id: row._id, patch: { isPublic: !row.isPublic } });

  // Move a row one position up/down by swapping its order value with the
  // neighbour's. Sent as one bulk request so the two halves can't diverge.
  const move = (index, direction) => {
    const target = rows[index];
    const neighbour = rows[index + direction];
    if (!target || !neighbour) return;
    reorderMutation.mutate({
      items: [
        { id: target._id, order: neighbour.order },
        { id: neighbour._id, order: target.order },
      ],
    });
  };

  const busy = patchMutation.isPending || reorderMutation.isPending;

  return (
    <>
      {embedded ? (
      <div className="dash-head-row" style={{ marginBottom: 12 }}>
        <div>
          <h2 className="dash-section-title" style={{ margin: 0, fontSize: '1.15rem' }}>শিক্ষক তালিকা</h2>
          <p className="dash-muted-note" style={{ marginTop: 4 }}>এখান থেকে শিক্ষক যোগ করুন, তথ্য সম্পাদনা করুন, ক্রম বদলান ও প্রকাশ সেট করুন।</p>
        </div>
        <button
          type="button"
          className="solid-action dash-create-btn"
          onClick={() => setEditing("new")}
        >
          <FaPlus /> নতুন শিক্ষক যোগ করুন
        </button>
      </div>
    ) : (
      <div className="dash-page-head dash-head-row">
        <div>
          <h1>শিক্ষক পরিচিতি ব্যবস্থাপনা</h1>
          <p>
            বিভাগ পরিচিতি পাতায় দেখা যাওয়া শিক্ষকদের ক্রম, প্রদর্শন ও তথ্য
            নিয়ন্ত্রণ করুন। অনুমোদিত শিক্ষক অ্যাকাউন্ট স্বয়ংক্রিয়ভাবে যুক্ত হয়।
          </p>
        </div>
        <button
          type="button"
          className="solid-action dash-create-btn"
          onClick={() => setEditing("new")}
        >
          <FaPlus /> নতুন শিক্ষক যোগ করুন
        </button>
      </div>
    )}

    <div className="dash-card">
        {isPending ? (
          <LoadingSkeleton variant="table" />
        ) : isError ? (
          <div className="dash-empty dash-empty-error">
            {error?.message || "শিক্ষক তালিকা লোড করা যায়নি।"}
          </div>
        ) : rows.length === 0 ? (
          <div className="dash-empty">
            <FaUserTie className="dash-empty-ic" />
            <p>এখনো কোনো শিক্ষক প্রোফাইল নেই।</p>
            <button
              type="button"
              className="solid-action"
              onClick={() => setEditing("new")}
            >
              প্রথম শিক্ষক যোগ করুন
            </button>
          </div>
        ) : (
          <div
            className={`dash-table-wrap faculty-table-wrap${isFetching ? " is-fetching" : ""}`}
          >
            <table className="dash-table faculty-table">
              <thead>
                <tr>
                  <th aria-label="ক্রম">ক্রম</th>
                  <th>শিক্ষক</th>
                  <th>পদবি</th>
                  <th>উৎস</th>
                  <th>অবস্থা</th>
                  <th className="dash-col-actions">কার্যক্রম</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => (
                  <tr key={row._id}>
                    <td>
                      <div className="faculty-order">
                        <button
                          type="button"
                          className="dash-icon-btn"
                          title="উপরে সরান"
                          aria-label="উপরে সরান"
                          disabled={index === 0 || busy}
                          onClick={() => move(index, -1)}
                        >
                          <FaArrowUp />
                        </button>
                        <button
                          type="button"
                          className="dash-icon-btn"
                          title="নিচে সরান"
                          aria-label="নিচে সরান"
                          disabled={index === rows.length - 1 || busy}
                          onClick={() => move(index, 1)}
                        >
                          <FaArrowDown />
                        </button>
                      </div>
                    </td>
                    <td>
                      <span className="dash-user-cell">
                        <Avatar row={row} />
                        <span>
                          <span className="dash-row-title">{row.name}</span>
                          <span className="dash-row-sub">
                            {row.qualifications?.[0] || "—"}
                          </span>
                        </span>
                      </span>
                    </td>
                    <td data-label="পদবি">
                      <span className="dash-badges">
                        <span>{row.designation || "—"}</span>
                        {row.statusBadge && (
                          <span className="badge badge-gold">{row.statusBadge}</span>
                        )}
                      </span>
                    </td>
                    <td data-label="উৎস">
                      {row.userId ? (
                        <span className="badge badge-green">
                          <FaLink /> অ্যাকাউন্ট
                        </span>
                      ) : (
                        <span className="badge badge-gray">
                          <FaUserEdit /> ম্যানুয়াল
                        </span>
                      )}
                    </td>
                    <td data-label="অবস্থা">
                      <span className="dash-badges">
                        {row.featured && <span className="badge badge-gold">প্রধান</span>}
                        {row.isPublic ? (
                          <span className="badge badge-green">প্রকাশিত</span>
                        ) : (
                          <span className="badge badge-gray">লুকানো</span>
                        )}
                      </span>
                    </td>
                    <td>
                      <div className="dash-actions">
                        <button
                          type="button"
                          className={`dash-icon-btn${row.featured ? " active" : ""}`}
                          title={row.featured ? "প্রধান তালিকা থেকে সরান" : "প্রধান হিসেবে চিহ্নিত করুন"}
                          aria-label="প্রধান হিসেবে চিহ্নিত করুন"
                          disabled={busy}
                          onClick={() => toggleFeatured(row)}
                        >
                          {row.featured ? <FaStar /> : <FaRegStar />}
                        </button>
                        <button
                          type="button"
                          className="dash-icon-btn"
                          title={row.isPublic ? "লুকান" : "প্রকাশ করুন"}
                          aria-label={row.isPublic ? "লুকান" : "প্রকাশ করুন"}
                          disabled={busy}
                          onClick={() => togglePublic(row)}
                        >
                          {row.isPublic ? <FaEye /> : <FaEyeSlash />}
                        </button>
                        <button
                          type="button"
                          className="dash-icon-btn"
                          title="সম্পাদনা"
                          aria-label="সম্পাদনা"
                          onClick={() => setEditing(row)}
                        >
                          <FaPen />
                        </button>
                        {isAdmin && (
                          <button
                            type="button"
                            className="dash-icon-btn danger"
                            title="মুছুন"
                            aria-label="মুছুন"
                            onClick={() => setDeleteTarget(row)}
                          >
                            <FaTrash />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="dash-muted-note dept-manage-note">
        মোট {bn(total)} জন · পাবলিক পাতায় ক্রম: প্রধান শিক্ষক আগে, তারপর নির্ধারিত ক্রম।
        {!isAdmin && " মুছে ফেলার অনুমতি কেবল অ্যাডমিনের আছে।"}{" "}
        <Link className="dash-text-link" href="/department-info" target="_blank" rel="noreferrer">
          পাবলিক পাতা দেখুন
        </Link>
      </p>

      {editing && (
        <FacultyEditor
          row={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            invalidate();
          }}
        />
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        status="danger"
        title="এই শিক্ষক প্রোফাইল মুছে ফেলবেন?"
        description={
          <>
            <strong>{deleteTarget?.name}</strong> পাবলিক বিভাগ পরিচিতি পাতা থেকে
            সরিয়ে ফেলা হবে। অ্যাকাউন্ট যুক্ত থাকলে তা মুছে যাবে না—শুধু প্রদর্শনের
            প্রোফাইলটি মুছে যাবে।
          </>
        }
        confirmLabel="প্রোফাইল মুছুন"
        cancelLabel="বাতিল"
        pendingLabel="মুছে ফেলা হচ্ছে…"
        isPending={deleteMutation.isPending}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget._id)}
      />
    </>
  );
}
