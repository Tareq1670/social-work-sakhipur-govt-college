"use client";

import { useMemo, useState } from "react";
import { Button, Input, Modal, TextArea } from "@heroui/react";
import { FaTimes } from "react-icons/fa";
import AppSelect from "@/components/shared/AppSelect";
import ImageUpload from "@/components/shared/ImageUpload";
import { describeRow } from "@/components/dashboard/department-info/rowUtils";
import { INPUT_CLASS, TEXTAREA_CLASS } from "@/components/dashboard/department-info/fieldStyles";

export default function RowEditorModal({
  cardKey,
  columns,
  row,
  isNew,
  noun,
  onClose,
  onSave,
}) {
  const [form, setForm] = useState(() => ({ ...row }));

  const set = (name, value) => setForm((prev) => ({ ...prev, [name]: value }));

  const isLinkMode = (column) =>
    Boolean(column.linkWhen) &&
    String(form?.[column.linkWhen.field] ?? "") === column.linkWhen.value;

  const title = useMemo(() => {
    const meta = describeRow(cardKey, form);
    return isNew ? `নতুন ${noun}` : meta.title || noun;
  }, [cardKey, form, isNew, noun]);

  const handleSubmit = (event) => {
    event.preventDefault();
    onSave(form);
  };

  return (
    <Modal.Backdrop
      isOpen
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      className="dpi-modal-backdrop"
    >
      <Modal.Container placement="center" scroll="inside">
        <Modal.Dialog
          className="dpi-modal-dialog"
          aria-label={title}
        >
          <Modal.CloseTrigger />
          <Modal.Header>
            <Modal.Heading className="text-[17px] font-extrabold text-[var(--c-primary)]">
              {isNew ? `নতুন ${noun} যোগ করুন` : `${noun} সম্পাদনা`}
            </Modal.Heading>
            <p className="mt-1 text-[12px] leading-relaxed text-[var(--c-muted)]">
              যে তথ্য এখানে দেবেন, পাবলিক পাতার ঠিক এই কার্ডেই দেখা যাবে। খালি
              রাখলে সেই অংশটি পাতায় দেখানো হবে না।
            </p>
          </Modal.Header>

          <Modal.Body className="dpi-modal-body">
            <form className="grid grid-cols-1 gap-4 sm:grid-cols-2" onSubmit={handleSubmit}>
              {columns.map((column) => {
                const inputId = `dpi-row-${cardKey}-${column.name}`;
                const value = form?.[column.name] ?? "";
                const linkMode = isLinkMode(column);

                return (
                  <div
                    key={column.name}
                    className={
                      column.wide || column.multiline || column.image
                        ? "sm:col-span-2"
                        : ""
                    }
                  >
                    <label
                      htmlFor={inputId}
                      className="mb-1.5 block text-[12px] font-extrabold text-[var(--c-primary)]"
                    >
                      {column.label}
                    </label>

                    {column.select ? (
                      <AppSelect
                        ariaLabel={column.label}
                        items={column.select}
                        value={value || column.select[0].value}
                        onChange={(next) => set(column.name, next)}
                      />
                    ) : linkMode ? (
                      <Input
                        id={inputId}
                        type="url"
                        value={value}
                        placeholder="https://www.youtube.com/embed/…"
                        onChange={(event) => set(column.name, event.target.value)}
                        className={INPUT_CLASS}
                        fullWidth
                      />
                    ) : column.image ? (
                      <ImageUpload
                        value={value ? [value] : []}
                        onUpload={(urls) => set(column.name, urls[0] ?? "")}
                      />
                    ) : column.multiline ? (
                      <TextArea
                        id={inputId}
                        rows={3}
                        value={value}
                        onChange={(event) => set(column.name, event.target.value)}
                        className={TEXTAREA_CLASS}
                        fullWidth
                      />
                    ) : (
                      <Input
                        id={inputId}
                        type={column.link ? "url" : "text"}
                        value={value}
                        onChange={(event) => set(column.name, event.target.value)}
                        className={INPUT_CLASS}
                        fullWidth
                      />
                    )}

                    {column.linkWhen ? (
                      <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--c-muted)]">
                        {linkMode
                          ? "ভিডিও হলে লিংক দিন (YouTube / Vimeo)।"
                          : "ছবি হলে উপরে আপলোড করুন।"}
                      </p>
                    ) : null}
                  </div>
                );
              })}

              <div className="mt-1 flex flex-col-reverse gap-2 border-t border-[var(--c-line)] pt-4 sm:col-span-2 sm:flex-row sm:justify-end">
                <Button variant="tertiary" onPress={onClose}>
                  বাতিল
                </Button>
                <Button
                  type="submit"
                  className="bg-[var(--c-primary)] font-bold text-white data-[hovered=true]:bg-[var(--c-primary-deep)]"
                >
                  {isNew ? "যোগ করুন" : "সংরক্ষণ করুন"}
                </Button>
              </div>
            </form>
          </Modal.Body>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}
