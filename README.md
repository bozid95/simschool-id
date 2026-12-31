<div align="center">

**🇬🇧 English** · [🇮🇩 Bahasa Indonesia](README.id.md)

# SIMSchool

**Free, open-source, all-in-one School Management System (ERP) & School Website CMS.**  
Self-hosted, modular, and built to run either a single school or a multi-school foundation from one deployment.

[![Latest Release](https://img.shields.io/github/v/release/bozid95/simschool-id?include_prereleases&label=release&color=6366f1)](https://github.com/bozid95/simschool-id/releases) [![Live Demo](https://img.shields.io/badge/demo-simschool.web.id-10b981.svg)](https://simschool.web.id/#demo) [![License: AGPL-3.0](https://img.shields.io/badge/license-AGPL--3.0-blue.svg)](LICENSE) [![GitHub Stars](https://img.shields.io/github/stars/bozid95/simschool-id?style=flat&color=eab308)](https://github.com/bozid95/simschool-id/stargazers) [![GitHub Forks](https://img.shields.io/github/forks/bozid95/simschool-id?style=flat&color=14b8a6)](https://github.com/bozid95/simschool-id/network/members) ![20 Modules](https://img.shields.io/badge/modules-20%20integrated-0ea5e9.svg) ![16 Themes](https://img.shields.io/badge/themes-16%20SEO--ready-f59e0b.svg)

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white) ![NestJS](https://img.shields.io/badge/NestJS-E0234E?logo=nestjs&logoColor=white) ![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?logo=postgresql&logoColor=white) ![Prisma](https://img.shields.io/badge/Prisma-2D3748?logo=prisma&logoColor=white) ![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)

![SIMSchool on desktop and mobile](docs/screenshots/hero.jpg)

<sub>All names and figures shown in the screenshot are sample data.</sub>

</div>

## Highlights

- **20 integrated modules — toggle on/off anytime.** Enable only what your school needs today; keep unused modules disabled so the interface stays clean and focused.
- **Single school or multi-school foundation.** Manage one school or an entire foundation (e.g., elementary, junior high, high school/vocational) in one server with strict per-school data isolation, cross-tab safety guards, and custom domains.
- **16 modern, SEO-friendly website themes.** Built-in public school website CMS with dynamic Open Graph (OG) tags, custom static pages, photo gallery, hierarchical navigation, YouTube profile video, FAQ, testimonials, and public alumni directory.
- **Smart Timetable Generator.** Automatic conflict-free class scheduling with odd/even week semi-block support, custom daily period schedules, moving classes, special rooms, drag-and-drop editing, and print-ready PDF exports.
- **Dedicated Student & Parent Portal.** Mobile-friendly portal for checking tuition bills, attendance, CBT online exams, report cards, savings, library loans, e-voting, internships, and confidential safety reports.
- **Auditable school finance.** Immutable invoice amounts, two-step payment void approvals, numbered receipts, student ledgers, arrears reports, and comprehensive audit logs with IP geolocation.
- **Built for Indonesian schools & adaptable self-hosting.** Includes Dapodik-compatible student data, SPMB admissions tracks, official letter numbering/dispositions, 1-click Indonesian national holiday generator, 7 KAIH habit journals, and 1-file full backup & restore (database + media).

## Live Demo

Try both the **Admin Portal** and **Student Portal** live at **[simschool.web.id/#demo](https://simschool.web.id/#demo)** (demo data resets automatically).

## Modules (20 Integrated Modules)

Every module can be toggled on or off per school in **Settings → Modules**. **Core School Data** is always enabled as the shared source of truth.

| Module                           | Key Features                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| :------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Core School Data**             | Students (Excel import/export, Dapodik-ready fields, safe & bulk delete), guardians, teachers/staff, grade levels/majors/classrooms, academic years & terms, mass grade promotion & graduation                                                                                                                                                                                                                                                                  |
| **Finance & Tuition**            | Fee types & tariff rules, scholarships/discounts, single & bulk invoicing, multi-invoice payment allocation, numbered receipts, two-step void approval, student ledgers, arrears & income reports                                                                                                                                                                                                                                                               |
| **Student Savings**              | Numbered deposits & withdrawals, per-student balances, opening balances, Excel import, passbook & recaps                                                                                                                                                                                                                                                                                                                                                        |
| **Attendance**                   | Mobile-friendly daily class attendance, monthly recaps, 1-click Indonesian national holiday generator (2020–2100 + SKB presets), atomic holiday range editing, homeroom & duty teacher scopes                                                                                                                                                                                                                                                                   |
| **Academics & Report Cards**     | Subjects per class, grade input, score ledgers, report cards with extracurriculars, co-curriculars, attendance & homeroom notes; print with school letterhead                                                                                                                                                                                                                                                                                                   |
| **Online Exams (CBT)**           | Question banks (multiple choice, complex MC, true/false, matching, short answer, essay), image & audio support, Excel import, portal exam runner, essay grading, item analysis, participant cards & reports                                                                                                                                                                                                                                                     |
| **Smart Timetable Generator**    | 1-click conflict-free scheduling for teachers, classes & special rooms; regular + odd/even week semi-block schedules, flexible daily periods, moving classes, multi-campus, drag-and-drop pin/edit, teacher & student schedule views, A4 PDF print                                                                                                                                                                                                              |
| **Admissions (SPMB / PPDB)**     | Multi-wave & multi-track admissions with quotas, online registration & status lookup, document verification, selection, 1-click conversion to active students                                                                                                                                                                                                                                                                                                   |
| **School Website CMS**           | **16 modern SEO-friendly themes** (_Classic, Modern Split, Portal, Vocational, Madrasah, Minimal, Playful, Prestige, Nature, Gradient, Bento, PKBM, Liquid Glass, Dark Tech, Swiss Editorial, Neo-Pop Creative_), news & announcements, custom static pages (`/p/:slug`), photo gallery (`/galeri`), hierarchical menus, YouTube video, SPMB countdown, testimonials, FAQ, public alumni directory (`/alumni`), dynamic Open Graph previews, and custom domains |
| **HR & Staffing**                | Staff profiles, homeroom & duty teacher assignments, staff attendance tracking                                                                                                                                                                                                                                                                                                                                                                                  |
| **Official Letters**             | Incoming letter registry with attachments, chained dispositions, auto-numbered outgoing letters, mail-merge templates with student/staff fields                                                                                                                                                                                                                                                                                                                 |
| **Student Discipline**           | Violation rules & point thresholds, incident logging, coaching notes, per-student recaps                                                                                                                                                                                                                                                                                                                                                                        |
| **Safe School**                  | Confidential incident reporting from the student portal, restricted-access handling team, school resolution or external referral workflows                                                                                                                                                                                                                                                                                                                      |
| **7 KAIH Habit Journal**         | Daily student/parent habit entries (_7 Kebiasaan Anak Indonesia Hebat_), homeroom teacher comments & recaps                                                                                                                                                                                                                                                                                                                                                     |
| **Library**                      | Book catalog (single & bulk safe delete), borrowing & returns, overdue fine tracking                                                                                                                                                                                                                                                                                                                                                                            |
| **Inventory**                    | Room-based asset registry, item condition tracking, mutation & disposal logs                                                                                                                                                                                                                                                                                                                                                                                    |
| **Guestbook**                    | Front-desk visitor logging and QR-based online guest form                                                                                                                                                                                                                                                                                                                                                                                                       |
| **E-Voting**                     | Confidential student council (OSIS) elections, candidates, portal voting, and live results                                                                                                                                                                                                                                                                                                                                                                      |
| **Internships (PKL / Prakerin)** | Industry partners (DUDI), internship periods, single & bulk placements, student daily logbooks, batch mentor approvals, final grades & assignment letters                                                                                                                                                                                                                                                                                                       |
| **Alumni & Tracer Study**        | Graduate directory by year & major, online tracer study, document legalization requests, and optional public alumni showcase                                                                                                                                                                                                                                                                                                                                    |
| **Student & Parent Portal**      | Unified mobile-first portal for tuition bills, attendance, timetable, CBT exams, report cards, savings, library, 7 KAIH, PKL, discipline, e-voting, and safety reports                                                                                                                                                                                                                                                                                          |
| **System & Security**            | Fine-grained RBAC roles & permissions, school branding & letterhead, full audit logs (actor, timestamp, before/after diff, IP location), cross-tab school context protection, and optimistic locking                                                                                                                                                                                                                                                            |

Step-by-step interactive guides and flowcharts are built directly into the dashboard (**Guide** menu).

## Quick Start

### 1. Self-Host on a VPS (1-Command Installer)

Prepare an Ubuntu 22.04/24.04 or Debian 12 VPS (minimum 2 vCPU, 2 GB RAM, 20 GB disk) and run:

```bash
curl -fsSL https://get.simschool.web.id | sudo bash
```

To install a specific version (e.g., `0.1.0-beta.25`):

```bash
curl -fsSL https://get.simschool.web.id | sudo bash -s 0.1.0-beta.25
```

The installer automatically checks your server, installs Docker, pulls pre-built GHCR images, configures automatic HTTPS (Caddy or existing Dokploy Traefik), creates your initial school & admin account, and installs the `simschool` management CLI. No domain yet? Press Enter to use a free HTTPS `sslip.io` address and switch to your own domain anytime with `simschool domain`.

Once installed:

| URL                             | Purpose                 |
| :------------------------------ | :---------------------- |
| `https://<domain>/`             | Public school website   |
| `https://<domain>/login`        | Staff & admin portal    |
| `https://<domain>/portal/login` | Student & parent portal |

Day-to-day CLI commands:

- `simschool status` — service status, health check & installed version
- `simschool backup` — 1-file full backup (PostgreSQL dump + all uploaded media)
- `simschool restore <file.tar.gz>` — safe validated restore (DB + media)
- `simschool update` — automatic backup, pull latest image, migrate & auto-rollback on failure
- `simschool domain <new-domain>` — switch domain with zero data loss

Full guide: [docs/SELF_HOSTING.md](docs/SELF_HOSTING.md).

### 2. Deploy on Dokploy (Docker Compose)

You can also deploy SIMSchool directly in Dokploy using [`deploy/dokploy-template/docker-compose.yml`](deploy/dokploy-template/docker-compose.yml) (pulls pre-built `ghcr.io/bozid95/simschool-api` and `ghcr.io/bozid95/simschool-web` images). After deployment, visit your domain to complete initial setup via the built-in **Web Setup Wizard (`/setup`)**.

### 3. Local Development

Requires Node.js 24, pnpm 10, and PostgreSQL.

```bash
cp .env.example .env    # configure DATABASE_URL and initial dev admin
pnpm i
pnpm db:migrate
pnpm db:seed:demo       # optional demo data
pnpm dev                # API: http://localhost:3000/api, Web: http://localhost:5173
```

Pre-PR verification: `pnpm lint && pnpm typecheck && pnpm test`.

### 4. Multi-School / Foundation Mode

Beyond single-school self-hosting, SIMSchool runs as a **multi-tenant foundation platform** managing multiple school units on a single server, complete with a Foundation Landing Page (`/lembaga`), shared institution media library, per-school module controls, and dedicated custom domains.

## Tech Stack

| Layer      | Technologies                                         |
| :--------- | :--------------------------------------------------- |
| Backend    | NestJS, TypeScript, Prisma ORM                       |
| Database   | PostgreSQL                                           |
| Frontend   | React, Vite, Tailwind CSS, shadcn/ui, TanStack Query |
| Testing    | Jest + Supertest (API), Playwright (E2E)             |
| Deployment | Docker Compose, Nginx, Caddy / Traefik               |

Architecture: modular monolith with strict tenant isolation (`schoolId`), default-deny route guards (`ModuleGuard` + `PermissionGuard`), and structured HTTP/error logging with Docker log rotation. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/MODULE_GUIDE.md](docs/MODULE_GUIDE.md).

## Documentation

| Document                                               | Description                                                        |
| :----------------------------------------------------- | :----------------------------------------------------------------- |
| [docs/SELF_HOSTING.md](docs/SELF_HOSTING.md)           | VPS installation, domains, HTTPS, reverse proxy, backup & updates  |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)           | Architecture map, multi-tenant security flow & naming standards    |
| [docs/FILE_STRUCTURE.md](docs/FILE_STRUCTURE.md)       | Auto-generated directory tree & file index (`pnpm docs:structure`) |
| [docs/MODULE_GUIDE.md](docs/MODULE_GUIDE.md)           | Developer guide for creating new modules, guards & tests           |
| [docs/THEME_GUIDE.md](docs/THEME_GUIDE.md)             | Guide for building school website themes & community theme gallery |
| [docs/VERSIONING_GUIDE.md](docs/VERSIONING_GUIDE.md)   | Semantic Versioning (`X.Y.Z`) & release workflow                   |
| [docs/RELEASE_CHECKLIST.md](docs/RELEASE_CHECKLIST.md) | Pre-release and post-release verification checklist                |
| [docs/ROADMAP.md](docs/ROADMAP.md)                     | Product roadmap                                                    |
| [CONTRIBUTING.md](CONTRIBUTING.md)                     | Contribution guidelines & Conventional Commits                     |
| [CHANGELOG.md](CHANGELOG.md)                           | Detailed release history                                           |
| [SECURITY.md](SECURITY.md)                             | Security vulnerability reporting policy                            |

## Star History

<a href="https://www.star-history.com/#bozid95/simschool-id&Date">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=bozid95/simschool-id&type=Date&theme=dark" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=bozid95/simschool-id&type=Date" />
   <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=bozid95/simschool-id&type=Date" />
 </picture>
</a>

## License

SIMSchool is licensed under the [GNU Affero General Public License v3.0](LICENSE). You are free to use, study, modify, and share it. If you run a modified version as a network service for others, you must make the modified source code available under the same license.

The "SIMSchool" name and logo are not part of the code license and may not be used to brand third-party services without permission.

Audit log IP geolocation uses _IP Geolocation by [DB-IP](https://db-ip.com)_.
