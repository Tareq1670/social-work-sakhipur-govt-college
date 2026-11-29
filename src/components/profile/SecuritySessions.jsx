"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { FaHistory, FaLaptop, FaMobileAlt, FaSignOutAlt } from "react-icons/fa";
import { authClient } from "@/lib/auth-client";
import { bn } from "@/utils/digits";

// Security tab: the account's active-session log (Better Auth
// `GET /api/auth/list-sessions`). Sessions older than the "fresh" window
// cannot be listed (Better Auth's freshSessionMiddleware guards the endpoint
// with a 24h freshness rule), so that case degrades to a note plus the
// always-available "sign out other devices" action.

const DEVICE_PATTERNS = [
  [/Windows NT 10|Windows NT 11/, "Windows"],
  [/Windows/, "Windows"],
  [/Android/, "Android"],
  [/iPhone|iPad|iPod/, "iOS"],
  [/Mac OS X|Macintosh/, "macOS"],
  [/Linux|X11/, "Linux"],
];

const BROWSER_PATTERNS = [
  [/Edg\//, "Edge"],
  [/OPR\/|Opera/, "Opera"],
  [/Firefox\//, "Firefox"],
  [/Chrome\//, "Chrome"],
  [/Safari\//, "Safari"],
];

const describeDevice = (userAgent) => {
  const ua = String(userAgent || "");
  const os = DEVICE_PATTERNS.find(([pattern]) => pattern.test(ua))?.[1];
  const browser = BROWSER_PATTERNS.find(([pattern]) => pattern.test(ua))?.[1];
  if (!os && !browser) return "অজানা ব্রাউজার";
  return [os, browser].filter(Boolean).join(" · ");
};

const formatDateTime = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("bn-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

async function fetchSessions() {
  const { data, error } = await authClient.listSessions();
  if (error || !Array.isArray(data)) {
    throw new Error(error?.message || "সেশনের তালিকা আনা যায়নি।");
  }
  // Only still-live sessions belong in the log; expiry filtering needs
  // `Date.now()`, so it lives here (outside render) on purpose.
  const now = Date.now();
  return data.filter(
    (session) => new Date(session.expiresAt).getTime() > now
  );
}

export default function SecuritySessions() {
  const queryClient = useQueryClient();
  const { data: currentSession } = authClient.useSession();
  const currentToken = currentSession?.session?.token ?? "";
  // `busy` holds the token being revoked, or "others" for the bulk action.
  const [busy, setBusy] = useState("");

  const {
    data: sessions,
    isPending,
    isError,
  } = useQuery({
    queryKey: ["auth-sessions", currentToken],
    queryFn: fetchSessions,
    retry: false,
    staleTime: 30 * 1000,
  });

  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: ["auth-sessions"] });

  const list = Array.isArray(sessions)
    ? [...sessions].sort((a, b) => {
          const aCurrent = a.token === currentToken ? -1 : 0;
          const bCurrent = b.token === currentToken ? -1 : 0;
          if (aCurrent !== bCurrent) return aCurrent - bCurrent;
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
        })
    : [];

  const otherCount = list.filter((s) => s.token !== currentToken).length;

  const revokeOne = async (session) => {
    if (busy) return;
    setBusy(session.token);
    try {
      const { error } = await authClient.revokeSession({ token: session.token });
      if (error) throw new Error(error.message || "");
      toast.success("ওই ডিভাইস থেকে লগ আউট করা হয়েছে।");
      await refresh();
    } catch {
      toast.error("লগ আউট করা যায়নি। আবার চেষ্টা করুন।");
    } finally {
      setBusy("");
    }
  };

  const revokeOthers = async () => {
    if (busy) return;
    setBusy("others");
    try {
      const { error } = await authClient.revokeOtherSessions();
      if (error) throw new Error(error.message || "");
      toast.success("অন্য সব ডিভাইস থেকে লগ আউট করা হয়েছে।");
      await refresh();
    } catch {
      toast.error("লগ আউট করা যায়নি। আবার চেষ্টা করুন।");
    } finally {
      setBusy("");
    }
  };

  const renderRow = (session) => {
    const isCurrent = session.token === currentToken;
    const DeviceIcon = /Android|iPhone|iPad|iPod|Mobile/i.test(
      session.userAgent || ""
    )
      ? FaMobileAlt
      : FaLaptop;
    return (
      <li className="profile-session-row" key={session.id ?? session.token}>
        <span className="profile-session-icon" aria-hidden="true">
          <DeviceIcon />
        </span>
        <div className="profile-session-info">
          <p className="profile-session-device">
            {describeDevice(session.userAgent)}
            {isCurrent && <span className="badge badge-green">এই ডিভাইস</span>}
          </p>
          <p className="profile-session-meta">
            সাইন-ইন: {formatDateTime(session.createdAt) || "—"}
            {session.ipAddress ? ` · IP: ${session.ipAddress}` : ""}
          </p>
        </div>
        {!isCurrent && (
          <button
            type="button"
            className="profile-session-revoke"
            onClick={() => revokeOne(session)}
            disabled={Boolean(busy)}
          >
            <FaSignOutAlt aria-hidden="true" />
            {busy === session.token ? "লগ আউট হচ্ছে…" : "লগ আউট"}
          </button>
        )}
      </li>
    );
  };

  return (
    <section className="profile-form-section profile-sessions">
      <h3 className="profile-form-section-title">
        <FaHistory aria-hidden="true" /> সক্রিয় সেশন
      </h3>

      {isPending && (
        <ul className="profile-session-list" aria-hidden="true">
          {Array.from({ length: 2 }).map((_, index) => (
            <li className="profile-session-row" key={index}>
              <span className="profile-session-icon" />
              <div className="profile-session-info">
                <div className="h-4 w-32 animate-pulse rounded bg-gray-200" />
                <div className="mt-2 h-3 w-48 animate-pulse rounded bg-gray-100" />
              </div>
            </li>
          ))}
        </ul>
      )}

      {isError && (
        <p className="profile-edit-note">
          সেশনের পূর্ণ তালিকা দেখতে সাম্প্রতিক (গত {bn(24)} ঘণ্টার মধ্যে) সাইন-ইন
          প্রয়োজন। ততক্ষণ নিচের বাটন দিয়ে অন্য সব ডিভাইস থেকে লগ আউট করতে
          পারেন।
        </p>
      )}

      {!isPending && !isError && list.length === 0 && (
        <p className="profile-edit-note">এই মুহূর্তে কোনো সক্রিয় সেশন পাওয়া যায়নি।</p>
      )}

      {!isPending && !isError && list.length > 0 && (
        <ul className="profile-session-list">{list.map(renderRow)}</ul>
      )}

      {(isError || otherCount > 0) && (
        <button
          type="button"
          className="btn btn-outline profile-sessions-revoke-all"
          onClick={revokeOthers}
          disabled={Boolean(busy)}
        >
          <FaSignOutAlt aria-hidden="true" />
          {busy === "others"
            ? "লগ আউট হচ্ছে…"
            : isError
              ? "অন্য সব ডিভাইস থেকে লগ আউট করুন"
              : `অন্য সব ডিভাইস থেকে লগ আউট করুন (${bn(otherCount)})`}
        </button>
      )}
    </section>
  );
}
