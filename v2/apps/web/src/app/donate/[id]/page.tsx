'use client';

import type { z } from 'zod';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useParams, useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { createDonationSchema, type CreateDonationInput } from '@3aweni/shared';
import { api, apiErrorMessage } from '@/lib/api';
import { useAuth } from '@/contexts/AuthProvider';
import { Button } from '@/components/ui/button';
import { FieldError, Input, Label, Textarea } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency } from '@/lib/utils';

export default function DonatePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user, loading } = useAuth();
  const [fundraiser, setFundraiser] = useState<{ title: string; goal: number } | null>(null);

  useEffect(() => {
    api
      .get<{ fundraiser: { title: string; goal: number } }>(`/api/fundraisers/${params.id}`)
      .then((res) => setFundraiser(res.data.fundraiser))
      .catch(() => setFundraiser(null));
  }, [params.id]);

  const form = useForm<z.input<typeof createDonationSchema>, unknown, CreateDonationInput>({
    resolver: zodResolver(createDonationSchema),
    defaultValues: { amount: 50, tip: 0, incognito: false, message: '' },
  });

  useEffect(() => {
    if (!loading && !user) router.replace(`/login?from=/donate/${params.id}`);
  }, [loading, user, router, params.id]);

  const onSubmit = async (values: CreateDonationInput) => {
    try {
      const res = await api.post<{ redirectUrl: string }>(
        `/api/donations/${params.id}/init`,
        values,
      );
      window.location.href = res.data.redirectUrl;
    } catch (err) {
      toast.error(apiErrorMessage(err));
    }
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <Card>
        <CardHeader>
          <CardTitle>
            {fundraiser ? `Donate to "${fundraiser.title}"` : 'Make a donation'}
          </CardTitle>
          {fundraiser && (
            <p className="text-sm text-slate-500">
              Goal: {formatCurrency(fundraiser.goal)}
            </p>
          )}
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <Label htmlFor="amount">Amount (TND)</Label>
              <Input id="amount" inputMode="numeric" {...form.register('amount')} />
              <FieldError message={form.formState.errors.amount?.message} />
            </div>
            <div>
              <Label htmlFor="tip">Tip to 3aweni (TND, optional)</Label>
              <Input id="tip" inputMode="numeric" {...form.register('tip')} />
              <FieldError message={form.formState.errors.tip?.message} />
            </div>
            <div>
              <Label htmlFor="message">Message of support (optional)</Label>
              <Textarea id="message" {...form.register('message')} />
              <FieldError message={form.formState.errors.message?.message} />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" {...form.register('incognito')} />
              Donate anonymously
            </label>
            <Button className="w-full" disabled={form.formState.isSubmitting}>
              Continue to payment
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
