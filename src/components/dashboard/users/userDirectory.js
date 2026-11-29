import { apiFetchAuthed } from "@/utils/api";
import { bn } from "@/utils/digits";
import { BANGLA_MONTHS } from "@/utils/banglaDate";
import { createXlsxBlob } from "@/utils/xlsx";

// One place for everything the user-directory surfaces (the shared UserTable,
// its stats band, the detail drawer and the report dialog) need to agree on:
// endpoints, page size, Bengali labels, query builders and the branded
// Excel (.xlsx) export.

export const USER_LIMIT = 10;
export const EXPORT_PAGE_SIZE = 50;
// Hard stop for the Excel export so a huge directory can never lock the tab.
const EXPORT_MAX_PAGES = 20;

export const USER_ENDPOINTS = {
  student: "/api/users/students",
  teacher: "/api/users/teachers",
  moderator: "/api/users/moderators",
  admin: "/api/users/admins",
};

export const YEAR_LABELS = {
  all: "সকল বর্ষ",
  "1st": "১ম বর্ষ",
  "2nd": "২য় বর্ষ",
  "3rd": "৩য় বর্ষ",
  "4th/final": "৪র্থ বর্ষ",
  "প্রাক্তন": "প্রাক্তন শিক্ষার্থী",
};

export const KIND_META = {
  student: {
    title: "শিক্ষার্থী ব্যবস্থাপনা",
    noun: "শিক্ষার্থী",
    description:
      "শিক্ষার্থীদের তথ্য দেখুন, বর্ষ ও অবস্থা অনুযায়ী ফিল্টার করুন, রিপোর্ট করুন এবং প্রয়োজনে ব্লক করুন।",
  },
  teacher: {
    title: "শিক্ষক ব্যবস্থাপনা",
    noun: "শিক্ষক",
    description:
      "শিক্ষকদের তথ্য দেখুন, ফিল্টার করুন এবং প্রয়োজনে ব্লক করুন।",
  },
  moderator: {
    title: "মডারেটর ব্যবস্থাপনা",
    noun: "মডারেটর",
    description:
      "মডারেটরদের তথ্য দেখুন, ফিল্টার করুন এবং প্রয়োজনে ব্লক করুন।",
  },
  admin: {
    title: "অ্যাডমিন তালিকা",
    noun: "অ্যাডমিন",
    description:
      "সিস্টেমের সকল অ্যাডমিনের তথ্য দেখুন। কেবল অ্যাডমিনরা এই তালিকা দেখতে পারেন।",
  },
};

export const STATUS_ITEMS = [
  { value: "all", label: "সকল অবস্থা" },
  { value: "false", label: "সক্রিয়" },
  { value: "true", label: "ব্লক করা" },
];

// Mirrors the server's `canModerate` matrix (userController.js).
export const canModerate = (actorRole, targetKind) => {
  if (actorRole === "admin") return true;
  if (actorRole === "moderator") {
    return ["student", "teacher"].includes(targetKind);
  }
  if (actorRole === "teacher") return targetKind === "student";
  return false;
};

export const statusLabel = (user) => {
  if (user?.role === "teacher" && user.isApproved === false) {
    return "অনুমোদনের অপেক্ষায়";
  }
  if (user?.isBlocked) return "ব্লক করা";
  return "সক্রিয়";
};

export const formatDateBn = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return `${bn(date.getDate())} ${BANGLA_MONTHS[date.getMonth()]}, ${bn(
    date.getFullYear()
  )}`;
};

function buildUserQuery({ kind, search, year, isBlocked, page, limit }) {
  const qs = new URLSearchParams();
  if (search) qs.set("search", search);
  if (year && year !== "all") qs.set("year", year);
  if (isBlocked) qs.set("isBlocked", isBlocked);
  qs.set("page", String(page));
  qs.set("limit", String(limit));
  return `${USER_ENDPOINTS[kind]}?${qs.toString()}`;
}

export async function fetchUsers({ queryKey }) {
  const [, params] = queryKey;
  const res = await apiFetchAuthed(buildUserQuery(params));
  if (!res?.success) throw new Error(res?.message || "ডেটা লোড করা যায়নি");
  return res;
}

async function countReports() {
  const res = await apiFetchAuthed("/api/reports?limit=1");
  if (!res?.success) throw new Error(res?.message || "রিপোর্ট লোড করা যায়নি");
  return res.pagination?.total ?? 0;
}

// The directory has no aggregate endpoint, so the summary band derives its
// numbers from four bounded `limit=1` count reads in parallel.
export async function fetchUserStats({ queryKey }) {
  const [, kind] = queryKey;
  const endpoint = USER_ENDPOINTS[kind];

  const countUsers = async (query = "") => {
    const suffix = query ? `&${query}` : "";
    const res = await apiFetchAuthed(`${endpoint}?limit=1${suffix}`);
    if (!res?.success) {
      throw new Error(res?.message || "পরিসংখ্যান লোড করা যায়নি");
    }
    return res.pagination?.total ?? 0;
  };

  const [total, active, blocked, reports] = await Promise.all([
    countUsers(),
    countUsers("isBlocked=false"),
    countUsers("isBlocked=true"),
    kind === "student" ? countReports() : Promise.resolve(null),
  ]);

  return { total, active, blocked, reports };
}

// Walks every filtered page (bounded) so an export always matches the active
// search/filters rather than just the visible page.
export async function fetchAllUsers({ kind, search, year, isBlocked }) {
  const rows = [];
  for (let page = 1; page <= EXPORT_MAX_PAGES; page += 1) {
    const res = await apiFetchAuthed(
      buildUserQuery({
        kind,
        search,
        year,
        isBlocked,
        page,
        limit: EXPORT_PAGE_SIZE,
      })
    );
    if (!res?.success) {
      throw new Error(res?.message || "এক্সপোর্টের জন্য ডেটা লোড করা যায়নি");
    }
    rows.push(...(res.data ?? []));
    const totalPages = res.pagination?.totalPages ?? 1;
    if (page >= totalPages) break;
  }
  return rows;
}

// The reports page needs the whole student roster so it can group students by
// year locally. Fetch page 1 to learn the page count, then pull the remaining
// pages in parallel — same hard cap as the Excel export, fewer round trips.
export async function fetchStudentRoster(search = "") {
  const query = (page) =>
    buildUserQuery({
      kind: "student",
      search,
      year: "all",
      isBlocked: undefined,
      page,
      limit: EXPORT_PAGE_SIZE,
    });

  const first = await apiFetchAuthed(query(1));
  if (!first?.success) {
    throw new Error(first?.message || "শিক্ষার্থী তালিকা লোড করা যায়নি");
  }

  const rows = [...(first.data ?? [])];
  const totalPages = Math.min(first.pagination?.totalPages ?? 1, EXPORT_MAX_PAGES);

  if (totalPages > 1) {
    const rest = await Promise.all(
      Array.from({ length: totalPages - 1 }, async (_, index) => {
        const res = await apiFetchAuthed(query(index + 2));
        if (!res?.success) {
          throw new Error(res?.message || "শিক্ষার্থী তালিকা লোড করা যায়নি");
        }
        return res.data ?? [];
      })
    );
    for (const page of rest) rows.push(...page);
  }

  return rows;
}

export async function fetchStudentReports({ queryKey }) {
  const [, studentId] = queryKey;
  if (!studentId) return [];
  const qs = new URLSearchParams({ studentId, limit: "6" });
  const res = await apiFetchAuthed(`/api/reports?${qs.toString()}`);
  if (!res?.success) throw new Error(res?.message || "রিপোর্ট লোড করা যায়নি");
  return res.data ?? [];
}

export async function submitStudentReport({ studentId, message }) {
  const res = await apiFetchAuthed("/api/reports", {
    method: "POST",
    body: JSON.stringify({ studentId, message }),
  });
  if (!res?.success) {
    throw new Error(res?.message || "রিপোর্ট জমা দেওয়া যায়নি");
  }
  return res;
}

const COLLEGE_NAME = "সাখীপুর সরকারি কলেজ";
const DEPARTMENT_NAME = "সমাজকর্ম বিভাগ";

const EXCEL_COLUMNS = {
  student: [
    { label: "নাম", value: (user) => user.name, bold: true },
    { label: "ইমেইল", value: (user) => user.email },
    { label: "শিক্ষার্থী আইডি", value: (user) => user.studentId },
    {
      label: "বর্ষ",
      value: (user) => YEAR_LABELS[user.year] ?? user.year,
    },
    { label: "শাখা", value: (user) => user.section },
    { label: "ফোন", value: (user) => user.phone },
    { label: "ঠিকানা", value: (user) => user.address },
    { label: "অবস্থা", value: statusLabel, status: true },
  ],
  teacher: [
    { label: "নাম", value: (user) => user.name, bold: true },
    { label: "ইমেইল", value: (user) => user.email },
    { label: "পদবি", value: (user) => user.designation },
    { label: "বিভাগ", value: (user) => user.department },
    { label: "শিক্ষক আইডি", value: (user) => user.teacherId },
    { label: "ফোন", value: (user) => user.phone },
    { label: "অবস্থা", value: statusLabel, status: true },
  ],
  moderator: [
    { label: "নাম", value: (user) => user.name, bold: true },
    { label: "ইমেইল", value: (user) => user.email },
    { label: "বিভাগ", value: (user) => user.department },
    { label: "ফোন", value: (user) => user.phone },
    { label: "অবস্থা", value: statusLabel, status: true },
  ],
  admin: [
    { label: "নাম", value: (user) => user.name, bold: true },
    { label: "ইমেইল", value: (user) => user.email },
    { label: "পদবি", value: (user) => user.designation },
    { label: "বিভাগ", value: (user) => user.department },
    { label: "ফোন", value: (user) => user.phone },
    { label: "অবস্থা", value: statusLabel, status: true },
  ],
};

function statusCellStyle(user) {
  const label = statusLabel(user);
  if (label === "সক্রিয়") return "statusActive";
  if (label === "ব্লক করা") return "statusBlocked";
  return "statusPending";
}

// Excel column widths are "characters of the default font"; Bangla glyphs in
// Kalpurush run a little wider than Latin ones, hence the 1.2 factor.
function columnWidths(columns, users) {
  return columns.map((column) => {
    let max = column.label.length;
    for (const user of users) {
      const text = String(column.value(user) ?? "");
      if (text.length > max) max = text.length;
    }
    return Math.min(46, Math.max(12, Math.round(max * 1.2) + 4));
  });
}

// The branded .xlsx sheet: college/department banner, meta line with the active
// filters, a frozen styled header, zebra data rows and a totals footer. All
// text cells are set in Kalpurush (see utils/xlsx.js). Unlike the old CSV
// export, values ride as inline strings, so a name starting with "=" or "+"
// can never be interpreted as a spreadsheet formula.
export function buildUserExcelSheet(
  users,
  kind,
  { exportedBy = "", filters = [] } = {}
) {
  const meta = KIND_META[kind] ?? KIND_META.student;
  const columns = EXCEL_COLUMNS[kind] ?? EXCEL_COLUMNS.student;
  const width = columns.length;

  const metaBits = [`তৈরির তারিখ: ${formatDateBn(new Date())}`];
  if (exportedBy) metaBits.push(`তৈরি করেছেন: ${exportedBy}`);
  if (filters.length > 0) metaBits.push(`ফিল্টার: ${filters.join(" · ")}`);

  const HEADER_ROW = 6; // four banner rows + a spacer sit above it

  const dataRows = users.map((user, index) => {
    const zebra = index % 2 === 1;
    return {
      cells: columns.map((column) => ({
        text: column.value(user) ?? "",
        style: column.status
          ? statusCellStyle(user)
          : column.bold
            ? zebra
              ? "cellBoldZebra"
              : "cellBold"
            : zebra
              ? "cellZebra"
              : "cell",
      })),
    };
  });

  return {
    name: `${meta.noun} তালিকা`,
    columns: columnWidths(columns, users),
    freezeRow: HEADER_ROW,
    autoFilter: {
      startRow: HEADER_ROW,
      endRow: HEADER_ROW + users.length,
    },
    rows: [
      {
        height: 34,
        cells: [{ text: COLLEGE_NAME, style: "bannerTitle", span: width }],
      },
      {
        height: 24,
        cells: [{ text: DEPARTMENT_NAME, style: "bannerSub", span: width }],
      },
      {
        height: 24,
        cells: [{ text: meta.title, style: "docTitle", span: width }],
      },
      {
        height: 18,
        cells: [{ text: metaBits.join(" · "), style: "meta", span: width }],
      },
      { height: 8, cells: [] },
      {
        height: 26,
        cells: columns.map((column) => ({
          text: column.label,
          style: "header",
        })),
      },
      ...dataRows,
      { height: 8, cells: [] },
      {
        height: 24,
        cells: [
          {
            text: `সর্বমোট: ${bn(users.length)} জন ${meta.noun} · ${COLLEGE_NAME} · ${DEPARTMENT_NAME}`,
            style: "footer",
            span: width,
          },
        ],
      },
    ],
  };
}

export function exportFileName(kind) {
  const stamp = new Date().toISOString().slice(0, 10);
  return `sakhipur-social-work-${kind}s-${stamp}.xlsx`;
}

export function buildUserExcelBlob(users, kind, options) {
  return createXlsxBlob(buildUserExcelSheet(users, kind, options));
}

export function downloadExcelFile(filename, blob) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
