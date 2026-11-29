import { BANGLA_MONTHS } from "@/utils/banglaDate";
import { bn } from "@/utils/digits";

/**
 * Notice display helpers shared by the notice board and the detail/print view.
 * The server model has no dedicated memo or attachment field yet, so both the
 * reference number and the attachment list are derived from the stored shape.
 */

export function noticeDateISO(notice) {
  return notice?.publishDate ?? notice?.createdAt ?? "";
}

/** Short institutional memo number, e.g. "সসক/সমক/২০২৬/A1B2". */
export function noticeReference(notice) {
  const date = new Date(noticeDateISO(notice));
  const year = Number.isNaN(date.getTime()) ? "" : bn(date.getFullYear());
  const tail = String(notice?._id ?? "").slice(-4).toUpperCase();
  const suffix = [year, tail].filter(Boolean).join("/");
  return suffix ? `সসক/সমক/${suffix}` : "সসক/সমক/—";
}

/** Notice images double as the downloadable attachment list. */
export function noticeAttachments(notice) {
  return Array.isArray(notice?.images)
    ? notice.images.filter((src) => typeof src === "string" && src.trim())
    : [];
}

/**
 * Date in the same shape as the notice board preview, e.g. "১৬ অক্টোবর, ২০২৬".
 * Kept here so the preview pane and the dedicated detail sheet read identically.
 */
export function noticeFullDate(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return `${bn(date.getDate())} ${BANGLA_MONTHS[date.getMonth()]}, ${bn(
    date.getFullYear()
  )}`;
}
