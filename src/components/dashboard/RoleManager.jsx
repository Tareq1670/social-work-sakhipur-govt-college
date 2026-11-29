"use client";

import { Suspense, useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  FaSearch,
  FaKey,
  FaUserGraduate,
  FaChalkboardTeacher,
  FaUserShield,
  FaUserCog,
  FaUsers,
  FaTimes,
} from "react-icons/fa";
import { Pagination, Button } from "@heroui/react";
import { apiFetchAuthed } from "@/utils/api";
import { authClient } from "@/lib/auth-client";
import { ROLES, ROLE_LABELS } from "@/utils/constants";
import { bn } from "@/utils/digits";
import { optimizedImageUrl } from "@/utils/image";
import LoadingSkeleton from "@/components/shared/LoadingSkeleton";
import { useUrlListState } from "@/hooks/useUrlListState";
import AppSelect from "@/components/shared/AppSelect";

const LIMIT = 10;

const ASSIGNABLE_ROLES = ["student", "teacher", "moderator"];

const ENDPOINTS = {
  student: "/api/users/students",
  teacher: "/api/users/teachers",
  moderator: "/api/users/moderators",
};

const DISTRIBUTION = [
  { key: "students", label: ROLE_LABELS.student, icon: FaUserGraduate },
  { key: "teachers", label: ROLE_LABELS.teacher, icon: FaChalkboardTeacher },
  { key: "moderators", label: ROLE_LABELS.moderator, icon: FaUserShield },
  { key: "admins", label: ROLE_LABELS.admin, icon: FaUserCog },
];

const YEAR_LABELS = {
  "1st": "১ম বর্ষ",
  "2nd": "২য় বর্ষ",
  "3rd": "৩য় বর্ষ",
  "4th/final": "৪র্থ বর্ষ",
  "প্রাক্তন": "প্রাক্তন শিক্ষার্থী",
};

async function fetchRoleUsers({ queryKey }) {
  const [, params] = queryKey;
  const qs = new URLSearchParams();
  if (params.search) qs.set("search", params.search);
  qs.set("page", String(params.page));
  qs.set("limit", String(params.limit));
  const res = await apiFetchAuthed(`${ENDPOINTS[params.role]}?${qs.toString()}`);
  if (!res.success) throw new Error(res.message || "ডেটা লোড করা যায়নি");
  return res;
}

function Avatar({ user }) {
  const initial = (user?.name ?? "?").trim().charAt(0) || "?";
  if (user?.avatar) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img className="dash-avatar-img" src={optimizedImageUrl(user.avatar, 128)} alt="" loading="lazy" decoding="async" />
    );
  }
  return <span className="dash-avatar-sm">{initial}</span>;
}

function StatusBadges({ user }) {
  const badges = [];
  if (user.role === "teacher" && user.isApproved === false) {
    badges.push(
      <span className="badge badge-gold" key="pending">
        অনুমোদনের অপেক্ষায়
      </span>
    );
  }
  if (user.isBlocked) {
    badges.push(
      <span className="badge badge-red" key="blocked">
        ব্লক করা
      </span>
    );
  }
  if (badges.length === 0) {
    badges.push(
      <span className="badge badge-green" key="active">
        সক্রিয়
      </span>
    );
  }
  return <span className="dash-badges">{badges}</span>;
}

function RoleChangeModal({ target, onClose, onConfirm, isPending }) {
  const [role, setRole] = useState("");

  useEffect(() => {
    if (!target) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape" && !isPending) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [target, isPending, onClose]);

  if (!target) return null;

  const options = ROLES.filter((r) => r !== target.role).map((r) => ({
    value: r,
    label: ROLE_LABELS[r],
  }));

  return (
    <div className="dash-modal" role="dialog" aria-modal="true" aria-label="ভূমিকা পরিবর্তন">
      <button
        type="button"
        className="dash-modal-scrim"
        aria-label="বন্ধ করুন"
        onClick={() => !isPending && onClose()}
      />
      <div className="dash-modal-panel">
        <button
          type="button"
          className="dash-modal-close"
          aria-label="বন্ধ করুন"
          disabled={isPending}
          onClick={onClose}
        >
          <FaTimes />
        </button>

        <div className="dash-modal-head">
          <Avatar user={target} />
          <div>
            <h3>{target.name}</h3>
            <p>{target.email}</p>
            <span className="dash-badges">
              <span className="badge badge-gray">{ROLE_LABELS[target.role]}</span>
            </span>
          </div>
        </div>

        <div className="dash-role-field">
          <span className="dash-role-label">নতুন ভূমিকা</span>
          <AppSelect
            items={options}
            value={role}
            onChange={setRole}
            ariaLabel="নতুন ভূমিকা নির্বাচন করুন"
            placeholder="ভূমিকা নির্বাচন করুন"
            isDisabled={isPending}
          />
        </div>

        <div className="dash-modal-actions">
          <Button variant="tertiary" isDisabled={isPending} onPress={onClose}>
            বাতিল
          </Button>
          <Button
            variant="primary"
            isPending={isPending}
            isDisabled={!role}
            onPress={() => onConfirm(role)}
          >
            {isPending ? "পরিবর্তন হচ্ছে…" : "ভূমিকা পরিবর্তন"}
          </Button>
        </div>
      </div>
    </div>
  );
}

// URL-synced list state requires a Suspense boundary (see hooks/useUrlListState.js).
export default function RoleManager(props) {
  return (
    <Suspense fallback={<LoadingSkeleton variant="table" />}>
      <RoleManagerContent {...props} />
    </Suspense>
  );
}

function RoleManagerContent() {
  const queryClient = useQueryClient();
  const { data: session } = authClient.useSession();
  const currentUser = session?.user ?? null;

  // role / search / page live in the URL (?role=&search=&page=)
  const { values, set, searchInput, setSearchInput } = useUrlListState({
    role: "student",
    search: "",
    page: 1,
  });
  const { role, search, page } = values;
  const [target, setTarget] = useState(null);

  const statsQuery = useQuery({
    queryKey: ["stats", "dashboard"],
    queryFn: () => apiFetchAuthed("/api/stats/dashboard"),
    staleTime: 30 * 1000,
  });

  const { data, isPending, isFetching, isError, error } = useQuery({
    queryKey: ["users", { role, search, page, limit: LIMIT }],
    queryFn: fetchRoleUsers,
  });

  const changeRole = useMutation({
    mutationFn: ({ id, nextRole }) =>
      apiFetchAuthed(`/api/users/${id}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role: nextRole }),
      }),
    onSuccess: (res, vars) => {
      toast.success(
        res?.message || `ভূমিকা পরিবর্তন করা হয়েছে: ${ROLE_LABELS[vars.nextRole]}`
      );
      setTarget(null);
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["stats", "dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["pending-teachers"] });
    },
    onError: (err) => toast.error(err?.message || "ভূমিকা পরিবর্তন করা যায়নি।"),
  });

  const handleConfirm = (nextRole) => {
    if (!target) return;
    changeRole.mutate({ id: target._id, nextRole });
  };

  const stats = statsQuery.data?.data ?? {};
  const users = data?.data ?? [];
  const total = data?.pagination?.total ?? 0;
  const totalPages = data?.pagination?.totalPages ?? 1;

  return (
    <>
      <div className="dash-page-head">
        <h1>ভূমিকা ব্যবস্থাপনা</h1>
        <p>
          ব্যবহারকারীর বর্তমান ভূমিকা দেখুন এবং প্রয়োজনে ভূমিকা পরিবর্তন করুন। শুধুমাত্র
          Admin এই কার্যক্রম পরিচালনা করতে পারেন।
        </p>
      </div>

      <div className="dash-stats">
        {DISTRIBUTION.map(({ key, label, icon: Icon }) => (
          <div className="dash-stat" key={key}>
            <span className="dash-stat-ic">
              <Icon />
            </span>
            <div>
              <b>
                {statsQuery.isPending
                  ? "—"
                  : statsQuery.isError
                    ? "!"
                    : bn(stats[key] ?? 0)}
              </b>
              <span>{label}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="dash-toolbar" style={{ marginTop: 18 }}>
        <div className="route-search">
          <FaSearch />
          <input
            type="search"
            placeholder="নাম, ইমেইল বা ফোন দিয়ে খুঁজুন..."
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
          />
        </div>
        <AppSelect
          className="filter-select"
          ariaLabel="ভূমিকা অনুযায়ী ফিল্টার"
          value={role}
          onChange={(key) => set({ role: key })}
          items={ASSIGNABLE_ROLES.map((r) => ({ value: r, label: ROLE_LABELS[r] }))}
        />
        <span className="result-count">
          {bn(total)} জন {ROLE_LABELS[role]}
        </span>
      </div>

      <div className="dash-card">
        {isPending ? (
          <LoadingSkeleton variant="table" />
        ) : isError ? (
          <div className="dash-empty dash-empty-error">
            {error?.message || "ডেটা লোড করা যায়নি।"}
          </div>
        ) : users.length === 0 ? (
          <div className="dash-empty">
            <FaUsers className="dash-empty-ic" />
            <p>কোনো ব্যবহারকারী পাওয়া যায়নি।</p>
          </div>
        ) : (
          <div className={`dash-table-wrap${isFetching ? " is-fetching" : ""}`}>
            <table className="dash-table">
              <thead>
                <tr>
                  <th>ব্যবহারকারী</th>
                  <th>বর্তমান ভূমিকা</th>
                  <th>বিভাগ / বর্ষ</th>
                  <th>ফোন</th>
                  <th>অবস্থা</th>
                  <th className="dash-col-actions">কার্যক্রম</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => {
                  const isSelf = String(user._id) === String(currentUser?.id);
                  return (
                    <tr key={user._id}>
                      <td>
                        <span className="dash-user-cell">
                          <Avatar user={user} />
                          <span>
                            <span className="dash-row-title">{user.name}</span>
                            <span className="dash-row-sub">{user.email}</span>
                          </span>
                        </span>
                      </td>
                      <td>
                        <span className="badge badge-blue">{ROLE_LABELS[user.role]}</span>
                      </td>
                      <td>
                        {user.role === "student"
                          ? YEAR_LABELS[user.year] ?? user.year ?? "—"
                          : user.designation || user.department || "—"}
                      </td>
                      <td>{user.phone || "—"}</td>
                      <td>
                        <StatusBadges user={user} />
                      </td>
                      <td>
                        <div className="dash-actions">
                          <button
                            type="button"
                            className="dash-icon-btn"
                            title={
                              isSelf
                                ? "নিজের ভূমিকা পরিবর্তন করা যাবে না"
                                : "ভূমিকা পরিবর্তন করুন"
                            }
                            aria-label="ভূমিকা পরিবর্তন করুন"
                            disabled={isSelf}
                            onClick={() => setTarget(user)}
                          >
                            <FaKey />
                          </button>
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

      {!isPending && totalPages > 1 && (
        <div className="pagination-wrap">
          <Pagination.Root aria-label="ব্যবহারকারী পেজিনেশন">
            <Pagination.Content>
              <Pagination.Item>
                <Pagination.Previous
                  aria-label="পূর্ববর্তী পৃষ্ঠা"
                  isDisabled={page === 1}
                  onPress={() => set({ page: (p) => Math.max(1, p - 1) })}
                >
                  <Pagination.PreviousIcon />
                </Pagination.Previous>
              </Pagination.Item>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <Pagination.Item key={p}>
                  <Pagination.Link isActive={p === page} onPress={() => set({ page: p })}>
                    {bn(p)}
                  </Pagination.Link>
                </Pagination.Item>
              ))}
              <Pagination.Item>
                <Pagination.Next
                  aria-label="পরবর্তী পৃষ্ঠা"
                  isDisabled={page === totalPages}
                  onPress={() => set({ page: (p) => Math.min(totalPages, p + 1) })}
                >
                  <Pagination.NextIcon />
                </Pagination.Next>
              </Pagination.Item>
            </Pagination.Content>
          </Pagination.Root>
        </div>
      )}

      <RoleChangeModal
        key={target?._id ?? "closed"}
        target={target}
        onClose={() => setTarget(null)}
        onConfirm={handleConfirm}
        isPending={changeRole.isPending}
      />
    </>
  );
}
