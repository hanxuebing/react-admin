/**
 * Single-file local mock adapter for out-of-the-box evaluation & testing.
 * To connect to a real backend: set VITE_USE_MOCK=false and delete this file.
 */
import type { AxiosAdapter, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import type { UserProfile } from '@/stores/auth-store';

export interface MockUserRecord {
  id: string;
  username: string;
  displayName: string;
  email: string;
  role: 'admin' | 'editor' | 'viewer';
  status: 'active' | 'disabled';
  department: string;
  createdAt: string;
}

const DEMO_ACCOUNTS: Record<string, { password: string; token: string; profile: UserProfile }> = {
  admin: {
    password: '123456',
    token: 'mock-token-admin',
    profile: {
      id: 'u-1',
      username: 'admin',
      displayName: '系统管理员',
      email: 'admin@blueprint.dev',
      roles: ['admin'],
      permissions: ['user:view', 'user:create', 'user:edit', 'user:delete'],
    },
  },
  viewer: {
    password: '123456',
    token: 'mock-token-viewer',
    profile: {
      id: 'u-2',
      username: 'viewer',
      displayName: '只读访客',
      email: 'viewer@blueprint.dev',
      roles: ['viewer'],
      permissions: ['user:view'],
    },
  },
};

const INITIAL_USERS: MockUserRecord[] = [
  {
    id: '1001',
    username: 'lin.chen',
    displayName: '陈林',
    email: 'lin.chen@blueprint.dev',
    role: 'admin',
    status: 'active',
    department: '平台架构部',
    createdAt: '2026-01-12',
  },
  {
    id: '1002',
    username: 'su.wang',
    displayName: '王苏',
    email: 'su.wang@blueprint.dev',
    role: 'editor',
    status: 'active',
    department: '产品研发部',
    createdAt: '2026-02-04',
  },
  {
    id: '1003',
    username: 'ming.zhao',
    displayName: '赵明',
    email: 'ming.zhao@blueprint.dev',
    role: 'viewer',
    status: 'active',
    department: '数据分析组',
    createdAt: '2026-02-19',
  },
  {
    id: '1004',
    username: 'yu.zhou',
    displayName: '周宇',
    email: 'yu.zhou@blueprint.dev',
    role: 'editor',
    status: 'disabled',
    department: '增长运营部',
    createdAt: '2026-03-08',
  },
  {
    id: '1005',
    username: 'xin.li',
    displayName: '李欣',
    email: 'xin.li@blueprint.dev',
    role: 'admin',
    status: 'active',
    department: '安全合规组',
    createdAt: '2026-04-01',
  },
  {
    id: '1006',
    username: 'han.xu',
    displayName: '许涵',
    email: 'han.xu@blueprint.dev',
    role: 'viewer',
    status: 'active',
    department: '客户成功部',
    createdAt: '2026-05-15',
  },
];

let usersDb: MockUserRecord[] = INITIAL_USERS.map((u) => ({ ...u }));

export function resetMockDb() {
  usersDb = INITIAL_USERS.map((u) => ({ ...u }));
}

function makeResponse<T>(
  config: InternalAxiosRequestConfig,
  data: T,
  status = 200,
): AxiosResponse {
  return {
    data,
    status,
    statusText: status === 200 ? 'OK' : 'Error',
    headers: {},
    config,
  };
}

function makeError(config: InternalAxiosRequestConfig, status: number, message: string) {
  const err = new Error(message) as Error & { response?: AxiosResponse };
  err.response = makeResponse(config, { code: status, data: null, message }, status);
  return Promise.reject(err);
}

export function createMockAdapter(): AxiosAdapter {
  return async (config) => {
    // Keep tests instant while giving interactive dev a subtle realistic feel
    if (import.meta.env.MODE !== 'test') {
      await new Promise((r) => setTimeout(r, 120));
    }

    const method = (config.method || 'get').toLowerCase();
    const rawUrl = config.url || '';
    const path = rawUrl.replace(/^\/api/, '').split('?')[0] || '';
    const body =
      typeof config.data === 'string' && config.data.length > 0
        ? JSON.parse(config.data)
        : (config.data ?? {});

    // POST /auth/login
    if (method === 'post' && path === '/auth/login') {
      const account = DEMO_ACCOUNTS[String(body.username || '')];
      if (!account || account.password !== body.password) {
        return makeResponse(config, {
          code: 4001,
          data: null,
          message: '用户名或密码错误（演示账号：admin / 123456 或 viewer / 123456）',
        });
      }
      return makeResponse(config, {
        code: 0,
        data: { token: account.token, user: account.profile },
        message: 'ok',
      });
    }

    // Check auth token for protected mock routes
    const authHeader = String(config.headers?.Authorization || '');
    const token = authHeader.replace(/^Bearer\s+/i, '');
    const authedAccount = Object.values(DEMO_ACCOUNTS).find((a) => a.token === token);
    if (!authedAccount) {
      return makeError(config, 401, '未授权或登录已过期');
    }

    // GET /auth/me
    if (method === 'get' && path === '/auth/me') {
      return makeResponse(config, { code: 0, data: authedAccount.profile, message: 'ok' });
    }

    // GET /dashboard/overview
    if (method === 'get' && path === '/dashboard/overview') {
      return makeResponse(config, {
        code: 0,
        data: {
          metrics: [
            { label: '活跃用户数', value: '12,846', delta: '+14.2%', trend: 'up' },
            { label: '日均请求量', value: '284.5K', delta: '+8.6%', trend: 'up' },
            { label: '订单转化率', value: '36.8%', delta: '+2.4%', trend: 'up' },
            { label: '系统错误率', value: '0.08%', delta: '-0.03%', trend: 'down' },
          ],
          traffic: [
            { day: '周一', visits: 3200, orders: 1240 },
            { day: '周二', visits: 4100, orders: 1580 },
            { day: '周三', visits: 3850, orders: 1490 },
            { day: '周四', visits: 5200, orders: 2100 },
            { day: '周五', visits: 4900, orders: 1960 },
            { day: '周六', visits: 3600, orders: 1420 },
            { day: '周日', visits: 4300, orders: 1750 },
          ],
          activities: [
            { id: 'a1', user: '陈林', action: '更新了系统权限策略', time: '5 分钟前' },
            { id: 'a2', user: '王苏', action: '发布了工作台新版本指标', time: '28 分钟前' },
            { id: 'a3', user: '李欣', action: '完成了季度安全合规审计', time: '2 小时前' },
            { id: 'a4', user: '赵明', action: '导出了本月活跃用户报表', time: '昨天 18:40' },
          ],
        },
        message: 'ok',
      });
    }

    // GET /users
    if (method === 'get' && path === '/users') {
      const params = (config.params ?? {}) as {
        keyword?: string;
        status?: string;
        page?: number;
        pageSize?: number;
      };
      const keyword = (params.keyword || '').trim().toLowerCase();
      const status = params.status || 'all';
      const page = Number(params.page || 1);
      const pageSize = Number(params.pageSize || 10);

      let filtered = usersDb;
      if (keyword) {
        filtered = filtered.filter(
          (u) =>
            u.displayName.toLowerCase().includes(keyword) ||
            u.username.toLowerCase().includes(keyword) ||
            u.email.toLowerCase().includes(keyword) ||
            u.department.toLowerCase().includes(keyword),
        );
      }
      if (status !== 'all') {
        filtered = filtered.filter((u) => u.status === status);
      }
      const total = filtered.length;
      const start = (page - 1) * pageSize;
      const list = filtered.slice(start, start + pageSize);
      return makeResponse(config, {
        code: 0,
        data: { list, total, page, pageSize },
        message: 'ok',
      });
    }

    // POST /users
    if (method === 'post' && path === '/users') {
      const created: MockUserRecord = {
        id: String(Date.now()).slice(-4),
        username: body.username,
        displayName: body.displayName,
        email: body.email,
        role: body.role || 'viewer',
        status: body.status || 'active',
        department: body.department || '研发部',
        createdAt: new Date().toISOString().slice(0, 10),
      };
      usersDb = [created, ...usersDb];
      return makeResponse(config, { code: 0, data: created, message: 'ok' });
    }

    // PUT /users/:id
    const putMatch = path.match(/^\/users\/([^/]+)$/);
    if (method === 'put' && putMatch) {
      const id = putMatch[1]!;
      let updated: MockUserRecord | null = null;
      usersDb = usersDb.map((u) => {
        if (u.id === id) {
          const next: MockUserRecord = { ...u, ...body, id };
          updated = next;
          return next;
        }
        return u;
      });
      if (!updated) return makeError(config, 404, '用户不存在');
      return makeResponse(config, { code: 0, data: updated, message: 'ok' });
    }

    // DELETE /users/:id
    const delMatch = path.match(/^\/users\/([^/]+)$/);
    if (method === 'delete' && delMatch) {
      const id = delMatch[1];
      usersDb = usersDb.filter((u) => u.id !== id);
      return makeResponse(config, { code: 0, data: { id }, message: 'ok' });
    }

    return makeError(config, 404, `Mock route not found: ${method.toUpperCase()} ${path}`);
  };
}
