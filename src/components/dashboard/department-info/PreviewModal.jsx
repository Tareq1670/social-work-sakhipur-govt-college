"use client";

import { useEffect, useState } from "react";
import { Modal } from "@heroui/react";
import { FaEye } from "react-icons/fa";
import LivePreview from "@/components/dashboard/department-info/LivePreview";

// On phones the preview is a bottom sheet, not a centred dialog: it gets the
// full width, sits against the bottom edge and can be dismissed with a swipe
// down (HeroUI's bottom placement handles that).
function useCompactViewport() {
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 1279px)");
    const update = () => setCompact(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return compact;
}

export default function PreviewModal({ isOpen, onClose, sectionId, label, info }) {
  const compact = useCompactViewport();

  return (
    <Modal.Backdrop
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      className="dpi-modal-backdrop"
    >
      <Modal.Container
        placement={compact ? "bottom" : "center"}
        scroll="inside"
        className={compact ? "dpi-preview-container is-compact" : "dpi-preview-container"}
      >
        <Modal.Dialog
          className="dpi-preview-dialog"
          aria-label="লাইভ প্রিভিউ"
        >
          <Modal.CloseTrigger />
          <Modal.Header>
            <Modal.Heading className="flex items-center gap-2 text-[17px] font-extrabold text-[var(--c-primary)]">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-[var(--c-accent-soft)] text-[var(--c-accent-strong)]">
                <FaEye aria-hidden="true" />
              </span>
              লাইভ প্রিভিউ
            </Modal.Heading>
            <p className="mt-1 text-[12px] leading-relaxed text-[var(--c-muted)]">
              {label} — অসংরক্ষিত অবস্থাতেই পাবলিক পাতা যেভাবে দেখাবে তা দেখা
              যাচ্ছে। মোবাইলে নিচ থেকে টেনে নামিয়ে বন্ধ করুন।
            </p>
          </Modal.Header>
          <Modal.Body className="dpi-preview-dialog-body p-0">
            <LivePreview sectionId={sectionId} info={info} />
          </Modal.Body>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}
