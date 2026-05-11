'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { CreateFundraiserInput } from '@3aweni/shared';

const STORAGE_KEY = '3aweni:create-wizard';

type Draft = Partial<CreateFundraiserInput>;

interface WizardState {
  draft: Draft;
  update: (patch: Draft) => void;
  reset: () => void;
}

const Ctx = createContext<WizardState | null>(null);

export function CreateFundraiserProvider({ children }: { children: React.ReactNode }) {
  const [draft, setDraft] = useState<Draft>({});

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setDraft(JSON.parse(raw));
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // ignore
    }
  }, [draft]);

  const value = useMemo<WizardState>(
    () => ({
      draft,
      update: (patch) => setDraft((d) => ({ ...d, ...patch })),
      reset: () => {
        setDraft({});
        try {
          window.localStorage.removeItem(STORAGE_KEY);
        } catch {
          // ignore
        }
      },
    }),
    [draft],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCreateFundraiser(): WizardState {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useCreateFundraiser must be used within CreateFundraiserProvider');
  return ctx;
}
