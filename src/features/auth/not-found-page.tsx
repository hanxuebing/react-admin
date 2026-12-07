import { FileQuestion } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';

export function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <FileQuestion className="h-7 w-7" />
      </div>
      <div className="space-y-1">
        <h1 className="text-2xl font-bold">404 页面不存在</h1>
        <p className="text-sm text-muted-foreground">你访问的地址不存在或已被移除。</p>
      </div>
      <Button onClick={() => navigate('/dashboard', { replace: true })}>返回工作台</Button>
    </div>
  );
}
