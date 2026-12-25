import { useCallback } from 'react';
import { toast } from 'sonner';

import { useConfirm } from '@/hooks/use-confirm';

import { useDeleteQuestions } from '../hooks';

/** Konfirmasi + hapus soal (satuan/massal) dengan ringkasan toast. Mengembalikan true bila sukses. */
export function useDeleteQuestionsFlow() {
  const confirm = useConfirm();
  const { mutateAsync } = useDeleteQuestions();
  return useCallback(
    async (ids: string[]): Promise<boolean> => {
      const ok = await confirm({
        title: `Hapus ${ids.length} soal?`,
        description:
          'Soal dihapus permanen dan tidak bisa dibatalkan. Soal yang sudah dipakai di ujian akan dilewati (bisa dinonaktifkan saja).',
        confirmLabel: 'Hapus soal',
        destructive: true,
      });
      if (!ok) return false;
      try {
        const r = await mutateAsync(ids);
        const skipped = r.skipped.filter((s) => s.reason === 'USED_IN_EXAM').length;
        const missing = r.skippedCount - skipped;
        const parts: string[] = [];
        if (skipped > 0) parts.push(`${skipped} dilewati karena sudah dipakai ujian`);
        if (missing > 0) parts.push(`${missing} tidak ditemukan`);
        const msg = `${r.deletedCount} soal dihapus${parts.length ? `, ${parts.join(', ')}` : ''}`;
        if (r.deletedCount === 0 && r.skippedCount > 0) toast.warning(msg);
        else toast.success(msg);
        return true;
      } catch (e) {
        toast.error(e instanceof Error ? e.message : 'Gagal menghapus soal');
        return false;
      }
    },
    [confirm, mutateAsync],
  );
}
