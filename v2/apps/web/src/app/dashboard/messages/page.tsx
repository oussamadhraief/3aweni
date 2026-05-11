'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { api, apiErrorMessage } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatRelativeTime } from '@/lib/utils';

interface MessageItem {
  _id: string;
  name: string;
  email: string;
  message: string;
  seen: boolean;
  createdAt: string;
}

export default function DashboardMessagesPage() {
  const [items, setItems] = useState<MessageItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get<{ items: MessageItem[] }>('/api/me/messages');
      setItems(res.data.items);
    } catch (err) {
      toast.error(apiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const markSeen = async (id: string) => {
    try {
      await api.patch(`/api/me/messages/${id}/seen`);
      setItems((list) => list.map((m) => (m._id === id ? { ...m, seen: true } : m)));
    } catch (err) {
      toast.error(apiErrorMessage(err));
    }
  };

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Messages</h1>
      {loading ? (
        <p className="text-slate-500">Loading...</p>
      ) : items.length === 0 ? (
        <p className="text-slate-500">No messages yet.</p>
      ) : (
        <ul className="space-y-3">
          {items.map((m) => (
            <li key={m._id}>
              <Card>
                <CardContent className="space-y-2 p-4">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold">
                      {m.name}{' '}
                      {!m.seen && <span className="ml-2 rounded bg-brand-100 px-2 py-0.5 text-xs text-brand-700">new</span>}
                    </p>
                    <span className="text-xs text-slate-400">{formatRelativeTime(m.createdAt)}</span>
                  </div>
                  <p className="text-sm text-slate-500">{m.email}</p>
                  <p className="whitespace-pre-wrap text-sm">{m.message}</p>
                  {!m.seen && (
                    <Button size="sm" variant="outline" onClick={() => markSeen(m._id)}>
                      Mark as seen
                    </Button>
                  )}
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
