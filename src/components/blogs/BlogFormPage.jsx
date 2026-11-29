"use client";

import { useId } from "react";
import Link from "next/link";
import Image from "next/image";

function Brand() {
  return (
    <Link className="portal-brand" href="/">
      <Image
        src="/Images/Logo-Social.jpg"
        alt=""
        width={42}
        height={42}
        className="portal-brand-logo"
      />
      <div>
        <strong>সমাজকর্ম বিভাগ</strong>
        <small>সখিপুর সরকারি কলেজ</small>
      </div>
    </Link>
  );
}

export default function BlogFormPage({ title, text, children }) {
  const titleId = useId();

  return (
    <section
      className="form-page green-dots blog-create"
      aria-labelledby={titleId}
    >
      <div className="form-shell">
        <Brand />
        <h1 id={titleId}>{title}</h1>
        <p>{text}</p>
        {children}
      </div>
    </section>
  );
}
