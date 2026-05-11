import { CreateFundraiserProvider } from '@/contexts/CreateFundraiserProvider';

export default function CreateLayout({ children }: { children: React.ReactNode }) {
  return (
    <CreateFundraiserProvider>
      <div className="mx-auto max-w-3xl px-4 py-10">{children}</div>
    </CreateFundraiserProvider>
  );
}
