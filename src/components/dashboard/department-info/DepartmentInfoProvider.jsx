"use client";

// One data source for the whole /dashboard/<role>/department-info subtree.
//
// The layout owns the query and exposes the flattened document through
// context, so switching sections does not refetch the singleton and the hub,
// the tab strip and the open editor all read the same copy. Saving a section
// writes the server's response straight back into the query cache, which
// updates the progress numbers without a full dashboard reload.
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
} from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetchAuthed } from "@/utils/api";
import {
  DEPT_SECTIONS,
  normalizeFieldValue,
  sectionFields,
  sectionStats,
} from "@/utils/departmentInfo";

export const DEPARTMENT_INFO_KEY = ["department-info", "manage"];

async function fetchDepartmentInfo() {
  const res = await apiFetchAuthed("/api/department-info");
  if (!res.success) {
    throw new Error(res.message || "বিভাগ পরিচিতি লোড করা যায়নি");
  }
  return res;
}

// Only keys the registry knows about are ever copied into form state. A stray
// server field stays invisible to the editor and can never be written back.
export function flattenDoc(doc) {
  const values = {};
  for (const section of DEPT_SECTIONS) {
    for (const field of sectionFields(section)) {
      values[field.name] = normalizeFieldValue(field, doc?.[field.name]);
    }
  }
  return values;
}

export function pickSectionValues(section, values) {
  const result = {};
  for (const field of sectionFields(section)) {
    result[field.name] = values?.[field.name];
  }
  return result;
}

const DepartmentInfoContext = createContext(null);

export function DepartmentInfoProvider({ children }) {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: DEPARTMENT_INFO_KEY,
    queryFn: fetchDepartmentInfo,
    staleTime: 30_000,
  });

  const doc = query.data?.data ?? null;
  const values = useMemo(() => flattenDoc(doc), [doc]);

  const stats = useMemo(() => {
    const map = {};
    for (const section of DEPT_SECTIONS) {
      map[section.id] = sectionStats(section, values);
    }
    return map;
  }, [values]);

  const totals = useMemo(() => {
    let filled = 0;
    let total = 0;
    for (const section of DEPT_SECTIONS) {
      filled += stats[section.id].filled;
      total += stats[section.id].total;
    }
    return {
      filled,
      total,
      percent: total ? Math.round((filled / total) * 100) : 0,
    };
  }, [stats]);

  const applyDoc = useCallback(
    (nextDoc) => {
      queryClient.setQueryData(DEPARTMENT_INFO_KEY, (old) =>
        old ? { ...old, data: nextDoc } : { success: true, data: nextDoc }
      );
      // The public page has its own cache entry; drop it so a later visit
      // renders the freshly saved copy.
      queryClient.invalidateQueries({ queryKey: ["department-info"], exact: true });
    },
    [queryClient]
  );

  const value = useMemo(
    () => ({
      query,
      doc,
      values,
      stats,
      totals,
      applyDoc,
    }),
    [query, doc, values, stats, totals, applyDoc]
  );

  return (
    <DepartmentInfoContext.Provider value={value}>
      {children}
    </DepartmentInfoContext.Provider>
  );
}

export function useDepartmentInfo() {
  const context = useContext(DepartmentInfoContext);
  if (!context) {
    throw new Error(
      "useDepartmentInfo must be used inside DepartmentInfoProvider"
    );
  }
  return context;
}
