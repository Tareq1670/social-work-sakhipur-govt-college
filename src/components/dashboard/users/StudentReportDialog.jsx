"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { Button, Modal, TextArea } from "@heroui/react";
import { bn } from "@/utils/digits";
import { UserAvatar, UserStatusChips } from "./UserIdentity";
import { YEAR_LABELS, submitStudentReport } from "./userDirectory";

const MAX_MESSAGE = 1000;
const MIN_MESSAGE = 5;

// Controlled HeroUI v3 modal (Backdrop isOpen/onOpenChange, not the DialogTrigger
// root) — same standalone pattern as ConfirmDialog so the trigger can live in a
// table row without react-aria's PressResponder warning.
//
// The draft lives in `ReportForm`, which the dialog mounts with
// `key={student._id}`: picking another student remounts the form with empty
// state, so no stale message can leak between students and no effect is needed
// to reset it.
export default function StudentReportDialog({ isOpen, onOpenChange, student }) {
  const [isPending, setIsPending] = useState(false);

  return (
    <Modal.Backdrop
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!isPending) onOpenChange?.(open);
      }}
    >
      <Modal.Container placement="center" size="lg" scroll="inside">
        <Modal.Dialog>
          <ReportForm
            key={student?._id ?? "empty"}
            student={student}
            onOpenChange={onOpenChange}
            onPendingChange={setIsPending}
          />
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}

function ReportForm({ student, onOpenChange, onPendingChange }) {
  const queryClient = useQueryClient();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const mutation = useMutation({
    mutationFn: submitStudentReport,
    onMutate: () => onPendingChange(true),
    onSuccess: () => {
      toast.success("রিপোর্ট জমা দেওয়া হয়েছে। ৭ দিন পর্যন্ত সক্রিয় থাকবে।");
      queryClient.invalidateQueries({ queryKey: ["user-stats"] });
      queryClient.invalidateQueries({ queryKey: ["student-reports"] });
      queryClient.invalidateQueries({ queryKey: ["manage-reports"] });
      setMessage("");
      onOpenChange?.(false);
    },
    onError: (err) => setError(err?.message || "রিপোর্ট জমা দেওয়া যায়নি।"),
    onSettled: () => onPendingChange(false),
  });

  const isPending = mutation.isPending;

  const close = () => {
    if (!isPending) onOpenChange?.(false);
  };

  const handleSubmit = () => {
    if (!student || isPending) return;
    const trimmed = message.trim();
    if (trimmed.length < MIN_MESSAGE) {
      setError(`অন্তত ${bn(MIN_MESSAGE)} অক্ষরের বিবরণ লিখুন।`);
      return;
    }
    setError("");
    mutation.mutate({ studentId: student._id, message: trimmed });
  };

  return (
    <>
      <Modal.CloseTrigger isDisabled={isPending} />
      <Modal.Header>
        <Modal.Heading className="text-lg font-bold leading-tight text-foreground">
          শিক্ষার্থী রিপোর্ট
        </Modal.Heading>
        <p className="text-sm leading-normal text-muted">
          রিপোর্টটি শিক্ষার্থীর প্রোফাইলে দেখা যাবে এবং ৭ দিন পরে স্বয়ংক্রিয়ভাবে
          মুছে যাবে।
        </p>
      </Modal.Header>

      <Modal.Body className="space-y-4 text-foreground">
        {student ? (
          <div className="flex items-center gap-3 rounded-md border border-border bg-surface-secondary p-3">
            <UserAvatar user={student} size="md" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold leading-tight text-foreground">
                {student.name}
              </p>
              <p className="mt-0.5 truncate text-xs leading-normal text-muted">
                {[
                  student.studentId,
                  YEAR_LABELS[student.year] ?? student.year,
                  student.section,
                ]
                  .filter(Boolean)
                  .join(" · ") || student.email}
              </p>
            </div>
            <UserStatusChips user={student} />
          </div>
        ) : null}

        <div>
          <label
            htmlFor="student-report-message"
            className="mb-1.5 block text-sm font-semibold leading-normal text-foreground"
          >
            রিপোর্টের বিবরণ
            <span className="text-danger" aria-hidden="true">
              {" "}
              *
            </span>
          </label>
          <TextArea
            id="student-report-message"
            rows={5}
            value={message}
            maxLength={MAX_MESSAGE}
            placeholder="ঘটনা, আচরণ বা সমস্যার বিবরণ লিখুন…"
            onChange={(event) => {
              setMessage(event.target.value);
              if (error) setError("");
            }}
            className="w-full rounded-md border border-border bg-field px-3.5 py-2.5 text-sm leading-relaxed text-field-foreground shadow-none placeholder:text-field-placeholder"
            fullWidth
          />
          <div className="mt-1 flex items-center justify-between gap-3">
            <p className="text-xs leading-normal text-muted">
              স্পষ্ট ও বস্তুনিষ্ঠ তথ্য দিন।
            </p>
            <p className="shrink-0 text-xs font-medium leading-none text-muted tabular-nums">
              {bn(message.length)}/{bn(MAX_MESSAGE)}
            </p>
          </div>
        </div>

        {error ? (
          <p role="alert" className="text-sm font-medium leading-normal text-danger">
            {error}
          </p>
        ) : null}
      </Modal.Body>

      <Modal.Footer>
        <Button variant="tertiary" isDisabled={isPending} onPress={close}>
          বাতিল
        </Button>
        <Button
          variant="primary"
          isPending={isPending}
          isDisabled={!message.trim()}
          onPress={handleSubmit}
        >
          {isPending ? "জমা দেওয়া হচ্ছে…" : "রিপোর্ট জমা দিন"}
        </Button>
      </Modal.Footer>
    </>
  );
}
