'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { formatCurrency, formatRelativeTime } from '@/lib/utils';

interface Donation {
  _id: string;
  amount: number;
  message: string;
  incognito: boolean;
  createdAt: string;
  user?: { name?: string } | null;
}

export function DonationsList({ fundraiserId }: { fundraiserId: string }) {
  const [items, setItems] = useState<Donation[]>([]);

  useEffect(() => {
    api
      .get<{ items: Donation[] }>(`/api/fundraisers/${fundraiserId}/donations?pageSize=5`)
      .then((res) => setItems(res.data.items))
      .catch(() => setItems([]));
  }, [fundraiserId]);

  return (
    <Card>
      <CardContent className="p-4">
        <p className="mb-3 text-sm font-semibold">Recent donations</p>
        {items.length === 0 ? (
          <p className="text-sm text-slate-500">Be the first to donate.</p>
        ) : (
          <ul className="space-y-3">
            {items.map((d) => (
              <li key={d._id} className="flex items-start justify-between gap-3 text-sm">
                <div>
                  <p className="font-medium">
                    {d.incognito ? 'Anonymous' : d.user?.name ?? 'Anonymous'}
                  </p>
                  {d.message && <p className="text-slate-500">{d.message}</p>}
                  <p className="text-xs text-slate-400">{formatRelativeTime(d.createdAt)}</p>
                </div>
                <span className="font-semibold text-brand">{formatCurrency(d.amount)}</span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
