"use client";

// Direct query form (বিভাগ পরিচিতি → প্রশ্নোত্তর tab).
//
// The API has no mail relay, so this hands the composed message to the user's
// own mail client via a `mailto:` link — the same trust boundary as any other
// link on the page, and it never exposes the recipient to scrapers in the DOM.
// The fallback copies the composed text so a visitor without a mail client can
// paste it anywhere.
import { useState } from "react";
import toast from "react-hot-toast";
import { FaPaperPlane, FaEnvelopeOpenText, FaCopy } from "react-icons/fa";

const MAX_LENGTH = 1000;

export default function QueryForm({ note, recipient }) {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });

  const setField = (name, value) => setForm((prev) => ({ ...prev, [name]: value }));

  const buildBody = () =>
    [
      `নাম: ${form.name.trim()}`,
      form.email.trim() && `ইমেইল: ${form.email.trim()}`,
      "",
      form.message.trim(),
    ]
      .filter(Boolean)
      .join("\n");

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!form.name.trim() || !form.message.trim()) {
      toast.error("নাম ও বার্তা লিখুন।");
      return;
    }

    const to = recipient?.trim();
    const subject = form.subject.trim() || "বিভাগ পরিচিতি — তথ্যের অনুরোধ";
    const href = `mailto:${encodeURIComponent(to ?? "")}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(buildBody())}`;

    // A window.open here would be popup-blocked; assigning location keeps the
    // mail handler in the same navigation the user's click started.
    window.location.href = href;
    toast.success(
      to ? "আপনার মেইল অ্যাপে বার্তাটি তৈরি হয়েছে।" : "মেইল অ্যাপে বার্তাটি তৈরি হয়েছে।"
    );
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(buildBody());
      toast.success("বার্তা কপি করা হয়েছে।");
    } catch {
      toast.error("কপি করা যায়নি। হাতে লিখে নিন।");
    }
  };

  return (
    <section className="dept-block" id="inquiry">
      <h2 className="dept-block-title">
        <FaEnvelopeOpenText aria-hidden="true" />
        সরাসরি যোগাযোগ / ইনকোয়ারি
      </h2>

      <p className="dept-prose dept-muted dept-query-note">
        {note ||
          "ভর্তি, পরীক্ষা বা বিভাগীয় যেকোনো তথ্যের জন্য নিচের ফর্মটি পূরণ করুন — বার্তাটি আপনার মেইল অ্যাপে তৈরি হবে, সেখান থেকে পাঠিয়ে দিন।"}
      </p>

      <form className="dept-query-form" onSubmit={handleSubmit}>
        <div className="dept-query-row">
          <label htmlFor="query-name">
            আপনার নাম *
            <input
              id="query-name"
              type="text"
              value={form.name}
              onChange={(event) => setField("name", event.target.value)}
              required
            />
          </label>

          <label htmlFor="query-email">
            আপনার ইমেইল
            <input
              id="query-email"
              type="email"
              value={form.email}
              onChange={(event) => setField("email", event.target.value)}
            />
          </label>
        </div>

        <label htmlFor="query-subject">
          বিষয়
          <input
            id="query-subject"
            type="text"
            value={form.subject}
            placeholder="যেমন: ভর্তি সংক্রান্ত তথ্য"
            onChange={(event) => setField("subject", event.target.value)}
          />
        </label>

        <label htmlFor="query-message">
          বার্তা *
          <textarea
            id="query-message"
            rows={5}
            maxLength={MAX_LENGTH}
            value={form.message}
            onChange={(event) => setField("message", event.target.value)}
            required
          />
        </label>

        <div className="dept-query-actions">
          <button type="submit" className="btn btn-primary">
            <FaPaperPlane aria-hidden="true" /> মেইলে পাঠান
          </button>
          <button type="button" className="btn btn-outline" onClick={copy}>
            <FaCopy aria-hidden="true" /> কপি করুন
          </button>
        </div>
      </form>
    </section>
  );
}
