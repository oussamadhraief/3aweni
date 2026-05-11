'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useParams, useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { z } from 'zod';
import { passwordSchema } from '@3aweni/shared';
import { api, apiErrorMessage } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { FieldError, Input, Label } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const schema = z
  .object({
    password: passwordSchema,
    confirmPassword: passwordSchema,
  })
  .refine((v) => v.password === v.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });
type Input = z.infer<typeof schema>;

export default function ResetPage() {
  const params = useParams<{ id: string; token: string }>();
  const router = useRouter();
  const form = useForm<Input>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: Input) => {
    try {
      await api.post('/api/auth/password-reset/confirm', {
        userId: params.id,
        token: params.token,
        password: values.password,
      });
      toast.success('Password updated — please sign in');
      router.push('/login');
    } catch (err) {
      toast.error(apiErrorMessage(err));
    }
  };

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-md items-center px-4">
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Set a new password</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <Label htmlFor="password">New password</Label>
              <Input id="password" type="password" {...form.register('password')} />
              <FieldError message={form.formState.errors.password?.message} />
            </div>
            <div>
              <Label htmlFor="confirmPassword">Confirm password</Label>
              <Input id="confirmPassword" type="password" {...form.register('confirmPassword')} />
              <FieldError message={form.formState.errors.confirmPassword?.message} />
            </div>
            <Button className="w-full" disabled={form.formState.isSubmitting}>
              Reset password
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
