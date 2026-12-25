import { AlertCircle, Loader2, Plus, Trash2, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { useConfirm } from '@/hooks/use-confirm';
import { SearchableSelect } from '@/components/searchable-select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useCreateGuardian } from '../hooks';
import { RELATION_LABELS, type GuardianRelation } from '../types';
import type { StudentDetailState } from './use-student-detail-state';

function LinkGuardianForm({
  detail,
  studentId,
}: {
  detail: StudentDetailState;
  studentId: string;
}) {
  const createGuardianMut = useCreateGuardian();
  const [createMode, setCreateMode] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newNik, setNewNik] = useState('');
  const [createdGuardianId, setCreatedGuardianId] = useState<string | null>(null);

  const {
    availableGuardians,
    guardianId,
    handleLinkGuardian,
    linkMutation,
    relation,
    setGuardianId,
    setRelation,
    setShowLinkForm,
  } = detail;

  const handleCreateAndLink = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = newName.trim();
    if (!trimmedName) return;
    try {
      let targetGuardianId = createdGuardianId;
      if (!targetGuardianId) {
        const created = await createGuardianMut.mutateAsync({
          name: trimmedName,
          phone: newPhone.trim() || null,
          email: newEmail.trim() || null,
          nik: newNik.trim() || null,
        });
        targetGuardianId = created.id;
        setCreatedGuardianId(created.id);
      }
      linkMutation.mutate(
        { studentId, guardianId: targetGuardianId, relation },
        {
          onSuccess: () => {
            toast.success('Wali baru dibuat dan ditautkan');
            setShowLinkForm(false);
            setGuardianId('');
          },
        },
      );
    } catch {
      // error displayed inline from createGuardianMut.error
    }
  };

  const activeError = createMode
    ? (createGuardianMut.error ?? linkMutation.error)
    : linkMutation.error;
  const isBusy = createGuardianMut.isPending || linkMutation.isPending;

  return (
    <form
      onSubmit={createMode ? (e) => void handleCreateAndLink(e) : handleLinkGuardian}
      className="flex flex-col gap-3 rounded-lg border bg-muted/20 p-3"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-muted-foreground">
          {createMode ? 'Buat wali baru & tautkan' : 'Pilih wali yang sudah ada'}
        </span>
        <Button
          type="button"
          variant="link"
          size="sm"
          className="h-auto p-0 text-xs"
          onClick={() => {
            linkMutation.reset();
            createGuardianMut.reset();
            setCreateMode((v) => !v);
          }}
        >
          {createMode ? (
            'Pilih dari daftar'
          ) : (
            <>
              <UserPlus className="mr-1 size-3.5" aria-hidden="true" />
              Buat Wali Baru
            </>
          )}
        </Button>
      </div>

      {activeError && (
        <Alert variant="destructive">
          <AlertCircle aria-hidden="true" />
          <AlertDescription>{activeError.message}</AlertDescription>
        </Alert>
      )}

      {createMode ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <Label htmlFor="new-guardian-name">Nama lengkap</Label>
            <Input
              id="new-guardian-name"
              required
              placeholder="Nama orang tua / wali"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="new-guardian-phone">No. HP (opsional)</Label>
            <Input
              id="new-guardian-phone"
              type="tel"
              inputMode="tel"
              placeholder="0812xxxxxxxx"
              value={newPhone}
              onChange={(e) => setNewPhone(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="new-guardian-nik">NIK (opsional)</Label>
            <Input
              id="new-guardian-nik"
              maxLength={16}
              placeholder="16 digit"
              value={newNik}
              onChange={(e) => setNewNik(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <Label htmlFor="new-guardian-email">Email (opsional)</Label>
            <Input
              id="new-guardian-email"
              type="email"
              placeholder="wali@contoh.id"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
            />
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="link-guardian">Pilih wali murid</Label>
          <SearchableSelect
            id="link-guardian"
            value={guardianId}
            onValueChange={setGuardianId}
            options={availableGuardians.map((g) => ({
              value: g.id,
              label: g.name,
              description: g.phone ?? undefined,
            }))}
            placeholder="Pilih wali murid"
            searchPlaceholder="Cari nama atau nomor HP..."
            emptyMessage="Tidak ada wali tersedia."
          />
        </div>
      )}

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="link-relation">Hubungan</Label>
        <Select value={relation} onValueChange={(v) => setRelation(v as GuardianRelation)}>
          <SelectTrigger id="link-relation" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {(['FATHER', 'MOTHER', 'GUARDIAN'] as const).map((r) => (
              <SelectItem key={r} value={r}>
                {RELATION_LABELS[r]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={isBusy}
          onClick={() => setShowLinkForm(false)}
        >
          Batal
        </Button>
        <Button
          type="submit"
          size="sm"
          disabled={(createMode ? !newName.trim() : !guardianId) || isBusy}
        >
          {isBusy && <Loader2 className="animate-spin" aria-hidden="true" />}
          {createMode ? 'Simpan & Tautkan' : 'Tautkan'}
        </Button>
      </div>
    </form>
  );
}

export function StudentGuardiansSection({
  detail,
  canUpdate,
}: {
  detail: StudentDetailState;
  canUpdate: boolean;
}) {
  const confirm = useConfirm();
  const { handleUnlinkGuardian, linkMutation, setShowLinkForm, showLinkForm, student, unlinkMutation } =
    detail;
  if (!student) return null;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">Wali murid</h3>
        {canUpdate && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              linkMutation.reset();
              setShowLinkForm((v) => !v);
            }}
          >
            <Plus className="size-4" aria-hidden="true" />
            Tautkan wali
          </Button>
        )}
      </div>

      {showLinkForm && <LinkGuardianForm key={student.id} detail={detail} studentId={student.id} />}

      {student.guardians.length === 0 ? (
        <p className="text-sm text-muted-foreground">Belum ada wali murid tertaut.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {student.guardians.map((g) => (
            <li
              key={g.id}
              className="flex items-center justify-between gap-2 rounded-md border px-3 py-2 text-sm"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 font-medium">
                  <span className="truncate">{g.name}</span>
                  <Badge variant="outline">{RELATION_LABELS[g.relation]}</Badge>
                </div>
                <div className="text-xs text-muted-foreground">
                  {[g.phone, g.email].filter(Boolean).join(' · ') || 'Tanpa kontak'}
                </div>
              </div>
              {canUpdate && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Lepas wali ${g.name}`}
                  disabled={unlinkMutation.isPending}
                  onClick={() =>
                    void confirm({
                      title: `Lepas wali ${g.name} dari siswa ini?`,
                      description: 'Data wali murid tidak ikut terhapus.',
                      confirmLabel: 'Lepas wali',
                      destructive: true,
                    }).then((ok) => ok && handleUnlinkGuardian(g.id, g.name))
                  }
                >
                  <Trash2 className="size-4 text-muted-foreground" aria-hidden="true" />
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
