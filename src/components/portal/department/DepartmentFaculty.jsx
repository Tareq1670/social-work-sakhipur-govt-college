"use client";

// Section ২ — শিক্ষকমণ্ডলী (faculty).
//
// The faculty cards themselves live in their own collection (managed on the
// "শিক্ষক পরিচিতি" dashboard page); this section carries the intro, the note
// and the support staff list.
import { FaChalkboardTeacher, FaUserTie } from "react-icons/fa";
import FacultyDirectory from "@/components/portal/FacultyDirectory";
import { Avatar, SectionHeading } from "@/components/portal/DepartmentSection";

export default function DepartmentFaculty({ info }) {
  return (
    <div className="faculty-section">
      <SectionHeading
        eyebrow="আমাদের শিক্ষকমণ্ডলী"
        icon={<FaChalkboardTeacher aria-hidden="true" />}
        title="অভিজ্ঞ ও নিবেদিত শিক্ষক"
        text={info?.facultyIntro}
      />

      {/* The grid reads /api/faculty itself and renders its own states. */}
      <FacultyDirectory />

      {info?.facultyNote && <p className="dept-note">{info.facultyNote}</p>}

      {info?.supportStaff?.length > 0 && (
        <section className="dept-block">
          <h3 className="dept-block-title">
            <FaUserTie aria-hidden="true" />
            সহকারী ও সাপোর্ট স্টাফ
          </h3>
          <div className="dept-staff-grid">
            {info.supportStaff.map((person, index) => (
              <article className="dept-staff-card" key={`${person.name}-${index}`}>
                <Avatar
                  src={person.avatar}
                  name={person.name}
                  size={128}
                  className="dept-staff-avatar"
                />
                <div>
                  <strong>{person.name}</strong>
                  {person.designation && <small>{person.designation}</small>}
                  {person.message && <p className="dept-prose">{person.message}</p>}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
