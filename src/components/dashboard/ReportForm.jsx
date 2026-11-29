"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { FaSearch } from "react-icons/fa";
import { apiFetchAuthed } from "@/utils/api";

const YEAR_LABELS = {
  "1st": "১ম বর্ষ",
  "2nd": "২য় বর্ষ",
  "3rd": "৩য় বর্ষ",
  "4th/final": "৪র্থ বর্ষ",
  "প্রাক্তন": "প্রাক্তন",
};

function studentLabel(s) {
  return `${s.name}${s.studentId ? ` (${s.studentId})` : ""}${
    s.year ? ` · ${YEAR_LABELS[s.year] ?? s.year}` : ""
  }`;
}

async function searchStudents({ queryKey }) {
  const [, search] = queryKey;
  const qs = new URLSearchParams({ limit: "20" });
  if (search) qs.set("search", search);
  const res = await apiFetchAuthed(`/api/users/students?${qs.toString()}`);
  if (!res.success)
    throw new Error(res.message || "শিক্ষার্থী তালিকা লোড করা যায়নি");
  return res.data ?? [];
}

const STUDENT_SEARCH_PARAM = "studentSearch";

export default function ReportForm(props) {
  return (
    <Suspense fallback={null}>
      <ReportFormContent {...props} />
    </Suspense>
  );
}

function ReportFormContent() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const rootRef = useRef(null);

  const urlStudentSearch = searchParams.get(STUDENT_SEARCH_PARAM) ?? "";

  const [searchInput, setSearchInput] = useState(urlStudentSearch);
  const [search, setSearch] = useState(urlStudentSearch);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => {
      const trimmed = searchInput.trim();
      setSearch(trimmed);
      const params = new URLSearchParams(searchParams.toString());
      if (trimmed) params.set(STUDENT_SEARCH_PARAM, trimmed);
      else params.delete(STUDENT_SEARCH_PARAM);
      const query = params.toString();
      const target = query ? `${pathname}?${query}` : pathname;
      const current = searchParams.toString();
      const currentUrl = current ? `${pathname}?${current}` : pathname;
      if (target !== currentUrl) router.replace(target, { scroll: false });
    }, 350);
    return () => clearTimeout(t);
  }, [searchInput, pathname, router, searchParams]);

  useEffect(() => {
    const onPointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  const { data: students = [], isPending, isFetching } = useQuery({
    queryKey: ["report-students", search],
    queryFn: searchStudents,
  });

  const onSearchChange = (event) => {
    const value = event.target.value;
    setSearchInput(value);
    setOpen(true);
    if (selectedStudent && value !== studentLabel(selectedStudent)) {
      setSelectedStudent(null);
    }
  };

  const onSelectStudent = (student) => {
    setSelectedStudent(student);
    setSearchInput(studentLabel(student));
    setSearch("");
    setOpen(false);
    setError("");
  };

  const showResults = open && !selectedStudent;

  const onSubmit = async (event) => {
    event.preventDefault();
    setError("");
    if (!selectedStudent?._id) {
      setError("একজন শিক্ষার্থী নির্বাচন করুন।");
      return;
    }
    if (!message.trim()) {
      setError("রিপোর্টের বিবরণ লিখুন।");
      return;
    }
    setLoading(true);
    try {
      await apiFetchAuthed("/api/reports", {
        method: "POST",
        body: JSON.stringify({
          studentId: selectedStudent._id,
          message: message.trim(),
        }),
      });
      toast.success("রিপোর্ট জমা দেওয়া হয়েছে (৭ দিন পর্যন্ত সক্রিয় থাকবে)।");
      setSelectedStudent(null);
      setSearchInput("");
      setSearch("");
      setMessage("");
      setOpen(false);
      queryClient.invalidateQueries({ queryKey: ["manage-reports"] });
    } catch (err) {
      setError(err?.message || "রিপোর্ট জমা দেওয়া যায়নি।");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="portal-form dash-form" onSubmit={onSubmit}>
      <div className="field report-student-field" ref={rootRef}>
        <label className="field-label" htmlFor="report-student-search">
          শিক্ষার্থী
        </label>
        <div className="route-search report-student-search">
          <FaSearch aria-hidden="true" />
          <input
            id="report-student-search"
            type="search"
            role="combobox"
            aria-expanded={showResults}
            aria-controls="report-student-results"
            aria-autocomplete="list"
            autoComplete="off"
            placeholder="নাম বা আইডি দিয়ে খুঁজুন..."
            value={searchInput}
            onChange={onSearchChange}
            onFocus={() => {
              if (!selectedStudent) setOpen(true);
            }}
          />
        </div>

        {selectedStudent && (
          <p className="report-student-selected">
            নির্বাচিত: <strong>{studentLabel(selectedStudent)}</strong>
          </p>
        )}

        {showResults && (
          <div
            id="report-student-results"
            className="report-student-results"
            role="listbox"
            aria-label="শিক্ষার্থী ফলাফল"
          >
            {isPending || isFetching ? (
              <p className="report-student-results-state">খোঁজা হচ্ছে...</p>
            ) : students.length === 0 ? (
              <p className="report-student-results-state">
                কোনো শিক্ষার্থী পাওয়া যায়নি।
              </p>
            ) : (
              students.map((student) => (
                <button
                  key={student._id}
                  type="button"
                  role="option"
                  aria-selected={false}
                  className="report-student-option"
                  onClick={() => onSelectStudent(student)}
                >
                  <span className="report-student-option-name">
                    {student.name}
                  </span>
                  <span className="report-student-option-meta">
                    {student.studentId ? student.studentId : "আইডি নেই"}
                    {student.year
                      ? ` · ${YEAR_LABELS[student.year] ?? student.year}`
                      : ""}
                  </span>
                </button>
              ))
            )}
          </div>
        )}
      </div>

      <label>
        রিপোর্টের বিবরণ
        <textarea
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="পর্যবেক্ষণ, ঘটনা বা সমস্যার বিবরণ লিখুন..."
          rows={5}
          required
        />
      </label>

      {error && <p className="form-error">{error}</p>}

      <div className="dash-form-actions">
        <button className="solid-action" type="submit" disabled={loading}>
          {loading ? "জমা দেওয়া হচ্ছে..." : "রিপোর্ট জমা দিন"}
        </button>
      </div>
    </form>
  );
}
