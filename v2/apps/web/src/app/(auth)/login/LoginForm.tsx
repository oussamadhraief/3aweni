'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { loginSchema, type LoginInput, type PublicUser } from '@3aweni/shared';
import { api, apiErrorMessage } from '@/lib/api';
import { useAuth } from '@/contexts/AuthProvider';
import { Button } from '@/components/ui/button';
import { FieldError, Input, Label } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function LoginForm() {
  const { setUser } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginInput) => {
    try {
      const res = await api.post<{ user: PublicUser }>('/api/auth/login', values);
      setUser(res.data.user);
      toast.success('Welcome back');
      router.push(params.get('from') ?? '/dashboard/stats');
    } catch (err) {
      toast.error(apiErrorMessage(err));
    }
  };

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-md items-center px-4">
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Welcome back</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" autoComplete="email" {...form.register('email')} />
              <FieldError message={form.formState.errors.email?.message} />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                {...form.register('password')}
              />
              <FieldError message={form.formState.errors.password?.message} />
            </div>
            <Button className="w-full" disabled={form.formState.isSubmitting}>
              Sign in
            </Button>
            <p className="text-sm text-slate-500">
              <Link href="/password-reset" className="text-brand hover:underline">
                Forgot your password?
              </Link>
            </p>
            <p className="text-sm text-slate-500">
              No account yet?{' '}
              <Link href="/register" className="text-brand hover:underline">
                Sign up
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
