'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { formatCurrency, formatRelativeTime } from '@/lib/utils';

interface Row {
  _id: string;
  amount: number;
  message: string;
  incognito: boolean;
  createdAt: string;
  fundraiser?: { _id: string; title: string } | null;
  user?: { name?: string } | null;
}

export default function ReceivedDonationsPage() {
  const [items, setItems] = useState<Row[]>([]);

  useEffect(() => {
    api
      .get<{ items: Row[] }>('/api/me/donations/received')
      .then((res) => setItems(res.data.items))
      .catch(() => setItems([]));
  }, []);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Donations received</h1>
      {items.length === 0 ? (
        <p className="text-slate-500">No donations received yet.</p>
      ) : (
        <ul className="space-y-3">
          {items.map((d) => (
            <li key={d._id}>
              <Card>
                <CardContent className="space-y-1 p-4 text-sm">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold">
                      {d.incognito ? 'Anonymous' : d.user?.name ?? 'Anonymous'}
                    </p>
                    <span className="font-semibold text-brand">{formatCurrency(d.amount)}</span>
                  </div>
                  <p className="text-xs text-slate-500">
                    to {d.fundraiser?.title ?? 'your fundraiser'} · {formatRelativeTime(d.createdAt)}
                  </p>
                  {d.message && <p className="whitespace-pre-wrap">{d.message}</p>}
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
