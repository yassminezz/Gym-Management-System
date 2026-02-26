import { useState } from 'react';
import { NavLink } from './NavLink'; 
import { useAuth } from '../lib/auth';
import { 
  Dumbbell, LayoutDashboard, User, MessageSquare, 
  ChevronLeft, ChevronRight, LogOut, Home 
} from 'lucide-react';
import { Button } from './ui/button';
import { cn } from '@/lib/utils';

export const Sidebar = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const { logout, user } = useAuth();

  const navItems = [
    { to: "/", icon: Home, label: "Landing Page" },
    { to: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
    { to: user?.role?.toUpperCase() === 'TRAINER' ? "/profile" : "/profile", icon: User, label: "Profile" },
    { to: "/chat/history", icon: MessageSquare, label: "Messages" },
  ];

  return (
    <aside className={cn(
      "relative h-screen bg-card border-r border-border transition-all duration-300 flex flex-col z-40 shadow-2xl",
      isCollapsed ? "w-20" : "w-64"
    )}>
      <Button 
        variant="ghost" size="icon"
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -right-3 top-12 h-6 w-6 rounded-full bg-primary text-white border border-accent/20 shadow-lg z-50 hover:bg-accent"
      >
        {isCollapsed ? <ChevronRight size={10} /> : <ChevronLeft size={10} />}
      </Button>

      <div className="p-8 flex items-center gap-3 overflow-hidden">
        <Dumbbell className="h-8 w-8 text-accent shrink-0" />
        {!isCollapsed && (
          <span className="font-black italic uppercase tracking-tighter text-xl text-white">
            Gym<span className="text-accent">Flow</span>
          </span>
        )}
      </div>

      <nav className="flex-1 px-4 space-y-2 mt-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className="flex items-center gap-4 p-3 rounded-xl transition-all text-muted-foreground hover:bg-primary/20 hover:text-accent group"
              activeClassName="bg-primary/30 text-accent border border-accent/20 font-bold"
            >
              <Icon size={20} className="shrink-0" />
              {!isCollapsed && <span className="text-[10px] uppercase tracking-[0.3em] font-black">{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-6 border-t border-border bg-white/[0.01]">
        <div className={cn("flex items-center gap-3 mb-6 px-2", isCollapsed && "justify-center")}>
            <div className="h-9 w-9 rounded-xl bg-primary/30 border border-accent/20 flex items-center justify-center text-accent font-black text-xs uppercase">
              {user?.name?.[0]}
            </div>
            {!isCollapsed && (
              <div className="overflow-hidden">
                <p className="text-[10px] font-black uppercase truncate text-white italic leading-none">{user?.name}</p>
                <p className="text-[8px] text-accent font-bold uppercase tracking-widest mt-1">{user?.role}</p>
              </div>
            )}
        </div>
        <Button variant="ghost" onClick={logout} className={cn("w-full justify-start gap-4 text-red-500/60 hover:text-red-500", isCollapsed && "px-2")}>
          <LogOut size={20} />
          {!isCollapsed && <span className="text-[10px] font-black uppercase tracking-widest">Disconnect</span>}
        </Button>
      </div>
    </aside>
  );
};