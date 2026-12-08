import { QueryClient } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { resetMockDb } from '@/api/mock';
import { AppProviders } from '@/App';
import { AppRoutes } from '@/router';
import { useAuthStore } from '@/stores/auth-store';
import { useTabsStore } from '@/stores/tabs-store';

function renderApp(initialEntries: string[] = ['/dashboard']) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  return render(
    <AppProviders queryClient={queryClient}>
      <MemoryRouter initialEntries={initialEntries}>
        <AppRoutes />
      </MemoryRouter>
    </AppProviders>,
  );
}

describe('Admin Blueprint integration flows', () => {
  beforeEach(() => {
    resetMockDb();
    useAuthStore.getState().clearSession();
    useTabsStore.getState().resetTabs();
  });

  it('redirects unauthenticated users to login and signs in as admin', async () => {
    const user = userEvent.setup();
    renderApp(['/dashboard']);

    expect(await screen.findByText('欢迎登录')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /登\s*录/ }));

    expect(await screen.findByText('你好，系统管理员')).toBeInTheDocument();
    expect(screen.getByText('用户管理')).toBeInTheDocument();
    expect(screen.getByText('权限说明')).toBeInTheDocument();
  });

  it('enforces role/permission guards for viewer account (403 route & hidden CRUD buttons)', async () => {
    const user = userEvent.setup();
    renderApp(['/system/access']);

    expect(await screen.findByText('欢迎登录')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '只读访客 (viewer)' }));
    await user.click(screen.getByRole('button', { name: /登\s*录/ }));

    // Redirected to /system/access -> should show 403 Forbidden
    expect(await screen.findByText('403 无权访问')).toBeInTheDocument();

    // Return to dashboard and navigate to Users
    await user.click(screen.getByRole('button', { name: '返回工作台' }));
    expect(await screen.findByText('你好，只读访客')).toBeInTheDocument();
    expect(screen.queryByText('权限说明')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '用户管理' }));
    expect(await screen.findByText('lin.chen@blueprint.dev')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '新增用户' })).not.toBeInTheDocument();
  });

  it('preserves Dashboard draft state across View Tab switches via React 19 <Activity>', async () => {
    const user = userEvent.setup();
    useAuthStore.getState().setSession('mock-token-admin', {
      id: 'u-1',
      username: 'admin',
      displayName: '系统管理员',
      email: 'admin@blueprint.dev',
      roles: ['admin'],
      permissions: ['user:view', 'user:create', 'user:edit', 'user:delete'],
    });

    renderApp(['/dashboard']);

    const noteInput = await screen.findByLabelText('工作台便签');
    await user.type(noteInput, '保留中的草稿内容');
    expect(noteInput).toHaveValue('保留中的草稿内容');

    // Switch to Users tab
    await user.click(screen.getByRole('button', { name: '用户管理' }));
    expect(await screen.findByText('lin.chen@blueprint.dev')).toBeInTheDocument();

    // Switch back to Dashboard tab -> draft should still be intact
    await user.click(screen.getByRole('tab', { name: '工作台' }));
    expect(screen.getByLabelText('工作台便签')).toHaveValue('保留中的草稿内容');
  });

  it('supports creating and deleting a user in the Users Feature Module', async () => {
    const user = userEvent.setup();
    useAuthStore.getState().setSession('mock-token-admin', {
      id: 'u-1',
      username: 'admin',
      displayName: '系统管理员',
      email: 'admin@blueprint.dev',
      roles: ['admin'],
      permissions: ['user:view', 'user:create', 'user:edit', 'user:delete'],
    });

    renderApp(['/system/users']);
    expect(await screen.findByText('陈林')).toBeInTheDocument();

    // Create a new user
    await user.click(screen.getByRole('button', { name: '新增用户' }));
    await user.type(screen.getByLabelText('用户名'), 'test.member');
    await user.type(screen.getByLabelText('姓名'), '测试成员');
    await user.type(screen.getByLabelText('邮箱'), 'test@blueprint.dev');
    await user.type(screen.getByLabelText('部门'), '质量保障部');
    await user.click(screen.getByRole('button', { name: '确定保存' }));

    expect(await screen.findByText('测试成员')).toBeInTheDocument();

    // Delete the newly created user (first row)
    const deleteButtons = screen.getAllByRole('button', { name: '删除' });
    await user.click(deleteButtons[0]!);
    await user.click(screen.getByRole('button', { name: '确认删除' }));

    await waitFor(() => {
      expect(screen.queryByText('测试成员')).not.toBeInTheDocument();
    });
  });

  it('toggles semi-dark sidebar from header theme popover', async () => {
    const user = userEvent.setup();
    useAuthStore.getState().setSession('mock-token-admin', {
      id: 'u-1',
      username: 'admin',
      displayName: '系统管理员',
      email: 'admin@blueprint.dev',
      roles: ['admin'],
      permissions: ['user:view', 'user:create', 'user:edit', 'user:delete'],
    });

    const { container } = renderApp(['/dashboard']);
    await screen.findByText('你好，系统管理员');

    await user.click(screen.getByRole('button', { name: '切换主题主色' }));
    const toggle = await screen.findByRole('switch', { name: '半深色侧边栏' });
    expect(toggle).toHaveAttribute('aria-checked', 'false');

    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-checked', 'true');
    expect(container.querySelector('aside')).toHaveClass('dark');
  });
});
