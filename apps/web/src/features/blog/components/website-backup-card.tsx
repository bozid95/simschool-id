import { Download, Loader2, Upload } from 'lucide-react';
import { useRef, useState, type ChangeEvent } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

import type { WebsiteConfig } from '../types';
import type { WebsiteSettingsFormState } from './use-website-settings-form';

const BACKUP_FORMAT = 'simschool-website-backup-v1';

type WebsiteBackupPayload = {
  format: string;
  exportedAt: string;
  config: Partial<WebsiteConfig>;
};

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function WebsiteBackupCard({
  settings,
  initialConfig,
  schoolSlug,
}: {
  settings: WebsiteSettingsFormState;
  initialConfig: WebsiteConfig;
  schoolSlug: string | null;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [pendingConfig, setPendingConfig] = useState<Partial<WebsiteConfig> | null>(null);
  const [pendingFileName, setPendingFileName] = useState<string>('');
  const [pendingExportedAt, setPendingExportedAt] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleExport = () => {
    const slug = (schoolSlug || 'sekolah').toLowerCase().replace(/[^a-z0-9-]+/g, '-');
    const payload: WebsiteBackupPayload = {
      format: BACKUP_FORMAT,
      exportedAt: new Date().toISOString(),
      config: initialConfig,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `website-backup-${slug}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast.success('Cadangan pengaturan website berhasil diunduh.');
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Ukuran file cadangan maksimal 5 MB.');
      return;
    }

    try {
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);
      if (!isPlainObject(parsed) || !isPlainObject(parsed.config)) {
        toast.error('Format file cadangan tidak valid. Pastikan terdapat objek "config".');
        return;
      }
      setPendingConfig(parsed.config as Partial<WebsiteConfig>);
      setPendingFileName(file.name);
      setPendingExportedAt(typeof parsed.exportedAt === 'string' ? parsed.exportedAt : null);
    } catch {
      toast.error('File cadangan tidak dapat dibaca. Pastikan format JSON valid.');
    }
  };

  const handleConfirmImport = async () => {
    if (!pendingConfig) return;
    setBusy(true);
    try {
      await settings.savePatch(
        pendingConfig,
        'Pengaturan website berhasil dipulihkan dari cadangan.',
      );
      setPendingConfig(null);
      setPendingFileName('');
      setPendingExportedAt(null);
    } catch {
      // Toast error is already shown by settings.savePatch
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-base">Cadangan Pengaturan Website</CardTitle>
            <CardDescription className="mt-1">
              Ekspor seluruh konfigurasi tampilan, profil, menu, dan konten website ke file JSON
              atau pulihkan dari cadangan sebelumnya.
            </CardDescription>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <input
              ref={fileRef}
              type="file"
              accept=".json,application/json"
              aria-label="Pilih file cadangan pengaturan website JSON"
              className="hidden"
              onChange={handleFileChange}
            />
            <Button type="button" variant="outline" size="sm" onClick={handleExport}>
              <Download className="size-3.5" aria-hidden="true" />
              Ekspor Pengaturan (JSON)
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={busy}
              onClick={() => fileRef.current?.click()}
            >
              <Upload className="size-3.5" aria-hidden="true" />
              Impor Pengaturan (JSON)
            </Button>
          </div>
        </CardHeader>
        <CardContent className="pt-0 text-xs text-muted-foreground">
          File cadangan menggunakan format <code>{BACKUP_FORMAT}</code>. Berita dan file gambar yang
          diunggah ke server tidak disertakan dalam file JSON ini.
        </CardContent>
      </Card>

      <Dialog
        open={pendingConfig !== null}
        onOpenChange={(open) => {
          if (!open && !busy) {
            setPendingConfig(null);
            setPendingFileName('');
            setPendingExportedAt(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Pulihkan Pengaturan Website?</DialogTitle>
            <DialogDescription>
              Pengaturan website saat ini akan ditimpa dengan isi dari file{' '}
              <span className="font-medium text-foreground">{pendingFileName}</span>
              {pendingExportedAt ? ` (dicadangkan ${new Date(pendingExportedAt).toLocaleString('id-ID')})` : ''}.
              Pastikan Anda sudah mengekspor cadangan terlebih dahulu jika diperlukan.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => {
                setPendingConfig(null);
                setPendingFileName('');
                setPendingExportedAt(null);
              }}
            >
              Batal
            </Button>
            <Button type="button" disabled={busy} onClick={handleConfirmImport}>
              {busy && <Loader2 className="animate-spin" aria-hidden="true" />}
              Pulihkan Pengaturan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
