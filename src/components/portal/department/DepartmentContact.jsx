"use client";

// Section ৭ — নোটিশ ও যোগাযোগ (contact).
//
// The live notice board, the department's contact details, the map embed and
// the social links.
import {
  FaEnvelopeOpenText,
  FaMapMarkedAlt,
  FaLaptopCode,
} from "react-icons/fa";
import {
  ContactCards,
  LinkList,
  NoticeBoard,
  SectionHeading,
  safeMapEmbed,
} from "@/components/portal/DepartmentSection";

export default function DepartmentContact({ info }) {
  const mapUrl = safeMapEmbed(info?.mapEmbedUrl);

  return (
    <>
      <SectionHeading
        eyebrow="নোটিশ ও যোগাযোগ"
        icon={<FaEnvelopeOpenText aria-hidden="true" />}
        title="সাম্প্রতিক খবর ও যোগাযোগের তথ্য"
        text={info?.noticeBoardNote}
      />

      <NoticeBoard title={info?.noticeBoardTitle} note={info?.noticeBoardNote} />

      <section className="dept-block">
        <h3 className="dept-block-title">
          <FaMapMarkedAlt aria-hidden="true" />
          বিভাগীয় যোগাযোগ
        </h3>
        <ContactCards info={info} />
      </section>

      {mapUrl && (
        <section className="dept-block">
          <h3 className="dept-block-title">
            <FaMapMarkedAlt aria-hidden="true" />
            ক্যাম্পাস ম্যাপ
          </h3>
          <div className="dept-map">
            <iframe
              src={mapUrl}
              title="বিভাগের অবস্থান"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </section>
      )}

      {info?.socialLinks?.length > 0 && (
        <section className="dept-block">
          <h3 className="dept-block-title">
            <FaLaptopCode aria-hidden="true" />
            সোশ্যাল মিডিয়া
          </h3>
          <LinkList items={info.socialLinks} />
        </section>
      )}

    </>
  );
}
