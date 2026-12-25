"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import toast from "react-hot-toast";
import { FaTrash } from "react-icons/fa";
import { apiFetch, apiFetchAuthed } from "@/utils/api";
import { authClient } from "@/lib/auth-client";
import { getTimeAgo } from "@/utils/timeAgo";
import { optimizedImageUrl } from "@/utils/image";
import AppSelect from "@/components/shared/AppSelect";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import { Skeleton } from "@heroui/react";
import { useUrlListState } from "@/hooks/useUrlListState";

const LIMIT = 10;

const SORT_OPTIONS = [
  { value: "latest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
];

async function fetchComments({ queryKey, pageParam }) {
  const [, blogId, sort] = queryKey;
  const qs = new URLSearchParams({
    sort,
    page: String(pageParam),
    limit: String(LIMIT),
  });
  const res = await apiFetch(`/api/blogs/${blogId}/comments?${qs.toString()}`);
  if (!res.success) {
    throw new Error(res.message || "মন্তব্য লোড করা যায়নি।");
  }
  return res;
}

function CommentAvatar({ name, src }) {
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        className="comment-avatar"
        src={optimizedImageUrl(src, 128)}
        alt={name || ""}
        loading="lazy"
        decoding="async"
      />
    );
  }
  return (
    <span className="comment-avatar is-initial" aria-hidden="true">
      {(name || "?").trim().charAt(0)}
    </span>
  );
}

// URL-synced sort state requires a Suspense boundary (see hooks/useUrlListState.js).
export default function CommentSection(props) {
  return (
    <Suspense
      fallback={
        <div className="comment-list" aria-hidden="true">
          {[0, 1, 2].map((key) => (
            <div key={key} className="comment-item">
              <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
              <div className="comment-main" style={{ width: "100%" }}>
                <Skeleton className="h-3 w-32 rounded" />
                <Skeleton className="mt-2 h-3 w-full rounded" />
                <Skeleton className="mt-2 h-3 w-4/5 rounded" />
              </div>
            </div>
          ))}
        </div>
      }
    >
      <CommentSectionContent {...props} />
    </Suspense>
  );
}

function CommentSectionContent({ blogId }) {
  const queryClient = useQueryClient();
  const { data: session } = authClient.useSession();
  const currentUser = session?.user ?? null;

  // Sort lives in the URL (?sort=oldest) so a shared link shows the same order.
  // Pagination is infinite ("Show more"), so there is no discrete page to sync.
  const { values, set } = useUrlListState({ sort: "latest" });
  const { sort } = values;
  const [content, setContent] = useState("");

  const queryKey = ["comments", blogId, sort];

  const {
    data,
    isPending,
    isError,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey,
    queryFn: fetchComments,
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.pagination.page < lastPage.pagination.totalPages
        ? lastPage.pagination.page + 1
        : undefined,
  });

  const comments = data?.pages.flatMap((page) => page.data) ?? [];
  const total = data?.pages[0]?.pagination.total ?? 0;

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["comments", blogId] });
    queryClient.invalidateQueries({ queryKey: ["blog", blogId] });
  };

  const createComment = useMutation({
    mutationFn: (text) =>
      apiFetchAuthed(`/api/blogs/${blogId}/comments`, {
        method: "POST",
        body: JSON.stringify({ content: text }),
      }),
    onMutate: async (text) => {
      // Optimistic prepend only makes sense for newest-first ordering.
      if (sort !== "latest") return {};
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData(queryKey);
      const optimisticId = `optimistic-${Date.now()}`;
      const optimistic = {
        _id: optimisticId,
        author: {
          userId: currentUser?.id,
          name: currentUser?.name ?? "You",
          avatar: currentUser?.avatar ?? currentUser?.image ?? "",
        },
        content: text,
        createdAt: new Date().toISOString(),
        __optimistic: true,
      };
      queryClient.setQueryData(queryKey, (old) => {
        if (!old) return old;
        const [first, ...rest] = old.pages;
        return {
          ...old,
          pages: [
            {
              ...first,
              data: [optimistic, ...first.data],
              pagination: {
                ...first.pagination,
                total: first.pagination.total + 1,
              },
            },
            ...rest,
          ],
        };
      });
      return { previous, optimisticId };
    },
    onSuccess: (res, _text, context) => {
      if (!res?.data || !context?.optimisticId) return;
      queryClient.setQueryData(queryKey, (old) => {
        if (!old) return old;
        const [first, ...rest] = old.pages;
        return {
          ...old,
          pages: [
            {
              ...first,
              data: first.data.map((comment) =>
                comment._id === context.optimisticId ? res.data : comment
              ),
            },
            ...rest,
          ],
        };
      });
    },
    onError: (err, _text, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKey, context.previous);
      }
      toast.error(err?.message || "মন্তব্য পোস্ট করা যায়নি।");
    },
    onSettled: refresh,
  });

  const deleteComment = useMutation({
    mutationFn: (id) => apiFetchAuthed(`/api/comments/${id}`, { method: "DELETE" }),
    onSuccess: () => toast.success("মন্তব্য মুছে ফেলা হয়েছে।"),
    onError: (err) => toast.error(err?.message || "মুছে ফেলা যায়নি।"),
    onSettled: refresh,
  });

  const onSubmit = (event) => {
    event.preventDefault();
    const text = content.trim();
    if (!text || createComment.isPending) return;
    createComment.mutate(text, { onSuccess: () => setContent("") });
  };

  const [commentToDelete, setCommentToDelete] = useState(null);

  const confirmDelete = (comment) => setCommentToDelete(comment);

  const handleDelete = () => {
    if (!commentToDelete) return;
    deleteComment.mutate(commentToDelete._id, {
      onSettled: () => setCommentToDelete(null),
    });
  };

  return (
    <section className="comment-section">
      <div className="comment-head">
        <h2>
          Comments
          {total > 0 && <span className="comment-total">({total})</span>}
        </h2>
        <AppSelect
          className="comment-sort"
          ariaLabel="Sort comments"
          value={sort}
          onChange={(key) => set({ sort: key })}
          items={SORT_OPTIONS}
        />
      </div>

      {currentUser ? (
        <form className="comment-form" onSubmit={onSubmit}>
          <CommentAvatar
            name={currentUser.name}
            src={currentUser.avatar ?? currentUser.image}
          />
          <div className="comment-form-body">
            <textarea
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder="Write a comment..."
              rows={2}
              maxLength={1000}
              aria-label="Write a comment"
            />
            <div className="comment-form-actions">
              <button
                type="submit"
                className={`solid-action${createComment.isPending ? " is-pending" : ""}`}
                disabled={createComment.isPending || !content.trim()}
              >
                {createComment.isPending ? "Posting..." : "Comment"}
              </button>
            </div>
          </div>
        </form>
      ) : (
        <p className="comment-login-hint">
          <Link href="/auth/login">Log in</Link> to comment.
        </p>
      )}

      {isPending ? (
        <div className="comment-list" aria-hidden="true">
          {[0, 1, 2].map((key) => (
            <div key={key} className="comment-item">
              <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
              <div className="comment-main" style={{ width: "100%" }}>
                <Skeleton className="h-3 w-32 rounded" />
                <Skeleton className="mt-2 h-3 w-full rounded" />
                <Skeleton className="mt-2 h-3 w-4/5 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : isError ? (
        <p className="comment-error">
          {error?.message || "মন্তব্য লোড করা যায়নি।"}
        </p>
      ) : comments.length === 0 ? (
        <p className="comment-empty">No comments yet. Be the first to comment!</p>
      ) : (
        <ul className="comment-list">
          {comments.map((comment) => {
            const own =
              currentUser &&
              String(comment.author.userId) === String(currentUser.id);
            return (
              <li
                key={comment._id}
                className={`comment-item${comment.__optimistic ? " is-optimistic" : ""}`}
              >
                <CommentAvatar
                  name={comment.author.name}
                  src={comment.author.avatar}
                />
                <div className="comment-main">
                  <div className="comment-meta">
                    <strong>{comment.author.name}</strong>
                    <span>{getTimeAgo(comment.createdAt, "en")}</span>
                    {own && !comment.__optimistic && (
                      <button
                        type="button"
                        className="comment-delete"
                        title="Delete"
                        aria-label="Delete"
                        disabled={
                          deleteComment.isPending &&
                          deleteComment.variables === comment._id
                        }
                        onClick={() => confirmDelete(comment)}
                      >
                        <FaTrash />
                      </button>
                    )}
                  </div>
                  <p className="comment-body">{comment.content}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {hasNextPage && (
        <div className="comment-more">
          <button
            type="button"
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
          >
            {isFetchingNextPage ? "Loading..." : "Show more comments"}
          </button>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(commentToDelete)}
        onOpenChange={(open) => {
          if (!open) setCommentToDelete(null);
        }}
        status="danger"
        title="Delete this comment?"
        description="This will permanently remove the comment from this blog post. This action cannot be undone."
        confirmLabel="Delete comment"
        pendingLabel="Deleting…"
        isPending={deleteComment.isPending}
        onConfirm={handleDelete}
      />
    </section>
  );
}
