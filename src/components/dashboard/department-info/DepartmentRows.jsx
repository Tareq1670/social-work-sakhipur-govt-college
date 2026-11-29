"use client";

import { useState } from "react";
import {
  FaArrowDown,
  FaArrowUp,
  FaImage,
  FaPen,
  FaTrash,
} from "react-icons/fa";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import RowEditorModal from "@/components/dashboard/department-info/RowEditorModal";
import {
  AddButton,
  EmptyState,
  IconButton,
} from "@/components/dashboard/department-info/Ui";
import {
  ITEM_NOUN,
  describeRow,
  emptyCardRow,
} from "@/components/dashboard/department-info/rowUtils";
import { CARD_FIELDS } from "@/utils/departmentInfo";
import { optimizedImageUrl } from "@/utils/image";
import { bn } from "@/utils/digits";

export default function DepartmentRows({ field, value, onChange }) {
  const cardKey = field.card;
  const columns = CARD_FIELDS[cardKey] ?? [];
  const items = Array.isArray(value) ? value : [];

  const [editing, setEditing] = useState(null); // { index, row, isNew }
  const [deleteIndex, setDeleteIndex] = useState(null);

  const noun = ITEM_NOUN[cardKey] ?? "আইটেম";

  const move = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const rows = items.slice();
    [rows[index], rows[target]] = [rows[target], rows[index]];
    onChange(rows);
  };

  const remove = (index) => {
    onChange(items.filter((_, itemIndex) => itemIndex !== index));
    setDeleteIndex(null);
  };

  const saveRow = (row) => {
    if (editing?.isNew) {
      onChange([...items, row]);
    } else {
      const rows = items.slice();
      rows[editing.index] = row;
      onChange(rows);
    }
    setEditing(null);
  };

  return (
    <div className="space-y-2.5">
      {items.length === 0 ? (
        <EmptyState
          icon={FaImage}
          title={`এখনো কোনো ${noun} নেই`}
          text={`নিচের বোতাম থেকে প্রথম ${noun} যোগ করুন। পাবলিক পাতায় ঠিক এই ক্রমেই দেখা যাবে।`}
        />
      ) : null}

      {items.map((row, index) => {
        const meta = describeRow(cardKey, row);
        const Icon = meta.icon ?? FaImage;

        return (
          <article
            key={index}
            className="flex items-center gap-2.5 rounded-xl border border-[var(--c-line)] bg-white p-2 shadow-sm transition hover:border-[var(--c-success-line)]"
          >
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[var(--c-bg)] text-[11px] font-extrabold text-[var(--c-muted)]">
              {bn(index + 1)}
            </span>

            <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-lg bg-[var(--c-accent-soft)] text-[var(--c-accent-strong)]">
              {meta.thumb ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={optimizedImageUrl(meta.thumb, 160)}
                  alt=""
                  className="h-full w-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
              ) : (
                <Icon aria-hidden="true" />
              )}
            </span>

            <span className="min-w-0 flex-1">
              <strong className="block truncate text-[12.5px] font-extrabold text-[var(--c-primary)]">
                {meta.title}
              </strong>
              {meta.subtitle ? (
                <span className="mt-0.5 block truncate text-[11px] text-[var(--c-muted)]">
                  {meta.subtitle}
                </span>
              ) : null}
            </span>

            <span className="flex shrink-0 items-center gap-0.5">
              <IconButton
                label="উপরে সরান"
                disabled={index === 0}
                onClick={() => move(index, -1)}
              >
                <FaArrowUp />
              </IconButton>
              <IconButton
                label="নিচে সরান"
                disabled={index === items.length - 1}
                onClick={() => move(index, 1)}
              >
                <FaArrowDown />
              </IconButton>
              <IconButton
                label="সম্পাদনা"
                onClick={() =>
                  setEditing({ index, row, isNew: false })
                }
              >
                <FaPen />
              </IconButton>
              <IconButton
                label="মুছে ফেলুন"
                danger
                onClick={() => setDeleteIndex(index)}
              >
                <FaTrash />
              </IconButton>
            </span>
          </article>
        );
      })}

      <AddButton
        onClick={() =>
          setEditing({
            index: items.length,
            row: emptyCardRow(cardKey),
            isNew: true,
          })
        }
      >
        {field.addLabel || `নতুন ${noun} যোগ করুন`}
      </AddButton>

      {editing ? (
        <RowEditorModal
          cardKey={cardKey}
          columns={columns}
          row={editing.row}
          isNew={editing.isNew}
          noun={noun}
          onClose={() => setEditing(null)}
          onSave={saveRow}
        />
      ) : null}

      <ConfirmDialog
        isOpen={deleteIndex !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteIndex(null);
        }}
        status="danger"
        title={`এই ${noun} মুছে ফেলবেন?`}
        description="মুছে ফেললে পাবলিক পাতা থেকে এটি আর দেখা যাবে না। সংরক্ষণ না করা পর্যন্ত পরিবর্তনটি স্থায়ী হবে না।"
        confirmLabel={`${noun} মুছুন`}
        cancelLabel="বাতিল"
        pendingLabel="মুছে ফেলা হচ্ছে…"
        onConfirm={() => deleteIndex !== null && remove(deleteIndex)}
      />
    </div>
  );
}
