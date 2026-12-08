import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { UpsertUserPayload, UserRecord } from './api';

const userFormSchema = z.object({
  username: z.string().min(2, '用户名至少 2 个字符'),
  displayName: z.string().min(1, '请输入姓名'),
  email: z.string().email('请输入有效邮箱地址'),
  department: z.string().min(1, '请输入部门'),
  role: z.enum(['admin', 'editor', 'viewer']),
  status: z.enum(['active', 'disabled']),
});

interface UserFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialData?: UserRecord | null;
  submitting?: boolean;
  onSubmit: (values: UpsertUserPayload) => void;
}

export function UserFormDialog({
  open,
  onOpenChange,
  initialData,
  submitting = false,
  onSubmit,
}: UserFormDialogProps) {
  const isEdit = Boolean(initialData);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UpsertUserPayload>({
    resolver: zodResolver(userFormSchema),
    defaultValues: {
      username: '',
      displayName: '',
      email: '',
      department: '',
      role: 'viewer',
      status: 'active',
    },
  });

  useEffect(() => {
    if (open) {
      reset(
        initialData
          ? {
              username: initialData.username,
              displayName: initialData.displayName,
              email: initialData.email,
              department: initialData.department,
              role: initialData.role,
              status: initialData.status,
            }
          : {
              username: '',
              displayName: '',
              email: '',
              department: '',
              role: 'viewer',
              status: 'active',
            },
      );
    }
  }, [initialData, open, reset]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? '编辑用户' : '新增用户'}</DialogTitle>
          <DialogDescription>
            {isEdit ? '修改用户基本信息与角色权限。' : '填写新成员账号信息并分配角色。'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="user-username">用户名</Label>
              <Input id="user-username" placeholder="如 zhang.san" {...register('username')} />
              {errors.username && (
                <p className="text-xs text-destructive">{errors.username.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="user-displayName">姓名</Label>
              <Input id="user-displayName" placeholder="如 张三" {...register('displayName')} />
              {errors.displayName && (
                <p className="text-xs text-destructive">{errors.displayName.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="user-email">邮箱</Label>
              <Input
                id="user-email"
                type="email"
                placeholder="name@company.com"
                {...register('email')}
              />
              {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="user-department">部门</Label>
              <Input id="user-department" placeholder="如 产品研发部" {...register('department')} />
              {errors.department && (
                <p className="text-xs text-destructive">{errors.department.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>角色</Label>
              <Controller
                name="role"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger aria-label="角色">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin">管理员 (admin)</SelectItem>
                      <SelectItem value="editor">编辑者 (editor)</SelectItem>
                      <SelectItem value="viewer">访客 (viewer)</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            <div className="space-y-1.5">
              <Label>状态</Label>
              <Controller
                name="status"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger aria-label="状态">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">启用</SelectItem>
                      <SelectItem value="disabled">停用</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          </div>

          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              取消
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? '提交中...' : '确定保存'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
