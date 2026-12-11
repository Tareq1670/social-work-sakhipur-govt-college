"use client";

import { useState } from "react";
import { Button, Input, Modal, TextArea } from "@heroui/react";
import toast from "react-hot-toast";
import {
  FaCheck,
  FaChevronDown,
  FaCircle,
  FaEye,
  FaImage,
  FaInfoCircle,
  FaPenNib,
} from "react-icons/fa";
import ImageUpload from "@/components/shared/ImageUpload";
import { bn } from "@/utils/digits";
import {
  INPUT_CLASS,
  TEXTAREA_CLASS,
} from "@/components/dashboard/department-info/fieldStyles";
import {
  DEFAULT_SHARED,
  EMPTY_SLIDE,
  MAX_IMAGE_MB,
  RECOMMENDED_IMAGE,
  normalizeSlide,
  serializeSlide,
  validateSlide,
} from "./heroData";
import HeroSlideStage from "./HeroSlideStage";

function FieldLabel({ htmlFor, children, hint }) {
  return (
    <div className="hero-field-label">
      <label htmlFor={htmlFor}>
        {children}
        {hint ? <span>{hint}</span> : null}
      </label>
    </div>
  );
}

function CharCount({ value, max }) {
  const length = (value ?? "").length;
  return (
    <span className={`hero-char-count${length > max ? " is-over" : ""}`}>
      {bn(length)}/{bn(max)}
    </span>
  );
}

function CheckItem({ done, label, hint }) {
  return (
    <li className={done ? "is-done" : ""}>
      <span className="hero-check-icon" aria-hidden="true">
        {done ? <FaCheck /> : <FaCircle />}
      </span>
      <span>
        <strong>{label}</strong>
        {hint ? <small>{hint}</small> : null}
      </span>
    </li>
  );
}

export default function HeroSlideFormModal({
  isOpen,
  onOpenChange,
  initialSlide,
  onSubmit,
  isPending,
  mode,
  shared,
}) {
  const [slide, setSlide] = useState(initialSlide || EMPTY_SLIDE);
  const [prevOpen, setPrevOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(true);

  // Re-seed on open (the same render-time pattern used by the other editors).
  if (isOpen !== prevOpen) {
    setPrevOpen(isOpen);
    if (isOpen) {
      setSlide(initialSlide ? normalizeSlide(initialSlide) : { ...EMPTY_SLIDE });
      setPreviewOpen(true);
    }
  }

  const set = (name, value) => setSlide((previous) => ({ ...previous, [name]: value }));
  const sharedSettings = shared ?? DEFAULT_SHARED;
  const hasCustomCta = Boolean(
    (slide.primaryCtaText ?? "").trim() ||
      (slide.primaryCtaHref ?? "").trim() ||
      (slide.secondaryCtaText ?? "").trim() ||
      (slide.secondaryCtaHref ?? "").trim()
  );

  const submit = () => {
    const error = validateSlide(slide);
    if (error) {
      toast.error(error);
      return;
    }
    onSubmit(serializeSlide(slide));
  };

  return (
    <Modal.Backdrop isOpen={isOpen} onOpenChange={onOpenChange} isDismissable={!isPending}>
      <Modal.Container
        className="hero-modal-container"
        placement="center"
        size="lg"
        scroll="inside"
      >
        <Modal.Dialog className="hero-slide-modal sm:max-w-6xl">
          <Modal.CloseTrigger isDisabled={isPending} aria-label="বন্ধ করুন" />
          <Modal.Header>
            <div className="hero-modal-title">
              <span className="hero-modal-title-icon" aria-hidden="true">
                <FaPenNib />
              </span>
              <div>
                <Modal.Heading>
                  {mode === "edit" ? "হিরো আইটেম সম্পাদনা" : "নতুন হিরো আইটেম"}
                </Modal.Heading>
                <p>পরিবর্তন লাইভ প্রিভিউতে তাৎক্ষণিক দেখা যাবে।</p>
              </div>
            </div>
          </Modal.Header>

          <Modal.Body className="hero-modal-body">
            <div className="hero-modal-grid">
              <div className="hero-modal-form">
                <section className="hero-form-block" aria-labelledby="hero-form-image-title">
                  <div className="hero-form-block-head">
                    <h3 id="hero-form-image-title">
                      <FaImage aria-hidden="true" /> ব্যাকগ্রাউন্ড ছবি
                    </h3>
                    <span className="hero-form-block-hint">
                      {RECOMMENDED_IMAGE} · সর্বোচ্চ {bn(MAX_IMAGE_MB)} MB
                    </span>
                  </div>
                  <p className="hero-form-block-desc">
                    ছবি সরাসরি আপলোড করুন — শুধু JPG, PNG বা WEBP। সর্বোচ্চ {bn(MAX_IMAGE_MB)} MB।
                  </p>
                  <div className="hero-upload-shell">
                    <ImageUpload
                      value={slide.image ? [slide.image] : []}
                      onUpload={(urls) => set("image", urls[0] ?? "")}
                      maxSizeMB={MAX_IMAGE_MB}
                      ariaLabel="হিরো ব্যাকগ্রাউন্ড ছবি আপলোড করুন"
                    />
                  </div>
                </section>

                <section className="hero-form-block" aria-labelledby="hero-form-copy-title">
                  <div className="hero-form-block-head">
                    <h3 id="hero-form-copy-title">লেখা ও পরিচিতি</h3>
                    <span className="hero-form-block-hint">শিরোনাম ও বিবরণ আবশ্যক</span>
                  </div>
                  <div className="hero-form-grid">
                    <div>
                      <FieldLabel htmlFor="hero-eyebrow">ট্যাগলাইন / ব্যাজ</FieldLabel>
                      <Input
                        id="hero-eyebrow"
                        value={slide.eyebrow}
                        onChange={(event) => set("eyebrow", event.target.value)}
                        placeholder="জ্ঞান, মানবতা ও সেবার পথে"
                        className={INPUT_CLASS}
                        fullWidth
                        maxLength={200}
                      />
                    </div>
                    <div>
                      <FieldLabel htmlFor="hero-alt" hint="স্ক্রিন রিডার ও SEO-এর জন্য">
                        ছবির Alt Text
                      </FieldLabel>
                      <Input
                        id="hero-alt"
                        value={slide.alt}
                        onChange={(event) => set("alt", event.target.value)}
                        placeholder="সমাজকর্ম বিভাগের শিক্ষার্থীরা"
                        className={INPUT_CLASS}
                        fullWidth
                        maxLength={200}
                      />
                    </div>
                    <div>
                      <FieldLabel htmlFor="hero-title" hint="আবশ্যক">
                        মূল শিরোনাম
                      </FieldLabel>
                      <Input
                        id="hero-title"
                        value={slide.title}
                        onChange={(event) => set("title", event.target.value)}
                        placeholder="মানবতার সেবায়"
                        className={INPUT_CLASS}
                        fullWidth
                        maxLength={200}
                      />
                    </div>
                    <div>
                      <FieldLabel htmlFor="hero-title-em">হাইলাইট শিরোনাম</FieldLabel>
                      <Input
                        id="hero-title-em"
                        value={slide.titleEm}
                        onChange={(event) => set("titleEm", event.target.value)}
                        placeholder="সমাজকর্মের পথে"
                        className={INPUT_CLASS}
                        fullWidth
                        maxLength={200}
                      />
                    </div>

                    <div className="hero-form-full">
                      <FieldLabel htmlFor="hero-text" hint={`প্রস্তাবিত ${bn(150)} অক্ষর`}>
                        সাবটাইটেল / বিবরণ
                      </FieldLabel>
                      <TextArea
                        id="hero-text"
                        value={slide.text}
                        onChange={(event) => set("text", event.target.value)}
                        className={TEXTAREA_CLASS}
                        fullWidth
                        rows={3}
                        maxLength={1200}
                      />
                      <div className="hero-field-foot">
                        <span>হোমপেজে ২–৩ লাইনের মধ্যে সবচেয়ে ভালো দেখায়।</span>
                        <CharCount value={slide.text} max={150} />
                      </div>
                    </div>

                    <div className="hero-form-full">
                      <FieldLabel htmlFor="hero-quote" hint="ঐচ্ছিক — ডান পাশের কোট কার্ডে দেখাবে">
                        সামাজিক কর্ম ও মানবকল্যাণের উদ্ধৃতি
                      </FieldLabel>
                      <TextArea
                        id="hero-quote"
                        value={slide.quote}
                        onChange={(event) => set("quote", event.target.value)}
                        className={TEXTAREA_CLASS}
                        fullWidth
                        rows={2}
                        maxLength={1200}
                      />
                      <div className="hero-field-foot">
                        <span>খালি রাখলে কোট কার্ড দেখানো হবে না।</span>
                        <CharCount value={slide.quote} max={120} />
                      </div>
                    </div>
                  </div>
                </section>

                <section className="hero-form-block" aria-labelledby="hero-form-cta-title">
                  <div className="hero-form-block-head">
                    <h3 id="hero-form-cta-title">কাস্টম CTA (ঐচ্ছিক)</h3>
                    <span className="hero-form-block-hint">
                      {hasCustomCta ? "এই স্লাইডে কাস্টম বাটন" : "ডিফল্ট বাটন ব্যবহৃত হবে"}
                    </span>
                  </div>
                  <p className="hero-form-block-desc">
                    খালি রাখলে ডিফল্ট CTA সেটিংস ব্যবহার হবে। যে ঘর পূরণ করবেন, শুধু সেই বাটনই
                    বদলাবে।
                  </p>
                  <div className="hero-form-grid">
                    <div>
                      <FieldLabel htmlFor="hero-primary-cta-text">প্রাইমারি বাটন টেক্সট</FieldLabel>
                      <Input
                        id="hero-primary-cta-text"
                        value={slide.primaryCtaText}
                        onChange={(event) => set("primaryCtaText", event.target.value)}
                        placeholder={sharedSettings.primaryCtaText}
                        className={INPUT_CLASS}
                        fullWidth
                        maxLength={200}
                      />
                    </div>
                    <div>
                      <FieldLabel htmlFor="hero-primary-cta-href">প্রাইমারি বাটন লিংক</FieldLabel>
                      <Input
                        id="hero-primary-cta-href"
                        value={slide.primaryCtaHref}
                        onChange={(event) => set("primaryCtaHref", event.target.value)}
                        placeholder={sharedSettings.primaryCtaHref}
                        className={INPUT_CLASS}
                        fullWidth
                        maxLength={300}
                      />
                    </div>
                    <div>
                      <FieldLabel htmlFor="hero-secondary-cta-text">সেকেন্ডারি বাটন টেক্সট</FieldLabel>
                      <Input
                        id="hero-secondary-cta-text"
                        value={slide.secondaryCtaText}
                        onChange={(event) => set("secondaryCtaText", event.target.value)}
                        placeholder={sharedSettings.secondaryCtaText}
                        className={INPUT_CLASS}
                        fullWidth
                        maxLength={200}
                      />
                    </div>
                    <div>
                      <FieldLabel htmlFor="hero-secondary-cta-href">সেকেন্ডারি বাটন লিংক</FieldLabel>
                      <Input
                        id="hero-secondary-cta-href"
                        value={slide.secondaryCtaHref}
                        onChange={(event) => set("secondaryCtaHref", event.target.value)}
                        placeholder={sharedSettings.secondaryCtaHref}
                        className={INPUT_CLASS}
                        fullWidth
                        maxLength={300}
                      />
                    </div>
                  </div>
                </section>

                <label className="hero-active-field">
                  <input
                    type="checkbox"
                    checked={Boolean(slide.isActive)}
                    onChange={(event) => set("isActive", event.target.checked)}
                  />
                  <span>
                    <strong>স্লাইডটি সক্রিয় রাখুন</strong>
                    <small>ল্যান্ডিং পেজে এই স্লাইডটি প্রদর্শিত হবে।</small>
                  </span>
                </label>
              </div>

              <aside className="hero-modal-preview" aria-label="স্লাইড লাইভ প্রিভিউ">
                <div className="hero-modal-preview-head">
                  <span>
                    <FaEye aria-hidden="true" /> লাইভ প্রিভিউ
                  </span>
                  <button
                    type="button"
                    className="hero-modal-preview-toggle"
                    aria-expanded={previewOpen}
                    aria-controls="hero-modal-preview-body"
                    onClick={() => setPreviewOpen((open) => !open)}
                  >
                    {previewOpen ? "লুকান" : "দেখুন"}
                    <FaChevronDown
                      className={previewOpen ? "is-open" : ""}
                      aria-hidden="true"
                    />
                  </button>
                </div>
                <div
                  className="hero-modal-preview-body"
                  id="hero-modal-preview-body"
                  hidden={!previewOpen}
                >
                  <div className="hero-modal-preview-stage">
                    <HeroSlideStage
                      slide={slide}
                      shared={sharedSettings}
                      compact
                      placeholder
                      imageWidth={640}
                    />
                  </div>
                  <p className="hero-modal-preview-note">
                    <FaInfoCircle aria-hidden="true" />
                    প্রিভিউটি শুধু দেখার জন্য; লিংক ক্লিকযোগ্য নয়।
                  </p>
                  <ul className="hero-modal-checks">
                    <CheckItem done={Boolean(slide.image)} label="ব্যাকগ্রাউন্ড ছবি" />
                    <CheckItem
                      done={Boolean((slide.title ?? "").trim() || (slide.titleEm ?? "").trim())}
                      label="শিরোনাম"
                    />
                    <CheckItem done={Boolean((slide.text ?? "").trim())} label="বিবরণ" />
                    <CheckItem
                      done={Boolean(slide.isActive)}
                      label="সক্রিয় অবস্থা"
                      hint={slide.isActive ? "হোমপেজে দেখাবে" : "হোমপেজে লুকানো থাকবে"}
                    />
                  </ul>
                </div>
              </aside>
            </div>
          </Modal.Body>

          <Modal.Footer className="hero-modal-footer">
            <span className="hero-modal-footer-note">
              {mode === "edit" ? "পরিবর্তন সংরক্ষণ করলে হোমপেজে প্রতিফলিত হবে।" : "যোগ করার পর প্রিভিউতে যাচাই করুন।"}
            </span>
            <Button variant="tertiary" isDisabled={isPending} onPress={() => onOpenChange?.(false)}>
              বাতিল
            </Button>
            <Button variant="primary" isPending={isPending} onPress={submit}>
              {mode === "edit" ? "আপডেট করুন" : "যোগ করুন"}
            </Button>
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}
