"use client";

import {
  FaCheckCircle,
  FaExclamationCircle,
  FaInfoCircle,
  FaSpinner,
} from "react-icons/fa";

const TONES = {
  info: { Icon: FaInfoCircle, role: "status", live: "polite" },
  loading: { Icon: FaSpinner, role: "status", live: "polite" },
  success: { Icon: FaCheckCircle, role: "status", live: "polite" },
  error: { Icon: FaExclamationCircle, role: "alert", live: "assertive" },
};

export default function AuthAlert({ id, tone = "info", title, children }) {
  const { Icon, role, live } = TONES[tone] ?? TONES.info;

  return (
    <div
      id={id}
      className={`auth-alert auth-alert-${tone}`}
      role={role}
      aria-live={live}
      aria-atomic="true"
      aria-busy={tone === "loading" ? "true" : undefined}
    >
      <span className="auth-alert-icon" aria-hidden="true">
        <Icon className={tone === "loading" ? "auth-alert-spin" : ""} />
      </span>
      <div className="auth-alert-body">
        {title ? <strong className="auth-alert-title">{title}</strong> : null}
        <div className="auth-alert-text">{children}</div>
      </div>
    </div>
  );
}
