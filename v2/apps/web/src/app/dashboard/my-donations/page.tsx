'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { formatCurrency, formatRelativeTime } from '@/lib/utils';

interface DonationRow {
  _id: string;
  amount: number;
  tip: number;
  incognito: boolean;
  message: string;
  createdAt: string;
  fundraiser?: { _id: string; title: string } | null;
}

export default function DonationsSentPage() {
  const [items, setItems] = useState<DonationRow[]>([]);

  useEffect(() => {
    api
      .get<{ items: DonationRow[] }>('/api/me/donations/sent')
      .then((res) => setItems(res.data.items))
      .catch(() => setItems([]));
  }, []);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Donations sent</h1>
      {items.length === 0 ? (
        <p className="text-slate-500">You haven&apos;t donated yet.</p>
      ) : (
        <ul className="space-y-3">
          {items.map((d) => (
            <li key={d._id}>
              <Card>
                <CardContent className="flex items-center justify-between p-4 text-sm">
                  <div>
                    <p className="font-semibold">
                      {d.fundraiser ? (
                        <Link href={`/fundraisers/${d.fundraiser._id}`} className="hover:underline">
                          {d.fundraiser.title}
                        </Link>
                      ) : (
                        'Fundraiser'
                      )}
                    </p>
                    <p className="text-xs text-slate-400">{formatRelativeTime(d.createdAt)}</p>
                  </div>
                  <div className="font-semibold text-brand">{formatCurrency(d.amount)}</div>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
