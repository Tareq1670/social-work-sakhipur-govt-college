"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FaSignOutAlt, FaTools, FaUserShield } from "react-icons/fa";
import { authClient } from "@/lib/auth-client";
import { usePublicSettings } from "@/hooks/usePublicSettings";
import "./maintenance-gate.css";

// The login and password-recovery pages stay reachable so an admin can sign in
// and users can recover access even while maintenance is on.
const EXEMPT_PATHS = new Set([
  "/auth/login",
  "/auth/forgot-password",
  "/auth/reset-password",
]);

function isExempt(pathname) {
  return (
    EXEMPT_PATHS.has(pathname) ||
    pathname === "/dashboard/admin" ||
    pathname.startsWith("/dashboard/admin/")
  );
}

/**
 * Renders the app, then covers it with a maintenance screen when an admin has
 * switched portal-wide maintenance on. Admins keep full access; signed-out
 * visitors can still reach the login page. The overlay is fixed rather than
 * unmounting children so server components never re-render differently on the
 * client.
 */
export default function MaintenanceGate({ children }) {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const { data: settings } = usePublicSettings();

  const role = session?.user?.role ?? null;
  const active =
    settings?.maintenanceMode === true &&
    role !== "admin" &&
    !isExempt(pathname);

  useEffect(() => {
    if (!active) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [active]);

  const handleSignOut = async () => {
    try {
      await authClient.signOut();
    } finally {
      router.replace("/");
    }
  };

  return (
    <>
      {children}
      {active ? (
        <div
          className="maint-gate"
          role="dialog"
          aria-modal="true"
          aria-labelledby="maint-gate-title"
        >
          <div className="maint-gate-card">
            <span className="maint-gate-icon" aria-hidden="true">
              <FaTools />
            </span>
            <p className="maint-gate-eyebrow">
              সখিপুর সরকারি কলেজ · সমাজকর্ম বিভাগ
            </p>
            <h1 id="maint-gate-title">পোর্টালে রক্ষণাবেক্ষণ চলছে</h1>
            <p className="maint-gate-message">
              {settings?.maintenanceMessage ||
                "পোর্টালে রক্ষণাবেক্ষণ চলছে। অনুগ্রহ করে কিছুক্ষণ পরে আবার চেষ্টা করুন।"}
            </p>
            <p className="maint-gate-note">
              অ্যাডমিনরা এই সময়েও ড্যাশবোর্ডে কাজ করতে পারবেন। সাধারণ
              ব্যবহারকারীরা রক্ষণাবেক্ষণ শেষ হলে আবার প্রবেশ করতে পারবেন।
            </p>
            <div className="maint-gate-actions">
              {session?.user ? (
                <button
                  type="button"
                  className="maint-gate-btn maint-gate-btn-ghost"
                  onClick={handleSignOut}
                >
                  <FaSignOutAlt aria-hidden="true" />
                  লগ আউট
                </button>
              ) : (
                <Link
                  href="/auth/login"
                  className="maint-gate-btn maint-gate-btn-primary"
                >
                  <FaUserShield aria-hidden="true" />
                  অ্যাডমিন লগইন
                </Link>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
