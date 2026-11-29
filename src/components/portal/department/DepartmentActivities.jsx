"use client";

// Section ৫ — কার্যক্রম (activities).
//
// The clubs, the annual events, the achievements, the field-work note and the
// career-outcome note.
import {
  FaUsers,
  FaBullhorn,
  FaAward,
  FaHandsHelping,
  FaBriefcase,
} from "react-icons/fa";
import {
  CardGrid,
  SectionHeading,
  TextBlock,
} from "@/components/portal/DepartmentSection";

export default function DepartmentActivities({ info }) {
  return (
    <>
      <SectionHeading
        eyebrow="বাস্তব কার্যক্রম"
        icon={<FaUsers aria-hidden="true" />}
        title="ক্লাব, আয়োজন ও সাফল্য"
        text={info?.practicalTraining}
      />

      <CardGrid
        items={info?.clubs}
        title="বিভাগীয় ক্লাব ও সংস্থা"
        icon={<FaUsers aria-hidden="true" />}
        className="dept-card-grid-three"
      />

      <CardGrid
        items={info?.annualEvents}
        title="বার্ষিক ইভেন্ট ও অনুষ্ঠান"
        icon={<FaBullhorn aria-hidden="true" />}
      />

      <CardGrid
        items={info?.achievements}
        title="সাফল্য ও অ্যাওয়ার্ড"
        icon={<FaAward aria-hidden="true" />}
        className="dept-card-grid-three"
      />

      <TextBlock
        icon={<FaHandsHelping aria-hidden="true" />}
        title="মাঠকর্ম, ইন্টার্নশিপ ও ব্যবহারিক প্রশিক্ষণ"
        text={info?.practicalTraining}
      />

      <TextBlock
        icon={<FaBriefcase aria-hidden="true" />}
        title="কর্মসংস্থানের সম্ভাবনা"
        text={info?.careerOutcomes}
      />
    </>
  );
}
