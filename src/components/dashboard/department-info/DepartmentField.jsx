"use client";

import { Input, TextArea } from "@heroui/react";
import ImageUpload from "@/components/shared/ImageUpload";
import DepartmentRows from "@/components/dashboard/department-info/DepartmentRows";
import StringListEditor from "@/components/dashboard/department-info/StringListEditor";
import { FieldHint } from "@/components/dashboard/department-info/Ui";
import { INPUT_CLASS, TEXTAREA_CLASS } from "@/components/dashboard/department-info/fieldStyles";
import { countFieldValue, fieldMax } from "@/utils/departmentInfo";
import { bn } from "@/utils/digits";

export const isWideField = (field) =>
  field.full === true ||
  field.type === "prose" ||
  field.type === "list" ||
  field.type === "images" ||
  field.type === "message" ||
  field.type === "cards" ||
  field.type === "faqs" ||
  field.type === "gallery" ||
  Boolean(field.rows);

const isTextField = (field) =>
  field.type === "text" || field.type === "prose";

export default function DepartmentField({ field, value, onChange }) {
  const count = countFieldValue(field, value);
  const max = fieldMax(field);
  const length = String(value ?? "").length;
  const ratio = max > 0 ? length / max : 0;
  const counterTone =
    ratio >= 1
      ? "bg-[var(--c-danger-bg)] text-[var(--c-danger-text)]"
      : ratio >= 0.9
        ? "bg-amber-50 text-amber-700"
        : "bg-[var(--c-bg)] text-[var(--c-muted)]";

  return (
    <div className={isWideField(field) ? "sm:col-span-2" : "min-w-0"}>
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor={`dpi-field-${field.name}`}
          className="text-[12.5px] font-extrabold text-[var(--c-primary)]"
        >
          {field.label}
        </label>
        <span className="flex items-center gap-1.5">
          {count > 0 ? (
            <span className="rounded-full bg-[var(--c-bg)] px-2 py-0.5 text-[10px] font-bold text-[var(--c-muted)]">
              {bn(count)} টি
            </span>
          ) : null}
          {isTextField(field) ? (
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums transition-colors ${counterTone}`}
              title={
                ratio >= 1
                  ? "সর্বোচ্চ সীমায় পৌঁছেছে"
                  : ratio >= 0.9
                    ? "সীমার কাছাকাছি"
                    : "ব্যবহৃত / সর্বোচ্চ অক্ষর"
              }
            >
              {bn(length)}/{bn(max)}
            </span>
          ) : null}
        </span>
      </div>


      {field.help ? <FieldHint>{field.help}</FieldHint> : null}

      <div className={field.help ? "mt-2" : ""}>
        <FieldControl field={field} value={value} onChange={onChange} max={max} />
      </div>
    </div>
  );
}

function FieldControl({ field, value, onChange, max }) {
  const inputId = `dpi-field-${field.name}`;

  if (field.type === "text") {
    return (
      <Input
        id={inputId}
        type="text"
        value={value ?? ""}
        placeholder={field.placeholder}
        maxLength={max}
        onChange={(event) => onChange(event.target.value)}
        className={INPUT_CLASS}
        fullWidth
      />
    );
  }

  if (field.type === "prose") {
    return (
      <TextArea
        id={inputId}
        rows={field.rows ?? 4}
        value={value ?? ""}
        placeholder={field.placeholder}
        maxLength={max}
        onChange={(event) => onChange(event.target.value)}
        className={TEXTAREA_CLASS}
        fullWidth
      />
    );
  }

  if (field.type === "list") {
    return (
      <StringListEditor
        label={field.label}
        value={value}
        onChange={onChange}
      />
    );
  }

  if (field.type === "images") {
    return <ImagesControl value={value} onChange={onChange} />;
  }

  if (field.type === "message") {
    return <MessageControl value={value} onChange={onChange} />;
  }

  return <DepartmentRows field={field} value={value} onChange={onChange} />;
}

function ImagesControl({ value, onChange }) {
  const images = Array.isArray(value) ? value : [];

  const move = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    const next = images.slice();
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  return (
    <div className="rounded-xl border border-[var(--c-line)] bg-[var(--c-bg)]/50 p-3">
      <ImageUpload
        multiple
        value={images}
        onUpload={onChange}
        onMove={move}
        badgeFor={(index) => (index === 0 ? "ব্যানার" : null)}
      />
    </div>
  );
}

const MESSAGE_COLUMNS = [
  {
    name: "name",
    label: "নাম",
    placeholder: "যেমন: অধ্যাপক ড. আব্দুল করিম",
  },
  { name: "designation", label: "পদবি", placeholder: "যেমন: অধ্যক্ষ" },
  { name: "message", label: "বার্তা", multiline: true },
  { name: "avatar", label: "ছবি", image: true },
];

function MessageControl({ value, onChange }) {
  const row = value ?? { name: "", designation: "", message: "", avatar: "" };

  return (
    <div className="grid grid-cols-1 gap-3 rounded-xl border border-[var(--c-line)] bg-[var(--c-bg)]/50 p-3 sm:grid-cols-2">
      {MESSAGE_COLUMNS.map((column) => (
        <div
          key={column.name}
          className={column.multiline || column.image ? "sm:col-span-2" : ""}
        >
          <label
            htmlFor={`dpi-message-${column.name}`}
            className="mb-1.5 block text-[11.5px] font-bold text-[var(--c-muted)]"
          >
            {column.label}
          </label>
          {column.image ? (
            <ImageUpload
              value={row.avatar ? [row.avatar] : []}
              onUpload={(urls) => onChange({ ...row, avatar: urls[0] ?? "" })}
            />
          ) : column.multiline ? (
            <TextArea
              id={`dpi-message-${column.name}`}
              rows={4}
              value={row.message ?? ""}
              placeholder={column.placeholder}
              onChange={(event) =>
                onChange({ ...row, message: event.target.value })
              }
              className={TEXTAREA_CLASS}
              fullWidth
            />
          ) : (
            <Input
              id={`dpi-message-${column.name}`}
              type="text"
              value={row[column.name] ?? ""}
              placeholder={column.placeholder}
              onChange={(event) =>
                onChange({ ...row, [column.name]: event.target.value })
              }
              className={INPUT_CLASS}
              fullWidth
            />
          )}
        </div>
      ))}
    </div>
  );
}
