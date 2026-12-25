"use client";

// Section ১ — পরিচিতি (overview).
//
// The body of the first band: the department's identity, its history, the
// vision/mission pillars and the two messages from the head of the college and
// the head of the department.
import {
  FaLandmark,
  FaHistory,
  FaBookReader,
  FaUniversity,
  FaEye,
  FaBullseye,
} from "react-icons/fa";
import {
  Avatar,
  MessageCard,
  Photo,
  SectionHeading,
  TextBlock,
} from "@/components/portal/DepartmentSection";

export default function DepartmentOverview({ info }) {
  const extraCovers = (info?.coverImages ?? []).slice(1, 4);

  return (
    <>
      <SectionHeading
        eyebrow="বিভাগ পরিচিতি"
        icon={<FaLandmark aria-hidden="true" />}
        title="আমাদের পরিচয় ও পথচলা"
        text={info?.departmentIntro}
      />

      {extraCovers.length > 0 && (
        <div className="dept-intro-strip">
          {extraCovers.map((src, index) => (
            <figure className="dept-intro-photo" key={`${src}-${index}`}>
              <Photo
                src={src}
                alt={`${info?.collegeName || "সখিপুর সরকারি কলেজ"} ক্যাম্পাসের ছবি — সমাজকর্ম বিভাগ`}
                size={828}
                icon={FaUniversity}
              />
            </figure>
          ))}
        </div>
      )}

      <div className="dept-split">
        <div className="dept-split-copy">
          <TextBlock
            icon={<FaHistory aria-hidden="true" />}
            title="কলেজের ইতিহাস"
            text={info?.collegeStory}
          />
          <TextBlock
            icon={<FaBookReader aria-hidden="true" />}
            title="বিভাগের ইতিহাস ও প্রতিষ্ঠা"
            text={info?.departmentHistory}
          />
        </div>

        <aside className="dept-fact-card">
          <h3 className="dept-fact-card-title">
            <FaUniversity aria-hidden="true" /> এক নজরে
          </h3>
          <dl className="dept-facts">
            {info?.collegeNameEn && (
              <div>
                <dt>English Name</dt>
                <dd>{info.collegeNameEn}</dd>
              </div>
            )}
            {info?.established && (
              <div>
                <dt>প্রতিষ্ঠাকাল</dt>
                <dd>{info.established}</dd>
              </div>
            )}
            {info?.departmentNameEn && (
              <div>
                <dt>বিভাগ</dt>
                <dd>{info.departmentNameEn}</dd>
              </div>
            )}
            {info?.contactAddress && (
              <div>
                <dt>ঠিকানা</dt>
                <dd>{info.contactAddress}</dd>
              </div>
            )}
          </dl>
        </aside>
      </div>

      {(info?.vision || info?.mission) && (
        <div className="dept-two-up">
          {info?.vision && (
            <article className="dept-pillar">
              <span className="dept-pillar-icon">
                <FaEye aria-hidden="true" />
              </span>
              <h3 className="dept-pillar-title">ভিশন</h3>
              <p className="dept-prose">{info.vision}</p>
            </article>
          )}
          {info?.mission && (
            <article className="dept-pillar">
              <span className="dept-pillar-icon">
                <FaBullseye aria-hidden="true" />
              </span>
              <h3 className="dept-pillar-title">মিশন</h3>
              <p className="dept-prose">{info.mission}</p>
            </article>
          )}
        </div>
      )}

      {(info?.principalMessage?.message || info?.headMessage?.message) && (
        <div className="dept-messages">
          <MessageCard message={info?.principalMessage} fallbackRole="অধ্যক্ষ" />
          <MessageCard message={info?.headMessage} fallbackRole="বিভাগীয় প্রধান" />
        </div>
      )}
    </>
  );
}
