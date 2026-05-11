'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { CATEGORY_LABELS, FUNDRAISER_CATEGORIES, TUNISIAN_STATES } from '@3aweni/shared';
import { Button } from '@/components/ui/button';
import { Input, Select } from '@/components/ui/input';
import { FundraiserCard, FundraiserCardData } from '@/components/fundraisers/FundraiserCard';

export default function SearchClient() {
  const router = useRouter();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get('q') ?? '');
  const [category, setCategory] = useState(params.get('category') ?? '');
  const [state, setState] = useState(params.get('state') ?? '');
  const [items, setItems] = useState<FundraiserCardData[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    const query = new URLSearchParams();
    if (q) query.set('q', q);
    if (category) query.set('category', category);
    if (state) query.set('state', state);
    api
      .get<{ items: FundraiserCardData[] }>(`/api/fundraisers/search?${query.toString()}`)
      .then((res) => setItems(res.data.items))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [q, category, state]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const query = new URLSearchParams();
    if (q) query.set('q', q);
    if (category) query.set('category', category);
    if (state) query.set('state', state);
    router.push(`/search?${query.toString()}`);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <form onSubmit={submit} className="mb-8 grid gap-3 md:grid-cols-4">
        <Input placeholder="Search..." value={q} onChange={(e) => setQ(e.target.value)} />
        <Select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {FUNDRAISER_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {CATEGORY_LABELS[c]}
            </option>
          ))}
        </Select>
        <Select value={state} onChange={(e) => setState(e.target.value)}>
          <option value="">All governorates</option>
          {TUNISIAN_STATES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </Select>
        <Button>Search</Button>
      </form>

      {loading ? (
        <p className="text-slate-500">Loading...</p>
      ) : items.length === 0 ? (
        <p className="text-slate-500">No fundraisers match your search.</p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((f) => (
            <FundraiserCard key={f._id} fundraiser={f} />
          ))}
        </div>
      )}
    </div>
  );
}
