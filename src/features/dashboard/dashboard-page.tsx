import { useQuery } from '@tanstack/react-query';
import {
  Activity as ActivityIcon,
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  Clock,
  Download,
  Eye,
  NotebookPen,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth-store';
import { fetchDashboardOverview } from './api';

const KPI_ICONS = [Users, Eye, Download, ActivityIcon] as const;
const KPI_TOTALS = ['总用户量 120,000', '总访问量 500,000', '总转化量 120,000', 'SLA 可用率 99.92%'];

export function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const [quickNote, setQuickNote] = useState('');
  const [chartTab, setChartTab] = useState<'trends' | 'orders'>('trends');

  const { data, isLoading } = useQuery({
    queryKey: ['dashboard', 'overview'],
    queryFn: fetchDashboardOverview,
  });

  return (
    <div className="space-y-4">
      {/* vben-style Workbench Welcome Header */}
      <Card>
        <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-lg font-semibold tracking-tight">
              你好，{user?.displayName || user?.username}
            </h1>
            <p className="mt-1 text-xs text-muted-foreground">
              当前角色：{user?.roles.join(', ')} · 权限码数量：{user?.permissions.length ?? 0}
            </p>
          </div>
          <div className="flex items-center gap-2 sm:w-80">
            <NotebookPen className="h-4 w-4 shrink-0 text-muted-foreground" />
            <Input
              aria-label="工作台便签"
              placeholder="输入便签并切去其他标签页，体验 <Activity> 保活..."
              value={quickNote}
              onChange={(e) => setQuickNote(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* vben AnalysisOverview 4-Column KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {(isLoading ? Array.from({ length: 4 }) : (data?.metrics ?? [])).map((item, idx) => {
          const metric = item as
            | { label: string; value: string; delta: string; trend: 'up' | 'down' }
            | undefined;
          const Icon = KPI_ICONS[idx % KPI_ICONS.length]!;
          return (
            <Card key={metric?.label ?? idx} className="overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {metric?.label ?? '加载中...'}
                </CardTitle>
                <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/10 text-primary">
                  <Icon className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-baseline justify-between">
                  <span className="text-2xl font-bold tracking-tight">
                    {metric?.value ?? '--'}
                  </span>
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
                </div>
                <div className="border-t border-border/60 pt-2 text-xs text-muted-foreground">
                  {KPI_TOTALS[idx]}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* vben AnalysisChartsTabs + Recent Activity */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <div>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-primary" />
                数据概览
              </CardTitle>
              <CardDescription className="mt-1">近 7 日核心指标走势</CardDescription>
            </div>
            <div className="inline-flex rounded-md bg-muted p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setChartTab('trends')}
                className={cn(
                  'rounded-sm px-2.5 py-1 transition-colors cursor-pointer',
                  chartTab === 'trends'
                    ? 'bg-card font-medium text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                流量趋势
              </button>
              <button
                type="button"
                onClick={() => setChartTab('orders')}
                className={cn(
                  'rounded-sm px-2.5 py-1 transition-colors cursor-pointer',
                  chartTab === 'orders'
                    ? 'bg-card font-medium text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                订单分布
              </button>
            </div>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              {chartTab === 'trends' ? (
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
                      backgroundColor: 'var(--popover)',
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
              ) : (
                <BarChart data={data?.traffic ?? []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="day" stroke="var(--muted-foreground)" fontSize={12} />
                  <YAxis stroke="var(--muted-foreground)" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--popover)',
                      borderColor: 'var(--border)',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="orders" name="订单量" fill="var(--primary)" radius={[4, 4, 0, 0]} />
                </BarChart>
              )}
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" />
              最新动态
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
