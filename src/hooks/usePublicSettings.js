"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/utils/api";

export const PUBLIC_SETTINGS_KEY = ["settings", "public"];

export const PUBLIC_SETTINGS_FALLBACK = Object.freeze({
  maintenanceMode: false,
  maintenanceMessage: "",
  noticeTickerEnabled: true,
});

async function fetchPublicSettings() {
  const res = await apiFetch("/api/admin/settings/public");
  return res?.data ?? null;
}

/**
 * Unauthenticated portal-wide switches (maintenance mode, landing ticker).
 * Shared by the root maintenance gate and the home notice ticker so the whole
 * app issues one request per stale window.
 */
export function usePublicSettings() {
  return useQuery({
    queryKey: PUBLIC_SETTINGS_KEY,
    queryFn: fetchPublicSettings,
    staleTime: 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 1,
  });
}
