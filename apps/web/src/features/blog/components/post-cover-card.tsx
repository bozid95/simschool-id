import { Images, ImageUp, Loader2, Trash2 } from 'lucide-react';
import { useRef, useState, type ChangeEvent } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

import { uploadBlogImageFile } from '../blog-media';
import { BlogMediaLibraryDialog } from './blog-media-library-dialog';

export function PostCoverCard({
  coverImageUrl,
  previewCover,
  setCoverImageUrl,
}: {
  coverImageUrl: string;
  previewCover: string;
  setCoverImageUrl: React.Dispatch<React.SetStateAction<string>>;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);

  const handleUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadBlogImageFile(file);
      setCoverImageUrl(url);
      toast.success('Gambar sampul berhasil diunggah (WebP).');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal mengunggah gambar sampul.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
        <CardTitle className="text-base">Gambar Sampul</CardTitle>
        <div className="flex items-center gap-1">
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            aria-label="Unggah gambar sampul"
            className="hidden"
            onChange={handleUpload}
          />
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setLibraryOpen(true)}
          >
            <Images className="size-3.5" aria-hidden="true" />
            Pilih dari Pustaka
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={uploading}
            onClick={() => fileRef.current?.click()}
          >
            {uploading ? (
              <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <ImageUp className="size-3.5" aria-hidden="true" />
            )}
            {uploading ? 'Mengunggah...' : 'Unggah'}
          </Button>
          {coverImageUrl && (
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="size-8 text-muted-foreground hover:text-destructive"
              aria-label="Hapus gambar sampul"
              onClick={() => setCoverImageUrl('')}
            >
              <Trash2 className="size-3.5" aria-hidden="true" />
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {previewCover && (
          <div className="aspect-16/10 overflow-hidden rounded-lg border bg-muted/20">
            <img
              src={previewCover}
              alt="Pratinjau gambar sampul"
              className="size-full object-cover"
            />
          </div>
        )}
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="post-cover" className="text-xs text-muted-foreground">
            Unggah langsung dari perangkat atau tempel URL gambar (https://...).
          </Label>
          <Input
            id="post-cover"
            value={coverImageUrl}
            onChange={(e) => setCoverImageUrl(e.target.value)}
            placeholder="https://... atau unggah foto"
          />
        </div>
      </CardContent>
      <BlogMediaLibraryDialog
        open={libraryOpen}
        onOpenChange={setLibraryOpen}
        onSelect={(url) => setCoverImageUrl(url)}
        title="Pilih Gambar Sampul dari Pustaka"
      />
    </Card>
  );
}
