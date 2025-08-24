import { Link, useLocation } from "wouter";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { currentUser, logout } = useAuth();
  const [location, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");

  const handleLogout = async () => {
    try {
      await logout();
      setLocation("/");
    } catch (error) {
      console.error("Error logging out:", error);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLocation(`/?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center">
              <Link href="/" className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-blog-accent rounded-lg flex items-center justify-center">
                  <i className="fas fa-blog text-white text-sm"></i>
                </div>
                <span className="text-xl font-bold text-blog-primary">BlogHub</span>
              </Link>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-8">
              <Link 
                href="/" 
                className={`transition-colors ${location === "/" ? "text-blog-primary" : "text-blog-secondary hover:text-blog-primary"}`}
                data-testid="link-home"
              >
                Home
              </Link>
              {currentUser && (
                <>
                  <Link 
                    href="/create" 
                    className={`transition-colors ${location === "/create" ? "text-blog-primary" : "text-blog-secondary hover:text-blog-primary"}`}
                    data-testid="link-write"
                  >
                    Write
                  </Link>
                  <Link 
                    href="/dashboard" 
                    className={`transition-colors ${location === "/dashboard" ? "text-blog-primary" : "text-blog-secondary hover:text-blog-primary"}`}
                    data-testid="link-dashboard"
                  >
                    Dashboard
                  </Link>
                </>
              )}
            </div>

            {/* User Menu */}
            <div className="flex items-center space-x-4">
              {/* Search */}
              <form onSubmit={handleSearch} className="hidden sm:block">
                <div className="relative">
                  <Input
                    type="text"
                    placeholder="Search..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 w-64"
                    data-testid="input-search"
                  />
                  <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
                </div>
              </form>

              {/* Search Icon for mobile */}
              <Button variant="ghost" size="sm" className="sm:hidden" data-testid="button-search-mobile">
                <i className="fas fa-search"></i>
              </Button>

              {currentUser ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="flex items-center space-x-2" data-testid="button-user-menu">
                      <Avatar className="w-8 h-8">
                        <AvatarImage src={currentUser.avatar} alt={currentUser.username} />
                        <AvatarFallback>
                          {currentUser.username.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <span className="hidden md:block">{currentUser.displayName || currentUser.username}</span>
                      <i className="fas fa-chevron-down text-xs"></i>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuItem asChild>
                      <Link href="/dashboard" data-testid="link-profile">
                        <i className="fas fa-user mr-2"></i>
                        Profile
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/dashboard" data-testid="link-settings">
                        <i className="fas fa-cog mr-2"></i>
                        Settings
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout} data-testid="button-logout">
                      <i className="fas fa-sign-out-alt mr-2"></i>
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <div className="flex items-center space-x-2">
                  <Button variant="ghost" asChild data-testid="button-login">
                    <Link href="/login">Login</Link>
                  </Button>
                  <Button asChild data-testid="button-signup">
                    <Link href="/signup">Sign Up</Link>
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main>{children}</main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-blog-accent rounded-lg flex items-center justify-center">
                  <i className="fas fa-blog text-white text-sm"></i>
                </div>
                <span className="text-xl font-bold text-blog-primary">BlogHub</span>
              </div>
              <p className="text-blog-secondary mb-4 max-w-md">
                A modern blogging platform where writers connect, share ideas, and build communities around great content.
              </p>
              <div className="flex space-x-4">
                <a href="#" className="text-blog-secondary hover:text-blog-primary transition-colors">
                  <i className="fab fa-twitter"></i>
                </a>
                <a href="#" className="text-blog-secondary hover:text-blog-primary transition-colors">
                  <i className="fab fa-facebook"></i>
                </a>
                <a href="#" className="text-blog-secondary hover:text-blog-primary transition-colors">
                  <i className="fab fa-instagram"></i>
                </a>
                <a href="#" className="text-blog-secondary hover:text-blog-primary transition-colors">
                  <i className="fab fa-linkedin"></i>
                </a>
              </div>
            </div>
            
            <div>
              <h3 className="text-sm font-semibold text-blog-primary uppercase tracking-wider mb-4">Platform</h3>
              <ul className="space-y-2">
                <li><Link href="/" className="text-blog-secondary hover:text-blog-primary transition-colors">Home</Link></li>
                <li><Link href="/create" className="text-blog-secondary hover:text-blog-primary transition-colors">Write</Link></li>
                <li><Link href="/dashboard" className="text-blog-secondary hover:text-blog-primary transition-colors">Dashboard</Link></li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-sm font-semibold text-blog-primary uppercase tracking-wider mb-4">Support</h3>
              <ul className="space-y-2">
                <li><a href="#" className="text-blog-secondary hover:text-blog-primary transition-colors">Help Center</a></li>
                <li><a href="#" className="text-blog-secondary hover:text-blog-primary transition-colors">Community</a></li>
                <li><a href="#" className="text-blog-secondary hover:text-blog-primary transition-colors">Contact Us</a></li>
                <li><a href="#" className="text-blog-secondary hover:text-blog-primary transition-colors">Privacy Policy</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-200 mt-8 pt-8 text-center text-blog-secondary">
            <p>&copy; 2024 BlogHub. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
