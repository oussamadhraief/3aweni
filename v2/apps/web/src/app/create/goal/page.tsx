'use client';

import type { z } from 'zod';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { createFundraiserSchema, type CreateFundraiserInput } from '@3aweni/shared';
import { useCreateFundraiser } from '@/contexts/CreateFundraiserProvider';
import { useAuth } from '@/contexts/AuthProvider';
import { api, apiErrorMessage } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { FieldError, Input, Label } from '@/components/ui/input';

export default function GoalStep() {
  const { draft, update, reset } = useCreateFundraiser();
  const { user } = useAuth();
  const router = useRouter();

  const form = useForm<z.input<typeof createFundraiserSchema>, unknown, CreateFundraiserInput>({
    resolver: zodResolver(createFundraiserSchema),
    defaultValues: draft as CreateFundraiserInput,
  });

  const onSubmit = async (values: CreateFundraiserInput) => {
    update(values);
    if (!user) {
      router.push('/create/account');
      return;
    }
    try {
      const res = await api.post<{ fundraiser: { _id: string } }>('/api/fundraisers', values);
      reset();
      toast.success('Fundraiser created');
      router.push(`/dashboard/fundraisers/${res.data.fundraiser._id}`);
    } catch (err) {
      toast.error(apiErrorMessage(err));
    }
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <h1 className="text-2xl font-bold">What is your fundraiser about?</h1>

      <div>
        <Label htmlFor="title">Title</Label>
        <Input id="title" {...form.register('title')} />
        <FieldError message={form.formState.errors.title?.message} />
      </div>
      <div>
        <Label htmlFor="goal">Goal (TND)</Label>
        <Input id="goal" inputMode="numeric" {...form.register('goal')} />
        <FieldError message={form.formState.errors.goal?.message} />
      </div>
      <div className="flex justify-between">
        <Button type="button" variant="outline" onClick={() => router.push('/create/category')}>
          Back
        </Button>
        <Button type="submit" disabled={form.formState.isSubmitting}>
          {user ? 'Create fundraiser' : 'Continue'}
        </Button>
      </div>
    </form>
  );
}
