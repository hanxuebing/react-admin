import { useQuery } from '@tanstack/react-query';
import { Activity as ActivityIcon, ArrowDownRight, ArrowUpRight, Clock } from 'lucide-react';
import { useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useAuthStore } from '@/stores/auth-store';
import { fetchDashboardOverview } from './api';

export function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const [quickNote, setQuickNote] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['dashboard', 'overview'],
    queryFn: fetchDashboardOverview,
  });

  return (
    <div className="space-y-4">
      {/* Welcome Banner */}
      <Card>
        <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-lg font-semibold">
              你好，{user?.displayName || user?.username}
            </h1>
            <p className="mt-0.5 text-xs text-muted-foreground">
              当前角色：{user?.roles.join(', ')} · 权限码数量：{user?.permissions.length ?? 0}
            </p>
          </div>
          <div className="flex items-center gap-2 sm:w-80">
            <Input
              aria-label="工作台便签"
              placeholder="输入便签并切去其他标签页，体验 <Activity> 保活..."
              value={quickNote}
              onChange={(e) => setQuickNote(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* KPI Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {(isLoading ? Array.from({ length: 4 }) : (data?.metrics ?? [])).map((item, idx) => {
          const metric = item as
            | { label: string; value: string; delta: string; trend: 'up' | 'down' }
            | undefined;
          return (
            <Card key={metric?.label ?? idx}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardDescription>{metric?.label ?? '加载中...'}</CardDescription>
                {metric && (
                  <Badge variant={metric.trend === 'up' ? 'success' : 'secondary'}>
                    {metric.trend === 'up' ? (
                      <ArrowUpRight className="mr-0.5 h-3 w-3" />
                    ) : (
                      <ArrowDownRight className="mr-0.5 h-3 w-3" />
                    )}
                    {metric.delta}
                  </Badge>
                )}
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold tracking-tight">
                  {metric?.value ?? '--'}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Chart + Recent Activity */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ActivityIcon className="h-4 w-4 text-primary" />
              近 7 日访问与订单趋势
            </CardTitle>
            <CardDescription>基于 Recharts 与主题主色自动适配暗黑模式</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.traffic ?? []}>
                <defs>
                  <linearGradient id="visitsGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="day" stroke="var(--muted-foreground)" fontSize={12} />
                <YAxis stroke="var(--muted-foreground)" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--card)',
                    borderColor: 'var(--border)',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="visits"
                  name="访问量"
                  stroke="var(--primary)"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#visitsGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" />
              近期动态
            </CardTitle>
            <CardDescription>系统关键操作流水</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3.5">
              {(data?.activities ?? []).map((act) => (
                <li
                  key={act.id}
                  className="flex items-start justify-between gap-2 border-b border-border/60 pb-3 last:border-0 last:pb-0"
                >
                  <div className="text-sm">
                    <span className="font-medium">{act.user}</span>{' '}
                    <span className="text-muted-foreground">{act.action}</span>
                  </div>
                  <span className="shrink-0 text-xs text-muted-foreground">{act.time}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
