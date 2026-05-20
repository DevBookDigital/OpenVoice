import { getAuthUserId } from "@convex-dev/auth/server";
import { mutation, query } from "./_generated/server";
import type { QueryCtx } from "./_generated/server";
import type { Doc, Id } from "./_generated/dataModel";
import { v } from "convex/values";

const postWithAuthorValidator = v.object({
  _id: v.id("posts"),
  _creationTime: v.number(),
  authorId: v.id("users"),
  content: v.string(),
  imageUrls: v.array(v.string()),
  likesCount: v.number(),
  commentsCount: v.number(),
  repostsCount: v.number(),
  isLiked: v.boolean(),
  isBookmarked: v.boolean(),
  author: v.object({
    displayName: v.string(),
    username: v.string(),
    avatarUrl: v.optional(v.string()),
  }),
});

// Helper to enrich posts with author info and like status
async function enrichPost(
  ctx: QueryCtx,
  post: Doc<"posts">,
  currentUserId: Id<"users"> | null,
) {
  const profile = await ctx.db
    .query("profiles")
    .withIndex("by_userId", (q) => q.eq("userId", post.authorId))
    .unique();

  const isLiked = currentUserId
    ? !!(await ctx.db
        .query("likes")
        .withIndex("by_postId_userId", (q) =>
          q.eq("postId", post._id).eq("userId", currentUserId),
        )
        .unique())
    : false;

  const isBookmarked = currentUserId
    ? !!(await ctx.db
        .query("bookmarks")
        .withIndex("by_userId_postId", (q) =>
          q.eq("userId", currentUserId).eq("postId", post._id),
        )
        .unique())
    : false;

  // Get image URLs from storage
  const imageUrls: string[] = [];
  if (post.imageIds) {
    for (const storageId of post.imageIds) {
      const url = await ctx.storage.getUrl(storageId);
      if (url) imageUrls.push(url);
    }
  }

  return {
    _id: post._id,
    _creationTime: post._creationTime,
    authorId: post.authorId,
    content: post.content,
    imageUrls,
    likesCount: post.likesCount,
    commentsCount: post.commentsCount,
    repostsCount: post.repostsCount,
    isLiked,
    isBookmarked,
    author: {
      displayName: profile?.displayName || "Unknown",
      username: profile?.username || "unknown",
      avatarUrl: profile?.avatarUrl,
    },
  };
}

// Create a post
export const create = mutation({
  args: {
    content: v.string(),
    imageIds: v.optional(v.array(v.id("_storage"))),
  },
  returns: v.id("posts"),
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    if (!args.content.trim() && (!args.imageIds || args.imageIds.length === 0)) {
      throw new Error("Post must have content or images");
    }

    const postId = await ctx.db.insert("posts", {
      authorId: userId,
      content: args.content.trim(),
      imageIds: args.imageIds,
      likesCount: 0,
      commentsCount: 0,
      repostsCount: 0,
    });

    // Increment post count
    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .unique();
    if (profile) {
      await ctx.db.patch(profile._id, {
        postsCount: profile.postsCount + 1,
      });
    }

    return postId;
  },
});

// Get feed (posts from followed users + own posts)
export const getFeed = query({
  args: { limit: v.optional(v.number()) },
  returns: v.array(postWithAuthorValidator),
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    const limit = args.limit || 50;

    if (!userId) {
      // Public feed: latest posts
      const posts = await ctx.db.query("posts").order("desc").take(limit);
      const enriched = [];
      for (const post of posts) {
        enriched.push(await enrichPost(ctx, post, null));
      }
      return enriched;
    }

    // Get followed user IDs
    const followRecords = await ctx.db
      .query("follows")
      .withIndex("by_followerId", (q) => q.eq("followerId", userId))
      .collect();
    const followedIds = new Set(followRecords.map((f) => f.followingId));
    followedIds.add(userId); // Include own posts

    // Get recent posts and filter
    const allPosts = await ctx.db.query("posts").order("desc").take(200);
    const feedPosts = allPosts
      .filter((p) => followedIds.has(p.authorId))
      .slice(0, limit);

    const enriched = [];
    for (const post of feedPosts) {
      enriched.push(await enrichPost(ctx, post, userId));
    }
    return enriched;
  },
});

// Get explore feed (all posts, most recent)
export const getExploreFeed = query({
  args: { limit: v.optional(v.number()) },
  returns: v.array(postWithAuthorValidator),
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    const limit = args.limit || 50;

    const posts = await ctx.db.query("posts").order("desc").take(limit);
    const enriched = [];
    for (const post of posts) {
      enriched.push(await enrichPost(ctx, post, userId));
    }
    return enriched;
  },
});

// Get posts by a specific user
export const getByUser = query({
  args: { userId: v.id("users"), limit: v.optional(v.number()) },
  returns: v.array(postWithAuthorValidator),
  handler: async (ctx, args) => {
    const currentUserId = await getAuthUserId(ctx);
    const limit = args.limit || 50;

    const posts = await ctx.db
      .query("posts")
      .withIndex("by_authorId", (q) => q.eq("authorId", args.userId))
      .order("desc")
      .take(limit);

    const enriched = [];
    for (const post of posts) {
      enriched.push(await enrichPost(ctx, post, currentUserId));
    }
    return enriched;
  },
});

// Get single post
export const getById = query({
  args: { postId: v.id("posts") },
  returns: v.union(postWithAuthorValidator, v.null()),
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    const post = await ctx.db.get(args.postId);
    if (!post) return null;
    return await enrichPost(ctx, post, userId);
  },
});

// Delete a post
export const remove = mutation({
  args: { postId: v.id("posts") },
  returns: v.null(),
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const post = await ctx.db.get(args.postId);
    if (!post) throw new Error("Post not found");
    if (post.authorId !== userId) throw new Error("Not authorized");

    // Delete associated likes
    const likes = await ctx.db
      .query("likes")
      .withIndex("by_postId", (q) => q.eq("postId", args.postId))
      .collect();
    for (const like of likes) {
      await ctx.db.delete(like._id);
    }

    // Delete associated comments
    const comments = await ctx.db
      .query("comments")
      .withIndex("by_postId", (q) => q.eq("postId", args.postId))
      .collect();
    for (const comment of comments) {
      await ctx.db.delete(comment._id);
    }

    // Delete associated bookmarks
    const allBookmarks = await ctx.db
      .query("bookmarks")
      .withIndex("by_userId_postId", (q) => q.eq("userId", userId).eq("postId", args.postId))
      .collect();
    for (const bookmark of allBookmarks) {
      await ctx.db.delete(bookmark._id);
    }

    await ctx.db.delete(args.postId);

    // Decrement post count
    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .unique();
    if (profile) {
      await ctx.db.patch(profile._id, {
        postsCount: Math.max(0, profile.postsCount - 1),
      });
    }

    return null;
  },
});

// Toggle like on a post
export const toggleLike = mutation({
  args: { postId: v.id("posts") },
  returns: v.boolean(),
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const post = await ctx.db.get(args.postId);
    if (!post) throw new Error("Post not found");

    const existingLike = await ctx.db
      .query("likes")
      .withIndex("by_postId_userId", (q) =>
        q.eq("postId", args.postId).eq("userId", userId),
      )
      .unique();

    if (existingLike) {
      await ctx.db.delete(existingLike._id);
      await ctx.db.patch(args.postId, {
        likesCount: Math.max(0, post.likesCount - 1),
      });
      return false;
    }

    await ctx.db.insert("likes", {
      postId: args.postId,
      userId,
    });
    await ctx.db.patch(args.postId, {
      likesCount: post.likesCount + 1,
    });
    return true;
  },
});

// Toggle bookmark on a post
export const toggleBookmark = mutation({
  args: { postId: v.id("posts") },
  returns: v.boolean(),
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const existing = await ctx.db
      .query("bookmarks")
      .withIndex("by_userId_postId", (q) =>
        q.eq("userId", userId).eq("postId", args.postId),
      )
      .unique();

    if (existing) {
      await ctx.db.delete(existing._id);
      return false;
    }

    await ctx.db.insert("bookmarks", {
      userId,
      postId: args.postId,
    });
    return true;
  },
});

// Get bookmarked posts
export const getBookmarked = query({
  args: {},
  returns: v.array(postWithAuthorValidator),
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const bookmarks = await ctx.db
      .query("bookmarks")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .order("desc")
      .collect();

    const enriched = [];
    for (const bookmark of bookmarks) {
      const post = await ctx.db.get(bookmark.postId);
      if (post) {
        enriched.push(await enrichPost(ctx, post, userId));
      }
    }
    return enriched;
  },
});

// Generate upload URL for images
export const generateUploadUrl = mutation({
  args: {},
  returns: v.string(),
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    return await ctx.storage.generateUploadUrl();
  },
});
