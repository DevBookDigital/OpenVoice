import { getAuthUserId } from "@convex-dev/auth/server";
import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// Get or create profile for current user
export const getMyProfile = query({
  args: {},
  returns: v.union(
    v.object({
      _id: v.id("profiles"),
      _creationTime: v.number(),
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
    }),
    v.null(),
  ),
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;
    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .unique();
    return profile;
  },
});

// Get profile by userId
export const getByUserId = query({
  args: { userId: v.id("users") },
  returns: v.union(
    v.object({
      _id: v.id("profiles"),
      _creationTime: v.number(),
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
    }),
    v.null(),
  ),
  handler: async (ctx, args) => {
    return await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .unique();
  },
});

// Get profile by username
export const getByUsername = query({
  args: { username: v.string() },
  returns: v.union(
    v.object({
      _id: v.id("profiles"),
      _creationTime: v.number(),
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
    }),
    v.null(),
  ),
  handler: async (ctx, args) => {
    return await ctx.db
      .query("profiles")
      .withIndex("by_username", (q) => q.eq("username", args.username))
      .unique();
  },
});

// Ensure profile exists (called after signup)
export const ensureProfile = mutation({
  args: {},
  returns: v.id("profiles"),
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const existing = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .unique();

    if (existing) return existing._id;

    const user = await ctx.db.get(userId);
    const name = user?.name || user?.email?.split("@")[0] || "User";

    // Generate a unique username
    let baseUsername = name
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "")
      .slice(0, 20);
    if (!baseUsername) baseUsername = "user";

    let username = baseUsername;
    let counter = 1;
    while (true) {
      const existingUsername = await ctx.db
        .query("profiles")
        .withIndex("by_username", (q) => q.eq("username", username))
        .unique();
      if (!existingUsername) break;
      username = `${baseUsername}${counter}`;
      counter++;
    }

    return await ctx.db.insert("profiles", {
      userId,
      displayName: name,
      username,
      followersCount: 0,
      followingCount: 0,
      postsCount: 0,
    });
  },
});

// Update profile
export const updateProfile = mutation({
  args: {
    displayName: v.optional(v.string()),
    username: v.optional(v.string()),
    bio: v.optional(v.string()),
    location: v.optional(v.string()),
    website: v.optional(v.string()),
    avatarUrl: v.optional(v.string()),
    coverUrl: v.optional(v.string()),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .unique();
    if (!profile) throw new Error("Profile not found");

    // If username is being changed, check uniqueness
    const newUsername = args.username;
    if (newUsername && newUsername !== profile.username) {
      const existing = await ctx.db
        .query("profiles")
        .withIndex("by_username", (q) => q.eq("username", newUsername))
        .unique();
      if (existing) throw new Error("Username already taken");
    }

    const updates: Record<string, string | undefined> = {};
    if (args.displayName !== undefined) updates.displayName = args.displayName;
    if (args.username !== undefined) updates.username = args.username;
    if (args.bio !== undefined) updates.bio = args.bio;
    if (args.location !== undefined) updates.location = args.location;
    if (args.website !== undefined) updates.website = args.website;
    if (args.avatarUrl !== undefined) updates.avatarUrl = args.avatarUrl;
    if (args.coverUrl !== undefined) updates.coverUrl = args.coverUrl;

    await ctx.db.patch(profile._id, updates);
    return null;
  },
});

// Search profiles
export const search = query({
  args: { query: v.string() },
  returns: v.array(
    v.object({
      _id: v.id("profiles"),
      _creationTime: v.number(),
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
    }),
  ),
  handler: async (ctx, args) => {
    if (!args.query.trim()) return [];

    const allProfiles = await ctx.db.query("profiles").collect();
    const q = args.query.toLowerCase();
    return allProfiles
      .filter(
        (p) =>
          p.displayName.toLowerCase().includes(q) ||
          p.username.toLowerCase().includes(q),
      )
      .slice(0, 20);
  },
});

// List suggested profiles (for explore page)
export const listSuggested = query({
  args: {},
  returns: v.array(
    v.object({
      _id: v.id("profiles"),
      _creationTime: v.number(),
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
    }),
  ),
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);

    const allProfiles = await ctx.db.query("profiles").order("desc").collect();

    if (!userId) return allProfiles.slice(0, 10);

    // Filter out current user
    return allProfiles.filter((p) => p.userId !== userId).slice(0, 10);
  },
});
