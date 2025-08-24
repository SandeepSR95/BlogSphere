import { useState, useEffect } from "react";
import { useLocation, Link } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import {
  doc,
  getDoc,
  collection,
  query,
  orderBy,
  addDoc,
  serverTimestamp,
  where,
  getDocs,
  deleteDoc,
  updateDoc,
  increment,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { BlogPost, Comment } from "@shared/schema";
import ReactMarkdown from "react-markdown";
import { formatDistanceToNow } from "date-fns";

export default function BlogDetail() {
  const [location, setLocation] = useLocation();
  const { currentUser } = useAuth();
  const { toast } = useToast();
  
  const postId = location.split("/blog/")[1];
  
  const [post, setPost] = useState<BlogPost | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [commentLoading, setCommentLoading] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [likeLoading, setLikeLoading] = useState(false);

  useEffect(() => {
    if (postId) {
      fetchPost();
      fetchComments();
      if (currentUser) {
        checkIfLiked();
      }
    }
  }, [postId, currentUser]);

  const fetchPost = async () => {
    try {
      const postDoc = await getDoc(doc(db, "posts", postId));
      if (postDoc.exists()) {
        const data = postDoc.data();
        const postData: BlogPost = {
          id: postDoc.id,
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
        setPost(postData);

        // Increment view count
        await updateDoc(doc(db, "posts", postId), {
          viewsCount: increment(1),
        });
      } else {
        toast({
          title: "Error",
          description: "Post not found.",
          variant: "destructive",
        });
        setLocation("/");
      }
    } catch (error) {
      console.error("Error fetching post:", error);
      toast({
        title: "Error",
        description: "Failed to load post.",
        variant: "destructive",
      });
    }
    setLoading(false);
  };

  const fetchComments = async () => {
    try {
      const q = query(
        collection(db, "comments"),
        where("postId", "==", postId),
        orderBy("createdAt", "desc")
      );
      const querySnapshot = await getDocs(q);
      
      const fetchedComments: Comment[] = querySnapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          postId: data.postId,
          authorId: data.authorId,
          authorName: data.authorName,
          content: data.content,
          createdAt: data.createdAt?.toDate() || new Date(),
          updatedAt: data.updatedAt?.toDate() || new Date(),
        };
      });

      setComments(fetchedComments);
    } catch (error) {
      console.error("Error fetching comments:", error);
    }
  };

  const checkIfLiked = async () => {
    if (!currentUser) return;
    
    try {
      const q = query(
        collection(db, "likes"),
        where("postId", "==", postId),
        where("userId", "==", currentUser.id)
      );
      const querySnapshot = await getDocs(q);
      setIsLiked(!querySnapshot.empty);
    } catch (error) {
      console.error("Error checking like status:", error);
    }
  };

  const handleLike = async () => {
    if (!currentUser) {
      toast({
        title: "Error",
        description: "You must be logged in to like posts.",
        variant: "destructive",
      });
      return;
    }

    setLikeLoading(true);
    try {
      const q = query(
        collection(db, "likes"),
        where("postId", "==", postId),
        where("userId", "==", currentUser.id)
      );
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        // Add like
        await addDoc(collection(db, "likes"), {
          postId,
          userId: currentUser.id,
          createdAt: serverTimestamp(),
        });
        
        await updateDoc(doc(db, "posts", postId), {
          likesCount: increment(1),
        });
        
        setIsLiked(true);
        setPost(prev => prev ? { ...prev, likesCount: prev.likesCount + 1 } : null);
      } else {
        // Remove like
        const likeDoc = querySnapshot.docs[0];
        await deleteDoc(likeDoc.ref);
        
        await updateDoc(doc(db, "posts", postId), {
          likesCount: increment(-1),
        });
        
        setIsLiked(false);
        setPost(prev => prev ? { ...prev, likesCount: Math.max(0, prev.likesCount - 1) } : null);
      }
    } catch (error) {
      console.error("Error handling like:", error);
      toast({
        title: "Error",
        description: "Failed to update like. Please try again.",
        variant: "destructive",
      });
    }
    setLikeLoading(false);
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!currentUser) {
      toast({
        title: "Error",
        description: "You must be logged in to comment.",
        variant: "destructive",
      });
      return;
    }

    if (!newComment.trim()) {
      toast({
        title: "Error",
        description: "Please enter a comment.",
        variant: "destructive",
      });
      return;
    }

    setCommentLoading(true);
    try {
      await addDoc(collection(db, "comments"), {
        postId,
        authorId: currentUser.id,
        authorName: currentUser.displayName || currentUser.username,
        content: newComment.trim(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      await updateDoc(doc(db, "posts", postId), {
        commentsCount: increment(1),
      });

      setNewComment("");
      setPost(prev => prev ? { ...prev, commentsCount: prev.commentsCount + 1 } : null);
      await fetchComments();
      
      toast({
        title: "Success",
        description: "Comment added successfully!",
      });
    } catch (error) {
      console.error("Error adding comment:", error);
      toast({
        title: "Error",
        description: "Failed to add comment. Please try again.",
        variant: "destructive",
      });
    }
    setCommentLoading(false);
  };

  const handleDelete = async () => {
    if (!post || !currentUser || post.authorId !== currentUser.id) return;

    if (!confirm("Are you sure you want to delete this post? This action cannot be undone.")) {
      return;
    }

    try {
      await deleteDoc(doc(db, "posts", postId));
      toast({
        title: "Success",
        description: "Post deleted successfully.",
      });
      setLocation("/dashboard");
    } catch (error) {
      console.error("Error deleting post:", error);
      toast({
        title: "Error",
        description: "Failed to delete post. Please try again.",
        variant: "destructive",
      });
    }
  };

  const getCategoryColor = (category: string) => {
    const colors = {
      technology: "bg-blue-100 text-blue-700",
      design: "bg-purple-100 text-purple-700",
      business: "bg-green-100 text-green-700",
      lifestyle: "bg-yellow-100 text-yellow-700",
    };
    return colors[category as keyof typeof colors] || "bg-gray-100 text-gray-700";
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded mb-4"></div>
          <div className="h-12 bg-gray-200 rounded mb-6"></div>
          <div className="h-96 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center">
        <h1 className="text-2xl font-bold text-blog-primary mb-4">Post Not Found</h1>
        <p className="text-blog-secondary mb-4">The post you're looking for doesn't exist.</p>
        <Button asChild>
          <Link href="/">Go Home</Link>
        </Button>
      </div>
    );
  }

  const isAuthor = currentUser && post.authorId === currentUser.id;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Blog Header */}
      <header className="mb-8">
        <div className="flex items-center gap-2 mb-4">
          <Badge className={getCategoryColor(post.category)} data-testid="badge-category">
            {post.category}
          </Badge>
          <span className="text-sm text-blog-secondary" data-testid="text-read-time">
            {Math.ceil(post.content.length / 1000)} min read
          </span>
        </div>

        <h1 className="text-4xl md:text-5xl font-bold text-blog-primary mb-6" data-testid="text-title">
          {post.title}
        </h1>

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Avatar className="w-12 h-12">
              <AvatarFallback>
                {post.authorName.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium text-blog-primary" data-testid="text-author">
                {post.authorName}
              </p>
              <p className="text-sm text-blog-secondary" data-testid="text-published-date">
                Published {formatDistanceToNow(post.createdAt, { addSuffix: true })}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <Button
              variant={isLiked ? "default" : "outline"}
              onClick={handleLike}
              disabled={likeLoading}
              className={isLiked ? "bg-red-500 hover:bg-red-600 text-white" : ""}
              data-testid="button-like"
            >
              <i className={`${isLiked ? "fas" : "far"} fa-heart mr-2`}></i>
              <span data-testid="text-likes-count">{post.likesCount}</span>
            </Button>

            {/* Edit/Delete buttons (only shown to author) */}
            {isAuthor && (
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  asChild
                  data-testid="button-edit"
                >
                  <Link href={`/edit/${post.id}`}>
                    <i className="fas fa-edit"></i>
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleDelete}
                  className="text-red-600 border-red-300 hover:bg-red-50"
                  data-testid="button-delete"
                >
                  <i className="fas fa-trash"></i>
                </Button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Featured Image */}
      {post.featuredImage && (
        <img
          src={post.featuredImage}
          alt={post.title}
          className="w-full h-auto rounded-xl mb-8"
          data-testid="img-featured"
        />
      )}

      {/* Blog Content */}
      <div className="prose prose-lg max-w-none mb-12" data-testid="content-body">
        <ReactMarkdown>{post.content}</ReactMarkdown>
      </div>

      {/* Tags */}
      {post.tags.length > 0 && (
        <div className="mb-8">
          <h3 className="text-sm font-medium text-blog-secondary mb-3">Tags</h3>
          <div className="flex flex-wrap gap-2">
            {post.tags.map((tag, index) => (
              <Badge key={index} variant="secondary" data-testid={`tag-${index}`}>
                {tag}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Comments Section */}
      <section className="border-t border-gray-200 pt-8">
        <h3 className="text-2xl font-bold text-blog-primary mb-6">
          Comments (<span data-testid="text-comments-count">{comments.length}</span>)
        </h3>

        {/* Comment Form */}
        {currentUser ? (
          <div className="mb-8">
            <form onSubmit={handleCommentSubmit} className="flex space-x-4">
              <Avatar className="w-10 h-10">
                <AvatarFallback>
                  {currentUser.username.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <Textarea
                  placeholder="Write a comment..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  rows={3}
                  data-testid="textarea-comment"
                />
                <div className="flex justify-end mt-3">
                  <Button
                    type="submit"
                    className="bg-blog-accent hover:bg-blue-600"
                    disabled={commentLoading}
                    data-testid="button-post-comment"
                  >
                    {commentLoading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Posting...
                      </>
                    ) : (
                      "Post Comment"
                    )}
                  </Button>
                </div>
              </div>
            </form>
          </div>
        ) : (
          <div className="mb-8 p-4 bg-gray-50 rounded-lg text-center">
            <p className="text-blog-secondary mb-2">You must be logged in to comment.</p>
            <Button asChild variant="outline" data-testid="button-login-to-comment">
              <Link href="/login">Login</Link>
            </Button>
          </div>
        )}

        {/* Comments List */}
        <div className="space-y-6">
          {comments.length > 0 ? (
            comments.map((comment) => (
              <Card key={comment.id} data-testid={`comment-${comment.id}`}>
                <CardContent className="p-4">
                  <div className="flex space-x-4">
                    <Avatar className="w-10 h-10">
                      <AvatarFallback>
                        {comment.authorName.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium text-blog-primary" data-testid={`comment-author-${comment.id}`}>
                          {comment.authorName}
                        </h4>
                        <span className="text-xs text-blog-secondary" data-testid={`comment-date-${comment.id}`}>
                          {formatDistanceToNow(comment.createdAt, { addSuffix: true })}
                        </span>
                      </div>
                      <p className="text-blog-secondary" data-testid={`comment-content-${comment.id}`}>
                        {comment.content}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="text-center py-8">
              <i className="fas fa-comments text-4xl text-gray-400 mb-4"></i>
              <h4 className="text-lg font-medium text-blog-primary mb-2">No comments yet</h4>
              <p className="text-blog-secondary">Be the first to share your thoughts!</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
