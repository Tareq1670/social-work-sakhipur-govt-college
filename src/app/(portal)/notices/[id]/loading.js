import NoticeDetailSkeleton from "@/components/portal/notices/NoticeDetailSkeleton";

import "./notice-detail.css";

export default function Loading() {
  return (
    <section className="portal-section page-width">
      <NoticeDetailSkeleton />
    </section>
  );
}
