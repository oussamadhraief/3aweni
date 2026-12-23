'use client';

import type { z } from 'zod';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import {
  createFundraiserWithRegisterSchema,
  type CreateFundraiserWithRegisterInput,
  type PublicUser,
} from '@3aweni/shared';
import { useCreateFundraiser } from '@/contexts/CreateFundraiserProvider';
import { useAuth } from '@/contexts/AuthProvider';
import { api, apiErrorMessage } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { FieldError, Input, Label } from '@/components/ui/input';

export default function AccountStep() {
  const { draft, reset } = useCreateFundraiser();
  const { setUser } = useAuth();
  const router = useRouter();

  const form = useForm<z.input<typeof createFundraiserWithRegisterSchema>, unknown, CreateFundraiserWithRegisterInput>({
    resolver: zodResolver(createFundraiserWithRegisterSchema),
    defaultValues: draft as CreateFundraiserWithRegisterInput,
  });

  const onSubmit = async (values: CreateFundraiserWithRegisterInput) => {
    try {
      const res = await api.post<{ user: PublicUser; fundraiser: { _id: string } }>(
        '/api/fundraisers/register-and-create',
        values,
      );
      setUser(res.data.user);
      reset();
      toast.success('Fundraiser created');
      router.push(`/dashboard/fundraisers/${res.data.fundraiser._id}`);
    } catch (err) {
      toast.error(apiErrorMessage(err));
    }
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <h1 className="text-2xl font-bold">Create your account</h1>
      <p className="text-slate-500">
        Already have one?{' '}
        <Link href={`/login?from=/create/goal`} className="text-brand hover:underline">
          Sign in instead
        </Link>
      </p>

      <div>
        <Label htmlFor="name">Full name</Label>
        <Input id="name" {...form.register('name')} />
        <FieldError message={form.formState.errors.name?.message} />
      </div>
      <div>
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" {...form.register('email')} />
        <FieldError message={form.formState.errors.email?.message} />
      </div>
      <div>
        <Label htmlFor="phone">Phone</Label>
        <Input id="phone" inputMode="numeric" {...form.register('phone')} />
        <FieldError message={form.formState.errors.phone?.message} />
      </div>
      <div>
        <Label htmlFor="password">Password</Label>
        <Input id="password" type="password" {...form.register('password')} />
        <FieldError message={form.formState.errors.password?.message} />
      </div>

      <div className="flex justify-between">
        <Button type="button" variant="outline" onClick={() => router.push('/create/goal')}>
          Back
        </Button>
        <Button type="submit" disabled={form.formState.isSubmitting}>
          Create my account & fundraiser
        </Button>
      </div>
    </form>
  );
}
