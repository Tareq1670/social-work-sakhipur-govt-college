"use client";

// Section ৬ — গ্যালারি ও মতামত (gallery).
//
// The photo/video mosaic, the counter strip and the testimonials.
//
// `stats` is passed in by the caller so the live "মোট শিক্ষার্থী" figure (which
// comes from the public stats endpoint) can lead the strip without this
// component needing to know about that endpoint.
import { FaImages } from "react-icons/fa";
import {
  GalleryGrid,
  SectionHeading,
  StatStrip,
  TestimonialList,
} from "@/components/portal/DepartmentSection";

export default function DepartmentGallery({ info, stats }) {
  const counters = stats ?? info?.stats ?? [];

  return (
    <>
      <SectionHeading
        eyebrow="ছবিতে বিভাগ"
        icon={<FaImages aria-hidden="true" />}
        title="গ্যালারি ও শিক্ষার্থীদের কথা"
      />

      <GalleryGrid
        items={info?.gallery}
        emptyHint="গ্যালারির ছবি শীঘ্রই যুক্ত করা হবে।"
      />

      {counters.length > 0 && <StatStrip items={counters} />}

      <TestimonialList
        items={info?.testimonials}
        emptyHint="শিক্ষার্থীদের মতামত শীঘ্রই যুক্ত করা হবে।"
      />
    </>
  );
}
