import { z } from 'zod';

const optionalImageUrl = (maxLen: number) =>
  z
    .string()
    .trim()
    .refine(
      (v) =>
        v === '' ||
        /^https?:\/\//i.test(v) ||
        /^\/api\/public\/blog\/media\/[0-9a-f-]{36}\/[0-9a-f-]{36}\.(webp|png|jpg)$/i.test(v) ||
        (v.startsWith('data:image/webp;base64,') && v.length <= maxLen),
      'URL harus diawali http:// atau https://, atau unggah file gambar',
    );

export const settingsSchema = z
  .object({
    tagline: z.string().trim().max(160),
    heroTitle: z.string().trim().max(160),
    heroSubtitle: z.string().trim().max(500),
    heroImageUrl: optionalImageUrl(700_000),
    principalName: z.string().trim().max(120),
    principalTitle: z.string().trim().max(80),
    principalPhotoUrl: optionalImageUrl(350_000),
    principalMessage: z.string().trim().max(5000),
    vision: z.string().trim().max(1000),
    missionsText: z.string().max(4500),
    address: z.string().trim().max(400),
    phone: z.string().trim().max(60),
    email: z.string().trim().max(120),
    whatsappNumber: z.string().trim().max(30),
    whatsappMessage: z.string().trim().max(240),
    socialInstagram: z
      .string()
      .trim()
      .max(200)
      .refine(
        (v) => v === '' || /^https?:\/\//i.test(v),
        'URL harus diawali http:// atau https://',
      ),
    socialYoutube: z
      .string()
      .trim()
      .max(200)
      .refine(
        (v) => v === '' || /^https?:\/\//i.test(v),
        'URL harus diawali http:// atau https://',
      ),
    socialTiktok: z
      .string()
      .trim()
      .max(200)
      .refine(
        (v) => v === '' || /^https?:\/\//i.test(v),
        'URL harus diawali http:// atau https://',
      ),
    socialFacebook: z
      .string()
      .trim()
      .max(200)
      .refine(
        (v) => v === '' || /^https?:\/\//i.test(v),
        'URL harus diawali http:// atau https://',
      ),
    latitude: z.string().trim(),
    longitude: z.string().trim(),
  })
  .superRefine((v, ctx) => {
    if (v.latitude === '' && v.longitude === '') return;
    const lat = Number(v.latitude);
    const lng = Number(v.longitude);
    if (v.latitude === '' || !Number.isFinite(lat) || Math.abs(lat) > 90) {
      ctx.addIssue({ code: 'custom', path: ['latitude'], message: 'Latitude antara -90 dan 90' });
    }
    if (v.longitude === '' || !Number.isFinite(lng) || Math.abs(lng) > 180) {
      ctx.addIssue({
        code: 'custom',
        path: ['longitude'],
        message: 'Longitude antara -180 dan 180',
      });
    }
  });

export type SettingsFormValues = z.infer<typeof settingsSchema>;
