import { useMutation } from "convex/react";
import {
  Bookmark,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Share2,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { toast } from "sonner";

interface PostCardProps {
  post: {
    _id: Id<"posts">;
    _creationTime: number;
    authorId: Id<"users">;
    content: string;
    imageUrls: string[];
    likesCount: number;
    commentsCount: number;
    repostsCount: number;
    isLiked: boolean;
    isBookmarked: boolean;
    author: {
      displayName: string;
      username: string;
      avatarUrl?: string;
    };
  };
  currentUserId?: string | null;
  onDelete?: () => void;
}

function timeAgo(timestamp: number): string {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d`;
  const months = Math.floor(days / 30);
  return `${months}mo`;
}

export function PostCard({ post, currentUserId, onDelete }: PostCardProps) {
  const toggleLike = useMutation(api.posts.toggleLike);
  const toggleBookmark = useMutation(api.posts.toggleBookmark);
  const removePost = useMutation(api.posts.remove);
  const [isLiking, setIsLiking] = useState(false);

  const isOwn = currentUserId === post.authorId;

  const handleLike = async () => {
    if (isLiking) return;
    setIsLiking(true);
    try {
      await toggleLike({ postId: post._id });
    } catch {
      toast.error("Failed to like post");
    }
    setIsLiking(false);
  };

  const handleBookmark = async () => {
    try {
      const saved = await toggleBookmark({ postId: post._id });
      toast.success(saved ? "Post saved" : "Post unsaved");
    } catch {
      toast.error("Failed to save post");
    }
  };

  const handleDelete = async () => {
    try {
      await removePost({ postId: post._id });
      toast.success("Post deleted");
      onDelete?.();
    } catch {
      toast.error("Failed to delete post");
    }
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}/post/${post._id}`,
      );
      toast.success("Link copied!");
    } catch {
      toast.error("Failed to copy link");
    }
  };

  return (
    <article className="border-b last:border-b-0 px-4 py-4 hover:bg-muted/30 transition-colors">
      <div className="flex gap-3">
        {/* Avatar */}
        <Link
          to={`/profile/${post.author.username}`}
          className="shrink-0"
        >
          <Avatar className="size-10">
            <AvatarImage src={post.author.avatarUrl} />
            <AvatarFallback className="bg-primary/10 text-primary font-semibold text-sm">
              {post.author.displayName[0]?.toUpperCase()}
            </AvatarFallback>
          </Avatar>
        </Link>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex items-center gap-2 mb-1">
            <Link
              to={`/profile/${post.author.username}`}
              className="font-semibold text-sm hover:underline truncate"
            >
              {post.author.displayName}
            </Link>
            <Link
              to={`/profile/${post.author.username}`}
              className="text-muted-foreground text-sm truncate"
            >
              @{post.author.username}
            </Link>
            <span className="text-muted-foreground text-sm">·</span>
            <Link
              to={`/post/${post._id}`}
              className="text-muted-foreground text-sm hover:underline shrink-0"
            >
              {timeAgo(post._creationTime)}
            </Link>

            {/* More menu */}
            <div className="ml-auto">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="size-8 p-0 text-muted-foreground hover:text-foreground"
                  >
                    <MoreHorizontal className="size-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={handleShare}>
                    <Share2 className="size-4 mr-2" />
                    Copy link
                  </DropdownMenuItem>
                  {isOwn && (
                    <DropdownMenuItem
                      onClick={handleDelete}
                      className="text-destructive focus:text-destructive"
                    >
                      <Trash2 className="size-4 mr-2" />
                      Delete post
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          {/* Post text */}
          <p className="text-sm leading-relaxed whitespace-pre-wrap break-words mb-2">
            {post.content}
          </p>

          {/* Images */}
          {post.imageUrls.length > 0 && (
            <div
              className={`grid gap-1 rounded-xl overflow-hidden mb-3 ${
                post.imageUrls.length === 1
                  ? "grid-cols-1"
                  : post.imageUrls.length === 2
                    ? "grid-cols-2"
                    : "grid-cols-2"
              }`}
            >
              {post.imageUrls.map((url, i) => (
                <img
                  key={`img-${i}`}
                  src={url}
                  alt=""
                  className={`w-full object-cover ${
                    post.imageUrls.length === 1 ? "max-h-96" : "h-48"
                  } ${
                    post.imageUrls.length === 3 && i === 0
                      ? "row-span-2 h-full"
                      : ""
                  }`}
                />
              ))}
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-6 -ml-2">
            <Link
              to={`/post/${post._id}`}
              className="flex items-center gap-1.5 text-muted-foreground hover:text-info transition-colors group"
            >
              <div className="p-1.5 rounded-full group-hover:bg-info/10 transition-colors">
                <MessageCircle className="size-4" />
              </div>
              {post.commentsCount > 0 && (
                <span className="text-xs">{post.commentsCount}</span>
              )}
            </Link>

            <button
              type="button"
              onClick={handleLike}
              className={`flex items-center gap-1.5 transition-colors group ${
                post.isLiked
                  ? "text-chart-4"
                  : "text-muted-foreground hover:text-chart-4"
              }`}
            >
              <div className="p-1.5 rounded-full group-hover:bg-chart-4/10 transition-colors">
                <Heart
                  className={`size-4 ${post.isLiked ? "fill-current" : ""}`}
                />
              </div>
              {post.likesCount > 0 && (
                <span className="text-xs">{post.likesCount}</span>
              )}
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="flex items-center gap-1.5 text-muted-foreground hover:text-success transition-colors group"
            >
              <div className="p-1.5 rounded-full group-hover:bg-success/10 transition-colors">
                <Share2 className="size-4" />
              </div>
            </button>

            <button
              type="button"
              onClick={handleBookmark}
              className={`flex items-center gap-1.5 transition-colors group ml-auto ${
                post.isBookmarked
                  ? "text-primary"
                  : "text-muted-foreground hover:text-primary"
              }`}
            >
              <div className="p-1.5 rounded-full group-hover:bg-primary/10 transition-colors">
                <Bookmark
                  className={`size-4 ${post.isBookmarked ? "fill-current" : ""}`}
                />
              </div>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
