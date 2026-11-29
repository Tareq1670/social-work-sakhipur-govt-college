"use client";

import { useState } from "react";
import Link from "next/link";
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  FaBookOpen,
  FaBuilding,
  FaCalendarAlt,
  FaChalkboardTeacher,
  FaClock,
  FaEnvelope,
  FaIdBadge,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaPlus,
  FaTags,
  FaUserEdit,
  FaUserGraduate,
} from "react-icons/fa";
import EmptyState from "@/components/shared/EmptyState";
import LoadingSkeleton from "@/components/shared/LoadingSkeleton";
import MyReports from "@/components/portal/MyReports";
import ProfilePostCard from "@/components/profile/ProfilePostCard";
import { apiFetchAuthed } from "@/utils/api";
import { ROLE_LABELS_BN, YEAR_LABELS_BN } from "@/utils/constants";
import { showsProfessionalInfo, showsStudentInfo } from "@/utils/profile";
import { bn } from "@/utils/digits";
import UserAvatar from "@/components/shared/UserAvatar";
import ConfirmDialog from "@/components/shared/ConfirmDialog";

const valueOrDash = (value) => {
  if (value === null || value === undefined) return "—";
  const text = String(value).trim();
  return text || "—";
};

const hasValue = (value) =>
  value !== null && value !== undefined && String(value).trim() !== "";

const formatJoinDate = (iso) => {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString("bn-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

async function fetchProfile() {
  const res = await apiFetchAuthed("/api/users/profile");
  if (!res?.success) throw new Error(res?.message || "প্রোফাইল লোড করা যায়নি");
  return res.data;
}

async function fetchMyBlogs({ userId, page }) {
  const qs = new URLSearchParams({ page: String(page), limit: "6" });
  const res = await apiFetchAuthed(`/api/blogs/user/${userId}?${qs.toString()}`);
  if (!res?.success) throw new Error(res?.message || "ব্লগ লোড করা যায়নি");
  return res;
}

function ProfileError({ message, onRetry }) {
  return (
    <div className="profile-page">
      <div className="profile-panel profile-state">
        <p className="profile-error">
          {message || "প্রোফাইল লোড করা যায়নি। আবার চেষ্টা করুন।"}
        </p>
        <button type="button" className="btn btn-primary" onClick={onRetry}>
          আবার চেষ্টা করুন
        </button>
      </div>
    </div>
  );
}

export default function ProfileView() {
  const queryClient = useQueryClient();

  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: ["profile"],
    queryFn: fetchProfile,
    retry: 2,
    staleTime: 60 * 1000,
  });

  const user = data ?? null;

  const {
    data: blogPages,
    isPending: blogsPending,
    isError: blogsError,
    error: blogsErr,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch: refetchBlogs,
  } = useInfiniteQuery({
    queryKey: ["profile-blogs", user?._id],
    queryFn: ({ queryKey, pageParam }) =>
      fetchMyBlogs({ userId: queryKey[1], page: pageParam }),
    initialPageParam: 1,
    enabled: Boolean(user?._id),
    getNextPageParam: (lastPage) => {
      const pagination = lastPage?.pagination;
      if (!pagination) return undefined;
      return pagination.page < pagination.totalPages
        ? pagination.page + 1
        : undefined;
    },
  });

  const deleteBlog = useMutation({
    mutationFn: (id) => apiFetchAuthed(`/api/blogs/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      toast.success("পোস্ট মুছে ফেলা হয়েছে।");
      queryClient.invalidateQueries({ queryKey: ["profile-blogs"] });
    },
    onError: (err) => toast.error(err?.message || "মুছে ফেলা যায়নি।"),
  });

  const [blogToDelete, setBlogToDelete] = useState(null);

  const confirmDelete = (blog) => setBlogToDelete(blog);

  const handleDelete = () => {
    if (!blogToDelete) return;
    deleteBlog.mutate(blogToDelete._id, {
      onSettled: () => setBlogToDelete(null),
    });
  };

  if (isPending) return <LoadingSkeleton variant="profile" />;

  if (isError || !user) {
    return (
      <ProfileError
        message={error?.message}
        onRetry={() => refetch()}
      />
    );
  }

  const role = user.role;
  const name = valueOrDash(user.name);
  const initial = (user.name ?? "?").trim().charAt(0) || "?";
  const roleLabel = ROLE_LABELS_BN[role] ?? (hasValue(role) ? role : "সদস্য");
  const isStudent = role === "student";
  const showStudentInfo = showsStudentInfo(user);
  const showProfessionalInfo = showsProfessionalInfo(user);
  const academicId = (() => {
    if (showStudentInfo) return hasValue(user.studentId) ? user.studentId : null;
    if (hasValue(user.teacherId)) return user.teacherId;
    // A moderator who answered "no" must not surface a lingering student ID;
    // legacy non-student accounts keep the historical fallback.
    if (user.alsoStudent === false) return null;
    return hasValue(user.studentId) ? user.studentId : null;
  })();
  const joinedAt = formatJoinDate(user.createdAt);

  const status = user.isBlocked
    ? { label: "ব্লকড", cls: "badge-red" }
    : user.isApproved === false
      ? { label: "অনুমোদনের অপেক্ষায়", cls: "badge-gold" }
      : { label: "সক্রিয়", cls: "badge-green" };

  const contactRows = [
    {
      icon: FaEnvelope,
      label: "ইমেইল",
      value: user.email,
      href: user.email ? `mailto:${user.email}` : undefined,
    },
    {
      icon: FaPhoneAlt,
      label: "ফোন",
      value: user.phone,
      href: user.phone ? `tel:${user.phone}` : undefined,
      optional: true,
    },
    { icon: FaMapMarkerAlt, label: "ঠিকানা", value: user.address, optional: true },
  ];

  const academicGroup = {
    title: "একাডেমিক তথ্য",
    icon: FaUserGraduate,
    rows: [
      {
        icon: FaCalendarAlt,
        label: "বর্ষ",
        value: YEAR_LABELS_BN[user.year] ?? user.year,
        optional: true,
      },
      {
        icon: FaCalendarAlt,
        label: "সেমিস্টার",
        value: user.semester,
        optional: true,
      },
      {
        icon: FaIdBadge,
        label: "শিক্ষার্থী আইডি",
        value: user.studentId,
        optional: true,
      },
      { icon: FaBookOpen, label: "সেকশন", value: user.section, optional: true },
      // Optional: legacy accounts predating the create-hook fallback can
      // have no department, and an empty row is noise.
      { icon: FaBuilding, label: "বিভাগ", value: user.department, optional: true },
    ],
  };

  const professionalGroup = {
    title: "পেশাগত তথ্য",
    icon: FaChalkboardTeacher,
    rows: [
      { icon: FaIdBadge, label: "পদবি", value: user.designation, optional: true },
      {
        icon: FaIdBadge,
        label: "শিক্ষক আইডি",
        value: user.teacherId,
        optional: true,
      },
      {
        icon: FaBookOpen,
        label: "দক্ষতা",
        value: user.expertise,
        optional: true,
      },
      {
        icon: FaBookOpen,
        label: "শিক্ষাগত যোগ্যতা",
        value: user.qualifications,
        optional: true,
      },
      { icon: FaBuilding, label: "বিভাগ", value: user.department, optional: true },
    ],
  };

  // Students and moderators-with-student-status get the academic block;
  // teachers get the professional block; admins and other moderators get
  // neither — only their contact details.
  const infoGroups = [
    ...(showStudentInfo ? [academicGroup] : []),
    ...(showProfessionalInfo
      ? [
          professionalGroup,
          ...(Array.isArray(user.subjects) && user.subjects.length > 0
            ? [
                {
                  title: "পাঠদানকারী বিষয়",
                  icon: FaTags,
                  chips: user.subjects,
                },
              ]
            : []),
        ]
      : []),
    { title: "যোগাযোগ", icon: FaEnvelope, rows: contactRows },
  ];

  const posts = blogPages?.pages?.flatMap((page) => page.data ?? []) ?? [];
  const totalPosts = blogPages?.pages?.[0]?.pagination?.total ?? posts.length;

  return (
    <div className="profile-page">
      <header className="profile-identity">
        <div className="profile-identity-main">
          <div className="profile-identity-avatar">
            <UserAvatar src={user.avatar} name={name} size={384} alt={name} />
          </div>
          <div className="profile-identity-text">
            <h1>{name}</h1>
            <div className="profile-identity-tags">
              <span className="badge badge-green">{roleLabel}</span>
              {showStudentInfo
                ? hasValue(user.year) && (
                    <span className="badge badge-gold">
                      {YEAR_LABELS_BN[user.year] ?? user.year}
                    </span>
                  )
                : role === "teacher" &&
                  hasValue(user.designation) && (
                    <span className="badge badge-gold">{user.designation}</span>
                  )}
              <span className={`badge ${status.cls}`}>{status.label}</span>
            </div>
            <p className="profile-identity-sub">
              {academicId && (
                <span>
                  <FaIdBadge aria-hidden="true" /> আইডি: {academicId}
                </span>
              )}
              {hasValue(user.department) && (
                <span>
                  <FaBuilding aria-hidden="true" /> {user.department}
                </span>
              )}
              {joinedAt && (
                <span>
                  <FaClock aria-hidden="true" /> যোগদান: {joinedAt}
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="profile-identity-side">
          <Link className="btn btn-outline" href="/profile/edit">
            <FaUserEdit aria-hidden="true" /> প্রোফাইল আপডেট
          </Link>
          <Link className="solid-action profile-create-btn" href="/blogs/create">
            <FaPlus aria-hidden="true" /> নতুন ব্লগ লিখুন
          </Link>
        </div>
      </header>

      <div className="profile-layout">
        <aside className="profile-side">
          <section className="profile-panel">
            <h2 className="profile-panel-title">
              <FaIdBadge aria-hidden="true" /> ব্যক্তিগত তথ্য
            </h2>

            {infoGroups.map((group) => {
              const GroupIcon = group.icon;
              const rows = (group.rows ?? []).filter(
                (row) => !row.optional || hasValue(row.value)
              );

              if (rows.length === 0 && !group.chips) return null;

              return (
                <div className="profile-info-group" key={group.title}>
                  <h3 className="profile-info-group-title">
                    <GroupIcon aria-hidden="true" /> {group.title}
                  </h3>

                  {rows.length > 0 && (
                    <dl className="profile-info-list">
                      {rows.map((row) => {
                        const RowIcon = row.icon;
                        const text = valueOrDash(row.value);
                        return (
                          <div className="profile-info-row" key={row.label}>
                            <dt>
                              <RowIcon aria-hidden="true" /> {row.label}
                            </dt>
                            <dd>
                              {row.href && hasValue(row.value) ? (
                                <a className="profile-info-link" href={row.href}>
                                  {text}
                                </a>
                              ) : (
                                text
                              )}
                            </dd>
                          </div>
                        );
                      })}
                    </dl>
                  )}

                  {group.chips && (
                    <ul className="profile-subjects">
                      {group.chips.map((subject) => (
                        <li className="profile-subject" key={subject}>
                          {subject}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}

            {hasValue(user.bio) && (
              <div className="profile-bio">
                <label>পরিচিতি</label>
                <p>{user.bio}</p>
              </div>
            )}
          </section>

          {isStudent && <MyReports />}
        </aside>

        <main className="profile-main">
          <div className="profile-feed-head">
            <h2 className="portal-section-title">আমার ব্লগ</h2>
            {totalPosts > 0 && (
              <span className="profile-feed-count">
                {bn(totalPosts)} টি ব্লগ
              </span>
            )}
          </div>

          {blogsPending ? (
            <div className="profile-post">
              <div className="profile-post-body">
                <div className="h-4 w-40 animate-pulse rounded bg-gray-200" />
                <div className="mt-3 h-3 w-full animate-pulse rounded bg-gray-100" />
                <div className="mt-2 h-3 w-4/5 animate-pulse rounded bg-gray-100" />
              </div>
            </div>
          ) : blogsError ? (
            <div className="profile-panel profile-state">
              <p className="profile-error">
                {blogsErr?.message || "ব্লগ লোড করা যায়নি।"}
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => refetchBlogs()}
              >
                আবার চেষ্টা করুন
              </button>
            </div>
          ) : posts.length === 0 ? (
            <EmptyState
              icon="📝"
              title="এখনো কোনো ব্লগ নেই"
              text="আপনার প্রথম ব্লগ লিখুন এবং বিভাগীয় পোর্টালে শেয়ার করুন।"
              actionLabel="আপনার প্রথম পোস্ট লিখুন"
              actionHref="/blogs/create"
            />
          ) : (
            <>
              {posts.map((blog) => (
                <ProfilePostCard
                  key={blog._id}
                  blog={blog}
                  author={user}
                  onDelete={confirmDelete}
                  isDeleting={
                    deleteBlog.isPending && deleteBlog.variables === blog._id
                  }
                />
              ))}

              {hasNextPage && (
                <button
                  type="button"
                  className="profile-load-more"
                  onClick={() => fetchNextPage()}
                  disabled={isFetchingNextPage}
                >
                  {isFetchingNextPage ? "লোড হচ্ছে…" : "আরও পোস্ট দেখুন"}
                </button>
              )}
            </>
          )}
        </main>
      </div>

      <ConfirmDialog
        isOpen={Boolean(blogToDelete)}
        onOpenChange={(open) => {
          if (!open) setBlogToDelete(null);
        }}
        status="danger"
        title="পোস্টটি মুছে ফেলতে চান?"
        description={
          <>
            এই পদক্ষেপটি <strong>{blogToDelete?.title}</strong> পোস্টটি, তার মন্তব্য এবং
            প্রতিক্রিয়াগুলোসহ স্থায়ীভাবে মুছে ফেলবে। এই কাজটি পূর্বাবস্থায় ফেরানো যাবে না।
          </>
        }
        confirmLabel="মুছে ফেলুন"
        cancelLabel="বাতিল"
        pendingLabel="মুছে ফেলা হচ্ছে…"
        isPending={deleteBlog.isPending}
        onConfirm={handleDelete}
      />
    </div>
  );
}
