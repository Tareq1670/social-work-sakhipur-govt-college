"use client";

import { DatePicker, DateField, Calendar, I18nProvider } from "@heroui/react";
import { CalendarDate } from "@internationalized/date";

const pad = (n) => String(n).padStart(2, "0");

// Local date string ("YYYY-MM-DD"). Deliberately NOT an ISO timestamp: the
// caller pairs this with AppTimeField and builds one local Date on submit, so
// the user's own timezone is never shifted by a UTC round-trip.
function toDateValue(value) {
  if (!value) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value));
  if (match) {
    return new CalendarDate(Number(match[1]), Number(match[2]), Number(match[3]));
  }
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return new CalendarDate(d.getFullYear(), d.getMonth() + 1, d.getDate());
}

function toDateString(value) {
  if (!value) return "";
  return `${value.year}-${pad(value.month)}-${pad(value.day)}`;
}

export default function AppDateField({
  value,
  onChange,
  ariaLabel,
  className = "",
}) {
  return (
    <div className={`app-date-field ${className}`.trim()}>
      {/* en-IN (not en-US) gives DD/MM/YYYY input order and a Sunday-first
          week — the same conventions the portal's bn-BD date output uses —
          while keeping Latin digits easy to type. */}
      <I18nProvider locale="en-IN">
        <DatePicker
          aria-label={ariaLabel}
          granularity="day"
          value={toDateValue(value)}
          onChange={(next) => onChange?.(next ? toDateString(next) : "")}
        >
          <DateField.Group fullWidth>
            <DateField.Input>
              {(segment) => <DateField.Segment segment={segment} />}
            </DateField.Input>
            <DatePicker.Trigger>
              <DatePicker.TriggerIndicator />
            </DatePicker.Trigger>
          </DateField.Group>
          <DatePicker.Popover>
            <Calendar>
              <Calendar.Header>
                <Calendar.NavButton slot="previous" />
                <Calendar.Heading />
                <Calendar.NavButton slot="next" />
              </Calendar.Header>
              <Calendar.Grid>
                <Calendar.GridHeader>
                  {(day) => <Calendar.HeaderCell>{day}</Calendar.HeaderCell>}
                </Calendar.GridHeader>
                <Calendar.GridBody>
                  {(date) => <Calendar.Cell date={date} />}
                </Calendar.GridBody>
              </Calendar.Grid>
            </Calendar>
          </DatePicker.Popover>
        </DatePicker>
      </I18nProvider>
    </div>
  );
}
