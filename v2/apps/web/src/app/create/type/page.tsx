'use client';

import { useRouter } from 'next/navigation';
import { useCreateFundraiser } from '@/contexts/CreateFundraiserProvider';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function TypeStep() {
  const { draft, update } = useCreateFundraiser();
  const router = useRouter();

  const select = (type: 'Forme' | 'Forsomeone') => {
    update({ type });
    router.push('/create/category');
  };

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold">Who is this fundraiser for?</h1>
      <div className="grid gap-4 md:grid-cols-2">
        <Card
          className={`cursor-pointer transition hover:shadow ${
            draft.type === 'Forme' ? 'ring-2 ring-brand' : ''
          }`}
          onClick={() => select('Forme')}
        >
          <CardContent className="space-y-2 p-6">
            <p className="text-lg font-semibold">For me</p>
            <p className="text-sm text-slate-500">I am raising funds for myself</p>
          </CardContent>
        </Card>
        <Card
          className={`cursor-pointer transition hover:shadow ${
            draft.type === 'Forsomeone' ? 'ring-2 ring-brand' : ''
          }`}
          onClick={() => select('Forsomeone')}
        >
          <CardContent className="space-y-2 p-6">
            <p className="text-lg font-semibold">For someone else</p>
            <p className="text-sm text-slate-500">I am raising funds on their behalf</p>
          </CardContent>
        </Card>
      </div>
      <div className="flex justify-end">
        <Button disabled={!draft.type} onClick={() => router.push('/create/category')}>
          Continue
        </Button>
      </div>
    </div>
  );
}
