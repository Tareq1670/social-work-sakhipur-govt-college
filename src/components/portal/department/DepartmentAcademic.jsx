"use client";

// Section ৩ — একাডেমিক (academic).
//
// The programmes, the admission note, the curriculum summary, the year-wise
// syllabus and the academic calendar.
import {
  FaGraduationCap,
  FaBriefcase,
  FaBook,
  FaBookReader,
  FaClock,
} from "react-icons/fa";
import {
  CardGrid,
  SectionHeading,
  TextBlock,
} from "@/components/portal/DepartmentSection";
import { bn } from "@/utils/digits";

export default function DepartmentAcademic({ info }) {
  return (
    <>
      <SectionHeading
        eyebrow="একাডেমিক তথ্য"
        icon={<FaGraduationCap aria-hidden="true" />}
        title="প্রোগ্রাম, ভর্তি ও পাঠ্যক্রম"
        text={info?.academicIntro || info?.curriculum}
      />

      <CardGrid
        items={info?.programs}
        title="অফারকৃত প্রোগ্রামসমূহ"
        icon={<FaGraduationCap aria-hidden="true" />}
        className="dept-card-grid-three"
        renderMeta={(program) => (
          <div className="dept-meta-row">
            {program.duration && <span className="pill">{program.duration}</span>}
            {program.seats && <span className="pill dept-pill-seats">{program.seats} আসন</span>}
          </div>
        )}
      />

      {info?.admissionInfo && (
        <div className="dept-highlight">
          <span className="dept-highlight-icon">
            <FaBriefcase aria-hidden="true" />
          </span>
          <div>
            <h3 className="dept-block-title">ভর্তি তথ্য ও আসন সংখ্যা</h3>
            <p className="dept-prose">{info.admissionInfo}</p>
          </div>
        </div>
      )}

      <TextBlock
        icon={<FaBook aria-hidden="true" />}
        title="কারিকুলাম ও কোর্স কাঠামো"
        text={info?.curriculum}
      />

      {info?.syllabus?.length > 0 && (
        <section className="dept-block">
          <h3 className="dept-block-title">
            <FaBookReader aria-hidden="true" />
            সিলেবাস ও বিষয়তালিকা
          </h3>
          <div className="dept-syllabus-grid">
            {info.syllabus.map((year, index) => (
              <article className="dept-syllabus-card" key={`${year.title}-${index}`}>
                <h4>{year.title || `বর্ষ ${bn(index + 1)}`}</h4>
                <p className="dept-prose">{year.details}</p>
              </article>
            ))}
          </div>
        </section>
      )}

      <TextBlock
        icon={<FaClock aria-hidden="true" />}
        title="পরীক্ষা ও ফলাফল সংক্রান্ত নির্দেশিকা"
        text={info?.academicCalendar}
      />
    </>
  );
}
