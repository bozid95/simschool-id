import { api, apiUpload } from '@/lib/api';

export interface BlogMediaItem {
  filename: string;
  url: string;
  size: number;
  createdAt: string;
  inUse: boolean;
}

export interface BlogMediaListResponse {
  items: BlogMediaItem[];
  totalBytes: number;
}

export function listBlogMedia(): Promise<BlogMediaListResponse> {
  return api.get<BlogMediaListResponse>('/blog/media');
}

export function deleteBlogMedia(filename: string): Promise<{ ok: boolean }> {
  return api.delete<{ ok: boolean }>(`/blog/media/${encodeURIComponent(filename)}`);
}

async function compressImageToWebpBlob(
  file: File,
  maxDimension = 1280,
  quality = 0.84,
): Promise<Blob> {
  if (typeof createImageBitmap !== 'function') return file;
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    bitmap.close();
    return file;
  }
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/webp', quality),
  );
  return blob && blob.size > 0 ? blob : file;
}

export async function uploadBlogImageFile(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('File harus berupa gambar (JPG, PNG, atau WebP).');
  }
  const optimized = await compressImageToWebpBlob(file);
  if (optimized.size > 2 * 1024 * 1024) {
    throw new Error('Ukuran gambar melebihi batas 2 MB.');
  }
  const ext =
    optimized.type === 'image/webp' ? 'webp' : optimized.type === 'image/png' ? 'png' : 'jpg';
  const fd = new FormData();
  fd.append('file', optimized, `blog-image.${ext}`);
  const res = await apiUpload<{ url: string }>('/blog/media', fd);
  return res.url;
}
