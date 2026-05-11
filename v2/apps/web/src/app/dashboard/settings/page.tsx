'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import {
  updateEmailSchema,
  updatePasswordSchema,
  updateUserInfoSchema,
  type UpdateEmailInput,
  type UpdatePasswordInput,
  type UpdateUserInfoInput,
} from '@3aweni/shared';
import { api, apiErrorMessage } from '@/lib/api';
import { useAuth } from '@/contexts/AuthProvider';
import { Button } from '@/components/ui/button';
import { FieldError, Input, Label } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function SettingsPage() {
  const { user, setUser } = useAuth();

  const info = useForm<UpdateUserInfoInput>({
    resolver: zodResolver(updateUserInfoSchema),
    defaultValues: { name: user?.name ?? '', phone: user?.phone ?? '' },
  });

  const email = useForm<UpdateEmailInput>({
    resolver: zodResolver(updateEmailSchema),
    defaultValues: { email: user?.email ?? '' },
  });

  const password = useForm<UpdatePasswordInput>({
    resolver: zodResolver(updatePasswordSchema),
  });

  const submitInfo = async (values: UpdateUserInfoInput) => {
    try {
      const res = await api.patch('/api/users/me', values);
      setUser(res.data.user);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(apiErrorMessage(err));
    }
  };

  const submitEmail = async (values: UpdateEmailInput) => {
    try {
      const res = await api.patch('/api/users/me/email', values);
      setUser(res.data.user);
      toast.success('Email updated');
    } catch (err) {
      toast.error(apiErrorMessage(err));
    }
  };

  const submitPassword = async (values: UpdatePasswordInput) => {
    try {
      await api.patch('/api/users/me/password', values);
      toast.success('Password updated');
      password.reset();
    } catch (err) {
      toast.error(apiErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Settings</h1>

      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={info.handleSubmit(submitInfo)} className="space-y-4">
            <div>
              <Label htmlFor="name">Name</Label>
              <Input id="name" {...info.register('name')} />
              <FieldError message={info.formState.errors.name?.message} />
            </div>
            <div>
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" inputMode="numeric" {...info.register('phone')} />
              <FieldError message={info.formState.errors.phone?.message} />
            </div>
            <Button disabled={info.formState.isSubmitting}>Save</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Email</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={email.handleSubmit(submitEmail)} className="space-y-4">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" {...email.register('email')} />
              <FieldError message={email.formState.errors.email?.message} />
            </div>
            <Button disabled={email.formState.isSubmitting}>Update email</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Password</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={password.handleSubmit(submitPassword)} className="space-y-4">
            <div>
              <Label htmlFor="currentPassword">Current password</Label>
              <Input id="currentPassword" type="password" {...password.register('currentPassword')} />
              <FieldError message={password.formState.errors.currentPassword?.message} />
            </div>
            <div>
              <Label htmlFor="newPassword">New password</Label>
              <Input id="newPassword" type="password" {...password.register('newPassword')} />
              <FieldError message={password.formState.errors.newPassword?.message} />
            </div>
            <div>
              <Label htmlFor="newPasswordConfirmation">Confirm new password</Label>
              <Input
                id="newPasswordConfirmation"
                type="password"
                {...password.register('newPasswordConfirmation')}
              />
              <FieldError message={password.formState.errors.newPasswordConfirmation?.message} />
            </div>
            <Button disabled={password.formState.isSubmitting}>Update password</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
