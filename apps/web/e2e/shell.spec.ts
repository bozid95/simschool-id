import { expect, test, type Page } from '@playwright/test';

import { FORBIDDEN_TEXT, login, loginAs, MODULE_INACTIVE_TEXT } from './helpers.ts';

const ADMIN = 'admin@e2e.test';
const STAF = 'staf@e2e.test';
const USER_B = 'b@e2e.test';

const sidebar = (page: Page) => page.locator('[data-sidebar="sidebar"]');
const switcher = (page: Page) => page.getByRole('button', { name: /^Pilih modul/ });

test('login dengan kata sandi salah menampilkan pesan', async ({ page }) => {
  await login(page, ADMIN, 'salah-salah');
  await expect(page.getByText('Email atau kata sandi salah')).toBeVisible();
  await expect(page).toHaveURL(/\/login/);
});

test('admin: masuk ke Daftar Modul, buka Data Sekolah, pindah ke Keuangan', async ({ page }) => {
  await loginAs(page, ADMIN);
  await expect(page).toHaveURL(/\/modules$/);

  await page.getByTestId('module-card-core').getByRole('link', { name: 'Buka' }).click();
  await expect(page).toHaveURL(/\/core$/);

  const nav = sidebar(page);
  for (const name of ['Dashboard', 'Siswa', 'Wali murid', 'Kelas dan rombel', 'Tahun ajaran']) {
    await expect(nav.getByRole('link', { name, exact: true })).toBeVisible();
  }
  await expect(nav.getByText('Data master')).toBeVisible();
  await expect(nav.getByRole('link', { name: 'Semua modul' })).toBeVisible();

  await switcher(page).click();
  await page.getByRole('menuitem', { name: /Keuangan/ }).click();
  await expect(page).toHaveURL(/\/finance$/);
  for (const name of ['Tagihan', 'Pembayaran', 'Tunggakan']) {
    await expect(nav.getByRole('link', { name, exact: true })).toBeVisible();
  }
});

test('staf: masuk ke Daftar Modul, hanya menu Siswa dan Sistem, Keuangan 403', async ({ page }) => {
  await loginAs(page, STAF);
  await expect(page).toHaveURL(/\/modules$/);

  await page.getByTestId('module-card-core').getByRole('link', { name: 'Buka' }).click();
  await expect(page).toHaveURL(/\/core$/);

  const nav = sidebar(page);
  await expect(nav.getByRole('link', { name: 'Siswa', exact: true })).toBeVisible();
  await expect(nav.getByRole('link', { name: 'Kelas dan rombel' })).toHaveCount(0);
  await expect(nav.getByRole('link', { name: 'Tahun ajaran' })).toHaveCount(0);
  await expect(nav.getByRole('link', { name: 'Semua modul' })).toBeVisible();
  await expect(nav.getByRole('link', { name: 'Pengaturan sistem' })).toHaveCount(0);

  await switcher(page).click();
  await expect(page.getByRole('menuitem', { name: /Data Sekolah/ })).toBeVisible();
  await expect(page.getByRole('menuitem', { name: /Keuangan/ })).toHaveCount(0);
  await page.keyboard.press('Escape');

  await page.goto('/finance/invoices');
  await expect(page.getByRole('heading', { name: '403 — Akses ditolak' })).toBeVisible();
  await expect(page.getByText(FORBIDDEN_TEXT)).toBeVisible();
  await page.getByRole('link', { name: 'Kembali ke beranda' }).click();
  await expect(page).toHaveURL(/\/modules$/);
});

test('sekolah B: Keuangan tidak aktif', async ({ page }) => {
  await loginAs(page, USER_B);
  await expect(page).toHaveURL(/\/modules$/);

  await switcher(page).click();
  await expect(page.getByRole('menuitem', { name: /Data Sekolah/ })).toBeVisible();
  await expect(page.getByRole('menuitem', { name: /Keuangan/ })).toHaveCount(0);
  await page.keyboard.press('Escape');

  await page.goto('/finance');
  await expect(page.getByRole('heading', { name: '403 — Akses ditolak' })).toBeVisible();
  await expect(page.getByText(MODULE_INACTIVE_TEXT)).toBeVisible();
});

test('/modules menampilkan status modul', async ({ page }) => {
  await loginAs(page, ADMIN);
  await page.goto('/modules');
  await expect(page.getByRole('heading', { name: 'Modul Aktif' })).toBeVisible();
  await expect(
    page.getByTestId('module-card-core').getByText('Aktif', { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByTestId('module-card-finance').getByText('Aktif', { exact: true }),
  ).toBeVisible();
  await expect(page.getByTestId('module-card-hris').getByText('Belum aktif')).toBeVisible();

  await page.getByTestId('module-card-finance').getByRole('link', { name: 'Buka' }).click();
  await expect(page).toHaveURL(/\/finance$/);
});

test('/modules: modul tanpa langganan aktif berstatus Tidak aktif', async ({ page }) => {
  await loginAs(page, USER_B);
  await page.goto('/modules');
  const finance = page.getByTestId('module-card-finance');
  await expect(finance.getByText('Tidak aktif')).toBeVisible();
  await expect(finance.getByRole('link', { name: 'Buka' })).toHaveCount(0);
});

test('Ctrl+K membuka menu pencarian dan bernavigasi', async ({ page }) => {
  await loginAs(page, ADMIN);
  await expect(page).toHaveURL(/\/modules$/);
  await expect(page.getByRole('button', { name: 'Menu pengguna' })).toBeVisible();
  await page.keyboard.press('Control+k');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await dialog.getByPlaceholder('Cari menu…').fill('Tunggakan');
  await dialog.getByRole('option', { name: /Tunggakan/ }).click();
  await expect(page).toHaveURL(/\/finance\/reports\/arrears$/);
  await expect(dialog).toBeHidden();
});

test('keluar mengembalikan ke login dan halaman terproteksi diarahkan', async ({ page }) => {
  await loginAs(page, ADMIN);
  await page.getByRole('button', { name: 'Menu pengguna' }).click();
  await page.getByRole('menuitem', { name: 'Keluar' }).click();
  await expect(page).toHaveURL(/\/login/);
  await page.goto('/core/students');
  await expect(page).toHaveURL(/\/login/);
});
