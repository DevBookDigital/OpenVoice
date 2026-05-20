import { useQuery } from "convex/react";
import { Compass, Loader2, TrendingUp, UserPlus } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../../convex/_generated/api";
import { PostCard } from "@/components/PostCard";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Empty } from "@/components/ui/empty";

export function ExplorePage() {
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get("q") || "";

  const exploreFeed = useQuery(api.posts.getExploreFeed, { limit: 50 });
  const suggestedProfiles = useQuery(api.profiles.listSuggested);
  const searchResults = useQuery(
    api.profiles.search,
    searchQuery ? { query: searchQuery } : "skip",
  );
  const profile = useQuery(api.profiles.getMyProfile);

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="sticky top-14 z-30 bg-background/80 backdrop-blur-xl border-b px-4 py-3">
        <h1 className="text-lg font-bold flex items-center gap-2">
          <Compass className="size-5 text-primary" />
          Explore
        </h1>
      </div>

      {/* Search Results */}
      {searchQuery && (
        <div className="border-b">
          <div className="px-4 py-3">
            <h2 className="text-sm font-semibold text-muted-foreground">
              Results for "{searchQuery}"
            </h2>
          </div>
          {searchResults === undefined ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="size-5 animate-spin text-primary" />
            </div>
          ) : searchResults.length === 0 ? (
            <div className="px-4 py-6 text-center text-sm text-muted-foreground">
              No people found matching "{searchQuery}"
            </div>
          ) : (
            <div>
              {searchResults.map((user) => (
                <Link
                  key={user._id}
                  to={`/profile/${user.username}`}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-muted/30 transition-colors"
                >
                  <Avatar className="size-10">
                    <AvatarImage src={user.avatarUrl} />
                    <AvatarFallback className="bg-primary/10 text-primary font-semibold text-sm">
                      {user.displayName[0]?.toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm truncate">
                      {user.displayName}
                    </p>
                    <p className="text-muted-foreground text-sm truncate">
                      @{user.username}
                    </p>
                  </div>
                  <Button variant="outline" size="sm" className="rounded-full shrink-0">
                    View
                  </Button>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Suggested People */}
      {!searchQuery && suggestedProfiles && suggestedProfiles.length > 0 && (
        <div className="border-b">
          <div className="px-4 py-3 flex items-center gap-2">
            <UserPlus className="size-4 text-primary" />
            <h2 className="text-sm font-semibold">People to follow</h2>
          </div>
          <div className="overflow-x-auto pb-4">
            <div className="flex gap-3 px-4">
              {suggestedProfiles.slice(0, 6).map((user) => (
                <Link
                  key={user._id}
                  to={`/profile/${user.username}`}
                  className="flex flex-col items-center gap-2 p-4 rounded-xl border bg-card hover:bg-muted/30 transition-colors min-w-[140px]"
                >
                  <Avatar className="size-14">
                    <AvatarImage src={user.avatarUrl} />
                    <AvatarFallback className="bg-primary/10 text-primary font-semibold text-lg">
                      {user.displayName[0]?.toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="text-center">
                    <p className="font-semibold text-sm truncate max-w-[120px]">
                      {user.displayName}
                    </p>
                    <p className="text-muted-foreground text-xs truncate max-w-[120px]">
                      @{user.username}
                    </p>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {user.followersCount} followers
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Trending / All Posts */}
      <div>
        <div className="px-4 py-3 flex items-center gap-2 border-b">
          <TrendingUp className="size-4 text-chart-2" />
          <h2 className="text-sm font-semibold">Recent Posts</h2>
        </div>

        {exploreFeed === undefined ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="size-6 animate-spin text-primary" />
          </div>
        ) : exploreFeed.length === 0 ? (
          <div className="py-20 px-4">
            <Empty
              title="No posts yet"
              description="Be the first to post something!"
            />
          </div>
        ) : (
          <div>
            {exploreFeed.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                currentUserId={profile?.userId}
              />
            ))}
          </div>
        )}
      </div>

      <div className="h-16 md:hidden" />
    </div>
  );
}
