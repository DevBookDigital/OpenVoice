import { authTables } from "@convex-dev/auth/server";
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

const schema = defineSchema({
  ...authTables,

  // Extended user profiles
  profiles: defineTable({
    userId: v.id("users"),
    displayName: v.string(),
    username: v.string(),
    bio: v.optional(v.string()),
    avatarUrl: v.optional(v.string()),
    coverUrl: v.optional(v.string()),
    location: v.optional(v.string()),
    website: v.optional(v.string()),
    followersCount: v.number(),
    followingCount: v.number(),
    postsCount: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_username", ["username"]),

  // Posts
  posts: defineTable({
    authorId: v.id("users"),
    content: v.string(),
    imageIds: v.optional(v.array(v.id("_storage"))),
    likesCount: v.number(),
    commentsCount: v.number(),
    repostsCount: v.number(),
  }).index("by_authorId", ["authorId"]),

  // Comments
  comments: defineTable({
    postId: v.id("posts"),
    authorId: v.id("users"),
    content: v.string(),
    likesCount: v.number(),
  })
    .index("by_postId", ["postId"])
    .index("by_authorId", ["authorId"]),

  // Likes (on posts)
  likes: defineTable({
    postId: v.id("posts"),
    userId: v.id("users"),
  })
    .index("by_postId", ["postId"])
    .index("by_userId", ["userId"])
    .index("by_postId_userId", ["postId", "userId"]),

  // Follows
  follows: defineTable({
    followerId: v.id("users"),
    followingId: v.id("users"),
  })
    .index("by_followerId", ["followerId"])
    .index("by_followingId", ["followingId"])
    .index("by_follower_following", ["followerId", "followingId"]),

  // Bookmarks (saved posts)
  bookmarks: defineTable({
    userId: v.id("users"),
    postId: v.id("posts"),
  })
    .index("by_userId", ["userId"])
    .index("by_userId_postId", ["userId", "postId"]),
});

export default schema;
