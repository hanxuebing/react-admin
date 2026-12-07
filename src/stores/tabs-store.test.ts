import { describe, expect, it } from 'vitest';
import {
  HOME_TAB,
  addOrUpdateTab,
  removeAllClosableTabs,
  removeOtherTabs,
  removeTab,
} from '@/stores/tabs-store';

describe('tabs store transitions', () => {
  it('adds new tabs without duplicating existing keys', () => {
    let tabs = [HOME_TAB];
    tabs = addOrUpdateTab(tabs, { key: '/system/users', path: '/system/users', title: '用户管理' });
    tabs = addOrUpdateTab(tabs, { key: '/system/users', path: '/system/users', title: '用户管理' });
    expect(tabs).toHaveLength(2);
  });

  it('refuses to close pinned tabs', () => {
    const result = removeTab([HOME_TAB], HOME_TAB.key, HOME_TAB.key);
    expect(result.tabs).toHaveLength(1);
    expect(result.nextActiveKey).toBe(HOME_TAB.key);
  });

  it('selects adjacent tab when closing the active tab', () => {
    const tabs = [
      HOME_TAB,
      { key: '/system/users', path: '/system/users', title: '用户管理', revision: 0 },
      { key: '/system/access', path: '/system/access', title: '权限说明', revision: 0 },
    ];
    const result = removeTab(tabs, '/system/users', '/system/users');
    expect(result.tabs.map((t) => t.key)).toEqual(['/dashboard', '/system/access']);
    expect(result.nextActiveKey).toBe('/system/access');
  });

  it('keeps pinned tabs when closing others or closing all', () => {
    const tabs = [
      HOME_TAB,
      { key: '/system/users', path: '/system/users', title: '用户管理', revision: 0 },
      { key: '/system/access', path: '/system/access', title: '权限说明', revision: 0 },
    ];
    expect(removeOtherTabs(tabs, '/system/users').map((t) => t.key)).toEqual([
      '/dashboard',
      '/system/users',
    ]);
    expect(removeAllClosableTabs(tabs).map((t) => t.key)).toEqual(['/dashboard']);
  });
});
