'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import {
  CATEGORY_LABELS,
  FUNDRAISER_CATEGORIES,
  TUNISIAN_STATES,
  fundraiserCategorySchema,
  tunisianStateSchema,
} from '@3aweni/shared';
import { z } from 'zod';
import { useCreateFundraiser } from '@/contexts/CreateFundraiserProvider';
import { Button } from '@/components/ui/button';
import { FieldError, Input, Label, Select } from '@/components/ui/input';

const schema = z.object({
  category: fundraiserCategorySchema,
  state: tunisianStateSchema,
  zipCode: z.coerce.number().int().min(1000).max(99999),
});
type Values = z.infer<typeof schema>;

export default function CategoryStep() {
  const { draft, update } = useCreateFundraiser();
  const router = useRouter();
  const form = useForm<z.input<typeof schema>, unknown, Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      category: draft.category,
      state: draft.state,
      zipCode: draft.zipCode,
    },
  });

  const onSubmit = (values: Values) => {
    update(values);
    router.push('/create/goal');
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <h1 className="text-2xl font-bold">Where and what category?</h1>

      <div>
        <Label htmlFor="category">Category</Label>
        <Select id="category" {...form.register('category')}>
          <option value="">Select a category</option>
          {FUNDRAISER_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {CATEGORY_LABELS[c]}
            </option>
          ))}
        </Select>
        <FieldError message={form.formState.errors.category?.message} />
      </div>
      <div>
        <Label htmlFor="state">Governorate</Label>
        <Select id="state" {...form.register('state')}>
          <option value="">Select a governorate</option>
          {TUNISIAN_STATES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </Select>
        <FieldError message={form.formState.errors.state?.message} />
      </div>
      <div>
        <Label htmlFor="zipCode">Zip code</Label>
        <Input id="zipCode" inputMode="numeric" {...form.register('zipCode')} />
        <FieldError message={form.formState.errors.zipCode?.message} />
      </div>
      <div className="flex justify-between">
        <Button type="button" variant="outline" onClick={() => router.push('/create/type')}>
          Back
        </Button>
        <Button type="submit">Continue</Button>
      </div>
    </form>
  );
}
