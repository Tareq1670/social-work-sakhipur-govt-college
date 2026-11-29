"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { FaPlus, FaPen, FaTrash, FaClock } from "react-icons/fa";
import { apiFetchAuthed } from "@/utils/api";
import { authClient } from "@/lib/auth-client";
import { DAYS } from "@/utils/constants";
import { bn } from "@/utils/digits";
import LoadingSkeleton from "@/components/shared/LoadingSkeleton";
import { useUrlListState } from "@/hooks/useUrlListState";
import AppSelect from "@/components/shared/AppSelect";
import ConfirmDialog from "@/components/shared/ConfirmDialog";

const YEAR_LABELS = {
  "1st": "১ম বর্ষ",
  "2nd": "২য় বর্ষ",
  "3rd": "৩য় বর্ষ",
  "4th/final": "৪র্থ বর্ষ",
};

const YEARS = ["1st", "2nd", "3rd", "4th/final"];

const DAY_LABELS = {
  Saturday: "শনিবার",
  Sunday: "রবিবার",
  Monday: "সোমবার",
  Tuesday: "মঙ্গলবার",
  Wednesday: "বুধবার",
  Thursday: "বৃহস্পতিবার",
};

async function fetchRoutines({ queryKey }) {
  const [, params] = queryKey;
  const qs = new URLSearchParams();
  if (params.year && params.year !== "all") qs.set("year", params.year);
  if (params.day && params.day !== "all") qs.set("day", params.day);
  if (params.mine) qs.set("mine", "1");
  qs.set("limit", "200");
  const res = await apiFetchAuthed(`/api/routines?${qs.toString()}`);
  if (!res.success) throw new Error(res.message || "রুটিন লোড করা যায়নি");
  return res;
}

// URL-synced filter state requires a Suspense boundary (see hooks/useUrlListState.js).
export default function RoutineManageList(props) {
  return (
    <Suspense fallback={<LoadingSkeleton variant="table" />}>
      <RoutineManageListContent {...props} />
    </Suspense>
  );
}

function RoutineManageListContent({
  role = "teacher",
  base = "/dashboard/teacher",
}) {
  const queryClient = useQueryClient();
  const { data: session } = authClient.useSession();
  const currentUser = session?.user ?? null;
  const mine = role === "teacher";

  // year / day live in the URL (?year=&day=) so the view is shareable
  const { values, set } = useUrlListState({ year: "all", day: "all" });
  const { year, day } = values;

  const { data, isPending, isError, error } = useQuery({
    queryKey: ["manage-routines", { year, day, mine }],
    queryFn: fetchRoutines,
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => apiFetchAuthed(`/api/routines/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      toast.success("রুটিন মুছে ফেলা হয়েছে।");
      queryClient.invalidateQueries({ queryKey: ["manage-routines"] });
    },
    onError: (err) => toast.error(err?.message || "মুছে ফেলা যায়নি।"),
  });

  const [routineToDelete, setRoutineToDelete] = useState(null);

  const confirmDelete = (routine) => setRoutineToDelete(routine);

  const handleDelete = () => {
    if (!routineToDelete) return;
    deleteMutation.mutate(routineToDelete._id, {
      onSettled: () => setRoutineToDelete(null),
    });
  };

  const canManage = (routine) =>
    Boolean(currentUser) &&
    (currentUser.role === "admin" ||
      String(routine?.createdBy?.userId) === String(currentUser.id));

  const routines = data?.data ?? [];
  const total = data?.pagination?.total ?? 0;

  return (
    <>
      <div className="dash-page-head dash-head-row">
        <div>
          <h1>{mine ? "আমার রুটিন" : "রুটিন ব্যবস্থাপনা"}</h1>
          <p>
            {mine
              ? "আপনার ক্লাস রুটিন দেখুন, সম্পাদনা করুন বা মুছে ফেলুন।"
              : "বিভাগের সকল ক্লাস রুটিন দেখুন, সম্পাদনা করুন বা মুছে ফেলুন।"}
          </p>
        </div>
        <Link className="solid-action dash-create-btn" href={`${base}/routine/create`}>
          <FaPlus /> নতুন রুটিন
        </Link>
      </div>

      <div className="dash-toolbar">
        <AppSelect
          className="filter-select"
          ariaLabel="বর্ষ অনুযায়ী ফিল্টার"
          value={year}
          onChange={(key) => set({ year: key })}
          items={[
            { value: "all", label: "সকল বর্ষ" },
            ...YEARS.map((y) => ({ value: y, label: YEAR_LABELS[y] ?? y })),
          ]}
        />
        <AppSelect
          className="filter-select"
          ariaLabel="বার অনুযায়ী ফিল্টার"
          value={day}
          onChange={(key) => set({ day: key })}
          items={[
            { value: "all", label: "সকল বার" },
            ...DAYS.map((d) => ({ value: d, label: DAY_LABELS[d] ?? d })),
          ]}
        />
        <span className="result-count">{bn(total)}টি ক্লাস</span>
      </div>

      <div className="dash-card">
        {isPending ? (
          <LoadingSkeleton variant="table" />
        ) : isError ? (
          <div className="dash-empty dash-empty-error">
            {error?.message || "রুটিন লোড করা যায়নি।"}
          </div>
        ) : routines.length === 0 ? (
          <div className="dash-empty">
            <FaClock className="dash-empty-ic" />
            <p>
              {mine ? "আপনি এখনো কোনো রুটিন যোগ করেননি।" : "কোনো রুটিন পাওয়া যায়নি।"}
            </p>
            <Link className="solid-action" href={`${base}/routine/create`}>
              প্রথম রুটিন যোগ করুন
            </Link>
          </div>
        ) : (
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead>
                <tr>
                  <th>বার ও সময়</th>
                  <th>বিষয়</th>
                  <th>বর্ষ / শাখা</th>
                  <th>কক্ষ</th>
                  <th>শিক্ষক</th>
                  <th className="dash-col-actions">কার্যক্রম</th>
                </tr>
              </thead>
              <tbody>
                {routines.map((routine) => (
                  <tr key={routine._id}>
                    <td>
                      <span className="dash-row-title">
                        {DAY_LABELS[routine.day] ?? routine.day}
                      </span>
                      <span className="dash-muted-note">
                        {routine.startTime}–{routine.endTime}
                      </span>
                    </td>
                    <td>{routine.subjectName}</td>
                    <td>
                      {YEAR_LABELS[routine.year] ?? routine.year} · শাখা {routine.section}
                    </td>
                    <td>{routine.roomNo}</td>
                    <td>{routine.teacherName || "—"}</td>
                    <td>
                      <div className="dash-actions">
                        <Link
                          className="dash-icon-btn"
                          href={`/routine`}
                          title="View"
                          aria-label="View"
                        >
                          <FaClock />
                        </Link>
                        {canManage(routine) ? (
                          <>
                            <Link
                              className="dash-icon-btn"
                              href={`${base}/routine/edit/${routine._id}`}
                              title="Edit"
                              aria-label="Edit"
                            >
                              <FaPen />
                            </Link>
                            <button
                              type="button"
                              className="dash-icon-btn danger"
                              title="Delete"
                              aria-label="Delete"
                              disabled={
                                deleteMutation.isPending &&
                                deleteMutation.variables === routine._id
                              }
                              onClick={() => confirmDelete(routine)}
                            >
                              <FaTrash />
                            </button>
                          </>
                        ) : (
                          <span className="dash-muted-note">পড়ুন</span>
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

      <ConfirmDialog
        isOpen={Boolean(routineToDelete)}
        onOpenChange={(open) => {
          if (!open) setRoutineToDelete(null);
        }}
        status="danger"
        title="এই রুটিনটি মুছে ফেলবেন?"
        description={
          <>
            <strong>
              {routineToDelete?.subjectName} ({DAY_LABELS[routineToDelete?.day] ??
                routineToDelete?.day})
            </strong>{" "}
            স্থায়ীভাবে মুছে ফেলা হবে। এই কাজটি ফিরিয়ে আনা যাবে না।
          </>
        }
        confirmLabel="ক্লাস মুছুন"
        cancelLabel="বাতিল"
        pendingLabel="মুছে ফেলা হচ্ছে…"
        isPending={deleteMutation.isPending}
        onConfirm={handleDelete}
      />
    </>
  );
}
