import { create } from 'zustand';

export interface ViewTab {
  key: string;
  path: string;
  title: string;
  pinned?: boolean;
  keepAlive?: boolean;
  revision: number;
}

export const HOME_TAB: ViewTab = {
  key: '/dashboard',
  path: '/dashboard',
  title: '工作台',
  pinned: true,
  keepAlive: true,
  revision: 0,
};

export function addOrUpdateTab(tabs: ViewTab[], incoming: Omit<ViewTab, 'revision'>): ViewTab[] {
  const existing = tabs.find((t) => t.key === incoming.key);
  if (existing) {
    return tabs.map((t) =>
      t.key === incoming.key ? { ...t, title: incoming.title, path: incoming.path } : t,
    );
  }
  return [...tabs, { ...incoming, revision: 0 }];
}

export function removeTab(
  tabs: ViewTab[],
  activeKey: string,
  targetKey: string,
): { tabs: ViewTab[]; nextActiveKey: string } {
  const target = tabs.find((t) => t.key === targetKey);
  if (!target || target.pinned) {
    return { tabs, nextActiveKey: activeKey };
  }
  const index = tabs.findIndex((t) => t.key === targetKey);
  const nextTabs = tabs.filter((t) => t.key !== targetKey);

  if (activeKey !== targetKey) {
    return { tabs: nextTabs, nextActiveKey: activeKey };
  }
  const fallback = nextTabs[index] ?? nextTabs[index - 1] ?? HOME_TAB;
  return { tabs: nextTabs, nextActiveKey: fallback.key };
}

export function removeOtherTabs(tabs: ViewTab[], keepKey: string): ViewTab[] {
  return tabs.filter((t) => t.pinned || t.key === keepKey);
}

export function removeAllClosableTabs(tabs: ViewTab[]): ViewTab[] {
  const pinned = tabs.filter((t) => t.pinned);
  return pinned.length > 0 ? pinned : [HOME_TAB];
}

interface TabsState {
  tabs: ViewTab[];
  activeKey: string;
  openTab: (tab: Omit<ViewTab, 'revision'>) => void;
  setActiveKey: (key: string) => void;
  closeTab: (key: string) => string;
  closeOtherTabs: (key: string) => string;
  closeAllTabs: () => string;
  refreshTab: (key: string) => void;
  resetTabs: () => void;
}

export const useTabsStore = create<TabsState>((set, get) => ({
  tabs: [HOME_TAB],
  activeKey: HOME_TAB.key,
  openTab: (tab) =>
    set((state) => ({
      tabs: addOrUpdateTab(state.tabs, tab),
      activeKey: tab.key,
    })),
  setActiveKey: (key) => set({ activeKey: key }),
  closeTab: (key) => {
    const result = removeTab(get().tabs, get().activeKey, key);
    set({ tabs: result.tabs, activeKey: result.nextActiveKey });
    return result.nextActiveKey;
  },
  closeOtherTabs: (key) => {
    const nextTabs = removeOtherTabs(get().tabs, key);
    set({ tabs: nextTabs, activeKey: key });
    return key;
  },
  closeAllTabs: () => {
    const nextTabs = removeAllClosableTabs(get().tabs);
    const nextKey = nextTabs[0]?.key ?? HOME_TAB.key;
    set({ tabs: nextTabs, activeKey: nextKey });
    return nextKey;
  },
  refreshTab: (key) =>
    set((state) => ({
      tabs: state.tabs.map((t) => (t.key === key ? { ...t, revision: t.revision + 1 } : t)),
    })),
  resetTabs: () => set({ tabs: [HOME_TAB], activeKey: HOME_TAB.key }),
}));
