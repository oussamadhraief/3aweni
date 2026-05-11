'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';

type Trending = { _id: string; title: string; image?: string | null; state: string };

export function TrendingFundraisers() {
  const [items, setItems] = useState<Trending[]>([]);

  useEffect(() => {
    api
      .get<Trending[]>('/api/fundraisers/trending')
      .then((res) => setItems(res.data))
      .catch(() => setItems([]));
  }, []);

  if (items.length === 0) {
    return <p className="text-sm text-slate-500">No trending fundraisers yet.</p>;
  }
  return (
    <ul className="space-y-3">
      {items.slice(0, 5).map((item) => (
        <li key={item._id}>
          <Link
            href={`/fundraisers/${item._id}`}
            className="flex items-center gap-3 rounded-md p-2 hover:bg-slate-50"
          >
            <div className="h-12 w-12 overflow-hidden rounded-md bg-slate-200">
              {item.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.image} alt={item.title} className="h-full w-full object-cover" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{item.title}</p>
              <p className="text-xs text-slate-500">{item.state}</p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
