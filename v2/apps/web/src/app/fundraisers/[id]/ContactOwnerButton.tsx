'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { sendContactMessageSchema, type SendContactMessageInput } from '@3aweni/shared';
import { api, apiErrorMessage } from '@/lib/api';
import { useAuth } from '@/contexts/AuthProvider';
import { Button } from '@/components/ui/button';
import { FieldError, Input, Label, Textarea } from '@/components/ui/input';

export function ContactOwnerButton({ ownerId, ownerName }: { ownerId: string; ownerName: string }) {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  const form = useForm<SendContactMessageInput>({
    resolver: zodResolver(sendContactMessageSchema),
    defaultValues: {
      recipientId: ownerId,
      name: user?.name ?? '',
      email: user?.email ?? '',
      message: '',
    },
  });

  const onSubmit = async (values: SendContactMessageInput) => {
    try {
      await api.post('/api/messages', { ...values, recipientId: ownerId });
      toast.success('Message sent');
      setOpen(false);
      form.reset();
    } catch (err) {
      toast.error(apiErrorMessage(err));
    }
  };

  return (
    <>
      <Button variant="outline" className="w-full" onClick={() => setOpen((v) => !v)}>
        Contact {ownerName || 'organizer'}
      </Button>
      {open && (
        <form onSubmit={form.handleSubmit(onSubmit)} className="mt-3 space-y-3 rounded-md border p-3">
          <div>
            <Label htmlFor="c-name">Your name</Label>
            <Input id="c-name" {...form.register('name')} />
            <FieldError message={form.formState.errors.name?.message} />
          </div>
          <div>
            <Label htmlFor="c-email">Your email</Label>
            <Input id="c-email" type="email" {...form.register('email')} />
            <FieldError message={form.formState.errors.email?.message} />
          </div>
          <div>
            <Label htmlFor="c-message">Message</Label>
            <Textarea id="c-message" {...form.register('message')} />
            <FieldError message={form.formState.errors.message?.message} />
          </div>
          <Button className="w-full" disabled={form.formState.isSubmitting}>
            Send
          </Button>
        </form>
      )}
    </>
  );
}
