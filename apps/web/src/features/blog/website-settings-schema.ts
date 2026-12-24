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
    partnersTitle: z.string().trim().max(120).optional(),
    heroTitle: z.string().trim().max(160),
    heroSubtitle: z.string().trim().max(500),
    heroImageUrl: optionalImageUrl(700_000),
    heroImages: z.array(optionalImageUrl(700_000)).max(5).optional(),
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
    announcement: z.object({
      enabled: z.boolean(),
      text: z.string().trim().max(200, 'Maksimal 200 karakter'),
      linkLabel: z.string().trim().max(40, 'Maksimal 40 karakter'),
      linkUrl: z
        .string()
        .trim()
        .max(300, 'Maksimal 300 karakter')
        .refine(
          (v) => v === '' || /^(\/|https?:\/\/)/i.test(v),
          'Gunakan path internal (mis. /ppdb) atau URL http:// / https://',
        ),
      expiresAt: z
        .string()
        .trim()
        .refine((v) => v === '' || /^\d{4}-\d{2}-\d{2}$/.test(v), 'Format tanggal YYYY-MM-DD'),
    }),
    popup: z.object({
      enabled: z.boolean(),
      title: z.string().trim().max(120, 'Maksimal 120 karakter'),
      imageUrl: optionalImageUrl(700_000),
      linkLabel: z.string().trim().max(60, 'Maksimal 60 karakter'),
      linkUrl: z
        .string()
        .trim()
        .max(300, 'Maksimal 300 karakter')
        .refine(
          (v) => v === '' || /^(\/|https?:\/\/)/i.test(v),
          'Gunakan path internal (mis. /ppdb) atau URL http:// / https://',
        ),
      startsAt: z
        .string()
        .trim()
        .refine((v) => v === '' || /^\d{4}-\d{2}-\d{2}$/.test(v), 'Format tanggal YYYY-MM-DD'),
      endsAt: z
        .string()
        .trim()
        .refine((v) => v === '' || /^\d{4}-\d{2}-\d{2}$/.test(v), 'Format tanggal YYYY-MM-DD'),
    }),
    partners: z
      .array(
        z.object({
          id: z.string().trim().min(1).max(80),
          name: z.string().trim().max(120),
          logoUrl: optionalImageUrl(350_000).nullable(),
          category: z.string().trim().max(80),
          websiteUrl: z
            .string()
            .trim()
            .max(300)
            .refine(
              (v) => v === '' || /^https?:\/\//i.test(v),
              'URL website harus diawali http:// atau https://',
            ),
        }),
      )
      .max(24)
      .optional(),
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
