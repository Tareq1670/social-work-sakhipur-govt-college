"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { FaExternalLinkAlt, FaImages, FaPlus } from "react-icons/fa";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import LoadingSkeleton from "@/components/shared/LoadingSkeleton";
import { apiFetch, apiFetchAuthed } from "@/utils/api";
import { bn } from "@/utils/digits";
import HeroDefaultSettings from "@/components/dashboard/hero/HeroDefaultSettings";
import HeroLivePreview from "@/components/dashboard/hero/HeroLivePreview";
import HeroSlideFormModal from "@/components/dashboard/hero/HeroSlideFormModal";
import HeroSlideList from "@/components/dashboard/hero/HeroSlideList";
import {
  MAX_SLIDES,
  normalizeHero,
  serializeSlide,
} from "@/components/dashboard/hero/heroData";
import "./hero-management.css";

const SHARED_FIELDS = [
  "primaryCtaText",
  "primaryCtaHref",
  "secondaryCtaText",
  "secondaryCtaHref",
  "noteAttribution",
];

export default function AdminHeroManagementPage() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deactivateTarget, setDeactivateTarget] = useState(null);

  const query = useQuery({
    queryKey: ["hero", "manage"],
    queryFn: () => apiFetch("/api/hero"),
    staleTime: 30_000,
  });

  const hero = useMemo(() => normalizeHero(query.data?.data), [query.data]);
  const slides = hero.slides;
  const activeCount = slides.filter((slide) => slide.isActive).length;
  const savedAt = query.data?.data?.updatedAt ? new Date(query.data.data.updatedAt) : null;
  const savedLabel =
    savedAt && !Number.isNaN(savedAt.getTime())
      ? `${bn(savedAt.getDate())}/${bn(savedAt.getMonth() + 1)}/${bn(savedAt.getFullYear())}`
      : null;

  const invalidateHero = () => {
    queryClient.invalidateQueries({ queryKey: ["hero"] });
    queryClient.invalidateQueries({ queryKey: ["hero", "manage"] });
  };

  // All optimistic writes share one cache shape: the API response envelope.
  const patchSlides = (updater) =>
    queryClient.setQueryData(["hero", "manage"], (old) =>
      old
        ? { ...old, data: { ...(old.data || {}), slides: updater(old.data?.slides || []) } }
        : old
    );

  const saveShared = useMutation({
    mutationFn: (payload) =>
      apiFetchAuthed("/api/hero", { method: "PUT", body: JSON.stringify(payload) }),
    onSuccess: (res) => {
      toast.success(res?.message || "হিরো সেটিংস সংরক্ষিত হয়েছে");
      invalidateHero();
    },
    onError: (err) => toast.error(err?.message || "সংরক্ষণ করা যায়নি"),
  });

  const createSlide = useMutation({
    mutationFn: (payload) =>
      apiFetchAuthed("/api/hero/slides", { method: "POST", body: JSON.stringify(payload) }),
    onSuccess: (res) => {
      toast.success(res?.message || "হিরো আইটেম যোগ করা হয়েছে");
      setModalOpen(false);
      setEditing(null);
      invalidateHero();
    },
    onError: (err) => toast.error(err?.message || "যোগ করা যায়নি"),
  });

  const updateSlide = useMutation({
    mutationFn: ({ id, payload }) =>
      apiFetchAuthed(`/api/hero/slides/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
    onSuccess: (res) => {
      toast.success(res?.message || "হিরো আইটেম হালনাগাদ করা হয়েছে");
      setModalOpen(false);
      setEditing(null);
      invalidateHero();
    },
    onError: (err) => toast.error(err?.message || "হালনাগাদ করা যায়নি"),
  });

  const deleteSlide = useMutation({
    mutationFn: (id) => apiFetchAuthed(`/api/hero/slides/${id}`, { method: "DELETE" }),
    onSuccess: (res) => {
      toast.success(res?.message || "হিরো আইটেম মুছে ফেলা হয়েছে");
      invalidateHero();
    },
    onError: (err) => toast.error(err?.message || "মুছে ফেলা যায়নি"),
    onSettled: () => setDeleteTarget(null),
  });

  const toggleSlide = useMutation({
    mutationFn: ({ id, isActive }) =>
      apiFetchAuthed(`/api/hero/slides/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive }),
      }),
    onMutate: async ({ id, isActive }) => {
      await queryClient.cancelQueries({ queryKey: ["hero", "manage"] });
      const previous = queryClient.getQueryData(["hero", "manage"]);
      patchSlides((list) => list.map((slide) => (slide.id === id ? { ...slide, isActive } : slide)));
      return { previous };
    },
    onSuccess: (res, { isActive }) => {
      toast.success(res?.message || (isActive ? "স্লাইড সক্রিয় করা হয়েছে" : "স্লাইড নিষ্ক্রিয় করা হয়েছে"));
    },
    onError: (err, _variables, context) => {
      if (context?.previous) queryClient.setQueryData(["hero", "manage"], context.previous);
      toast.error(err?.message || "অবস্থা পরিবর্তন করা যায়নি");
    },
    onSettled: () => {
      setDeactivateTarget(null);
      invalidateHero();
    },
  });

  const reorderSlides = useMutation({
    mutationFn: ({ ids, ordered }) =>
      apiFetchAuthed("/api/hero/slides/reorder", {
        method: "POST",
        body: JSON.stringify({ ids, slides: ordered.map(serializeSlide) }),
      }),
    onMutate: async ({ ordered }) => {
      await queryClient.cancelQueries({ queryKey: ["hero", "manage"] });
      const previous = queryClient.getQueryData(["hero", "manage"]);
      patchSlides(() => ordered);
      return { previous };
    },
    onSuccess: (res) => {
      toast.success(res?.message || "হিরো স্লাইডের ক্রম সংরক্ষিত হয়েছে");
    },
    onError: (err, _variables, context) => {
      if (context?.previous) queryClient.setQueryData(["hero", "manage"], context.previous);
      toast.error(err?.message || "ক্রম পরিবর্তন করা যায়নি");
    },
    onSettled: invalidateHero,
  });

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (slide) => {
    setEditing(slide);
    setModalOpen(true);
  };

  const submitSlide = (payload) => {
    if (editing?.id) updateSlide.mutate({ id: editing.id, payload });
    else createSlide.mutate(payload);
  };

  const move = (index, direction) => {
    const neighbour = slides[index + direction];
    if (!slides[index] || !neighbour) return;
    const ordered = [...slides];
    const [moved] = ordered.splice(index, 1);
    ordered.splice(index + direction, 0, moved);
    reorderSlides.mutate({ ids: ordered.map((slide) => slide.id), ordered });
  };

  const requestToggle = (slide) => {
    // The landing page needs at least one active slide; ask before emptying it.
    if (slide.isActive && activeCount === 1) {
      setDeactivateTarget(slide);
      return;
    }
    toggleSlide.mutate({ id: slide.id, isActive: !slide.isActive });
  };

  const busy =
    createSlide.isPending ||
    updateSlide.isPending ||
    deleteSlide.isPending ||
    toggleSlide.isPending ||
    reorderSlides.isPending;

  const sharedSettings = Object.fromEntries(
    SHARED_FIELDS.map((field) => [field, hero[field]])
  );

  return (
    <div className="hero-manage">
      <section className="hero-manage-header" aria-labelledby="hero-manage-title">
        <div>
          <p className="hero-eyebrow">সখিপুর সরকারি কলেজ · সমাজকর্ম বিভাগ</p>
          <h1 id="hero-manage-title">হিরো সেকশন ব্যবস্থাপনা</h1>
          <p className="hero-manage-intro">
            ল্যান্ডিং পেজের হিরো স্লাইড যোগ, সম্পাদনা, ক্রম, সক্রিয়তা ও ডিফল্ট CTA নিয়ন্ত্রণ করুন।
            পরিবর্তন সংরক্ষিত হলে ল্যান্ডিং পেজে প্রতিফলিত হবে।
          </p>
          <div className="hero-manage-meta">
            <span className="hero-meta-pill">
              <FaImages aria-hidden="true" />
              {bn(activeCount)} টি সক্রিয় · মোট {bn(slides.length)} টি
            </span>
            {savedLabel ? (
              <span className="hero-meta-pill is-soft">সর্বশেষ সংরক্ষণ: {savedLabel}</span>
            ) : null}
          </div>
        </div>
        <div className="hero-manage-header-side">
          <a
            className="hero-preview-link"
            href="/"
            target="_blank"
            rel="noreferrer"
          >
            <FaExternalLinkAlt aria-hidden="true" />
            হোমপেজ দেখুন
          </a>
          <button
            type="button"
            className="hero-create-btn"
            disabled={slides.length >= MAX_SLIDES || busy}
            onClick={openCreate}
          >
            <FaPlus aria-hidden="true" />
            নতুন হিরো আইটেম
          </button>
        </div>
      </section>

      <HeroLivePreview slides={slides} shared={sharedSettings} />

      <section className="hero-list-card" aria-labelledby="hero-list-title">
        <div className="hero-list-heading">
          <div>
            <h2 id="hero-list-title">স্লাইড তালিকা</h2>
            <p>তীর চিহ্ন দিয়ে ক্রম বদলে সরাসরি সংরক্ষণ করা যায়। {bn(activeCount)} টি স্লাইড সক্রিয় আছে।</p>
          </div>
        </div>
        <div className="hero-list-body">
          {query.isPending ? (
            <LoadingSkeleton variant="table" count={4} />
          ) : query.isError ? (
            <div className="hero-error">
              <p>{query.error?.message || "হিরো তথ্য লোড করা যায়নি।"}</p>
              <button type="button" className="hero-retry" onClick={() => query.refetch()}>
                আবার চেষ্টা করুন
              </button>
            </div>
          ) : slides.length === 0 ? (
            <div className="hero-empty">
              <FaImages aria-hidden="true" />
              <strong>কোনো হিরো আইটেম নেই</strong>
              <p>প্রথম হিরো আইটেম যোগ করতে উপরের বাটন ব্যবহার করুন।</p>
            </div>
          ) : (
            <HeroSlideList
              slides={slides}
              busy={busy}
              onMove={move}
              onToggle={requestToggle}
              onEdit={openEdit}
              onDelete={setDeleteTarget}
            />
          )}
        </div>
      </section>

      <HeroDefaultSettings
        settings={sharedSettings}
        updatedAt={query.data?.data?.updatedAt}
        onSave={(payload) => saveShared.mutate(payload)}
        isPending={saveShared.isPending}
      />

      <HeroSlideFormModal
        isOpen={modalOpen}
        onOpenChange={(open) => {
          if (!open && (createSlide.isPending || updateSlide.isPending)) return;
          setModalOpen(open);
          if (!open) setEditing(null);
        }}
        initialSlide={editing}
        mode={editing ? "edit" : "create"}
        onSubmit={submitSlide}
        isPending={createSlide.isPending || updateSlide.isPending}
        shared={sharedSettings}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !deleteSlide.isPending) setDeleteTarget(null);
        }}
        status="danger"
        title="হিরো আইটেম মুছে ফেলবেন?"
        description="এই স্লাইডটি স্থায়ীভাবে ডাটাবেস থেকে মুছে যাবে। এই কাজটি পূর্বাবস্থায় ফেরানো যাবে না।"
        confirmLabel="মুছুন"
        cancelLabel="বাতিল"
        pendingLabel="মুছছে…"
        isPending={deleteSlide.isPending}
        onConfirm={() => deleteTarget?.id && deleteSlide.mutate(deleteTarget.id)}
      />

      <ConfirmDialog
        isOpen={Boolean(deactivateTarget)}
        onOpenChange={(open) => {
          if (!open && !toggleSlide.isPending) setDeactivateTarget(null);
        }}
        status="warning"
        title="শেষ সক্রিয় স্লাইডটি নিষ্ক্রিয় করবেন?"
        description="ল্যান্ডিং পেজে দেখানোর জন্য অন্তত একটি স্লাইড সক্রিয় রাখা প্রয়োজন। চাইলে অন্য স্লাইড আগে সক্রিয় করুন, অথবা নিশ্চিত করে এটি নিষ্ক্রিয় করুন।"
        confirmLabel="নিষ্ক্রিয় করুন"
        cancelLabel="বাতিল"
        pendingLabel="সংরক্ষণ হচ্ছে…"
        isPending={toggleSlide.isPending}
        onConfirm={() =>
          deactivateTarget?.id && toggleSlide.mutate({ id: deactivateTarget.id, isActive: false })
        }
      />
    </div>
  );
}
