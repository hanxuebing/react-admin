import {
  ChevronRight,
  LogOut,
  Maximize2,
  Menu,
  Minimize2,
  Moon,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Sun,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { deriveBreadcrumbs, flattenMenuLeaves } from '@/router/menu';
import type { AppRouteConfig, MenuItem } from '@/router/types';
import { useAuthStore } from '@/stores/auth-store';
import { useLayoutStore } from '@/stores/layout-store';
import { useTabsStore } from '@/stores/tabs-store';
import { ACCENT_COLORS, useThemeStore } from '@/stores/theme-store';

interface HeaderProps {
  routes: AppRouteConfig[];
  menuItems: MenuItem[];
}

export function Header({ routes, menuItems }: HeaderProps) {
  const location = useLocation();
  const navigate = useNavigate();

  const collapsed = useLayoutStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useLayoutStore((s) => s.toggleSidebar);
  const setMobileSidebarOpen = useLayoutStore((s) => s.setMobileSidebarOpen);

  const mode = useThemeStore((s) => s.mode);
  const accent = useThemeStore((s) => s.accent);
  const toggleMode = useThemeStore((s) => s.toggleMode);
  const setAccent = useThemeStore((s) => s.setAccent);

  const user = useAuthStore((s) => s.user);
  const clearSession = useAuthStore((s) => s.clearSession);
  const resetTabs = useTabsStore((s) => s.resetTabs);

  const [searchOpen, setSearchOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const breadcrumbs = useMemo(
    () => deriveBreadcrumbs(routes, location.pathname),
    [routes, location.pathname],
  );
  const searchableItems = useMemo(() => flattenMenuLeaves(menuItems), [menuItems]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleFullscreen = async () => {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen?.();
    } else {
      await document.exitFullscreen?.();
    }
  };

  const handleLogout = () => {
    clearSession();
    resetTabs();
    navigate('/login', { replace: true });
  };

  const initials = (user?.displayName || user?.username || 'AD').slice(0, 2).toUpperCase();

  return (
    <header className="flex h-12 shrink-0 items-center justify-between border-b border-border bg-card px-3">
      {/* Left: collapse + breadcrumbs */}
      <div className="flex items-center gap-2 min-w-0">
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-label="打开菜单"
          onClick={() => setMobileSidebarOpen(true)}
        >
          <Menu className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="hidden md:inline-flex"
          aria-label={collapsed ? '展开侧边栏' : '折叠侧边栏'}
          onClick={toggleSidebar}
        >
          {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
        </Button>

        <nav aria-label="面包屑" className="hidden sm:flex items-center gap-1 text-sm truncate">
          {breadcrumbs.map((crumb, idx) => (
            <span key={crumb.path} className="flex items-center gap-1 truncate">
              {idx > 0 && <ChevronRight className="h-3.5 w-3.5 text-muted-foreground shrink-0" />}
              <span
                className={cn(
                  'truncate',
                  idx === breadcrumbs.length - 1
                    ? 'font-medium text-foreground'
                    : 'text-muted-foreground',
                )}
              >
                {crumb.title}
              </span>
            </span>
          ))}
        </nav>
      </div>

      {/* Right: search, fullscreen, accent, theme, user */}
      <div className="flex items-center gap-1">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setSearchOpen(true)}
          className="h-8 gap-2 px-2.5 text-xs text-muted-foreground"
        >
          <Search className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">搜索菜单...</span>
          <kbd className="hidden sm:inline-flex h-5 items-center rounded border bg-muted px-1.5 font-mono text-[10px]">
            ⌘K
          </kbd>
        </Button>

        <Button
          variant="ghost"
          size="icon"
          aria-label="切换全屏"
          onClick={handleFullscreen}
          className="hidden sm:inline-flex"
        >
          {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
        </Button>

        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="切换主题主色">
              <Palette className="h-4 w-4" />
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-44 p-2.5">
            <div className="mb-2 text-xs font-medium text-muted-foreground">主题主色</div>
            <div className="grid grid-cols-5 gap-2">
              {ACCENT_COLORS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  title={item.label}
                  aria-label={item.label}
                  onClick={() => setAccent(item.value)}
                  className={cn(
                    'h-6 w-6 rounded-full border-2 transition-transform hover:scale-110 cursor-pointer',
                    accent === item.value ? 'border-foreground scale-110' : 'border-transparent',
                  )}
                  style={{ backgroundColor: item.swatch }}
                />
              ))}
            </div>
          </PopoverContent>
        </Popover>

        <Button
          variant="ghost"
          size="icon"
          aria-label={mode === 'dark' ? '切换浅色模式' : '切换深色模式'}
          onClick={toggleMode}
        >
          {mode === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label="用户菜单"
              className="ml-1 flex items-center gap-2 rounded-md px-2 py-1 text-sm hover:bg-accent transition-colors cursor-pointer"
            >
              <Avatar className="h-7 w-7">
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>
              <span className="hidden md:inline max-w-24 truncate font-medium">
                {user?.displayName || user?.username}
              </span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none">{user?.displayName}</p>
                <p className="text-xs text-muted-foreground">{user?.email}</p>
                <div className="flex flex-wrap gap-1 pt-1">
                  {user?.roles.map((r) => (
                    <Badge key={r} variant="secondary" className="text-[10px]">
                      {r}
                    </Badge>
                  ))}
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:text-destructive">
              <LogOut className="h-4 w-4" />
              退出登录
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Cmd+K Menu Search */}
      <CommandDialog open={searchOpen} onOpenChange={setSearchOpen}>
        <CommandInput placeholder="输入菜单名称快速跳转..." />
        <CommandList>
          <CommandEmpty>未找到匹配的菜单</CommandEmpty>
          <CommandGroup heading="可访问页面">
            {searchableItems.map((item) => {
              const Icon = item.icon;
              return (
                <CommandItem
                  key={item.path}
                  value={`${item.title} ${item.group} ${item.path}`}
                  onSelect={() => {
                    navigate(item.path);
                    setSearchOpen(false);
                  }}
                >
                  {Icon && <Icon className="h-4 w-4 text-muted-foreground" />}
                  <span>{item.title}</span>
                  <span className="ml-auto text-xs text-muted-foreground">{item.group}</span>
                </CommandItem>
              );
            })}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </header>
  );
}
