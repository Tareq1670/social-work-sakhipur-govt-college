"use client";

import { Select, ListBox } from "@heroui/react";

export default function AppSelect({
  items = [],
  value,
  onChange,
  ariaLabel,
  ariaLabelledBy,
  id,
  placeholder = "নির্বাচন করুন",
  className = "",
  isDisabled = false,
  placement = "bottom",
}) {
  return (
    <div className={`app-select ${className}`.trim()}>
      <Select
        id={id}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        placeholder={placeholder}
        selectedKey={value === "" || value == null ? null : value}
        onSelectionChange={(key) => onChange?.(key)}
        isDisabled={isDisabled}
        fullWidth
      >
        <Select.Trigger>
          <Select.Value placeholder={placeholder} />
          <Select.Indicator />
        </Select.Trigger>
        <Select.Popover
          placement={placement}
          className="z-50 max-h-60 overflow-y-auto"
        >
          <ListBox className="max-h-60 overflow-y-auto">
            {items.map((item) => (
              <ListBox.Item
                key={item.value}
                id={item.value}
                textValue={item.label}
              >
                {item.label}
              </ListBox.Item>
            ))}
          </ListBox>
        </Select.Popover>
      </Select>
    </div>
  );
}
