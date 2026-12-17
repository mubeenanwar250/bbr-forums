import Link from "next/link";
import { useSelector, useDispatch } from "react-redux";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { RootState, AppDispatch } from "@/store/store";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "./ThemeToggle";
import { UserAvatar } from "./UserAvatar";
import { logoutUser, clearUser } from "@/store/authSlice";
import { LogOut, User, Menu, X } from "lucide-react";

export function Navbar() {
  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      // Clear Redux state immediately
      dispatch(clearUser());
      // Then perform the logout API call
      await dispatch(logoutUser()).unwrap();
      router.push('/');
    } catch (error) {
      console.error('Logout failed:', error);
      // Still clear state and redirect even if API call fails
      dispatch(clearUser());
      router.push('/');
    }
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border/20 bg-background text-foreground dark:bg-[#111111] dark:text-white transition-colors duration-200">
      <div className="container flex h-20 max-w-screen-2xl items-center px-4">
        <div className="mr-8 flex items-center">
          <Link href="/" className="flex items-center space-x-2">
            <img 
              src="/logo.png" 
              alt="BBR Forum Platform" 
              className="h-16 w-auto"
            />
          </Link>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center space-x-6 text-sm font-bold uppercase tracking-wider">
          <Link href="/" className="transition-colors hover:text-primary text-foreground dark:text-white">Home</Link>
          {isAuthenticated && (
            <Link href="/forums" className="transition-colors hover:text-primary text-muted-foreground dark:text-white/80">Forums</Link>
          )}
          {isAuthenticated && (
            <Link 
              href={`/${user?.role === 'owner' ? 'owner' : user?.role === 'renter' ? 'renter' : 'admin'}`} 
              className="transition-colors hover:text-primary text-muted-foreground dark:text-white/80"
            >
              Dashboard
            </Link>
          )}
        </div>

        {/* Desktop User Actions */}
        <div className="hidden md:flex flex-1 items-center justify-end space-x-2">
          <ThemeToggle />
          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 text-sm">
                <User className="h-4 w-4" />
                <span className="text-muted-foreground">{user?.name}</span>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  user?.role === 'admin' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' :
                  user?.role === 'owner' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' :
                  'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                }`}>
                  {user?.role}
                </span>
              </div>
              <UserAvatar user={{ name: user?.name || '', image: null }} />
              <Button 
                variant="ghost" 
                size="sm"
                onClick={handleLogout}
                className="text-muted-foreground hover:text-foreground"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login">
                <Button variant="outline" size="sm">
                  Login
                </Button>
              </Link>
              <Link href="/signup">
                <Button size="sm" style={{backgroundColor:"#ddb467"}}>
                  Sign Up
                </Button>
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <div className="md:hidden flex items-center justify-end flex-1">
          <ThemeToggle />
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleMobileMenu}
            className="ml-2 p-2"
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-border/20 bg-background dark:bg-[#111111]">
          <div className="container px-4 py-4 space-y-4">
            {/* Mobile Navigation Links */}
            <div className="flex flex-col space-y-3 text-sm font-bold uppercase tracking-wider">
              <Link 
                href="/" 
                className="transition-colors hover:text-primary text-foreground dark:text-white py-2"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Home
              </Link>
              {isAuthenticated && (
                <Link 
                  href="/forums" 
                  className="transition-colors hover:text-primary text-muted-foreground dark:text-white/80 py-2"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Forums
                </Link>
              )}
              {isAuthenticated && (
                <Link 
                  href={`/${user?.role === 'owner' ? 'owner' : user?.role === 'renter' ? 'renter' : 'admin'}`} 
                  className="transition-colors hover:text-primary text-muted-foreground dark:text-white/80 py-2"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Dashboard
                </Link>
              )}
            </div>

            {/* Mobile User Actions */}
            <div className="border-t border-border/20 pt-4">
              {isAuthenticated ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm">
                      <User className="h-4 w-4" />
                      <span className="text-muted-foreground">{user?.name}</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        user?.role === 'admin' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' :
                        user?.role === 'owner' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' :
                        'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                      }`}>
                        {user?.role}
                      </span>
                    </div>
                    <UserAvatar user={{ name: user?.name || '', image: null }} />
                  </div>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => {
                      handleLogout();
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full justify-start text-muted-foreground hover:text-foreground"
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    Logout
                  </Button>
                </div>
              ) : (
                <div className="space-y-2">
                  <Link href="/login" onClick={() => setIsMobileMenuOpen(false)}>
                    <Button variant="outline" size="sm" className="w-full">
                      Login
                    </Button>
                  </Link>
                  <Link href="/signup" onClick={() => setIsMobileMenuOpen(false)}>
                    <Button size="sm" className="w-full" style={{backgroundColor:"#ddb467"}}>
                      Sign Up
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
