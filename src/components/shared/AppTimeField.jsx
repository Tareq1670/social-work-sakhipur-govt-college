"use client";

import { TimeField, DateField } from "@heroui/react";
import { parseTime } from "@internationalized/date";

function toTimeValue(value) {
  if (!value) return null;
  const [h, m] = String(value).split(":").map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  const pad = (n) => String(n).padStart(2, "0");
  return parseTime(`${pad(h)}:${pad(m)}`);
}

function toTimeString(value) {
  if (!value) return "";
  const pad = (n) => String(n ?? 0).padStart(2, "0");
  return `${pad(value.hour)}:${pad(value.minute)}`;
}

export default function AppTimeField({ value, onChange, ariaLabel, className = "" }) {
  return (
    <div className={`app-time-field ${className}`.trim()}>
      <TimeField
        aria-label={ariaLabel}
        granularity="minute"
        hourCycle={24}
        fullWidth
        value={toTimeValue(value)}
        onChange={(next) => onChange?.(next ? toTimeString(next) : "")}
      >
        <DateField.Group fullWidth>
          <DateField.Input>
            {(segment) => <DateField.Segment segment={segment} />}
          </DateField.Input>
        </DateField.Group>
      </TimeField>
    </div>
  );
}
