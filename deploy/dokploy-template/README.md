# Dokploy 1-Click Template — SIMSchool

Folder ini siap disalin langsung sebagai `blueprints/simschool/` saat mengajukan Pull Request ke [`Dokploy/templates`](https://github.com/Dokploy/templates).

## Isi Paket Blueprint
- `docker-compose.yml` — Stack `db` (`postgres:17-alpine`), `api` (`ghcr.io/bozid95/simschool-api`), dan `web` (`ghcr.io/bozid95/simschool-web`) dengan `pull_policy: always`.
- `template.toml` — Otomatis membuat domain & password database 32 karakter; `APP_DOMAIN` dibiarkan kosong agar terdeteksi otomatis dari host browser.
- `meta.json` — Metadata resmi katalog `Dokploy/templates`.
- `simschool.svg` — Logo SIMSchool untuk katalog Dokploy.

## Cara Submit PR ke `Dokploy/templates`
1. Fork [`github.com/Dokploy/templates`](https://github.com/Dokploy/templates) dan buat branch `add-simschool-template`.
2. Salin 4 file di atas (`docker-compose.yml`, `template.toml`, `meta.json`, `simschool.svg`) ke folder `blueprints/simschool/`.
3. Validasi metadata:
   ```bash
   node build-scripts/generate-meta.js --check
   ```
4. Commit, push, lalu buka Pull Request ke `Dokploy/templates` beserta screenshot bukti deploy berhasil.
