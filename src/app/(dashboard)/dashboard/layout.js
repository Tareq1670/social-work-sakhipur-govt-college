"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { FaBars } from "react-icons/fa";
import { MotionConfig, motion } from "framer-motion";
import { authClient } from "@/lib/auth-client";
import DashboardSidebar from "@/components/layout/DashboardSidebar";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import { ROLE_LABELS } from "@/utils/constants";
import { optimizedImageUrl } from "@/utils/image";
import "./dashboard.css";

const ALLOWED_MODERATOR_LANDING_ROUTES = new Set([
  "/dashboard/moderator",
  "/dashboard/moderator/approvals",
  "/dashboard/moderator/reports",
  "/dashboard/moderator/notices",
]);

function getModeratorLandingRoute() {
  if (typeof window === "undefined") return "/dashboard/moderator/overview";
  const stored = window.localStorage.getItem("mod.defaultLandingRoute");
  if (stored && ALLOWED_MODERATOR_LANDING_ROUTES.has(stored)) {
    return stored === "/dashboard/moderator" ? "/dashboard/moderator/overview" : stored;
  }
  return "/dashboard/moderator/overview";
}

const DASHBOARD_HOME = {
  teacher: "/dashboard/teacher/overview",
  moderator: "/dashboard/moderator/overview",
  admin: "/dashboard/admin/overview",
};

export default function DashboardLayout({ children }) {
  const { data, isPending } = authClient.useSession();
  const user = data?.user ?? null;
  const router = useRouter();
  const pathname = usePathname();
  const [navOpen, setNavOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [signOutOpen, setSignOutOpen] = useState(false);

  const role = user?.role ?? null;
  const segment = pathname?.split("/")[2] || null;
  const roleRoot = `/dashboard/${role}`;
  const pendingTeacher = role === "teacher" && user?.isApproved !== true;
  const authorized =
    Boolean(user) &&
    role !== "student" &&
    !pendingTeacher &&
    (!segment || segment === role) &&
    pathname !== roleRoot;

  useEffect(() => {
    if (isPending) return;
    if (!user) {
      router.replace(`/auth/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }
    if (user.role === "student") {
      router.replace("/");
      return;
    }
    if (user.role === "teacher" && user.isApproved !== true) return;
    if (!segment || segment !== user.role || pathname === `/dashboard/${user.role}`) {
      const target =
        user.role === "moderator"
          ? getModeratorLandingRoute()
          : (DASHBOARD_HOME[user.role] ?? "/");
      router.replace(target);
    }
  }, [isPending, user, pathname, segment, router]);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await authClient.signOut();
    } finally {
      setSigningOut(false);
      setSignOutOpen(false);
      router.replace("/");
    }
  };

  if (isPending) {
    return (
      <div className="dash-loading">
        <span className="dash-spinner" aria-label="লোড হচ্ছে" />
      </div>
    );
  }

  if (pendingTeacher) {
    return (
      <div className="dash-pending">
        <div className="dash-pending-card">
          <span className="badge">পর্যালোচনাধীন</span>
          <h1>আপনার অ্যাকাউন্ট পর্যালোচনাধীন</h1>
          <p>
            আপনার শিক্ষক রেজিস্ট্রেশন যাচাই করা হচ্ছে। শীঘ্রই অনুমোদন দেওয়া হবে।
          </p>
          <button
            type="button"
            className="solid-action centered-action"
            disabled={signingOut}
            onClick={() => setSignOutOpen(true)}
          >
            {signingOut ? "লগ আউট হচ্ছে…" : "লগ আউট"}
          </button>

          <ConfirmDialog
            isOpen={signOutOpen}
            onOpenChange={setSignOutOpen}
            status="accent"
            title="অ্যাকাউন্ট থেকে লগ আউট করবেন?"
            description="অ্যাকাউন্ট অনুমোদনের পর আবার লগইন করতে হবে।"
            confirmLabel="লগ আউট"
            cancelLabel="বাতিল"
            pendingLabel="লগ আউট হচ্ছে…"
            isPending={signingOut}
            onConfirm={handleSignOut}
          />
        </div>
      </div>
    );
  }

  if (!authorized) return null;

  const initial = (user?.name ?? "?").trim().charAt(0) || "?";

  return (
    <MotionConfig reducedMotion="user">
    <div className="dash-shell">
      <DashboardSidebar
        user={user}
        open={navOpen}
        onClose={() => setNavOpen(false)}
      />

      <div className="dash-main">
        <header className="dash-topbar">
          <button
            type="button"
            className="dash-menu-btn"
            aria-label="মেনু"
            onClick={() => setNavOpen(true)}
          >
            <FaBars />
          </button>
          <div className="dash-topbar-title">
            <strong>{ROLE_LABELS[role]} ড্যাশবোর্ড</strong>
            <span>সখিপুর সরকারি কলেজ · সমাজকর্ম বিভাগ</span>
          </div>
          <div className="dash-userchip">
            <span className="dash-avatar">
              {user.avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={optimizedImageUrl(user.avatar, 128)} alt={user.name} loading="lazy" decoding="async" />
              ) : (
                <span aria-hidden="true">{initial}</span>
              )}
            </span>
            <span className="dash-user-info">
              <b title={user.name}>{user.name}</b>
              <small className="dash-role">{ROLE_LABELS[role]}</small>
            </span>
          </div>
        </header>

        <motion.main
          key={pathname}
          className="dash-content"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          {children}
        </motion.main>
      </div>
    </div>
    </MotionConfig>
  );
}
