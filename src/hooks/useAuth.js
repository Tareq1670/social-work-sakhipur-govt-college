"use client";

import { authClient } from "@/lib/auth-client";

export default function useAuth() {
  const { data, isPending } = authClient.useSession();
  const user = data?.user ?? null;
  return {
    user,
    isPending,
    isAuthenticated: !!user,
    isTeacher: user?.role === "teacher",
    isAdmin: user?.role === "admin",
  };
}