import { zodResolver } from '@hookform/resolvers/zod';
import { Layers, Lock, ShieldCheck, Sparkles, User } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuthStore } from '@/stores/auth-store';
import { loginApi } from './api';

const loginSchema = z.object({
  username: z.string().min(1, '请输入用户名'),
  password: z.string().min(1, '请输入密码'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const setSession = useAuthStore((s) => s.setSession);
  const [submitting, setSubmitting] = useState(false);

  const from = (location.state as { from?: string } | null)?.from || '/dashboard';
  const useMock = import.meta.env.VITE_USE_MOCK === 'true' || import.meta.env.MODE === 'test';

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: 'admin',
      password: '123456',
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setSubmitting(true);
    try {
      const res = await loginApi(values);
      setSession(res.token, res.user);
      toast.success(`欢迎回来，${res.user.displayName}`);
      navigate(from, { replace: true });
    } catch {
      // Error toast is already surfaced by the HTTP interceptor
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen w-full lg:grid-cols-2 bg-background">
      {/* Left Vben-style Brand Showcase */}
      <div className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-12 text-white">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow">
            <Layers className="h-5 w-5" />
          </div>
          <span className="text-lg font-semibold tracking-tight">Admin Blueprint</span>
        </div>

        <div className="max-w-md space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs text-slate-200">
            <Sparkles className="h-3.5 w-3.5" />
            React 19.2 · shadcn/ui · AI-Agent Friendly
          </div>
          <h1 className="text-3xl font-bold leading-tight tracking-tight">
            轻量、透明、高还原的现代后台蓝图模板
          </h1>
          <p className="text-sm leading-relaxed text-slate-300">
            借鉴 vue-vben-admin 的经典布局与交互体验，去除 Monorepo
            与黑盒二次封装，采用扁平的 Feature Module 架构与 React 19 原生 Keep-Alive。
          </p>
          <div className="grid grid-cols-2 gap-3 pt-2 text-xs text-slate-300">
            <div className="rounded-lg border border-white/10 bg-white/5 p-3">
              <div className="font-medium text-white">React 19 &lt;Activity&gt;</div>
              <div className="mt-1 opacity-80">官方原生多标签状态保活</div>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/5 p-3">
              <div className="font-medium text-white">AGENTS.md 契约</div>
              <div className="mt-1 opacity-80">面向人类与 Coding Agent 优化</div>
            </div>
          </div>
        </div>

        <p className="text-xs text-slate-400">Admin Blueprint Template · MIT License</p>
      </div>

      {/* Right Login Form */}
      <div className="flex items-center justify-center p-6">
        <Card className="w-full max-w-md border-border/80 shadow-sm">
          <CardHeader className="space-y-2 pb-4">
            <div className="flex items-center gap-2 lg:hidden">
              <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <Layers className="h-4 w-4" />
              </div>
              <span className="font-semibold">Admin Blueprint</span>
            </div>
            <CardTitle className="text-xl">欢迎登录</CardTitle>
            <CardDescription>输入账号密码进入后台工作台</CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="username">用户名</Label>
                <div className="relative">
                  <User className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="username"
                    placeholder="请输入用户名"
                    className="pl-9"
                    {...register('username')}
                  />
                </div>
                {errors.username && (
                  <p className="text-xs text-destructive">{errors.username.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password">密码</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="请输入密码"
                    className="pl-9"
                    {...register('password')}
                  />
                </div>
                {errors.password && (
                  <p className="text-xs text-destructive">{errors.password.message}</p>
                )}
              </div>

              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? '登录中...' : '登 录'}
              </Button>
            </form>

            {useMock && (
              <div className="mt-5 rounded-md border border-dashed border-border bg-muted/40 p-3">
                <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  本地演示账号（一键填充）
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setValue('username', 'admin');
                      setValue('password', '123456');
                    }}
                  >
                    管理员 (admin)
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setValue('username', 'viewer');
                      setValue('password', '123456');
                    }}
                  >
                    只读访客 (viewer)
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
