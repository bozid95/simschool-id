import { expect, test, type Page } from '@playwright/test';

import { loginAs } from './helpers.ts';

const ADMIN = 'admin@e2e.test';

const SCHOOL_SLUG = 'smk-e2e';
const SITE_BASE = `/site/${SCHOOL_SLUG}`;

const PUBLIC_PAGES = [
  `${SITE_BASE}/agenda`,
  `${SITE_BASE}/guru`,
  `${SITE_BASE}/ekskul`,
  `${SITE_BASE}/prestasi`,
  `${SITE_BASE}/unduhan`,
  `${SITE_BASE}/galeri`,
  `${SITE_BASE}/p/profil`,
] as const;
const SHARE_BAR_PAGES = new Set<string>([
  `${SITE_BASE}/agenda`,
  `${SITE_BASE}/ekskul`,
  `${SITE_BASE}/prestasi`,
]);

const ADMIN_ROUTES = [
  '/blog/overview',
  '/blog/posts',
  '/blog/agenda',
  '/blog/gallery',
  '/blog/downloads',
  '/blog/settings',
  '/blog/pages',
  '/blog/teachers',
  '/blog/activities',
  '/blog/appearance',
] as const;

function trackPageErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));
  return errors;
}

test.describe('Website Publik', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('beranda memuat konten utama dan dialog pencarian global menampilkan hasil', async ({
    page,
  }) => {
    const errors = trackPageErrors(page);

    await page.goto('/');
    await expect(page.locator('main').first()).toBeVisible();

    const searchTrigger = page.locator('button[aria-label="Cari di website"]:visible').first();
    await expect(searchTrigger).toBeVisible();
    await searchTrigger.click();

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('heading', { name: 'Cari di website' })).toBeVisible();

    const searchInput = dialog.getByLabel('Kata kunci pencarian');
    await searchInput.fill('Kalender');
    await expect(dialog.locator('section li button').first()).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    expect(errors).toEqual([]);
  });

  test('halaman publik menampilkan heading h1, ShareBar, dan tanpa pageerror', async ({ page }) => {
    const errors = trackPageErrors(page);

    for (const route of PUBLIC_PAGES) {
      await page.goto(route);
      await expect(page.locator('h1').first(), `h1 pada ${route}`).toBeVisible();

      if (SHARE_BAR_PAGES.has(route)) {
        await expect(
          page.getByRole('button', { name: /Salin tautan/i }),
          `tombol Salin Tautan pada ${route}`,
        ).toBeVisible();
        await expect(
          page.getByRole('link', { name: /Bagikan ke WhatsApp/i }),
          `tautan Bagikan ke WhatsApp pada ${route}`,
        ).toBeVisible();
      }
    }

    expect(errors).toEqual([]);
  });

  test('kalender agenda menampilkan detail saat tanggal diklik dan mendukung mode daftar', async ({
    page,
  }) => {
    const errors = trackPageErrors(page);

    await page.goto(`${SITE_BASE}/agenda`);
    await expect(page.getByRole('grid')).toBeVisible();

    const eventDay = page.locator('button[data-has-events="true"]').first();
    await expect(eventDay).toBeVisible();
    await eventDay.click();

    await expect(page.getByRole('button', { name: /Semua bulan ini/i })).toBeVisible();
    await expect(page.locator('article').first()).toBeVisible();

    await page.getByRole('button', { name: 'Daftar', exact: true }).click();
    await expect(page.getByRole('heading', { name: /Agenda Mendatang/i })).toBeVisible();

    expect(errors).toEqual([]);
  });
});

test.describe('Website Admin', () => {
  test('seluruh rute admin website termuat tanpa pageerror', async ({ page }) => {
    const errors = trackPageErrors(page);
    await loginAs(page, ADMIN);

    for (const route of ADMIN_ROUTES) {
      await page.goto(route);
      await expect(page, `URL untuk ${route}`).not.toHaveURL(/\/login/);
      await expect(page.locator('main').first(), `konten utama untuk ${route}`).toBeVisible();
    }

    expect(errors).toEqual([]);
  });

  test('redirect rute lama menuju rute baru', async ({ page }) => {
    const errors = trackPageErrors(page);
    await loginAs(page, ADMIN);

    await page.goto('/blog/categories');
    await expect(page).toHaveURL(/\/blog\/posts\?tab=categories$/);

    await page.goto('/blog/settings?tab=agenda');
    await expect(page).toHaveURL(/\/blog\/agenda$/);

    expect(errors).toEqual([]);
  });

  test('dialog Tambah Agenda dan Tambah Dokumen terbuka dan tertutup bersih', async ({ page }) => {
    const errors = trackPageErrors(page);
    await loginAs(page, ADMIN);

    await page.goto('/blog/agenda');
    await page.getByRole('button', { name: 'Tambah Agenda' }).click();
    const agendaDialog = page.getByRole('dialog');
    await expect(agendaDialog).toBeVisible();
    await expect(agendaDialog.getByRole('heading', { name: 'Tambah Agenda' })).toBeVisible();
    await agendaDialog.getByRole('button', { name: 'Batal' }).click();
    await expect(agendaDialog).toBeHidden();

    await page.goto('/blog/downloads');
    await page.getByRole('button', { name: 'Tambah Dokumen' }).click();
    const downloadDialog = page.getByRole('dialog');
    await expect(downloadDialog).toBeVisible();
    await expect(downloadDialog.getByRole('heading', { name: 'Tambah Dokumen' })).toBeVisible();
    await downloadDialog.getByRole('button', { name: 'Batal' }).click();
    await expect(downloadDialog).toBeHidden();

    expect(errors).toEqual([]);
  });
});
