"use client";

import { useQuery } from "@tanstack/react-query";
import { FaBan, FaCheck, FaFlag } from "react-icons/fa";
import { Button, Drawer } from "@heroui/react";
import { ROLE_LABELS_BN } from "@/utils/constants";
import { getTimeAgo } from "@/utils/timeAgo";
import { InfoRow, UserAvatar, UserStatusChips } from "./UserIdentity";
import {
  YEAR_LABELS,
  fetchStudentReports,
  formatDateBn,
  statusLabel,
} from "./userDirectory";

// Read-only profile surface for a directory row. Controlled from UserTable so
// the same instance serves every kind; students also get their recent reports,
// which the server scopes to the viewer (a teacher sees only their own).
export default function UserDetailDrawer({
  user,
  kind = "student",
  isOpen,
  onOpenChange,
  onReport,
  onToggleBlock,
  canBlock = false,
  isBlockPending = false,
  currentUserId,
}) {
  const isStudent = kind === "student";

  const { data: reports = [], isPending, isError, error } = useQuery({
    queryKey: ["student-reports", user?._id],
    queryFn: fetchStudentReports,
    enabled: Boolean(isOpen && isStudent && user?._id),
    staleTime: 30_000,
  });

  const isSelf = user && currentUserId && String(user._id) === String(currentUserId);
  const showBlock = Boolean(user) && canBlock && !isSelf;

  return (
    <Drawer.Backdrop isOpen={isOpen} onOpenChange={onOpenChange}>
      <Drawer.Content placement="right">
        <Drawer.Dialog className="w-full max-w-[92vw] sm:w-[27rem]">
          <Drawer.CloseTrigger />
          <Drawer.Header className="border-b border-border pb-4 pe-10">
            <Drawer.Heading className="text-base font-bold leading-tight text-foreground">
              ব্যবহারকারীর বিবরণ
            </Drawer.Heading>
          </Drawer.Header>

          <Drawer.Body className="py-4">
            {user ? (
              <>
                <div className="flex items-start gap-3">
                  <UserAvatar user={user} size="lg" />
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-lg font-bold leading-tight text-foreground">
                      {user.name}
                    </h3>
                    <p className="mt-0.5 truncate text-sm leading-normal text-muted">
                      {user.email}
                    </p>
                    <div className="mt-2">
                      <UserStatusChips user={user} />
                    </div>
                  </div>
                </div>

                <section className="mt-5" aria-labelledby="user-detail-info">
                  <h4
                    id="user-detail-info"
                    className="mb-1 text-xs font-bold uppercase leading-none tracking-wide text-muted"
                  >
                    তথ্য
                  </h4>
                  <dl>
                    {isStudent && (
                      <>
                        <InfoRow label="বর্ষ" value={YEAR_LABELS[user.year] ?? user.year} />
                        <InfoRow label="শাখা" value={user.section} />
                        <InfoRow label="শিক্ষার্থী আইডি" value={user.studentId} />
                      </>
                    )}
                    {kind === "teacher" && (
                      <>
                        <InfoRow label="পদবি" value={user.designation} />
                        <InfoRow label="বিভাগ" value={user.department} />
                        <InfoRow label="শিক্ষাগত যোগ্যতা" value={user.qualifications} />
                        <InfoRow label="শিক্ষক আইডি" value={user.teacherId} />
                      </>
                    )}
                    {(kind === "moderator" || kind === "admin") && (
                      <>
                        {kind === "admin" && (
                          <InfoRow label="পদবি" value={user.designation} />
                        )}
                        <InfoRow label="বিভাগ" value={user.department} />
                      </>
                    )}
                    <InfoRow label="ফোন" value={user.phone} />
                    <InfoRow label="ঠিকানা" value={user.address} />
                    <InfoRow label="যোগদান" value={formatDateBn(user.createdAt)} />
                    <InfoRow label="অবস্থা" value={statusLabel(user)} />
                  </dl>
                </section>

                {isStudent ? (
                  <section className="mt-5" aria-labelledby="user-detail-reports">
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <h4
                        id="user-detail-reports"
                        className="text-xs font-bold uppercase leading-none tracking-wide text-muted"
                      >
                        সাম্প্রতিক রিপোর্ট
                      </h4>
                      {!isPending && !isError && reports.length > 0 ? (
                        <span className="text-xs font-semibold leading-none text-muted">
                          {reports.length}
                        </span>
                      ) : null}
                    </div>

                    {isPending ? (
                      <div className="space-y-2" aria-hidden="true">
                        <div className="h-16 animate-pulse rounded-md bg-surface-secondary" />
                        <div className="h-16 animate-pulse rounded-md bg-surface-secondary" />
                      </div>
                    ) : isError ? (
                      <p className="text-sm leading-normal text-danger">
                        {error?.message || "রিপোর্ট লোড করা যায়নি।"}
                      </p>
                    ) : reports.length === 0 ? (
                      <p className="rounded-md border border-dashed border-border bg-surface-secondary px-3 py-4 text-center text-sm leading-normal text-muted">
                        কোনো সক্রিয় রিপোর্ট নেই।
                      </p>
                    ) : (
                      <ul className="space-y-2">
                        {reports.map((report) => (
                          <li
                            key={report._id}
                            className="rounded-md border border-border bg-surface-secondary p-3"
                          >
                            <p className="text-sm leading-relaxed text-foreground">
                              {report.message}
                            </p>
                            <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs leading-normal text-muted">
                              <span className="font-semibold text-foreground">
                                {report.reportedBy?.name || "—"}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>
                                {ROLE_LABELS_BN[report.reportedBy?.role] ??
                                  report.reportedBy?.role}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{getTimeAgo(report.createdAt)}</span>
                            </p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                ) : null}
              </>
            ) : null}
          </Drawer.Body>

          <Drawer.Footer className="flex-wrap justify-between gap-2 border-t border-border pt-4">
            <Button variant="tertiary" size="sm" onPress={() => onOpenChange?.(false)}>
              বন্ধ করুন
            </Button>
            <div className="flex flex-wrap items-center justify-end gap-2">
              {isStudent ? (
                <Button
                  variant="secondary"
                  size="sm"
                  onPress={() => onReport?.(user)}
                  aria-label={`${user?.name ?? ""} কে রিপোর্ট করুন`}
                >
                  <FaFlag aria-hidden="true" />
                  রিপোর্ট
                </Button>
              ) : null}
              {showBlock ? (
                <Button
                  variant={user.isBlocked ? "secondary" : "danger-soft"}
                  size="sm"
                  isPending={isBlockPending}
                  onPress={() => onToggleBlock?.(user)}
                  aria-label={
                    user.isBlocked
                      ? `${user.name} এর ব্লক তুলুন`
                      : `${user.name} কে ব্লক করুন`
                  }
                >
                  {user.isBlocked ? <FaCheck aria-hidden="true" /> : <FaBan aria-hidden="true" />}
                  {user.isBlocked ? "আনব্লক" : "ব্লক"}
                </Button>
              ) : null}
            </div>
          </Drawer.Footer>
        </Drawer.Dialog>
      </Drawer.Content>
    </Drawer.Backdrop>
  );
}
