import { useMutation, useQuery } from "convex/react";
import { ArrowLeft, Loader2, Send, Trash2 } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import { PostCard } from "@/components/PostCard";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Empty } from "@/components/ui/empty";
import { toast } from "sonner";

function timeAgo(timestamp: number): string {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(timestamp).toLocaleDateString();
}

export function PostPage() {
  const { postId } = useParams<{ postId: string }>();
  const navigate = useNavigate();
  const post = useQuery(
    api.posts.getById,
    postId ? { postId: postId as Id<"posts"> } : "skip",
  );
  const comments = useQuery(
    api.comments.getByPost,
    postId ? { postId: postId as Id<"posts"> } : "skip",
  );
  const profile = useQuery(api.profiles.getMyProfile);
  const createComment = useMutation(api.comments.create);
  const removeComment = useMutation(api.comments.remove);
  const [commentText, setCommentText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmitComment = async () => {
    if (!commentText.trim() || !postId) return;
    setIsSubmitting(true);
    try {
      await createComment({
        postId: postId as Id<"posts">,
        content: commentText.trim(),
      });
      setCommentText("");
    } catch {
      toast.error("Failed to post comment");
    }
    setIsSubmitting(false);
  };

  const handleDeleteComment = async (commentId: Id<"comments">) => {
    try {
      await removeComment({ commentId });
      toast.success("Comment deleted");
    } catch {
      toast.error("Failed to delete comment");
    }
  };

  if (post === undefined) {
    return (
      <div className="max-w-2xl mx-auto flex items-center justify-center py-20">
        <Loader2 className="size-6 animate-spin text-primary" />
      </div>
    );
  }

  if (post === null) {
    return (
      <div className="max-w-2xl mx-auto py-20 px-4">
        <Empty title="Post not found" description="This post may have been deleted." />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="sticky top-14 z-30 bg-background/80 backdrop-blur-xl border-b px-4 py-3 flex items-center gap-3">
        <Button
          variant="ghost"
          size="sm"
          className="size-8 p-0"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft className="size-4" />
        </Button>
        <h1 className="text-lg font-bold">Post</h1>
      </div>

      {/* Post */}
      <PostCard
        post={post}
        currentUserId={profile?.userId}
        onDelete={() => navigate("/feed")}
      />

      {/* Comment Input */}
      <div className="border-b px-4 py-3">
        <div className="flex gap-3">
          <Avatar className="size-8 shrink-0">
            <AvatarImage src={profile?.avatarUrl} />
            <AvatarFallback className="bg-primary/10 text-primary font-semibold text-xs">
              {profile?.displayName?.[0]?.toUpperCase() || "U"}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 flex gap-2">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmitComment();
                }
              }}
              placeholder="Post your reply..."
              className="flex-1 bg-transparent text-sm placeholder:text-muted-foreground focus:outline-none"
              maxLength={500}
            />
            <Button
              size="sm"
              disabled={!commentText.trim() || isSubmitting}
              onClick={handleSubmitComment}
              className="rounded-full px-3 gap-1"
            >
              {isSubmitting ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Send className="size-3.5" />
              )}
              Reply
            </Button>
          </div>
        </div>
      </div>

      {/* Comments */}
      {comments === undefined ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="size-5 animate-spin text-primary" />
        </div>
      ) : comments.length === 0 ? (
        <div className="py-12 px-4 text-center text-sm text-muted-foreground">
          No replies yet. Be the first to reply!
        </div>
      ) : (
        <div>
          {comments.map((comment) => (
            <div
              key={comment._id}
              className="flex gap-3 px-4 py-3 border-b last:border-b-0 hover:bg-muted/20 transition-colors"
            >
              <Link to={`/profile/${comment.author.username}`} className="shrink-0">
                <Avatar className="size-8">
                  <AvatarImage src={comment.author.avatarUrl} />
                  <AvatarFallback className="bg-primary/10 text-primary font-semibold text-xs">
                    {comment.author.displayName[0]?.toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </Link>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <Link
                    to={`/profile/${comment.author.username}`}
                    className="font-semibold text-sm hover:underline truncate"
                  >
                    {comment.author.displayName}
                  </Link>
                  <span className="text-muted-foreground text-xs truncate">
                    @{comment.author.username}
                  </span>
                  <span className="text-muted-foreground text-xs">·</span>
                  <span className="text-muted-foreground text-xs shrink-0">
                    {timeAgo(comment._creationTime)}
                  </span>
                  {profile?.userId === comment.authorId && (
                    <button
                      type="button"
                      onClick={() => handleDeleteComment(comment._id)}
                      className="ml-auto text-muted-foreground hover:text-destructive transition-colors"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  )}
                </div>
                <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
                  {comment.content}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="h-16 md:hidden" />
    </div>
  );
}
