import { useState, useEffect } from "react";
import {
  collection,
  query,
  orderBy,
  limit,
  where,
  getDocs,
  QueryConstraint,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { BlogPost } from "@shared/schema";

interface UsePostsOptions {
  category?: string;
  authorId?: string;
  status?: "draft" | "published";
  limit?: number;
}

export function usePosts(options: UsePostsOptions = {}) {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPosts = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const constraints: QueryConstraint[] = [
        orderBy("createdAt", "desc")
      ];

      if (options.status) {
        constraints.unshift(where("status", "==", options.status));
      }

      if (options.category) {
        constraints.unshift(where("category", "==", options.category));
      }

      if (options.authorId) {
        constraints.unshift(where("authorId", "==", options.authorId));
      }

      if (options.limit) {
        constraints.push(limit(options.limit));
      }

      const q = query(collection(db, "posts"), ...constraints);
      const querySnapshot = await getDocs(q);
      
      const fetchedPosts: BlogPost[] = querySnapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          title: data.title,
          content: data.content,
          excerpt: data.excerpt,
          category: data.category,
          tags: data.tags || [],
          authorId: data.authorId,
          authorName: data.authorName,
          featuredImage: data.featuredImage,
          status: data.status,
          likesCount: data.likesCount || 0,
          commentsCount: data.commentsCount || 0,
          viewsCount: data.viewsCount || 0,
          createdAt: data.createdAt?.toDate() || new Date(),
          updatedAt: data.updatedAt?.toDate() || new Date(),
        };
      });

      setPosts(fetchedPosts);
    } catch (err: any) {
      setError(err.message || "Failed to fetch posts");
      console.error("Error fetching posts:", err);
    }
    
    setLoading(false);
  };

  useEffect(() => {
    fetchPosts();
  }, [options.category, options.authorId, options.status, options.limit]);

  return {
    posts,
    loading,
    error,
    refetch: fetchPosts,
  };
}
