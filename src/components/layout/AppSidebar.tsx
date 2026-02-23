import {
  LayoutTemplate,
  MessageSquareMore,
  Telescope,
  Settings2,
  LogOut,
  Youtube,
  Sparkles,
  Users2,
  Activity,
  Clapperboard
} from 'lucide-react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';
import { ModeToggle } from '@/components/mode-toggle';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarGroupLabel,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { useEffect, useState } from 'react';
import { youtubeService } from '@/lib/youtube';

const navItems = [
  { title: 'Dashboard', url: '/dashboard', icon: LayoutTemplate, color: 'text-blue-500' },
  { title: 'Comments', url: '/comments', icon: MessageSquareMore, color: 'text-purple-500' },
  { title: 'Researcher', url: '/researcher', icon: Telescope, color: 'text-emerald-500' },
  { title: 'Settings', url: '/settings', icon: Settings2, color: 'text-amber-500' },
];

export function AppSidebar() {
  const { signOut, user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    subscribers: '0',
    views: '0',
    videos: '0',
  });

  useEffect(() => {
    if (user) {
      fetchAnalytics();
    }
  }, [user]);

  const fetchAnalytics = async () => {
    try {
      const channelData = await youtubeService.getChannel();
      if (channelData.items?.[0]) {
        const item = channelData.items[0];
        setStats({
          subscribers: parseInt(item.statistics.subscriberCount).toLocaleString(),
          views: parseInt(item.statistics.viewCount).toLocaleString(),
          videos: item.statistics.videoCount,
        });
      }
    } catch (error) {
      console.error('Failed to fetch sidebar analytics:', error);
    }
  };

  return (
    <Sidebar className="border-r border-border">
      <SidebarHeader className="p-4 border-b border-border">
        <div className="flex items-center gap-3">
          <img src="/logo.png" alt="Logo" className="h-10 w-auto object-contain" />
          <div className="flex flex-col flex-1">
            <span className="font-black text-foreground tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500 text-lg leading-none">
              AI AUTO REPLIER
            </span>
            <span className="text-[8px] text-muted-foreground uppercase font-black tracking-[0.2em] mt-0.5">
              Intelligent Automation
            </span>
          </div>
          <ModeToggle />
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2 py-4">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const isActive = location.pathname === item.url;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild>
                      <NavLink
                        to={item.url}
                        className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${isActive
                          ? 'bg-gradient-to-r from-red-500 via-purple-500 to-blue-500 text-white'
                          : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                          }`}
                      >
                        <item.icon className={cn("h-4 w-4", !isActive && item.color)} />
                        <span>{item.title}</span>
                        {item.title === 'Comments' && (
                          <span className="ml-auto flex h-5 w-5 items-center justify-center rounded-full bg-accent text-xs font-bold text-accent-foreground">
                            <Sparkles className="h-3 w-3" />
                          </span>
                        )}
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

      </SidebarContent>

      <SidebarFooter className="p-4 border-t border-border">
        <div className="flex items-center gap-3 mb-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-muted">
            <span className="text-sm font-medium text-foreground">
              {user?.email?.charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground truncate">
              {user?.email}
            </p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start text-muted-foreground hover:text-destructive"
          onClick={async () => {
            await signOut();
            navigate('/');
          }}
        >
          <LogOut className="mr-2 h-4 w-4" />
          Sign Out
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
