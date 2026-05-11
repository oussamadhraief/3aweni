'use client';

import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';

export function ImageUploader({
  onUpload,
  label = 'Upload image',
}: {
  onUpload: (dataUrl: string) => Promise<void> | void;
  label?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleFile = async (file: File) => {
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = String(reader.result ?? '');
      setPreview(dataUrl);
      try {
        setBusy(true);
        await onUpload(dataUrl);
      } finally {
        setBusy(false);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-3">
      <input
        ref={input}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
        }}
      />
      <Button type="button" variant="outline" onClick={() => input.current?.click()} disabled={busy}>
        {busy ? 'Uploading...' : label}
      </Button>
      {preview && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={preview} alt="preview" className="max-h-60 rounded-md object-cover" />
      )}
    </div>
  );
}
