import { ShieldAlert } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';

export function ForbiddenPage() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <ShieldAlert className="h-7 w-7" />
      </div>
      <div className="space-y-1">
        <h1 className="text-2xl font-bold">403 无权访问</h1>
        <p className="text-sm text-muted-foreground">
          当前账号缺少访问该页面所需的 Role 或 Permission Code。
        </p>
      </div>
      <Button onClick={() => navigate('/dashboard', { replace: true })}>返回工作台</Button>
    </div>
  );
}
