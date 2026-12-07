import { Pin, RefreshCw, X, XCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from '@/components/ui/context-menu';
import { cn } from '@/lib/utils';
import { useTabsStore } from '@/stores/tabs-store';

export function TabBar() {
  const navigate = useNavigate();
  const tabs = useTabsStore((s) => s.tabs);
  const activeKey = useTabsStore((s) => s.activeKey);
  const closeTab = useTabsStore((s) => s.closeTab);
  const closeOtherTabs = useTabsStore((s) => s.closeOtherTabs);
  const closeAllTabs = useTabsStore((s) => s.closeAllTabs);
  const refreshTab = useTabsStore((s) => s.refreshTab);

  const handleClose = (key: string) => {
    const nextPath = closeTab(key);
    if (nextPath !== activeKey) {
      navigate(nextPath);
    }
  };

  return (
    <div
      role="tablist"
      aria-label="已打开标签页"
      className="flex h-9 shrink-0 items-center gap-1 overflow-x-auto border-b border-border bg-card px-2.5"
    >
      {tabs.map((tab) => {
        const isActive = tab.key === activeKey;
        return (
          <ContextMenu key={tab.key}>
            <ContextMenuTrigger asChild>
              <div
                role="tab"
                aria-selected={isActive}
                onClick={() => navigate(tab.path)}
                className={cn(
                  'group flex h-7 shrink-0 items-center gap-1.5 rounded-sm border px-2.5 text-xs transition-colors cursor-pointer select-none',
                  isActive
                    ? 'border-primary/30 bg-primary/10 font-medium text-primary'
                    : 'border-transparent bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                {tab.pinned && <Pin className="h-3 w-3 opacity-70" />}
                <span className="max-w-28 truncate">{tab.title}</span>
                {!tab.pinned && (
                  <button
                    type="button"
                    aria-label={`关闭 ${tab.title}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleClose(tab.key);
                    }}
                    className="rounded-xs p-0.5 opacity-60 hover:bg-foreground/10 hover:opacity-100 cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            </ContextMenuTrigger>

            <ContextMenuContent>
              <ContextMenuItem
                onClick={() => {
                  if (!isActive) navigate(tab.path);
                  refreshTab(tab.key);
                }}
              >
                <RefreshCw className="h-3.5 w-3.5" />
                刷新当前页
              </ContextMenuItem>
              <ContextMenuSeparator />
              <ContextMenuItem disabled={tab.pinned} onClick={() => handleClose(tab.key)}>
                <X className="h-3.5 w-3.5" />
                关闭当前
              </ContextMenuItem>
              <ContextMenuItem
                onClick={() => {
                  const next = closeOtherTabs(tab.key);
                  navigate(next);
                }}
              >
                <XCircle className="h-3.5 w-3.5" />
                关闭其他
              </ContextMenuItem>
              <ContextMenuItem
                onClick={() => {
                  const next = closeAllTabs();
                  navigate(next);
                }}
              >
                <XCircle className="h-3.5 w-3.5" />
                关闭全部
              </ContextMenuItem>
            </ContextMenuContent>
          </ContextMenu>
        );
      })}
    </div>
  );
}
