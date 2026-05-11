'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { api, apiErrorMessage } from '@/lib/api';
import { FundraiserCard, FundraiserCardData } from '@/components/fundraisers/FundraiserCard';
import { Button } from '@/components/ui/button';
import { Trash2, Pencil } from 'lucide-react';

export default function MyFundraisersPage() {
  const [items, setItems] = useState<FundraiserCardData[]>([]);

  const load = async () => {
    try {
      const res = await api.get<{ items: FundraiserCardData[] }>('/api/me/fundraisers');
      setItems(res.data.items);
    } catch (err) {
      toast.error(apiErrorMessage(err));
    }
  };

  useEffect(() => {
    load();
  }, []);

  const archive = async (id: string) => {
    if (!confirm('Archive this fundraiser?')) return;
    try {
      await api.delete(`/api/fundraisers/${id}`);
      toast.success('Archived');
      load();
    } catch (err) {
      toast.error(apiErrorMessage(err));
    }
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">My fundraisers</h1>
        <Link href="/create/type">
          <Button>New fundraiser</Button>
        </Link>
      </div>
      {items.length === 0 ? (
        <p className="text-slate-500">You haven&apos;t created any fundraisers yet.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map((f) => (
            <div key={f._id} className="space-y-2">
              <FundraiserCard fundraiser={f} />
              <div className="flex gap-2">
                <Link href={`/dashboard/fundraisers/${f._id}`} className="flex-1">
                  <Button variant="outline" size="sm" className="w-full">
                    <Pencil className="h-4 w-4" /> Edit
                  </Button>
                </Link>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => archive(f._id)}
                  aria-label="Archive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
