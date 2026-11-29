"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { apiFetchAuthed } from "@/utils/api";
import { authClient } from "@/lib/auth-client";

const REACTIONS = [
  { type: "like", emoji: "👍", label: "Like" },
  { type: "love", emoji: "❤️", label: "Love" },
  { type: "haha", emoji: "😂", label: "Haha" },
  { type: "sad", emoji: "😢", label: "Sad" },
  { type: "angry", emoji: "😠", label: "Angry" },
];

// apiFetchAuthed (not apiFetch) so the Bearer token is sent and the server can
// report this user's `userReaction` on first paint.
async function fetchReactions({ queryKey }) {
  const [, blogId] = queryKey;
  const res = await apiFetchAuthed(`/api/blogs/${blogId}/reactions`);
  if (!res.success) {
    throw new Error(res.message || "প্রতিক্রিয়া লোড করা যায়নি।");
  }
  return res.data;
}

export default function ReactionBar({ blogId }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: session } = authClient.useSession();
  const isAuthed = Boolean(session?.user);
  const queryKey = ["reactions", blogId];

  const { data, isPending } = useQuery({ queryKey, queryFn: fetchReactions });

  const toggle = useMutation({
    mutationFn: (type) =>
      apiFetchAuthed(`/api/blogs/${blogId}/reactions`, {
        method: "POST",
        body: JSON.stringify({ type }),
      }),
    onMutate: async (type) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData(queryKey);
      queryClient.setQueryData(queryKey, (old) => {
        if (!old) return old;
        const next = { ...old };
        const current = old.userReaction;
        if (current) next[current] = Math.max(0, (next[current] ?? 0) - 1);
        if (current === type) {
          next.userReaction = null;
        } else {
          next[type] = (next[type] ?? 0) + 1;
          next.userReaction = type;
        }
        return next;
      });
      return { previous };
    },
    onError: (err, _type, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKey, context.previous);
      }
      toast.error(err?.message || "প্রতিক্রিয়া সংরক্ষণ করা যায়নি।");
    },
    onSuccess: (res) => {
      if (res?.data) queryClient.setQueryData(queryKey, res.data);
    },
  });

  const handleClick = (type) => {
    if (!isAuthed) {
      toast.error("প্রতিক্রিয়া দিতে লগ ইন করুন।");
      router.push("/auth/login");
      return;
    }
    toggle.mutate(type);
  };

  if (isPending) {
    return (
      <div className="reaction-bar" aria-hidden="true">
        {REACTIONS.map((reaction) => (
          <span key={reaction.type} className="reaction-btn is-skeleton" />
        ))}
      </div>
    );
  }

  return (
    <div className="reaction-bar" role="group" aria-label="Reactions">
      {REACTIONS.map((reaction) => {
        const active = data?.userReaction === reaction.type;
        return (
          <motion.button
            key={reaction.type}
            type="button"
            className={`reaction-btn${active ? " is-active" : ""}`}
            onClick={() => handleClick(reaction.type)}
            whileTap={{ scale: 1.25 }}
            title={reaction.label}
            aria-label={reaction.label}
            aria-pressed={active}
            disabled={toggle.isPending && toggle.variables === reaction.type}
          >
            <span className="reaction-emoji">{reaction.emoji}</span>
            <span className="reaction-count">{data?.[reaction.type] ?? 0}</span>
          </motion.button>
        );
      })}
    </div>
  );
}
