"use client";

// The page header of /department-info.
//
// Extracted from the page itself so the dashboard preview can render the very
// same hero (the header carries the college name, the alias, the tagline and
// the cover image — all of them editable from the dashboard).
import { FaUniversity } from "react-icons/fa";
import Image from "next/image";
import { Photo } from "@/components/portal/DepartmentSection";

export default function DepartmentHero({ info, id = "top" }) {
  const cover = info?.coverImages?.[0];

  return (
    <header className="dept-hero" id={id}>
      <div className="dept-hero-media">
        <Photo
          src={cover}
          alt={info?.collegeName || "ক্যাম্পাস"}
          size={1920}
          className="dept-hero-img"
          icon={FaUniversity}
          eager
        />
        <span className="dept-hero-overlay" aria-hidden="true" />
        <span className="dept-hero-pattern" aria-hidden="true" />
      </div>

      <div className="dept-hero-content">
        <div className="dept-hero-copy">
          <span className="dept-hero-kicker">
            {info?.collegeAlias || "সখিপুর সরকারি কলেজ"}
          </span>
          <h1>{info?.collegeName || "সখিপুর সরকারি কলেজ"}</h1>
          <p className="dept-hero-dept">
            {info?.departmentNameEn || "Department of Social Work"} — সমাজকর্ম বিভাগ
          </p>
          <p className="dept-hero-lead">
            {info?.collegeIntro ||
              "সখিপুর সরকারি কলেজের সমাজকর্ম বিভাগের পরিচয়, ইতিহাস, পাঠ্যক্রম ও শিক্ষকমণ্ডলী।"}
          </p>

          <dl className="dept-hero-facts">
            {info?.established && (
              <div>
                <dt>প্রতিষ্ঠাকাল</dt>
                <dd>{info.established}</dd>
              </div>
            )}
            {info?.departmentTagline && (
              <div>
                <dt>লক্ষ্য</dt>
                <dd>{info.departmentTagline}</dd>
              </div>
            )}
          </dl>
        </div>

        <aside className="dept-hero-seal" aria-hidden="true">
          <span className="dept-hero-seal-mark">
            <Image
              src="/Images/Logo-Social.jpg"
              alt=""
              width={54}
              height={54}
              sizes="54px"
            />
          </span>
          <strong>সমাজকর্ম</strong>
          <small>বিভাগ পরিচিতি</small>
        </aside>
      </div>
    </header>
  );
}
