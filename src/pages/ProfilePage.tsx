import { useMutation, useQuery } from "convex/react";
import { CalendarDays, LinkIcon, Loader2, MapPin } from "lucide-react";
import { useParams } from "react-router-dom";
import { api } from "../../convex/_generated/api";
import { PostCard } from "@/components/PostCard";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Empty } from "@/components/ui/empty";
import { toast } from "sonner";

export function ProfilePage() {
  const { username } = useParams<{ username: string }>();
  const profileData = useQuery(
    api.profiles.getByUsername,
    username ? { username } : "skip",
  );
  const myProfile = useQuery(api.profiles.getMyProfile);
  const isFollowing = useQuery(
    api.follows.isFollowing,
    profileData ? { targetUserId: profileData.userId } : "skip",
  );
  const posts = useQuery(
    api.posts.getByUser,
    profileData ? { userId: profileData.userId } : "skip",
  );
  const toggleFollow = useMutation(api.follows.toggleFollow);

  const isOwnProfile = myProfile?.userId === profileData?.userId;

  const handleFollow = async () => {
    if (!profileData) return;
    try {
      await toggleFollow({ targetUserId: profileData.userId });
    } catch {
      toast.error("Failed to follow/unfollow");
    }
  };

  if (profileData === undefined) {
    return (
      <div className="max-w-2xl mx-auto flex items-center justify-center py-20">
        <Loader2 className="size-6 animate-spin text-primary" />
      </div>
    );
  }

  if (profileData === null) {
    return (
      <div className="max-w-2xl mx-auto py-20 px-4">
        <Empty title="User not found" description="This profile doesn't exist." />
      </div>
    );
  }

  const joinDate = new Date(profileData._creationTime).toLocaleDateString(
    "en-US",
    { month: "long", year: "numeric" },
  );

  return (
    <div className="max-w-2xl mx-auto">
      {/* Cover */}
      <div className="h-32 sm:h-44 bg-gradient-to-r from-primary/30 via-chart-1/20 to-chart-4/30 relative">
        {profileData.coverUrl && (
          <img
            src={profileData.coverUrl}
            alt=""
            className="w-full h-full object-cover"
          />
        )}
      </div>

      {/* Profile Info */}
      <div className="px-4 pb-4 border-b">
        <div className="flex items-end justify-between -mt-12 sm:-mt-16 mb-3">
          <Avatar className="size-24 sm:size-32 border-4 border-background">
            <AvatarImage src={profileData.avatarUrl} />
            <AvatarFallback className="bg-primary/10 text-primary font-bold text-3xl">
              {profileData.displayName[0]?.toUpperCase()}
            </AvatarFallback>
          </Avatar>

          {!isOwnProfile && (
            <Button
              variant={isFollowing ? "outline" : "default"}
              className="rounded-full px-6"
              onClick={handleFollow}
            >
              {isFollowing ? "Following" : "Follow"}
            </Button>
          )}
        </div>

        <div className="space-y-2">
          <div>
            <h1 className="text-xl font-bold">{profileData.displayName}</h1>
            <p className="text-muted-foreground text-sm">
              @{profileData.username}
            </p>
          </div>

          {profileData.bio && (
            <p className="text-sm leading-relaxed">{profileData.bio}</p>
          )}

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
            {profileData.location && (
              <span className="flex items-center gap-1">
                <MapPin className="size-3.5" />
                {profileData.location}
              </span>
            )}
            {profileData.website && (
              <a
                href={
                  profileData.website.startsWith("http")
                    ? profileData.website
                    : `https://${profileData.website}`
                }
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-primary hover:underline"
              >
                <LinkIcon className="size-3.5" />
                {profileData.website.replace(/^https?:\/\//, "")}
              </a>
            )}
            <span className="flex items-center gap-1">
              <CalendarDays className="size-3.5" />
              Joined {joinDate}
            </span>
          </div>

          <div className="flex gap-4 text-sm">
            <span>
              <strong>{profileData.followingCount}</strong>{" "}
              <span className="text-muted-foreground">Following</span>
            </span>
            <span>
              <strong>{profileData.followersCount}</strong>{" "}
              <span className="text-muted-foreground">Followers</span>
            </span>
          </div>
        </div>
      </div>

      {/* Posts */}
      <div>
        <div className="px-4 py-3 border-b">
          <h2 className="text-sm font-semibold">
            Posts ({profileData.postsCount})
          </h2>
        </div>

        {posts === undefined ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="size-5 animate-spin text-primary" />
          </div>
        ) : posts.length === 0 ? (
          <div className="py-16 px-4">
            <Empty
              title="No posts yet"
              description={
                isOwnProfile
                  ? "Share your first thought with the world!"
                  : "This user hasn't posted anything yet."
              }
            />
          </div>
        ) : (
          <div>
            {posts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                currentUserId={myProfile?.userId}
              />
            ))}
          </div>
        )}
      </div>

      <div className="h-16 md:hidden" />
    </div>
  );
}
