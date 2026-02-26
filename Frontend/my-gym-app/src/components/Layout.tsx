import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import {
  Dumbbell, LogOut, User, LayoutDashboard, Menu, X,
  Users, CreditCard, UtensilsCrossed, ClipboardList,
  Home, ChevronLeft, ChevronRight, MessageSquare
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { cn } from '@/lib/utils';

const Layout = ({ children }: { children: React.ReactNode }) => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  // 1. Logic to hide Layout for specific public pages
  const isLandingPage = location.pathname === '/';
  if (isLandingPage) return <>{children}</>;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = (() => {
    if (!user) return [];
    
    // Base items everyone has
    const common = [
      { to: '/', label: 'Home', icon: <Home className="h-4 w-4" /> },
    ];

   let specific = [];
    switch (user.role) {
      case 'Client':
        specific = [
          { to: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
          { to: '/profile', label: 'Profile', icon: <User className="h-4 w-4" /> },
          { to: '/chat/history', label: 'Messages', icon: <MessageSquare className="h-4 w-4" /> },
          { to: '/subscriptions', label: 'Subscriptions', icon: <ClipboardList className="h-4 w-4" /> },
          { to: '/diet-plans', label: 'Diet Plans', icon: <UtensilsCrossed className="h-4 w-4" /> },
          { to: '/payments', label: 'Payments', icon: <CreditCard className="h-4 w-4" /> },
          { to: '/trainers', label: 'Find Trainers', icon: <Users className="h-4 w-4" /> },
        ];
        break;
      case 'Trainer':
        specific = [
          { to: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
          { to: '/profile', label: 'Profile', icon: <User className="h-4 w-4" /> },
          { to: '/chat/history', label: 'Messages', icon: <MessageSquare className="h-4 w-4" /> },
          // Added Diet Plans for Trainer
          { to: '/diet-plans', label: 'Diet Plans', icon: <UtensilsCrossed className="h-4 w-4" /> }, 
        ];
        break;
      case 'Admin':
        specific = [
          { to: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
          { to: '/admin/users', label: 'Users', icon: <Users className="h-4 w-4" /> },
          { to: '/admin/trainers', label: 'Trainers', icon: <Dumbbell className="h-4 w-4" /> },
          // Added Diet Plans for Admin
          { to: '/diet-plans', label: 'Diet Plans', icon: <UtensilsCrossed className="h-4 w-4" /> }, 
        ];
        break;
    }
    return [...common, ...specific];
  })();

  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar - Desktop */}
      {isAuthenticated && (
        <aside className={cn(
          "hidden lg:flex lg:flex-col lg:border-r lg:border-border bg-card transition-all duration-300 relative",
          collapsed ? "lg:w-20" : "lg:w-64"
        )}>
          {/* Collapse Toggle */}
          <Button 
            variant="ghost" 
            size="icon" 
            className="absolute -right-3 top-20 h-6 w-6 rounded-full bg-primary text-white border border-border shadow-md z-50"
            onClick={() => setCollapsed(!collapsed)}
          >
            {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
          </Button>

          <div className="flex h-16 items-center gap-2 border-b border-border px-6 overflow-hidden">
            <Dumbbell className="h-6 w-6 text-primary shrink-0" />
            {!collapsed && <span className="text-lg font-bold font-heading text-foreground italic uppercase">GymFlow</span>}
          </div>

          <nav className="flex-1 space-y-1 p-4">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors mb-1",
                  location.pathname === item.to
                    ? 'bg-primary/10 text-primary'
                    : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
                  collapsed && "justify-center px-0"
                )}
              >
                <div className="shrink-0">{item.icon}</div>
                {!collapsed && <span>{item.label}</span>}
              </Link>
            ))}
          </nav>

          <div className="border-t border-border p-4">
            {!collapsed && (
              <div className="mb-3 px-3">
                <p className="text-sm font-black uppercase italic tracking-tighter text-foreground truncate">{user?.name}</p>
                <p className="text-[10px] font-bold uppercase text-primary tracking-widest">{user?.role}</p>
              </div>
            )}
            <Button variant="ghost" className={cn("w-full justify-start gap-2 text-muted-foreground hover:text-destructive", collapsed && "justify-center p-0")} onClick={handleLogout}>
              <LogOut className="h-4 w-4" />
              {!collapsed && "Log out"}
            </Button>
          </div>
        </aside>
      )}

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col">
        {isAuthenticated && (
          <header className="flex h-16 items-center justify-between border-b border-border px-4 lg:hidden">
            <div className="flex items-center gap-2">
              <Dumbbell className="h-5 w-5 text-primary" />
              <span className="font-bold font-heading text-foreground">GymFlow</span>
            </div>
            <Button variant="ghost" size="icon" onClick={() => setMobileOpen(!mobileOpen)}>
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </header>
        )}

        {/* Mobile Nav Overlay */}
        {mobileOpen && isAuthenticated && (
          <div className="border-b border-border bg-card p-4 lg:hidden animate-in slide-in-from-top duration-300">
            <nav className="space-y-1">
              {navItems.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium",
                    location.pathname === item.to ? 'bg-primary/10 text-primary' : 'text-muted-foreground'
                  )}
                >
                  {item.icon}
                  {item.label}
                </Link>
              ))}
            </nav>
            <Button variant="ghost" className="mt-2 w-full justify-start gap-2 text-muted-foreground" onClick={handleLogout}>
              <LogOut className="h-4 w-4" />
              Log out
            </Button>
          </div>
        )}

        <main className="flex-1 overflow-auto bg-[#fafafa] dark:bg-background">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;