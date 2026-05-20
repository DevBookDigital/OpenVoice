import { useMutation, useQuery } from "convex/react";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";
import { api } from "../../convex/_generated/api";
import { CreatePost } from "@/components/CreatePost";
import { PostCard } from "@/components/PostCard";
import { Empty } from "@/components/ui/empty";

export function FeedPage() {
  const feed = useQuery(api.posts.getFeed, { limit: 50 });
  const profile = useQuery(api.profiles.getMyProfile);
  const ensureProfile = useMutation(api.profiles.ensureProfile);

  // Auto-create profile if it doesn't exist
  useEffect(() => {
    if (profile === null) {
      ensureProfile().catch(console.error);
    }
  }, [profile, ensureProfile]);

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="sticky top-14 z-30 bg-background/80 backdrop-blur-xl border-b px-4 py-3">
        <h1 className="text-lg font-bold">Home</h1>
      </div>

      {/* Create Post */}
      <CreatePost />

      {/* Feed */}
      {feed === undefined ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="size-6 animate-spin text-primary" />
        </div>
      ) : feed.length === 0 ? (
        <div className="py-20 px-4">
          <Empty
            title="Your feed is empty"
            description="Follow people or create your first post to get started!"
          />
        </div>
      ) : (
        <div>
          {feed.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              currentUserId={profile?.userId}
            />
          ))}
        </div>
      )}

      {/* Bottom spacer for mobile nav */}
      <div className="h-16 md:hidden" />
    </div>
  );
}
