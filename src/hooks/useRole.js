"use client";

import useAuth from "@/hooks/useAuth";

export default function useRole() {
  const { user, isPending } = useAuth();
  const role = user?.role ?? null;

  return {
    role,
    isPending,
    isStudent: role === "student",
    isTeacher: role === "teacher",
    isMod: role === "moderator",
    isModerator: role === "moderator",
    isAdmin: role === "admin",
    hasRole: (...allowed) => allowed.includes(role),
  };
}
