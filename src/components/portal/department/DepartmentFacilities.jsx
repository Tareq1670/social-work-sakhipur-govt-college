"use client";

// Section ৪ — সুযোগ-সুবিধা (facilities).
//
// The short bullet list, the detailed facility cards (with photos) and the
// research/publication note.
import { FaBuilding, FaAward, FaFlask } from "react-icons/fa";
import {
  CardGrid,
  SectionHeading,
  TextBlock,
} from "@/components/portal/DepartmentSection";

export default function DepartmentFacilities({ info }) {
  return (
    <>
      <SectionHeading
        eyebrow="অবকাঠামো ও সুযোগ-সুবিধা"
        icon={<FaBuilding aria-hidden="true" />}
        title="পড়াশোনার অনুকূল পরিবেশ"
        text={info?.facilitiesIntro}
      />

      <CardGrid
        items={info?.facilityCards}
        title="বিস্তারিত সুবিধা"
        icon={<FaBuilding aria-hidden="true" />}
      />

      {info?.facilities?.length > 0 && (
        <section className="dept-block">
          <h3 className="dept-block-title">
            <FaAward aria-hidden="true" />
            সংক্ষিপ্ত সুবিধার তালিকা
          </h3>
          <ul className="dept-list">
            {info.facilities.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      )}

      <TextBlock
        icon={<FaFlask aria-hidden="true" />}
        title="গবেষণা ও প্রকাশনা"
        text={info?.researchPublications}
      />
    </>
  );
}
