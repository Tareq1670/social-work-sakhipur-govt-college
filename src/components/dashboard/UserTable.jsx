"use client";

import { Suspense, useState } from "react";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  FaBan,
  FaCheck,
  FaDownload,
  FaEye,
  FaFlag,
  FaSearch,
  FaUsers,
} from "react-icons/fa";
import { Pagination } from "@heroui/react";
import { apiFetchAuthed } from "@/utils/api";
import { authClient } from "@/lib/auth-client";
import { YEARS } from "@/utils/constants";
import { bn } from "@/utils/digits";
import LoadingSkeleton from "@/components/shared/LoadingSkeleton";
import { useUrlListState } from "@/hooks/useUrlListState";
import AppSelect from "@/components/shared/AppSelect";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import StudentReportDialog from "./users/StudentReportDialog";
import UserDetailDrawer from "./users/UserDetailDrawer";
import UserStatsCards from "./users/UserStatsCards";
import { UserIdentity, UserStatusChips } from "./users/UserIdentity";
import {
  KIND_META,
  STATUS_ITEMS,
  USER_LIMIT,
  YEAR_LABELS,
  buildUserExcelBlob,
  canModerate,
  downloadExcelFile,
  exportFileName,
  fetchAllUsers,
  fetchUsers,
} from "./users/userDirectory";

// A stable, bounded page window: first, last, current +/- 1 and ellipses.
function pageItems(page, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const items = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(totalPages - 1, page + 1);

  if (start > 2) items.push("start-ellipsis");
  for (let number = start; number <= end; number += 1) items.push(number);
  if (end < totalPages - 1) items.push("end-ellipsis");
  items.push(totalPages);

  return items;
}

// URL-synced list state requires a Suspense boundary (see hooks/useUrlListState.js).
export default function UserTable(props) {
  return (
    <Suspense fallback={<LoadingSkeleton variant="table" />}>
      <UserTableContent {...props} />
    </Suspense>
  );
}

function UserTableContent({ kind = "student" }) {
  const queryClient = useQueryClient();
  const { data: session } = authClient.useSession();
  const currentUser = session?.user ?? null;
  const canBlock = canModerate(currentUser?.role, kind);
  const meta = KIND_META[kind] ?? KIND_META.student;

  // search / year / status / page all live in the URL (?search=&year=&status=&page=)
  const { values, set, searchInput, setSearchInput } = useUrlListState({
    search: "",
    year: "all",
    status: "",
    page: 1,
  });
  const { search, year, status, page } = values;

  const [selected, setSelected] = useState(null);
  const [reportTarget, setReportTarget] = useState(null);
  const [blockTarget, setBlockTarget] = useState(null);
  const [exporting, setExporting] = useState(false);

  const { data, isPending, isFetching, isError, error } = useQuery({
    queryKey: [
      "users",
      { kind, search, year, isBlocked: status, page, limit: USER_LIMIT },
    ],
    queryFn: fetchUsers,
    placeholderData: keepPreviousData,
  });

  const blockMutation = useMutation({
    mutationFn: ({ id, isBlocked }) =>
      apiFetchAuthed(`/api/users/${id}/block`, {
        method: "PATCH",
        body: JSON.stringify({ isBlocked }),
      }),
    onSuccess: (res) => {
      const nextBlocked = Boolean(res?.data?.isBlocked);
      toast.success(
        nextBlocked
          ? "ব্যবহারকারীকে ব্লক করা হয়েছে।"
          : "ব্যবহারকারীর ব্লক তুলে নেওয়া হয়েছে।"
      );
      // Keep an open drawer in sync without closing it.
      setSelected((current) =>
        current && String(current._id) === String(res?.data?._id)
          ? { ...current, isBlocked: nextBlocked }
          : current
      );
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["user-stats"] });
    },
    onError: (err) => toast.error(err?.message || "কার্যক্রম ব্যর্থ হয়েছে।"),
  });

  const willBlock = Boolean(blockTarget) && !blockTarget.isBlocked;

  const handleBlockConfirm = () => {
    if (!blockTarget) return;
    blockMutation.mutate(
      { id: blockTarget._id, isBlocked: !blockTarget.isBlocked },
      { onSettled: () => setBlockTarget(null) }
    );
  };

  const handleExport = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      const rows = await fetchAllUsers({
        kind,
        search,
        year,
        isBlocked: status,
      });
      if (rows.length === 0) {
        toast("এই ফিল্টারে এক্সপোর্ট করার মতো কোনো তথ্য নেই।");
        return;
      }
      // The banner's meta line records which filters produced this file.
      const filters = [
        year !== "all" ? `বর্ষ: ${YEAR_LABELS[year] ?? year}` : null,
        status
          ? `অবস্থা: ${
              STATUS_ITEMS.find((item) => item.value === status)?.label ?? "সকল"
            }`
          : null,
        search ? `অনুসন্ধান: “${search}”` : null,
      ].filter(Boolean);

      downloadExcelFile(
        exportFileName(kind),
        buildUserExcelBlob(rows, kind, {
          exportedBy: currentUser?.name,
          filters,
        })
      );
      toast.success(`${bn(rows.length)} টি রেকর্ডের এক্সেল ফাইল ডাউনলোড হয়েছে।`);
    } catch (err) {
      toast.error(err?.message || "এক্সপোর্ট ব্যর্থ হয়েছে।");
    } finally {
      setExporting(false);
    }
  };

  const users = data?.data ?? [];
  const total = data?.pagination?.total ?? 0;
  const totalPages = data?.pagination?.totalPages ?? 1;
  const pages = pageItems(page, totalPages);

  return (
    <>
      <div className="dash-page-head">
        <h1>{meta.title}</h1>
        <p>{meta.description}</p>
      </div>

      <UserStatsCards kind={kind} />

      <div className="dash-toolbar" style={{ marginTop: 18 }}>
        <label htmlFor="user-directory-search" className="visually-hidden">
          নাম, ইমেইল বা ফোন দিয়ে খুঁজুন
        </label>
        <div className="route-search">
          <FaSearch aria-hidden="true" />
          <input
            id="user-directory-search"
            type="search"
            placeholder="নাম, ইমেইল বা ফোন দিয়ে খুঁজুন..."
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
          />
        </div>

        {kind === "student" ? (
          <AppSelect
            className="filter-select"
            ariaLabel="বর্ষ অনুযায়ী ফিল্টার"
            value={year}
            onChange={(key) => set({ year: key })}
            items={["all", ...YEARS].map((value) => ({
              value,
              label: YEAR_LABELS[value] ?? value,
            }))}
          />
        ) : null}

        <AppSelect
          className="filter-select"
          ariaLabel="অবস্থা অনুযায়ী ফিল্টার"
          value={status === "" ? "all" : status}
          onChange={(key) => set({ status: key === "all" ? "" : key })}
          items={STATUS_ITEMS}
        />

        <button
          type="button"
          className="solid-action dash-create-btn"
          onClick={handleExport}
          disabled={exporting}
          aria-label="বর্তমান ফিল্টারের তথ্য এক্সেল (xlsx) ফাইলে ডাউনলোড করুন"
        >
          <FaDownload aria-hidden="true" />
          {exporting ? "তৈরি হচ্ছে…" : "এক্সেল"}
        </button>

        <span className="result-count" aria-live="polite">
          {bn(total)} জন {meta.noun}
        </span>
      </div>

      <div className="dash-card">
        {isPending ? (
          <LoadingSkeleton variant="table" />
        ) : isError ? (
          <div role="alert" className="dash-empty dash-empty-error">
            {error?.message || "ডেটা লোড করা যায়নি।"}
          </div>
        ) : users.length === 0 ? (
          <div className="dash-empty">
            <FaUsers className="dash-empty-ic" aria-hidden="true" />
            <p>কোনো ব্যবহারকারী পাওয়া যায়নি।</p>
          </div>
        ) : (
          <div className={`dash-table-wrap${isFetching ? " is-fetching" : ""}`}>
            <table className="dash-table dash-table-wide">
              <thead>
                <tr>
                  <th scope="col">ব্যবহারকারী</th>
                  {kind === "student" ? (
                    <>
                      <th scope="col">বর্ষ / শাখা</th>
                      <th scope="col">আইডি</th>
                    </>
                  ) : null}
                  {kind === "teacher" ? <th scope="col">পদবি</th> : null}
                  {kind !== "student" ? <th scope="col">বিভাগ</th> : null}
                  <th scope="col">ফোন</th>
                  <th scope="col">অবস্থা</th>
                  <th scope="col" className="dash-col-actions">
                    কার্যক্রম
                  </th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => {
                  const isSelf =
                    String(user._id) === String(currentUser?.id ?? "");
                  const isBlockPending =
                    blockMutation.isPending &&
                    String(blockMutation.variables?.id) === String(user._id);

                  return (
                    <tr key={user._id}>
                      <td>
                        <UserIdentity user={user} />
                      </td>
                      {kind === "student" ? (
                        <>
                          <td>
                            {YEAR_LABELS[user.year] ?? user.year ?? "—"}
                            {user.section ? (
                              <span className="dash-muted-note">
                                {" "}
                                · {user.section}
                              </span>
                            ) : null}
                          </td>
                          <td className="dash-muted-note">{user.studentId || "—"}</td>
                        </>
                      ) : null}
                      {kind === "teacher" ? (
                        <td className="dash-muted-note">{user.designation || "—"}</td>
                      ) : null}
                      {kind !== "student" ? (
                        <td className="dash-muted-note">{user.department || "—"}</td>
                      ) : null}
                      <td className="dash-muted-note">{user.phone || "—"}</td>
                      <td>
                        <UserStatusChips user={user} />
                      </td>
                      <td>
                        <div className="dash-actions">
                          <button
                            type="button"
                            className="dash-icon-btn"
                            title="বিবরণ দেখুন"
                            aria-label={`${user.name} এর বিবরণ দেখুন`}
                            onClick={() => setSelected(user)}
                          >
                            <FaEye aria-hidden="true" />
                          </button>

                          {kind === "student" ? (
                            <button
                              type="button"
                              className="dash-icon-btn"
                              title="রিপোর্ট করুন"
                              aria-label={`${user.name} কে রিপোর্ট করুন`}
                              onClick={() => setReportTarget(user)}
                            >
                              <FaFlag aria-hidden="true" />
                            </button>
                          ) : null}

                          {canBlock && !isSelf ? (
                            <button
                              type="button"
                              className={`dash-icon-btn${
                                user.isBlocked ? "" : " danger"
                              }`}
                              title={user.isBlocked ? "আনব্লক করুন" : "ব্লক করুন"}
                              aria-label={
                                user.isBlocked
                                  ? `${user.name} এর ব্লক তুলুন`
                                  : `${user.name} কে ব্লক করুন`
                              }
                              disabled={isBlockPending}
                              onClick={() => setBlockTarget(user)}
                            >
                              {user.isBlocked ? (
                                <FaCheck aria-hidden="true" />
                              ) : (
                                <FaBan aria-hidden="true" />
                              )}
                            </button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {!isPending && !isError && totalPages > 1 ? (
        <div className="pagination-wrap">
          <Pagination.Root aria-label="ব্যবহারকারী পেজিনেশন">
            <Pagination.Content>
              <Pagination.Item>
                <Pagination.Previous
                  aria-label="পূর্ববর্তী পৃষ্ঠা"
                  isDisabled={page === 1}
                  onPress={() => set({ page: (current) => Math.max(1, current - 1) })}
                >
                  <Pagination.PreviousIcon />
                </Pagination.Previous>
              </Pagination.Item>

              {pages.map((item) =>
                typeof item === "number" ? (
                  <Pagination.Item key={item}>
                    <Pagination.Link
                      isActive={item === page}
                      aria-label={`পৃষ্ঠা ${bn(item)}`}
                      aria-current={item === page ? "page" : undefined}
                      onPress={() => set({ page: item })}
                    >
                      {bn(item)}
                    </Pagination.Link>
                  </Pagination.Item>
                ) : (
                  <Pagination.Item key={item}>
                    <Pagination.Ellipsis />
                  </Pagination.Item>
                )
              )}

              <Pagination.Item>
                <Pagination.Next
                  aria-label="পরবর্তী পৃষ্ঠা"
                  isDisabled={page === totalPages}
                  onPress={() =>
                    set({ page: (current) => Math.min(totalPages, current + 1) })
                  }
                >
                  <Pagination.NextIcon />
                </Pagination.Next>
              </Pagination.Item>
            </Pagination.Content>
          </Pagination.Root>
        </div>
      ) : null}

      <UserDetailDrawer
        user={selected}
        kind={kind}
        isOpen={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
        onReport={(user) => {
          setSelected(null);
          setReportTarget(user);
        }}
        onToggleBlock={(user) => setBlockTarget(user)}
        canBlock={canBlock}
        isBlockPending={blockMutation.isPending}
        currentUserId={currentUser?.id}
      />

      <StudentReportDialog
        isOpen={Boolean(reportTarget)}
        onOpenChange={(open) => {
          if (!open) setReportTarget(null);
        }}
        student={reportTarget}
      />

      <ConfirmDialog
        isOpen={Boolean(blockTarget)}
        onOpenChange={(open) => {
          if (!open) setBlockTarget(null);
        }}
        status={willBlock ? "warning" : "success"}
        title={willBlock ? "এই ব্যবহারকারীকে ব্লক করবেন?" : "এই ব্যবহারকারীর ব্লক তুলে নেবেন?"}
        description={
          willBlock ? (
            <>
              <strong>{blockTarget?.name}</strong>কে সাথে সাথে লগ আউট করা হবে এবং
              পোর্টালে প্রবেশের অনুমতি হারাবেন। পরে আপনি ব্লক তুলতে পারবেন।
            </>
          ) : (
            <>
              <strong>{blockTarget?.name}</strong> পুনরায় পোর্টালে প্রবেশের অনুমতি
              পাবেন।
            </>
          )
        }
        confirmLabel={willBlock ? "ব্যবহারকারী ব্লক করুন" : "ব্লক তুলুন"}
        cancelLabel="বাতিল"
        pendingLabel={willBlock ? "ব্লক করা হচ্ছে…" : "ব্লক তোলা হচ্ছে…"}
        isPending={blockMutation.isPending}
        onConfirm={handleBlockConfirm}
      />
    </>
  );
}
