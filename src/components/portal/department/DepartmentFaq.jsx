"use client";

// Section ৮ — প্রশ্নোত্তর (faq).
//
// The grouped FAQ accordion and the direct-inquiry form.
import { FaQuestionCircle } from "react-icons/fa";
import { FaqList, SectionHeading } from "@/components/portal/DepartmentSection";
import QueryForm from "@/components/portal/QueryForm";

export default function DepartmentFaq({ info }) {
  return (
    <>
      <SectionHeading
        eyebrow="সাধারণ জিজ্ঞাসা"
        icon={<FaQuestionCircle aria-hidden="true" />}
        title="প্রশ্নোত্তর ও সরাসরি জিজ্ঞাসা"
      />

      <FaqList items={info?.faqs} emptyHint="প্রশ্নোত্তর শীঘ্রই যুক্ত করা হবে।" />

      <QueryForm note={info?.queryFormNote} recipient={info?.queryRecipient} />
    </>
  );
}
