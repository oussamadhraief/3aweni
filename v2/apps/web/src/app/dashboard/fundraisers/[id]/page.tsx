'use client';

import type { z } from 'zod';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useParams } from 'next/navigation';
import { toast } from 'sonner';
import {
  CATEGORY_LABELS,
  FUNDRAISER_CATEGORIES,
  TUNISIAN_STATES,
  updateFundraiserSchema,
  type UpdateFundraiserInput,
} from '@3aweni/shared';
import { api, apiErrorMessage } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FieldError, Input, Label, Select, Textarea } from '@/components/ui/input';
import { ImageUploader } from '@/components/media/ImageUploader';

export default function EditFundraiserPage() {
  const params = useParams<{ id: string }>();
  const form = useForm<z.input<typeof updateFundraiserSchema>, unknown, UpdateFundraiserInput>({
    resolver: zodResolver(updateFundraiserSchema),
  });

  useEffect(() => {
    api
      .get<{ fundraiser: UpdateFundraiserInput & { image?: string | null } }>(
        `/api/fundraisers/${params.id}`,
      )
      .then((res) => form.reset(res.data.fundraiser))
      .catch((err) => toast.error(apiErrorMessage(err)));
  }, [params.id, form]);

  const onSubmit = async (values: UpdateFundraiserInput) => {
    try {
      await api.patch(`/api/fundraisers/${params.id}`, values);
      toast.success('Saved');
    } catch (err) {
      toast.error(apiErrorMessage(err));
    }
  };

  const onImage = async (dataUrl: string) => {
    try {
      const upload = await api.post<{ url: string }>('/api/uploads/image', { data: dataUrl });
      await api.patch(`/api/fundraisers/${params.id}/image`, { image: upload.data.url });
      toast.success('Image updated');
    } catch (err) {
      toast.error(apiErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Edit fundraiser</h1>

      <Card>
        <CardHeader>
          <CardTitle>Cover image</CardTitle>
        </CardHeader>
        <CardContent>
          <ImageUploader onUpload={onImage} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <Label htmlFor="title">Title</Label>
              <Input id="title" {...form.register('title')} />
              <FieldError message={form.formState.errors.title?.message} />
            </div>
            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" rows={8} {...form.register('description')} />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <Label htmlFor="category">Category</Label>
                <Select id="category" {...form.register('category')}>
                  {FUNDRAISER_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {CATEGORY_LABELS[c]}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="state">Governorate</Label>
                <Select id="state" {...form.register('state')}>
                  {TUNISIAN_STATES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="goal">Goal (TND)</Label>
                <Input id="goal" inputMode="numeric" {...form.register('goal')} />
              </div>
              <div>
                <Label htmlFor="zipCode">Zip code</Label>
                <Input id="zipCode" inputMode="numeric" {...form.register('zipCode')} />
              </div>
            </div>
            <Button disabled={form.formState.isSubmitting}>Save changes</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
