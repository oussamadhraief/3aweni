import axios, { AxiosError, AxiosRequestConfig } from 'axios';

const baseURL =
  typeof window === 'undefined'
    ? process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'
    : '';

export const api = axios.create({
  baseURL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

let refreshInFlight: Promise<void> | null = null;

async function refreshTokens(): Promise<void> {
  if (!refreshInFlight) {
    refreshInFlight = api
      .post('/api/auth/refresh', {})
      .then(() => undefined)
      .finally(() => {
        refreshInFlight = null;
      });
  }
  return refreshInFlight;
}

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as AxiosRequestConfig & { _retry?: boolean };
    if (
      error.response?.status === 401 &&
      !original?._retry &&
      !original?.url?.includes('/api/auth/')
    ) {
      try {
        original._retry = true;
        await refreshTokens();
        return api.request(original);
      } catch {
        // fall through
      }
    }
    return Promise.reject(error);
  },
);

export async function fetchServerSide<T>(
  path: string,
  init?: { cookie?: string },
): Promise<T | null> {
  try {
    const res = await axios.get<T>(`${process.env.NEXT_PUBLIC_API_URL}${path}`, {
      headers: init?.cookie ? { cookie: init.cookie } : {},
      withCredentials: true,
    });
    return res.data;
  } catch {
    return null;
  }
}

export function apiErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string | string[] } | undefined;
    if (data?.message) {
      return Array.isArray(data.message) ? data.message.join(', ') : data.message;
    }
    return error.message;
  }
  return 'Something went wrong';
}
