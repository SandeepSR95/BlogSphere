import { z } from "zod";

// User schema
export const userSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  username: z.string().min(3).max(30),
  displayName: z.string().optional(),
  bio: z.string().optional(),
  avatar: z.string().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const insertUserSchema = userSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type User = z.infer<typeof userSchema>;
export type InsertUser = z.infer<typeof insertUserSchema>;

// Blog post schema
export const blogPostSchema = z.object({
  id: z.string(),
  title: z.string().min(1).max(200),
  content: z.string().min(1),
  excerpt: z.string().optional(),
  category: z.enum(["technology", "design", "business", "lifestyle"]),
  tags: z.array(z.string()).default([]),
  authorId: z.string(),
  authorName: z.string(),
  featuredImage: z.string().optional(),
  status: z.enum(["draft", "published"]).default("published"),
  likesCount: z.number().default(0),
  commentsCount: z.number().default(0),
  viewsCount: z.number().default(0),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const insertBlogPostSchema = blogPostSchema.omit({
  id: true,
  likesCount: true,
  commentsCount: true,
  viewsCount: true,
  createdAt: true,
  updatedAt: true,
});

export type BlogPost = z.infer<typeof blogPostSchema>;
export type InsertBlogPost = z.infer<typeof insertBlogPostSchema>;

// Comment schema
export const commentSchema = z.object({
  id: z.string(),
  postId: z.string(),
  authorId: z.string(),
  authorName: z.string(),
  content: z.string().min(1).max(1000),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const insertCommentSchema = commentSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type Comment = z.infer<typeof commentSchema>;
export type InsertComment = z.infer<typeof insertCommentSchema>;

// Like schema
export const likeSchema = z.object({
  id: z.string(),
  postId: z.string(),
  userId: z.string(),
  createdAt: z.date(),
});

export const insertLikeSchema = likeSchema.omit({
  id: true,
  createdAt: true,
});

export type Like = z.infer<typeof likeSchema>;
export type InsertLike = z.infer<typeof insertLikeSchema>;
