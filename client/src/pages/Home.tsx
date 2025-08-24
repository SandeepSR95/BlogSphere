import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { collection, query, orderBy, limit, where, getDocs, QueryConstraint } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { BlogPost } from "@shared/schema";
import { useAuth } from "@/contexts/AuthContext";
import ReactMarkdown from "react-markdown";
import { formatDistanceToNow } from "date-fns";

export default function Home() {
  const { currentUser } = useAuth();
  const [location] = useLocation();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const postsPerPage = 9;

  // Parse search query from URL
  useEffect(() => {
    const urlParams = new URLSearchParams(location.split('?')[1] || '');
    const search = urlParams.get('search');
    if (search) {
      setSearchQuery(search);
    }
  }, [location]);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const constraints: QueryConstraint[] = [
        where("status", "==", "published"),
        orderBy("createdAt", "desc"),
        limit(100) // Fetch more for client-side filtering
      ];

      if (selectedCategory) {
        constraints.splice(1, 0, where("category", "==", selectedCategory));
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

      // Client-side search filtering
      let filteredPosts = fetchedPosts;
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        filteredPosts = fetchedPosts.filter(post => 
          post.title.toLowerCase().includes(query) ||
          post.content.toLowerCase().includes(query) ||
          post.authorName.toLowerCase().includes(query) ||
          post.tags.some(tag => tag.toLowerCase().includes(query))
        );
      }

      setPosts(filteredPosts);
    } catch (error) {
      console.error("Error fetching posts:", error);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchPosts();
  }, [selectedCategory, searchQuery]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchPosts();
  };

  const handleCategoryChange = (value: string) => {
    setSelectedCategory(value === "all" ? "" : value);
    setCurrentPage(1);
  };

  // Pagination
  const indexOfLastPost = currentPage * postsPerPage;
  const indexOfFirstPost = indexOfLastPost - postsPerPage;
  const currentPosts = posts.slice(indexOfFirstPost, indexOfLastPost);
  const totalPages = Math.ceil(posts.length / postsPerPage);

  const getCategoryColor = (category: string) => {
    const colors = {
      technology: "bg-blue-100 text-blue-700",
      design: "bg-purple-100 text-purple-700",
      business: "bg-green-100 text-green-700",
      lifestyle: "bg-yellow-100 text-yellow-700",
    };
    return colors[category as keyof typeof colors] || "bg-gray-100 text-gray-700";
  };

  const getExcerpt = (content: string, maxLength: number = 150) => {
    const plainText = content.replace(/[#*`\[\]()]/g, '').trim();
    return plainText.length > maxLength ? plainText.substring(0, maxLength) + '...' : plainText;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Hero Section */}
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold text-blog-primary mb-4">
          Share Your Stories
        </h1>
        <p className="text-xl text-blog-secondary max-w-2xl mx-auto mb-8">
          A modern blogging platform where writers connect, share ideas, and build communities around great content.
        </p>
        {currentUser ? (
          <Button asChild className="bg-blog-accent hover:bg-blue-600" data-testid="button-start-writing">
            <Link href="/create">
              <i className="fas fa-plus mr-2"></i>
              Start Writing
            </Link>
          </Button>
        ) : (
          <Button asChild className="bg-blog-accent hover:bg-blue-600" data-testid="button-get-started">
            <Link href="/signup">
              <i className="fas fa-plus mr-2"></i>
              Get Started
            </Link>
          </Button>
        )}
      </div>

      {/* Search and Filter Bar */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          {/* Search Bar */}
          <form onSubmit={handleSearch} className="relative flex-1 max-w-md">
            <Input
              type="text"
              placeholder="Search posts by title, tags, or author..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              data-testid="input-search-posts"
            />
            <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
          </form>
          
          {/* Filter Dropdown */}
          <div className="flex items-center space-x-4">
            <Select value={selectedCategory || "all"} onValueChange={handleCategoryChange}>
              <SelectTrigger className="w-48" data-testid="select-category">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="technology">Technology</SelectItem>
                <SelectItem value="design">Design</SelectItem>
                <SelectItem value="business">Business</SelectItem>
                <SelectItem value="lifestyle">Lifestyle</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="overflow-hidden animate-pulse">
              <div className="w-full h-48 bg-gray-200"></div>
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-16 h-4 bg-gray-200 rounded-full"></div>
                  <div className="w-12 h-3 bg-gray-200 rounded"></div>
                </div>
                <div className="w-full h-6 bg-gray-200 rounded mb-2"></div>
                <div className="w-3/4 h-4 bg-gray-200 rounded mb-4"></div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
                    <div>
                      <div className="w-20 h-4 bg-gray-200 rounded mb-1"></div>
                      <div className="w-16 h-3 bg-gray-200 rounded"></div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Blog Posts Grid */}
      {!loading && (
        <>
          {currentPosts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
              {currentPosts.map((post) => (
                <Card key={post.id} className="overflow-hidden hover:shadow-md transition-shadow" data-testid={`card-post-${post.id}`}>
                  {post.featuredImage && (
                    <img
                      src={post.featuredImage}
                      alt={post.title}
                      className="w-full h-48 object-cover"
                    />
                  )}
                  
                  <CardContent className="p-6">
                    <div className="flex items-center gap-2 mb-3">
                      <Badge className={getCategoryColor(post.category)}>
                        {post.category}
                      </Badge>
                      <span className="text-xs text-blog-secondary">
                        {Math.ceil(post.content.length / 1000)} min read
                      </span>
                    </div>
                    
                    <h3 className="text-xl font-semibold text-blog-primary mb-2 line-clamp-2 hover:text-blog-accent transition-colors">
                      <Link href={`/blog/${post.id}`} data-testid={`link-post-title-${post.id}`}>
                        {post.title}
                      </Link>
                    </h3>
                    
                    <p className="text-blog-secondary text-sm mb-4 line-clamp-3">
                      {post.excerpt || getExcerpt(post.content)}
                    </p>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <Avatar className="w-8 h-8">
                          <AvatarFallback>
                            {post.authorName.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-medium text-blog-primary" data-testid={`text-author-${post.id}`}>
                            {post.authorName}
                          </p>
                          <p className="text-xs text-blog-secondary" data-testid={`text-date-${post.id}`}>
                            {formatDistanceToNow(post.createdAt, { addSuffix: true })}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-4 text-blog-secondary">
                        <span className="flex items-center space-x-1 text-xs">
                          <i className="far fa-heart"></i>
                          <span data-testid={`text-likes-${post.id}`}>{post.likesCount}</span>
                        </span>
                        <span className="flex items-center space-x-1 text-xs">
                          <i className="far fa-comment"></i>
                          <span data-testid={`text-comments-${post.id}`}>{post.commentsCount}</span>
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <i className="fas fa-search text-4xl text-gray-400 mb-4"></i>
              <h3 className="text-xl font-medium text-blog-primary mb-2">No posts found</h3>
              <p className="text-blog-secondary">
                {searchQuery || selectedCategory 
                  ? "Try adjusting your search terms or filters." 
                  : "Be the first to share your story!"}
              </p>
              {currentUser && !searchQuery && !selectedCategory && (
                <Button asChild className="mt-4 bg-blog-accent hover:bg-blue-600" data-testid="button-create-first-post">
                  <Link href="/create">
                    <i className="fas fa-plus mr-2"></i>
                    Create Your First Post
                  </Link>
                </Button>
              )}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center space-x-2 mb-12">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                data-testid="button-prev-page"
              >
                <i className="fas fa-chevron-left"></i>
              </Button>
              
              {[...Array(totalPages)].map((_, i) => {
                const page = i + 1;
                if (page === 1 || page === totalPages || (page >= currentPage - 1 && page <= currentPage + 1)) {
                  return (
                    <Button
                      key={page}
                      variant={currentPage === page ? "default" : "outline"}
                      size="sm"
                      onClick={() => setCurrentPage(page)}
                      className={currentPage === page ? "bg-blog-accent text-white" : ""}
                      data-testid={`button-page-${page}`}
                    >
                      {page}
                    </Button>
                  );
                } else if (page === 2 && currentPage > 3) {
                  return <span key={page} className="px-2 text-blog-secondary">...</span>;
                } else if (page === totalPages - 1 && currentPage < totalPages - 2) {
                  return <span key={page} className="px-2 text-blog-secondary">...</span>;
                }
                return null;
              })}
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                data-testid="button-next-page"
              >
                <i className="fas fa-chevron-right"></i>
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
