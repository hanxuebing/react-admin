import { ShieldCheck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuthStore } from '@/stores/auth-store';

export function AccessPage() {
  const user = useAuthStore((s) => s.user);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-primary" />
          管理员专属页面（Role: admin）
        </CardTitle>
        <CardDescription>
          此页面用于演示静态路由表 + 角色/权限码守卫。使用 viewer 账号登录时不会出现在侧边栏，直接输入 URL 将跳转 403。
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        <div>
          <span className="text-muted-foreground">当前 Roles：</span>
          <span className="inline-flex gap-1.5 ml-2">
            {user?.roles.map((r) => (
              <Badge key={r}>{r}</Badge>
            ))}
          </span>
        </div>
        <div>
          <span className="text-muted-foreground">当前 Permission Codes：</span>
          <span className="inline-flex flex-wrap gap-1.5 ml-2">
            {user?.permissions.map((p) => (
              <Badge key={p} variant="outline">
                {p}
              </Badge>
            ))}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
