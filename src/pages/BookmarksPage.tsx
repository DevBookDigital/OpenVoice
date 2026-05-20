import { useQuery } from "convex/react";
import { Bookmark, Loader2 } from "lucide-react";
import { api } from "../../convex/_generated/api";
import { PostCard } from "@/components/PostCard";
import { Empty } from "@/components/ui/empty";

export function BookmarksPage() {
  const bookmarks = useQuery(api.posts.getBookmarked);
  const profile = useQuery(api.profiles.getMyProfile);

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="sticky top-14 z-30 bg-background/80 backdrop-blur-xl border-b px-4 py-3">
        <h1 className="text-lg font-bold flex items-center gap-2">
          <Bookmark className="size-5 text-primary" />
          Saved Posts
        </h1>
      </div>

      {bookmarks === undefined ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="size-6 animate-spin text-primary" />
        </div>
      ) : bookmarks.length === 0 ? (
        <div className="py-20 px-4">
          <Empty
            icon={<Bookmark className="size-10 text-muted-foreground/50" />}
            title="No saved posts"
            description="Bookmark posts to save them for later."
          />
        </div>
      ) : (
        <div>
          {bookmarks.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              currentUserId={profile?.userId}
            />
          ))}
        </div>
      )}

      <div className="h-16 md:hidden" />
    </div>
  );
}
