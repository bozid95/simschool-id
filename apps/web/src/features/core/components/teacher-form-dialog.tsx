import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ImageUp, Loader2, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useInstitutionTerms } from '@/features/auth/use-institution-terms';
import { useConfirm } from '@/hooks/use-confirm';
import { api } from '@/lib/api';
import { deleteTeacherPhoto, uploadTeacherPhoto } from '../api';
import type { TeacherRow } from '../types';

const PTK_TYPE_SUGGESTIONS = [
  'Guru Mapel',
  'Guru Kelas',
  'Kepala Sekolah',
  'Tenaga Administrasi',
  'Pustakawan',
  'Laboran',
  'Guru BK',
];

const EMPLOYMENT_SUGGESTIONS = [
  'PNS',
  'PPPK',
  'GTY',
  'GTT',
  'Guru Honor Sekolah',
  'Tendik',
];

function getInitials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0] ?? '')
      .join('')
      .toUpperCase() || 'G'
  );
}

export function TeacherFormDialog({
  editing,
  formOpen,
  setFormOpen,
}: {
  editing: TeacherRow | null;
  formOpen: boolean;
  setFormOpen: React.Dispatch<React.SetStateAction<boolean>>;
}) {
  const qc = useQueryClient();
  const confirm = useConfirm();
  const terms = useInstitutionTerms();
  const showPegId = terms.isMadrasah || (terms.type as string) === 'pesantren';
  const fileRef = useRef<HTMLInputElement>(null);
  const [fName, setFName] = useState(editing?.name ?? '');
  const [fGender, setFGender] = useState<'MALE' | 'FEMALE'>(editing?.gender ?? 'MALE');
  const [fNip, setFNip] = useState(editing?.nip ?? '');
  const [fNuptk, setFNuptk] = useState(editing?.nuptk ?? '');
  const [fNik, setFNik] = useState(editing?.nik ?? '');
  const [fPegId, setFPegId] = useState(editing?.pegId ?? '');
  const [fPtkType, setFPtkType] = useState(editing?.ptkType ?? '');
  const [fPhone, setFPhone] = useState(editing?.phone ?? '');
  const [fEmail, setFEmail] = useState(editing?.email ?? '');
  const [fEmployment, setFEmployment] = useState(editing?.employmentType ?? '');
  const [fSubject, setFSubject] = useState(editing?.subjectSpecialty ?? '');
  const [fStatus, setFStatus] = useState<'ACTIVE' | 'INACTIVE'>(editing?.status ?? 'ACTIVE');

  const [photoUrl, setPhotoUrl] = useState<string | null>(editing?.photoUrl ?? null);
  const [pendingPhotoFile, setPendingPhotoFile] = useState<File | null>(null);
  const [pendingPreviewUrl, setPendingPreviewUrl] = useState<string | null>(null);
  const [photoBusy, setPhotoBusy] = useState(false);

  useEffect(() => {
    return () => {
      if (pendingPreviewUrl) URL.revokeObjectURL(pendingPreviewUrl);
    };
  }, [pendingPreviewUrl]);

  const handlePhotoSelect = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('File harus berupa gambar (JPG, PNG, atau WebP).');
      return;
    }
    if (editing) {
      setPhotoBusy(true);
      try {
        const res = await uploadTeacherPhoto(editing.id, file);
        setPhotoUrl(res.photoUrl);
        toast.success('Pasfoto guru berhasil diperbarui');
        void qc.invalidateQueries({ queryKey: ['core', 'teachers'] });
        void qc.invalidateQueries({ queryKey: ['blog', 'settings'] });
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Gagal mengunggah pasfoto');
      } finally {
        setPhotoBusy(false);
      }
    } else {
      if (pendingPreviewUrl) URL.revokeObjectURL(pendingPreviewUrl);
      setPendingPhotoFile(file);
      setPendingPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handlePhotoDelete = async () => {
    if (editing && photoUrl) {
      const ok = await confirm({
        title: `Hapus pasfoto ${editing.name}?`,
        description: 'Pasfoto guru akan dihapus dari profil.',
        confirmLabel: 'Hapus Foto',
        destructive: true,
      });
      if (!ok) return;
      setPhotoBusy(true);
      try {
        await deleteTeacherPhoto(editing.id);
        setPhotoUrl(null);
        toast.success('Pasfoto guru dihapus');
        void qc.invalidateQueries({ queryKey: ['core', 'teachers'] });
        void qc.invalidateQueries({ queryKey: ['blog', 'settings'] });
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Gagal menghapus pasfoto');
      } finally {
        setPhotoBusy(false);
      }
    } else if (pendingPhotoFile || pendingPreviewUrl) {
      if (pendingPreviewUrl) URL.revokeObjectURL(pendingPreviewUrl);
      setPendingPhotoFile(null);
      setPendingPreviewUrl(null);
    }
  };

  const saveMut = useMutation({
    mutationFn: async (payload: Record<string, unknown>) => {
      if (editing) {
        return api.patch<TeacherRow>(`/core/teachers/${editing.id}`, payload);
      }
      const created = await api.post<TeacherRow>('/core/teachers', payload);
      if (pendingPhotoFile && created?.id) {
        try {
          await uploadTeacherPhoto(created.id, pendingPhotoFile);
        } catch (err) {
          toast.error(
            err instanceof Error
              ? `Guru tersimpan, namun pasfoto gagal diunggah: ${err.message}`
              : 'Guru tersimpan, namun pasfoto gagal diunggah.',
          );
        }
      }
      return created;
    },
    onSuccess: () => {
      toast.success(editing ? 'Data guru diperbarui' : 'Data guru ditambahkan');
      setFormOpen(false);
      void qc.invalidateQueries({ queryKey: ['core', 'teachers'] });
      void qc.invalidateQueries({ queryKey: ['core', 'classrooms'] });
      void qc.invalidateQueries({ queryKey: ['blog', 'settings'] });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : 'Gagal menyimpan data guru');
    },
  });

  const displayPhoto = pendingPreviewUrl ?? photoUrl;

  return (
    <Dialog open={formOpen} onOpenChange={setFormOpen}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{editing ? 'Ubah Data Guru' : 'Tambah Guru'}</DialogTitle>
          <DialogDescription>
            Lengkapi identitas guru sekolah. Akun login dapat dibuat setelah data guru tersimpan.
          </DialogDescription>
        </DialogHeader>
        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!fName.trim()) {
              toast.error('Nama lengkap guru wajib diisi.');
              return;
            }
            saveMut.mutate({
              name: fName.trim(),
              gender: fGender,
              nip: fNip.trim() || null,
              nuptk: fNuptk.trim() || null,
              nik: fNik.trim() || null,
              ...(showPegId ? { pegId: fPegId.trim() || null } : {}),
              ptkType: fPtkType.trim() || null,
              phone: fPhone.trim() || null,
              email: fEmail.trim() || null,
              employmentType: fEmployment.trim() || null,
              subjectSpecialty: fSubject.trim() || null,
              status: fStatus,
            });
          }}
        >
          <div className="flex flex-col gap-2 rounded-xl border bg-muted/20 p-3.5 sm:flex-row sm:items-center">
            {displayPhoto ? (
              <img
                src={displayPhoto}
                alt={fName || 'Pasfoto guru'}
                className="aspect-[3/4] w-16 shrink-0 rounded-lg border object-cover object-top"
              />
            ) : (
              <div className="flex aspect-[3/4] w-16 shrink-0 items-center justify-center rounded-lg border bg-primary/10 text-base font-bold text-primary">
                {getInitials(fName)}
              </div>
            )}
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <div>
                <div className="text-sm font-medium">Pasfoto Guru</div>
                <p className="text-xs text-muted-foreground">
                  Otomatis diperkecil ke format WebP (maks. 400×400 px). Digunakan juga sebagai
                  avatar default di direktori website sekolah.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    e.target.value = '';
                    void handlePhotoSelect(f);
                  }}
                />
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={photoBusy}
                  onClick={() => fileRef.current?.click()}
                >
                  {photoBusy ? (
                    <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <ImageUp className="size-3.5" aria-hidden="true" />
                  )}
                  Unggah Foto
                </Button>
                {displayPhoto && (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="text-destructive hover:text-destructive"
                    disabled={photoBusy}
                    onClick={() => void handlePhotoDelete()}
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                    Hapus Foto
                  </Button>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="t-name">Nama Lengkap</Label>
              <Input
                id="t-name"
                required
                value={fName}
                onChange={(e) => setFName(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Jenis Kelamin</Label>
              <Select value={fGender} onValueChange={(v) => setFGender(v as 'MALE' | 'FEMALE')}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="MALE">Laki-laki</SelectItem>
                  <SelectItem value="FEMALE">Perempuan</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="t-nip">NIP (opsional)</Label>
              <Input id="t-nip" value={fNip} onChange={(e) => setFNip(e.target.value)} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="t-nuptk">NUPTK (opsional)</Label>
              <Input id="t-nuptk" value={fNuptk} onChange={(e) => setFNuptk(e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="t-nik">NIK (opsional)</Label>
              <Input
                id="t-nik"
                maxLength={16}
                placeholder="16 digit"
                value={fNik}
                onChange={(e) => setFNik(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="t-ptk-type">Jenis PTK (opsional)</Label>
              <Input
                id="t-ptk-type"
                list="t-ptk-type-list"
                placeholder="Guru Mapel"
                value={fPtkType}
                onChange={(e) => setFPtkType(e.target.value)}
              />
              <datalist id="t-ptk-type-list">
                {PTK_TYPE_SUGGESTIONS.map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>
            </div>
          </div>
          {showPegId && (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="t-pegid">PegID (EMIS) (opsional)</Label>
              <Input
                id="t-pegid"
                value={fPegId}
                onChange={(e) => setFPegId(e.target.value)}
                placeholder="Nomor PegID Kemenag / EMIS"
              />
            </div>
          )}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="t-emp">Status Kepegawaian</Label>
              <Input
                id="t-emp"
                list="t-emp-list"
                value={fEmployment}
                onChange={(e) => setFEmployment(e.target.value)}
                placeholder="PNS / PPPK / GTY / GTT"
              />
              <datalist id="t-emp-list">
                {EMPLOYMENT_SUGGESTIONS.map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="t-subj">Bidang / Mapel</Label>
              <Input
                id="t-subj"
                value={fSubject}
                onChange={(e) => setFSubject(e.target.value)}
                placeholder="Misal: Matematika"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="t-phone">No. HP (opsional)</Label>
              <Input id="t-phone" value={fPhone} onChange={(e) => setFPhone(e.target.value)} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="t-email">Email (opsional)</Label>
              <Input
                id="t-email"
                type="email"
                value={fEmail}
                onChange={(e) => setFEmail(e.target.value)}
              />
            </div>
          </div>
          {editing && (
            <div className="flex flex-col gap-1.5">
              <Label>Status Guru</Label>
              <Select value={fStatus} onValueChange={(v) => setFStatus(v as 'ACTIVE' | 'INACTIVE')}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ACTIVE">Aktif</SelectItem>
                  <SelectItem value="INACTIVE">Nonaktif</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={saveMut.isPending || photoBusy}
              onClick={() => setFormOpen(false)}
            >
              Batal
            </Button>
            <Button type="submit" disabled={saveMut.isPending || photoBusy}>
              {saveMut.isPending && <Loader2 className="animate-spin" aria-hidden="true" />}
              Simpan
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
