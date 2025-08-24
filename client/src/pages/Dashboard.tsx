import { useState, useEffect } from "react";
import { Link } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import {
  collection,
  query,
  where,
  orderBy,
  getDocs,
  deleteDoc,
  doc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { BlogPost } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";

export default function Dashboard() {
  const { currentUser } = useAuth();
  const { toast } = useToast();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState({
    totalPosts: 0,
    totalViews: 0,
    totalLikes: 0,
    totalComments: 0,
  });

  useEffect(() => {
    if (currentUser) {
      fetchUserPosts();
    }
  }, [currentUser]);

  const fetchUserPosts = async () => {
    if (!currentUser) return;

    setLoading(true);
    try {
      const q = query(
        collection(db, "posts"),
        where("authorId", "==", currentUser.id),
        orderBy("createdAt", "desc")
      );
      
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

      // Calculate stats
      const totalViews = fetchedPosts.reduce((sum, post) => sum + post.viewsCount, 0);
      const totalLikes = fetchedPosts.reduce((sum, post) => sum + post.likesCount, 0);
      const totalComments = fetchedPosts.reduce((sum, post) => sum + post.commentsCount, 0);

      setStats({
        totalPosts: fetchedPosts.length,
        totalViews,
        totalLikes,
        totalComments,
      });
    } catch (error) {
      console.error("Error fetching user posts:", error);
      toast({
        title: "Error",
        description: "Failed to load your posts.",
        variant: "destructive",
      });
    }
    setLoading(false);
  };

  const handleDeletePost = async (postId: string) => {
    if (!confirm("Are you sure you want to delete this post? This action cannot be undone.")) {
      return;
    }

    try {
      await deleteDoc(doc(db, "posts", postId));
      setPosts(prev => prev.filter(post => post.id !== postId));
      toast({
        title: "Success",
        description: "Post deleted successfully.",
      });
    } catch (error) {
      console.error("Error deleting post:", error);
      toast({
        title: "Error",
        description: "Failed to delete post. Please try again.",
        variant: "destructive",
      });
    }
  };

  const getStatusColor = (status: string) => {
    return status === "published" 
      ? "bg-green-100 text-green-700" 
      : "bg-yellow-100 text-yellow-700";
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded mb-8"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 bg-gray-200 rounded"></div>
            ))}
          </div>
          <div className="h-96 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Dashboard Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-blog-primary mb-2">Dashboard</h1>
        <p className="text-blog-secondary">Manage your blog posts and track your progress</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blog-secondary text-sm font-medium">Total Posts</p>
                <p className="text-2xl font-bold text-blog-primary" data-testid="stat-total-posts">
                  {stats.totalPosts}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <i className="fas fa-file-alt text-blog-accent"></i>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blog-secondary text-sm font-medium">Total Views</p>
                <p className="text-2xl font-bold text-blog-primary" data-testid="stat-total-views">
                  {stats.totalViews.toLocaleString()}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <i className="fas fa-eye text-green-600"></i>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blog-secondary text-sm font-medium">Total Likes</p>
                <p className="text-2xl font-bold text-blog-primary" data-testid="stat-total-likes">
                  {stats.totalLikes}
                </p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <i className="fas fa-heart text-red-500"></i>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blog-secondary text-sm font-medium">Comments</p>
                <p className="text-2xl font-bold text-blog-primary" data-testid="stat-total-comments">
                  {stats.totalComments}
                </p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <i className="fas fa-comment text-yellow-600"></i>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* My Posts Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>My Posts</CardTitle>
              <CardDescription>Manage and track your blog posts</CardDescription>
            </div>
            <Button asChild className="bg-blog-accent hover:bg-blue-600" data-testid="button-new-post">
              <Link href="/create">
                <i className="fas fa-plus mr-2"></i>
                New Post
              </Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {posts.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Views</TableHead>
                    <TableHead>Likes</TableHead>
                    <TableHead>Comments</TableHead>
                    <TableHead>Published</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {posts.map((post) => (
                    <TableRow key={post.id} data-testid={`row-post-${post.id}`}>
                      <TableCell>
                        <div>
                          <div className="font-medium text-blog-primary" data-testid={`text-post-title-${post.id}`}>
                            <Link 
                              href={`/blog/${post.id}`} 
                              className="hover:text-blog-accent transition-colors"
                            >
                              {post.title}
                            </Link>
                          </div>
                          <div className="text-sm text-blog-secondary capitalize">
                            {post.category}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(post.status)} data-testid={`badge-status-${post.id}`}>
                          {post.status}
                        </Badge>
                      </TableCell>
                      <TableCell data-testid={`text-views-${post.id}`}>
                        {post.viewsCount.toLocaleString()}
                      </TableCell>
                      <TableCell data-testid={`text-likes-${post.id}`}>
                        {post.likesCount}
                      </TableCell>
                      <TableCell data-testid={`text-comments-${post.id}`}>
                        {post.commentsCount}
                      </TableCell>
                      <TableCell data-testid={`text-published-${post.id}`}>
                        {post.status === "published" 
                          ? formatDistanceToNow(post.createdAt, { addSuffix: true })
                          : "-"
                        }
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            asChild
                            data-testid={`button-edit-${post.id}`}
                          >
                            <Link href={`/edit/${post.id}`}>
                              <i className="fas fa-edit text-blog-accent"></i>
                            </Link>
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeletePost(post.id)}
                            className="text-red-600 hover:text-red-700"
                            data-testid={`button-delete-${post.id}`}
                          >
                            <i className="fas fa-trash"></i>
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-12">
              <i className="fas fa-file-alt text-4xl text-gray-400 mb-4"></i>
              <h3 className="text-xl font-medium text-blog-primary mb-2">No posts yet</h3>
              <p className="text-blog-secondary mb-4">
                Start sharing your thoughts and ideas with the world.
              </p>
              <Button asChild className="bg-blog-accent hover:bg-blue-600" data-testid="button-create-first">
                <Link href="/create">
                  <i className="fas fa-plus mr-2"></i>
                  Create Your First Post
                </Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
