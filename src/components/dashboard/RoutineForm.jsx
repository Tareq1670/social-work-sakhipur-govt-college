"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { apiFetchAuthed } from "@/utils/api";
import { DAYS } from "@/utils/constants";
import AppSelect from "@/components/shared/AppSelect";
import AppTimeField from "@/components/shared/AppTimeField";

const YEARS = ["1st", "2nd", "3rd", "4th/final"];

const YEAR_LABELS = {
  "1st": "১ম বর্ষ",
  "2nd": "২য় বর্ষ",
  "3rd": "৩য় বর্ষ",
  "4th/final": "৪র্থ বর্ষ",
};

const DAY_LABELS = {
  Saturday: "শনিবার",
  Sunday: "রবিবার",
  Monday: "সোমবার",
  Tuesday: "মঙ্গলবার",
  Wednesday: "বুধবার",
  Thursday: "বৃহস্পতিবার",
};

export default function RoutineForm({
  defaultValues = {},
  routineId = null,
  base = "/dashboard/teacher",
}) {
  const router = useRouter();
  const isEdit = Boolean(routineId);

  const [year, setYear] = useState(defaultValues.year ?? "1st");
  const [section, setSection] = useState(defaultValues.section ?? "A");
  const [day, setDay] = useState(defaultValues.day ?? "Saturday");
  const [startTime, setStartTime] = useState(defaultValues.startTime ?? "");
  const [endTime, setEndTime] = useState(defaultValues.endTime ?? "");
  const [subjectName, setSubjectName] = useState(defaultValues.subjectName ?? "");
  const [roomNo, setRoomNo] = useState(defaultValues.roomNo ?? "");
  const [teacherName, setTeacherName] = useState(defaultValues.teacherName ?? "");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (event) => {
    event.preventDefault();
    setError("");
    if (!section.trim() || !subjectName.trim() || !roomNo.trim()) {
      setError("শাখা, বিষয় ও কক্ষ নম্বর প্রয়োজন।");
      return;
    }
    if (!startTime || !endTime) {
      setError("শুরুর ও শেষের সময় নির্বাচন করুন।");
      return;
    }
    if (startTime >= endTime) {
      setError("শেষের সময় শুরুর সময়ের পরে হতে হবে।");
      return;
    }
    setLoading(true);
    try {
      await apiFetchAuthed(
        isEdit ? `/api/routines/${routineId}` : "/api/routines",
        {
          method: isEdit ? "PATCH" : "POST",
          body: JSON.stringify({
            year,
            section: section.trim(),
            day,
            startTime,
            endTime,
            subjectName: subjectName.trim(),
            roomNo: roomNo.trim(),
            teacherName: teacherName.trim(),
          }),
        }
      );
      toast.success(isEdit ? "রুটিন হালনাগাদ করা হয়েছে।" : "রুটিন যোগ করা হয়েছে।");
      router.push(`${base}/routine`);
    } catch (err) {
      setError(err?.message || "সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="portal-form dash-form" onSubmit={onSubmit}>
      <div className="dash-form-row">
        <div className="field">
          <span className="field-label">বর্ষ</span>
          <AppSelect
            ariaLabel="বর্ষ"
            value={year}
            onChange={(key) => setYear(key)}
            items={YEARS.map((y) => ({ value: y, label: YEAR_LABELS[y] ?? y }))}
          />
        </div>

        <label>
          শাখা
          <input
            value={section}
            onChange={(event) => setSection(event.target.value)}
            placeholder="যেমন: A"
            required
          />
        </label>
      </div>

      <div className="dash-form-row">
        <div className="field">
          <span className="field-label">বার</span>
          <AppSelect
            ariaLabel="বার"
            value={day}
            onChange={(key) => setDay(key)}
            items={DAYS.map((d) => ({ value: d, label: DAY_LABELS[d] ?? d }))}
          />
        </div>

        <label>
          কক্ষ নম্বর
          <input
            value={roomNo}
            onChange={(event) => setRoomNo(event.target.value)}
            placeholder="যেমন: ২০৪"
            required
          />
        </label>
      </div>

      <div className="dash-form-row">
        <div className="field">
          <span className="field-label">শুরুর সময়</span>
          <AppTimeField
            ariaLabel="শুরুর সময়"
            value={startTime}
            onChange={(next) => setStartTime(next)}
          />
        </div>

        <div className="field">
          <span className="field-label">শেষের সময়</span>
          <AppTimeField
            ariaLabel="শেষের সময়"
            value={endTime}
            onChange={(next) => setEndTime(next)}
          />
        </div>
      </div>

      <label>
        বিষয়ের নাম
        <input
          value={subjectName}
          onChange={(event) => setSubjectName(event.target.value)}
          placeholder="বিষয়ের নাম লিখুন"
          required
        />
      </label>

      <label>
        শিক্ষকের নাম (ঐচ্ছিক)
        <input
          value={teacherName}
          onChange={(event) => setTeacherName(event.target.value)}
          placeholder="শিক্ষকের নাম লিখুন"
        />
      </label>

      {error && <p className="form-error">{error}</p>}

      <div className="dash-form-actions">
        <button className="solid-action" type="submit" disabled={loading}>
          {loading ? "সংরক্ষণ করা হচ্ছে..." : isEdit ? "হালনাগাদ করুন" : "রুটিন যোগ করুন"}
        </button>
      </div>
    </form>
  );
}
