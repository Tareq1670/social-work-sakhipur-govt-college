"use client";

import { Input } from "@heroui/react";
import {
  FaArrowDown,
  FaArrowUp,
  FaListUl,
  FaTimes,
} from "react-icons/fa";
import {
  AddButton,
  EmptyState,
  IconButton,
} from "@/components/dashboard/department-info/Ui";
import { INPUT_CLASS } from "@/components/dashboard/department-info/fieldStyles";
import { bn } from "@/utils/digits";

export default function StringListEditor({ label, value, onChange }) {
  const items = Array.isArray(value) ? value : [];

  const update = (index, next) => {
    const rows = items.slice();
    rows[index] = next;
    onChange(rows);
  };

  const move = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const rows = items.slice();
    [rows[index], rows[target]] = [rows[target], rows[index]];
    onChange(rows);
  };

  return (
    <div className="space-y-2.5">
      {items.length === 0 ? (
        <EmptyState
          icon={FaListUl}
          title="তালিকাটি এখনো খালি"
          text="প্রতি লাইনে একটি করে আইটেম যোগ করুন — পাবলিক পাতায় টিক-চিহ্নসহ তালিকা হিসেবে দেখা যাবে।"
        />
      ) : null}

      {items.map((item, index) => (
        <div
          key={index}
          className="flex items-center gap-2 rounded-xl border border-[var(--c-line)] bg-white p-2 shadow-sm"
        >
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[var(--c-bg)] text-[11px] font-extrabold text-[var(--c-muted)]">
            {bn(index + 1)}
          </span>
          <Input
            type="text"
            value={item}
            aria-label={`${label} — আইটেম ${bn(index + 1)}`}
            placeholder="আইটেম লিখুন"
            onChange={(event) => update(index, event.target.value)}
            className={INPUT_CLASS}
            fullWidth
          />
          <div className="flex shrink-0 items-center gap-0.5">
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
              label="মুছে ফেলুন"
              danger
              onClick={() => onChange(items.filter((_, i) => i !== index))}
            >
              <FaTimes />
            </IconButton>
          </div>
        </div>
      ))}

      <AddButton onClick={() => onChange([...items, ""])}>
        আইটেম যোগ করুন
      </AddButton>
    </div>
  );
}
