'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { io, Socket } from 'socket.io-client';
import { formatCurrency } from '@/lib/utils';

const SOCKET_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export function LiveDonationListener({ fundraiserId }: { fundraiserId: string }) {
  const router = useRouter();

  useEffect(() => {
    let socket: Socket | null = null;
    try {
      socket = io(`${SOCKET_URL}/realtime`, { withCredentials: true });
      socket.emit('fundraiser:subscribe', { fundraiserId });
      socket.on('donation:new', (payload: { amount: number; message: string }) => {
        toast.success(`New donation of ${formatCurrency(payload.amount)}`);
        router.refresh();
      });
    } catch {
      // socket is optional
    }
    return () => {
      try {
        socket?.emit('fundraiser:unsubscribe', { fundraiserId });
        socket?.disconnect();
      } catch {
        // ignore
      }
    };
  }, [fundraiserId, router]);

  return null;
}
