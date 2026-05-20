import { getAuthUserId } from "@convex-dev/auth/server";
import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// Toggle follow
export const toggleFollow = mutation({
  args: { targetUserId: v.id("users") },
  returns: v.boolean(),
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    if (userId === args.targetUserId) throw new Error("Cannot follow yourself");

    const existing = await ctx.db
      .query("follows")
      .withIndex("by_follower_following", (q) =>
        q.eq("followerId", userId).eq("followingId", args.targetUserId),
      )
      .unique();

    const myProfile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .unique();
    const targetProfile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", args.targetUserId))
      .unique();

    if (existing) {
      await ctx.db.delete(existing._id);
      if (myProfile) {
        await ctx.db.patch(myProfile._id, {
          followingCount: Math.max(0, myProfile.followingCount - 1),
        });
      }
      if (targetProfile) {
        await ctx.db.patch(targetProfile._id, {
          followersCount: Math.max(0, targetProfile.followersCount - 1),
        });
      }
      return false;
    }

    await ctx.db.insert("follows", {
      followerId: userId,
      followingId: args.targetUserId,
    });

    if (myProfile) {
      await ctx.db.patch(myProfile._id, {
        followingCount: myProfile.followingCount + 1,
      });
    }
    if (targetProfile) {
      await ctx.db.patch(targetProfile._id, {
        followersCount: targetProfile.followersCount + 1,
      });
    }

    return true;
  },
});

// Check if following
export const isFollowing = query({
  args: { targetUserId: v.id("users") },
  returns: v.boolean(),
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return false;

    const existing = await ctx.db
      .query("follows")
      .withIndex("by_follower_following", (q) =>
        q.eq("followerId", userId).eq("followingId", args.targetUserId),
      )
      .unique();

    return !!existing;
  },
});

// Get followers of a user
export const getFollowers = query({
  args: { userId: v.id("users") },
  returns: v.array(
    v.object({
      _id: v.id("profiles"),
      userId: v.id("users"),
      displayName: v.string(),
      username: v.string(),
      avatarUrl: v.optional(v.string()),
      bio: v.optional(v.string()),
    }),
  ),
  handler: async (ctx, args) => {
    const follows = await ctx.db
      .query("follows")
      .withIndex("by_followingId", (q) => q.eq("followingId", args.userId))
      .collect();

    const profiles = [];
    for (const follow of follows) {
      const profile = await ctx.db
        .query("profiles")
        .withIndex("by_userId", (q) => q.eq("userId", follow.followerId))
        .unique();
      if (profile) {
        profiles.push({
          _id: profile._id,
          userId: profile.userId,
          displayName: profile.displayName,
          username: profile.username,
          avatarUrl: profile.avatarUrl,
          bio: profile.bio,
        });
      }
    }
    return profiles;
  },
});

// Get following of a user
export const getFollowing = query({
  args: { userId: v.id("users") },
  returns: v.array(
    v.object({
      _id: v.id("profiles"),
      userId: v.id("users"),
      displayName: v.string(),
      username: v.string(),
      avatarUrl: v.optional(v.string()),
      bio: v.optional(v.string()),
    }),
  ),
  handler: async (ctx, args) => {
    const follows = await ctx.db
      .query("follows")
      .withIndex("by_followerId", (q) => q.eq("followerId", args.userId))
      .collect();

    const profiles = [];
    for (const follow of follows) {
      const profile = await ctx.db
        .query("profiles")
        .withIndex("by_userId", (q) => q.eq("userId", follow.followingId))
        .unique();
      if (profile) {
        profiles.push({
          _id: profile._id,
          userId: profile.userId,
          displayName: profile.displayName,
          username: profile.username,
          avatarUrl: profile.avatarUrl,
          bio: profile.bio,
        });
      }
    }
    return profiles;
  },
});
