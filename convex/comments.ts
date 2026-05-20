import { getAuthUserId } from "@convex-dev/auth/server";
import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

const commentWithAuthorValidator = v.object({
  _id: v.id("comments"),
  _creationTime: v.number(),
  postId: v.id("posts"),
  authorId: v.id("users"),
  content: v.string(),
  likesCount: v.number(),
  author: v.object({
    displayName: v.string(),
    username: v.string(),
    avatarUrl: v.optional(v.string()),
  }),
});

// Create a comment
export const create = mutation({
  args: {
    postId: v.id("posts"),
    content: v.string(),
  },
  returns: v.id("comments"),
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    if (!args.content.trim()) throw new Error("Comment cannot be empty");

    const post = await ctx.db.get(args.postId);
    if (!post) throw new Error("Post not found");

    const commentId = await ctx.db.insert("comments", {
      postId: args.postId,
      authorId: userId,
      content: args.content.trim(),
      likesCount: 0,
    });

    // Increment comment count on post
    await ctx.db.patch(args.postId, {
      commentsCount: post.commentsCount + 1,
    });

    return commentId;
  },
});

// Get comments for a post
export const getByPost = query({
  args: { postId: v.id("posts") },
  returns: v.array(commentWithAuthorValidator),
  handler: async (ctx, args) => {
    const comments = await ctx.db
      .query("comments")
      .withIndex("by_postId", (q) => q.eq("postId", args.postId))
      .order("asc")
      .collect();

    const enriched = [];
    for (const comment of comments) {
      const profile = await ctx.db
        .query("profiles")
        .withIndex("by_userId", (q) => q.eq("userId", comment.authorId))
        .unique();

      enriched.push({
        ...comment,
        author: {
          displayName: profile?.displayName || "Unknown",
          username: profile?.username || "unknown",
          avatarUrl: profile?.avatarUrl,
        },
      });
    }
    return enriched;
  },
});

// Delete a comment
export const remove = mutation({
  args: { commentId: v.id("comments") },
  returns: v.null(),
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const comment = await ctx.db.get(args.commentId);
    if (!comment) throw new Error("Comment not found");
    if (comment.authorId !== userId) throw new Error("Not authorized");

    const post = await ctx.db.get(comment.postId);
    if (post) {
      await ctx.db.patch(comment.postId, {
        commentsCount: Math.max(0, post.commentsCount - 1),
      });
    }

    await ctx.db.delete(args.commentId);
    return null;
  },
});
