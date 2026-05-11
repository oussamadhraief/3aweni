'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import {
  requestPasswordResetSchema,
  type RequestPasswordResetInput,
} from '@3aweni/shared';
import { api, apiErrorMessage } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { FieldError, Input, Label } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function RequestPasswordResetPage() {
  const form = useForm<RequestPasswordResetInput>({
    resolver: zodResolver(requestPasswordResetSchema),
  });

  const onSubmit = async (values: RequestPasswordResetInput) => {
    try {
      await api.post('/api/auth/password-reset/request', values);
      toast.success('If that email exists, we sent a reset link');
    } catch (err) {
      toast.error(apiErrorMessage(err));
    }
  };

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-md items-center px-4">
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Forgot your password?</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" {...form.register('email')} />
              <FieldError message={form.formState.errors.email?.message} />
            </div>
            <Button className="w-full" disabled={form.formState.isSubmitting}>
              Send reset link
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
