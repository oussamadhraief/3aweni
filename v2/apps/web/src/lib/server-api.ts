import 'server-only';
import { cookies } from 'next/headers';
import type { PublicUser } from '@3aweni/shared';

const baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export async function serverFetch<T>(
  path: string,
  init?: RequestInit & { next?: { revalidate?: number; tags?: string[] } },
): Promise<T> {
  const cookieHeader = (await cookies())
    .getAll()
    .map((c) => `${c.name}=${c.value}`)
    .join('; ');
  const res = await fetch(`${baseURL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      cookie: cookieHeader,
      ...(init?.headers ?? {}),
    },
    cache: init?.cache ?? 'no-store',
    next: init?.next,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`serverFetch ${path} ${res.status}: ${text}`);
  }
  return (await res.json()) as T;
}

export async function getSessionUser(): Promise<PublicUser | null> {
  try {
    const data = await serverFetch<{ user: PublicUser }>('/api/users/me');
    return data.user;
  } catch {
    return null;
  }
}
