import { zodResolver } from '@hookform/resolvers/zod';
import { Layers, Lock, Moon, Palette, ShieldCheck, Sun, User } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth-store';
import { ACCENT_COLORS, useThemeStore } from '@/stores/theme-store';
import { loginApi } from './api';

const loginSchema = z.object({
  username: z.string().min(1, '请输入用户名'),
  password: z.string().min(1, '请输入密码'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

function LoginIllustration() {
  return (
    <svg
      viewBox="0 0 360 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="animate-vben-float h-56 w-80 max-w-full"
      aria-hidden="true"
    >
      <rect
        x="24"
        y="28"
        width="312"
        height="184"
        rx="14"
        className="fill-card stroke-border"
        strokeWidth="1.5"
      />
      <rect x="24" y="28" width="74" height="184" rx="14" className="fill-muted/70" />
      <circle cx="48" cy="52" r="7" className="fill-primary" />
      <rect x="62" y="48" width="26" height="8" rx="4" className="fill-foreground/20" />
      <rect x="38" y="76" width="46" height="8" rx="4" className="fill-primary/25" />
      <rect x="38" y="96" width="38" height="7" rx="3.5" className="fill-muted-foreground/25" />
      <rect x="38" y="114" width="42" height="7" rx="3.5" className="fill-muted-foreground/25" />
      <rect x="38" y="132" width="34" height="7" rx="3.5" className="fill-muted-foreground/25" />
      {/* Metric cards */}
      <rect x="114" y="48" width="62" height="44" rx="8" className="fill-primary/12" />
      <rect x="186" y="48" width="62" height="44" rx="8" className="fill-muted" />
      <rect x="258" y="48" width="62" height="44" rx="8" className="fill-muted" />
      <rect x="124" y="60" width="24" height="6" rx="3" className="fill-primary/60" />
      <rect x="124" y="72" width="38" height="10" rx="3" className="fill-primary" />
      {/* Chart area */}
      <rect x="114" y="106" width="206" height="88" rx="8" className="fill-muted/50" />
      <path
        d="M128 176 C158 148, 178 164, 206 138 C234 114, 266 142, 304 120"
        className="stroke-primary"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="206" cy="138" r="4.5" className="fill-primary" />
      <circle cx="304" cy="120" r="4.5" className="fill-primary" />
    </svg>
  );
}

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const setSession = useAuthStore((s) => s.setSession);
  const mode = useThemeStore((s) => s.mode);
  const accent = useThemeStore((s) => s.accent);
  const toggleMode = useThemeStore((s) => s.toggleMode);
  const setAccent = useThemeStore((s) => s.setAccent);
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
    <div className="relative flex min-h-screen w-full overflow-x-hidden bg-background select-none">
      {/* Top-left floating Logo (vben authentication.vue style) */}
      <div className="absolute top-4 left-5 z-20 flex items-center gap-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
          <Layers className="h-4 w-4" />
        </div>
        <span className="text-lg font-medium tracking-tight text-foreground">Admin Blueprint</span>
      </div>

      {/* Top-right minimal toolbar (theme + accent) */}
      <div className="absolute top-4 right-5 z-20 flex items-center gap-1 rounded-full border border-border bg-card/85 px-1.5 py-1 backdrop-blur">
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="icon" className="h-7 w-7 rounded-full" aria-label="切换主题主色">
              <Palette className="h-3.5 w-3.5" />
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
          className="h-7 w-7 rounded-full"
          aria-label={mode === 'dark' ? '切换浅色模式' : '切换深色模式'}
          onClick={toggleMode}
        >
          {mode === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
        </Button>
      </div>

      {/* Left vben-style blurred-glow showcase */}
      <div className="relative hidden w-0 flex-1 lg:block">
        <div className="absolute inset-0 flex size-full flex-col items-center justify-center bg-background-deep dark:bg-[#070709] px-12">
          <div className="login-background pointer-events-none absolute inset-0 size-full" />
          <div className="relative z-10 flex max-w-md flex-col items-center text-center">
            <LoginIllustration />
            <h1 className="mt-6 text-2xl font-medium tracking-tight text-foreground">
              开箱即用的轻量 React 后台蓝图
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              参考 vue-vben-admin v5 视觉规范 · React 19.2 &lt;Activity&gt; 原生保活 · shadcn/ui
            </p>
          </div>
        </div>
      </div>

      {/* Right clean authentication panel (vben form.vue style) */}
      <div className="relative flex min-h-screen w-full flex-col items-center justify-center bg-background px-6 py-12 lg:w-[42%] xl:w-[38%] lg:border-l lg:border-border">
        <div className="w-full max-w-sm space-y-6">
          <div className="space-y-1.5">
            <h2 className="text-2xl font-bold tracking-tight text-foreground">欢迎登录</h2>
            <p className="text-sm text-muted-foreground">请输入您的账号信息以开始管理您的项目</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="username">用户名</Label>
              <div className="relative">
                <User className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  id="username"
                  placeholder="请输入用户名"
                  className="h-10 pl-9"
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
                  className="h-10 pl-9"
                  {...register('password')}
                />
              </div>
              {errors.password && (
                <p className="text-xs text-destructive">{errors.password.message}</p>
              )}
            </div>

            <Button type="submit" className="h-10 w-full text-sm font-medium" disabled={submitting}>
              {submitting ? '登录中...' : '登 录'}
            </Button>
          </form>

          {useMock && (
            <div className="rounded-lg border border-dashed border-border bg-muted/40 p-3.5">
              <div className="mb-2.5 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <ShieldCheck className="h-3.5 w-3.5 text-primary" />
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
        </div>

        <p className="absolute bottom-4 text-xs text-muted-foreground">
          Copyright © 2026 Admin Blueprint
        </p>
      </div>
    </div>
  );
}
