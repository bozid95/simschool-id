# Struktur Folder & File Lengkap — SIMSchool

> **File ini dibuat otomatis** oleh `pnpm docs:structure` ([scripts/generate-structure-doc.mjs](../scripts/generate-structure-doc.mjs)).
> Jangan mengedit manual; jalankan `pnpm docs:structure` sebelum push (atau biarkan GitHub Actions memperbaruinya otomatis).
> Untuk penjelasan kustom pada file tertentu, tambahkan `// @doc <penjelasan>` di baris pertama file tersebut.

Lihat penjelasan arsitektur dan konvensi penamaan di [ARCHITECTURE.md](ARCHITECTURE.md).

## Backend (`apps/api/src`)

```text
apps/api/src/
├── bootstrap/                                      # Inisialisasi aplikasi, error filter, & bootstrap sekolah
│   ├── catalog.ts
│   ├── dates.spec.ts                               # Unit test
│   ├── dates.ts
│   ├── errors.ts
│   ├── school.ts
│   ├── seed-guard.spec.ts                          # Unit test
│   ├── seed-guard.ts
│   ├── starter-data.ts
│   └── subscription.ts
├── cli/                                            # Perintah CLI operasional (create-school, sync-catalog, dll.)
│   ├── create-school.ts
│   ├── geoip-update.ts
│   ├── run.ts
│   ├── subscription.ts
│   └── sync-catalog.ts
├── common/                                         # Decorator, pipe, pagination, rate-limit, & util bersama
│   ├── database/
│   │   ├── database-error.spec.ts                  # Unit test
│   │   └── database-error.ts
│   ├── decorators/
│   │   ├── allow-password-change-pending.decorator.ts  # Custom decorator NestJS
│   │   ├── append-metadata.ts
│   │   ├── current-access.decorator.ts             # Custom decorator NestJS
│   │   ├── current-session.decorator.ts            # Custom decorator NestJS
│   │   ├── public.decorator.ts                     # Custom decorator NestJS
│   │   ├── require-module.decorator.ts             # Custom decorator NestJS
│   │   ├── require-permission.decorator.ts         # Custom decorator NestJS
│   │   └── session-only.decorator.ts               # Custom decorator NestJS
│   ├── demo/
│   │   ├── demo-mode.guard.spec.ts                 # Unit test
│   │   ├── demo-mode.guard.ts                      # Guard autentikasi / otorisasi
│   │   ├── demo-reset.service.spec.ts              # Unit test
│   │   └── demo-reset.service.ts                   # Logika bisnis & query Prisma
│   ├── dto/                                        # Validasi input DTO (class-validator)
│   │   └── period-query.dto.ts                     # Validasi input DTO (class-validator)
│   ├── excel/
│   │   ├── excel-import.spec.ts                    # Unit test
│   │   ├── excel-import.ts
│   │   └── excel.util.ts
│   ├── filters/
│   │   ├── error-body.ts
│   │   ├── http-exception.filter.spec.ts           # Unit test
│   │   └── http-exception.filter.ts
│   ├── geoip/
│   │   ├── geoip-download.ts
│   │   ├── geoip.spec.ts                           # Unit test
│   │   └── geoip.ts
│   ├── http/
│   │   ├── cookies.spec.ts                         # Unit test
│   │   ├── cookies.ts
│   │   ├── http-logger.middleware.ts
│   │   ├── request-host.spec.ts                    # Unit test
│   │   └── request-host.ts
│   ├── module-config/
│   │   ├── module-config.spec.ts                   # Unit test
│   │   └── module-config.ts
│   ├── pagination/
│   │   ├── index.ts
│   │   ├── pagination.spec.ts                      # Unit test
│   │   └── pagination.ts
│   ├── pipes/
│   │   ├── uuid-param.pipe.ts                      # Pipe validasi parameter
│   │   └── validation.pipe.ts                      # Pipe validasi parameter
│   ├── rate-limit/
│   │   ├── rate-limit.decorator.ts                 # Custom decorator NestJS
│   │   ├── rate-limit.guard.spec.ts                # Unit test
│   │   └── rate-limit.guard.ts                     # Guard autentikasi / otorisasi
│   ├── request-context/
│   │   └── request-context.ts
│   ├── school/
│   │   ├── institution-type.spec.ts                # Unit test
│   │   └── institution-type.ts
│   ├── scope/
│   │   └── student-scope.ts
│   ├── telemetry/
│   │   ├── telemetry.service.spec.ts               # Unit test
│   │   └── telemetry.service.ts                    # Logika bisnis & query Prisma
│   └── utils/
│       ├── dates.ts
│       ├── slug.ts
│       ├── transforms.ts
│       ├── user-agent.spec.ts                      # Unit test
│       └── user-agent.ts
├── config/                                         # Validasi variabel lingkungan (.env) & konfigurasi global
│   ├── env.session-ttl.spec.ts                     # Unit test
│   ├── env.spec.ts                                 # Unit test
│   ├── env.ts
│   └── parse-env.ts
├── health/                                         # Endpoint cek kesehatan server (/api/health)
│   ├── health.controller.spec.ts                   # Unit test
│   └── health.controller.ts                        # Endpoint HTTP & guard akses
├── modules/                                        # Modul bisnis & sistem backend (Resource-Sliced)
│   ├── academic/                                   # Modul backend academic
│   │   ├── extracurriculars/                       # Resource extracurriculars
│   │   │   ├── extracurriculars.controller.ts      # Endpoint HTTP & guard akses
│   │   │   └── extracurriculars.service.ts         # Logika bisnis & query Prisma
│   │   ├── grades/                                 # Resource grades
│   │   │   ├── academic-files.controller.ts        # Endpoint HTTP & guard akses
│   │   │   ├── academic-import.service.ts          # Logika bisnis & query Prisma
│   │   │   ├── academic-ledger.service.ts          # Logika bisnis & query Prisma
│   │   │   ├── academic.controller.ts              # Endpoint HTTP & guard akses
│   │   │   └── grades.service.ts                   # Logika bisnis & query Prisma
│   │   ├── report-cards/                           # Resource report-cards
│   │   │   ├── report-card-builder.service.ts      # Logika bisnis & query Prisma
│   │   │   └── report-cards.service.ts             # Logika bisnis & query Prisma
│   │   ├── shared/                                 # Helper, tipe, atau util bersama modul
│   │   │   ├── dto/                                # Validasi input DTO (class-validator)
│   │   │   │   ├── academic.dto.ts                 # Validasi input DTO (class-validator)
│   │   │   │   └── extracurricular.dto.ts          # Validasi input DTO (class-validator)
│   │   │   └── academic-shared.ts
│   │   ├── subjects/                               # Resource subjects
│   │   │   └── subjects.service.ts                 # Logika bisnis & query Prisma
│   │   └── academic-records.module.ts              # Induk modul NestJS
│   ├── access/                                     # Modul backend access
│   │   ├── guards/                                 # Guard autentikasi & otorisasi
│   │   │   ├── module.guard.ts                     # Guard autentikasi / otorisasi
│   │   │   ├── permission.guard.ts                 # Guard autentikasi / otorisasi
│   │   │   └── route-access.ts
│   │   ├── permissions/                            # Resource permissions
│   │   │   ├── access-messages.ts
│   │   │   ├── access.service.ts                   # Logika bisnis & query Prisma
│   │   │   ├── access.ts
│   │   │   ├── default-roles.ts
│   │   │   ├── me.controller.ts                    # Endpoint HTTP & guard akses
│   │   │   ├── permissions.spec.ts                 # Unit test
│   │   │   └── permissions.ts
│   │   └── access.module.ts                        # Induk modul NestJS
│   ├── alumni/                                     # Modul backend alumni
│   │   ├── graduates/                              # Resource graduates
│   │   │   ├── dto/                                # Validasi input DTO (class-validator)
│   │   │   │   └── alumni.dto.ts                   # Validasi input DTO (class-validator)
│   │   │   ├── alumni.controller.ts                # Endpoint HTTP & guard akses
│   │   │   └── alumni.service.ts                   # Logika bisnis & query Prisma
│   │   ├── requests/                               # Resource requests
│   │   │   └── alumni-requests.service.ts          # Logika bisnis & query Prisma
│   │   ├── shared/                                 # Helper, tipe, atau util bersama modul
│   │   │   └── alumni-shared.ts
│   │   └── alumni.module.ts                        # Induk modul NestJS
│   ├── attendance/                                 # Modul backend attendance
│   │   ├── holidays/                               # Resource holidays
│   │   │   ├── dto/                                # Validasi input DTO (class-validator)
│   │   │   │   └── holiday.dto.ts                  # Validasi input DTO (class-validator)
│   │   │   ├── holidays.controller.ts              # Endpoint HTTP & guard akses
│   │   │   ├── holidays.module.ts                  # Sub-modul NestJS
│   │   │   ├── holidays.service.ts                 # Logika bisnis & query Prisma
│   │   │   ├── indonesia-holidays.spec.ts          # Unit test
│   │   │   └── indonesia-holidays.ts
│   │   ├── records/                                # Resource records
│   │   │   ├── dto/                                # Validasi input DTO (class-validator)
│   │   │   │   └── attendance-record.dto.ts        # Validasi input DTO (class-validator)
│   │   │   ├── attendance-records.module.ts        # Sub-modul NestJS
│   │   │   ├── attendance.controller.ts            # Endpoint HTTP & guard akses
│   │   │   └── attendance.service.ts               # Logika bisnis & query Prisma
│   │   ├── reports/                                # Resource reports
│   │   │   ├── dto/                                # Validasi input DTO (class-validator)
│   │   │   │   └── attendance-report.dto.ts        # Validasi input DTO (class-validator)
│   │   │   ├── attendance-reports.controller.ts    # Endpoint HTTP & guard akses
│   │   │   ├── attendance-reports.module.ts        # Sub-modul NestJS
│   │   │   └── attendance-reports.service.ts       # Logika bisnis & query Prisma
│   │   ├── settings/                               # Resource settings
│   │   │   ├── attendance-config.service.ts        # Logika bisnis & query Prisma
│   │   │   ├── attendance-config.spec.ts           # Unit test
│   │   │   ├── attendance-config.ts
│   │   │   ├── attendance-settings.controller.ts   # Endpoint HTTP & guard akses
│   │   │   ├── attendance-settings.module.ts       # Sub-modul NestJS
│   │   │   └── attendance-settings.service.ts      # Logika bisnis & query Prisma
│   │   ├── shared/                                 # Helper, tipe, atau util bersama modul
│   │   │   ├── attendance-dates.spec.ts            # Unit test
│   │   │   └── attendance-dates.ts
│   │   └── attendance.module.ts                    # Induk modul NestJS
│   ├── audit/                                      # Modul backend audit
│   │   ├── logs/                                   # Resource logs
│   │   │   ├── dto/                                # Validasi input DTO (class-validator)
│   │   │   │   └── list-audit-logs.dto.ts          # Validasi input DTO (class-validator)
│   │   │   ├── audit-query.service.ts              # Logika bisnis & query Prisma
│   │   │   ├── audit.controller.ts                 # Endpoint HTTP & guard akses
│   │   │   └── audit.service.ts                    # Logika bisnis & query Prisma
│   │   ├── shared/                                 # Helper, tipe, atau util bersama modul
│   │   │   ├── audit-serializer.spec.ts            # Unit test
│   │   │   └── audit-serializer.ts
│   │   └── audit.module.ts                         # Induk modul NestJS
│   ├── auth/                                       # Autentikasi & manajemen sesi
│   │   ├── login/                                  # Resource login
│   │   │   ├── dto/                                # Validasi input DTO (class-validator)
│   │   │   │   ├── change-password.dto.ts          # Validasi input DTO (class-validator)
│   │   │   │   ├── login.dto.ts                    # Validasi input DTO (class-validator)
│   │   │   │   └── switch-school.dto.ts            # Validasi input DTO (class-validator)
│   │   │   ├── auth.controller.ts                  # Endpoint HTTP & guard akses
│   │   │   └── auth.service.ts                     # Logika bisnis & query Prisma
│   │   ├── session/                                # Resource session
│   │   │   ├── auth-session.ts
│   │   │   ├── express.d.ts                        # Deklarasi tipe TypeScript
│   │   │   ├── password.ts
│   │   │   ├── session-cookie.ts
│   │   │   ├── session-token.spec.ts               # Unit test
│   │   │   ├── session-token.ts
│   │   │   ├── session.guard.spec.ts               # Unit test
│   │   │   └── session.guard.ts                    # Guard autentikasi / otorisasi
│   │   └── auth.module.ts                          # Induk modul NestJS
│   ├── blog/                                       # Modul backend blog
│   │   ├── categories/                             # Resource categories
│   │   │   ├── dto/                                # Validasi input DTO (class-validator)
│   │   │   │   └── blog-category.dto.ts            # Validasi input DTO (class-validator)
│   │   │   ├── blog-categories.controller.ts       # Endpoint HTTP & guard akses
│   │   │   ├── blog-categories.module.ts           # Sub-modul NestJS
│   │   │   └── blog-categories.service.ts          # Logika bisnis & query Prisma
│   │   ├── media/                                  # Resource media
│   │   │   ├── blog-media.controller.ts            # Endpoint HTTP & guard akses
│   │   │   ├── blog-media.module.ts                # Sub-modul NestJS
│   │   │   ├── blog-media.service.spec.ts          # Unit test
│   │   │   └── blog-media.service.ts               # Logika bisnis & query Prisma
│   │   ├── posts/                                  # Resource posts
│   │   │   ├── dto/                                # Validasi input DTO (class-validator)
│   │   │   │   └── blog-post.dto.ts                # Validasi input DTO (class-validator)
│   │   │   ├── blog-dashboard.service.ts           # Logika bisnis & query Prisma
│   │   │   ├── blog-posts.controller.ts            # Endpoint HTTP & guard akses
│   │   │   ├── blog-posts.module.ts                # Sub-modul NestJS
│   │   │   └── blog-posts.service.ts               # Logika bisnis & query Prisma
│   │   ├── public/                                 # Resource public
│   │   │   ├── dto/                                # Validasi input DTO (class-validator)
│   │   │   │   └── blog-public.dto.ts              # Validasi input DTO (class-validator)
│   │   │   ├── blog-public-og.controller.spec.ts   # Unit test
│   │   │   ├── blog-public-og.controller.ts        # Endpoint HTTP & guard akses
│   │   │   ├── blog-public-seo.service.spec.ts     # Unit test
│   │   │   ├── blog-public-seo.service.ts          # Logika bisnis & query Prisma
│   │   │   ├── blog-public.controller.ts           # Endpoint HTTP & guard akses
│   │   │   ├── blog-public.module.ts               # Sub-modul NestJS
│   │   │   └── blog-public.service.ts              # Logika bisnis & query Prisma
│   │   ├── shared/                                 # Helper, tipe, atau util bersama modul
│   │   │   ├── blog-analytics.store.ts
│   │   │   ├── blog-mappers.ts
│   │   │   ├── blog-shared.module.ts               # Sub-modul NestJS
│   │   │   └── blog.types.ts                       # Tipe TypeScript & konstanta
│   │   ├── website/                                # Resource website
│   │   │   ├── dto/                                # Validasi input DTO (class-validator)
│   │   │   │   ├── website-content-items.dto.ts    # Validasi input DTO (class-validator)
│   │   │   │   ├── website-extras.dto.ts           # Validasi input DTO (class-validator)
│   │   │   │   └── website-settings.dto.ts         # Validasi input DTO (class-validator)
│   │   │   ├── website-config.spec.ts              # Unit test
│   │   │   ├── website-config.ts
│   │   │   ├── website-settings.controller.ts      # Endpoint HTTP & guard akses
│   │   │   ├── website-settings.module.ts          # Sub-modul NestJS
│   │   │   ├── website-settings.service.spec.ts    # Unit test
│   │   │   ├── website-settings.service.ts         # Logika bisnis & query Prisma
│   │   │   ├── website-starter-config.spec.ts      # Unit test
│   │   │   ├── website-starter-config.ts
│   │   │   ├── website-starter-data.ts
│   │   │   └── website-starter-partner-logos.ts
│   │   └── blog.module.ts                          # Induk modul NestJS
│   ├── cbt/                                        # Modul backend cbt
│   │   ├── exams/                                  # Resource exams
│   │   │   ├── cbt-attempts.service.spec.ts        # Unit test
│   │   │   ├── cbt-attempts.service.ts             # Logika bisnis & query Prisma
│   │   │   ├── cbt-exams.service.ts                # Logika bisnis & query Prisma
│   │   │   ├── cbt-proctoring.service.ts           # Logika bisnis & query Prisma
│   │   │   ├── cbt-subjects.service.ts             # Logika bisnis & query Prisma
│   │   │   └── cbt.controller.ts                   # Endpoint HTTP & guard akses
│   │   ├── grading/                                # Resource grading
│   │   │   ├── cbt-grading.controller.ts           # Endpoint HTTP & guard akses
│   │   │   ├── cbt-grading.service.ts              # Logika bisnis & query Prisma
│   │   │   └── cbt-scoring.ts
│   │   ├── media/                                  # Resource media
│   │   │   ├── cbt-media.controller.ts             # Endpoint HTTP & guard akses
│   │   │   └── cbt-media.service.ts                # Logika bisnis & query Prisma
│   │   ├── questions/                              # Resource questions
│   │   │   ├── cbt-folders.service.ts              # Logika bisnis & query Prisma
│   │   │   ├── cbt-import.controller.ts            # Endpoint HTTP & guard akses
│   │   │   ├── cbt-question-types.ts
│   │   │   ├── cbt-questions-delete.service.ts     # Logika bisnis & query Prisma
│   │   │   ├── cbt-questions-import.service.ts     # Logika bisnis & query Prisma
│   │   │   └── cbt-questions.service.ts            # Logika bisnis & query Prisma
│   │   ├── shared/                                 # Helper, tipe, atau util bersama modul
│   │   │   ├── dto/                                # Validasi input DTO (class-validator)
│   │   │   │   └── cbt.dto.ts                      # Validasi input DTO (class-validator)
│   │   │   └── cbt-shared.ts
│   │   └── cbt.module.ts                           # Induk modul NestJS
│   ├── core/                                       # Modul backend core
│   │   ├── academic/                               # Resource academic
│   │   │   ├── dto/                                # Validasi input DTO (class-validator)
│   │   │   │   ├── academic-year.dto.ts            # Validasi input DTO (class-validator)
│   │   │   │   ├── classroom.dto.ts                # Validasi input DTO (class-validator)
│   │   │   │   └── grade-major.dto.ts              # Validasi input DTO (class-validator)
│   │   │   ├── academic-years.controller.ts        # Endpoint HTTP & guard akses
│   │   │   ├── academic-years.service.ts           # Logika bisnis & query Prisma
│   │   │   ├── academic.module.ts                  # Sub-modul NestJS
│   │   │   ├── classrooms.controller.ts            # Endpoint HTTP & guard akses
│   │   │   ├── classrooms.service.ts               # Logika bisnis & query Prisma
│   │   │   ├── grade-levels.controller.ts          # Endpoint HTTP & guard akses
│   │   │   ├── grade-levels.service.ts             # Logika bisnis & query Prisma
│   │   │   ├── majors.controller.ts                # Endpoint HTTP & guard akses
│   │   │   └── majors.service.ts                   # Logika bisnis & query Prisma
│   │   ├── dashboard/                              # Resource dashboard
│   │   │   ├── core-dashboard.controller.ts        # Endpoint HTTP & guard akses
│   │   │   ├── core-dashboard.module.ts            # Sub-modul NestJS
│   │   │   └── core-dashboard.service.ts           # Logika bisnis & query Prisma
│   │   ├── students/                               # Resource students
│   │   │   ├── dto/                                # Validasi input DTO (class-validator)
│   │   │   │   └── student.dto.ts                  # Validasi input DTO (class-validator)
│   │   │   ├── enrollments.service.ts              # Logika bisnis & query Prisma
│   │   │   ├── guardians.controller.ts             # Endpoint HTTP & guard akses
│   │   │   ├── guardians.service.ts                # Logika bisnis & query Prisma
│   │   │   ├── promotion.service.spec.ts           # Unit test
│   │   │   ├── promotion.service.ts                # Logika bisnis & query Prisma
│   │   │   ├── student-delete.service.spec.ts      # Unit test
│   │   │   ├── student-delete.service.ts           # Logika bisnis & query Prisma
│   │   │   ├── student-photo.service.ts            # Logika bisnis & query Prisma
│   │   │   ├── student-profile.schema.ts
│   │   │   ├── student-profile.service.ts          # Logika bisnis & query Prisma
│   │   │   ├── students-excel.service.ts           # Logika bisnis & query Prisma
│   │   │   ├── students-excel.template.ts
│   │   │   ├── students.controller.ts              # Endpoint HTTP & guard akses
│   │   │   ├── students.module.ts                  # Sub-modul NestJS
│   │   │   └── students.service.ts                 # Logika bisnis & query Prisma
│   │   ├── teachers/                               # Resource teachers
│   │   │   ├── dto/                                # Validasi input DTO (class-validator)
│   │   │   │   └── teacher.dto.ts                  # Validasi input DTO (class-validator)
│   │   │   ├── teacher-delete.service.ts           # Logika bisnis & query Prisma
│   │   │   ├── teacher-helpers.ts
│   │   │   ├── teacher-photo.service.ts            # Logika bisnis & query Prisma
│   │   │   ├── teachers-import.controller.ts       # Endpoint HTTP & guard akses
│   │   │   ├── teachers-import.service.ts          # Logika bisnis & query Prisma
│   │   │   ├── teachers.controller.ts              # Endpoint HTTP & guard akses
│   │   │   ├── teachers.module.ts                  # Sub-modul NestJS
│   │   │   ├── teachers.service.spec.ts            # Unit test
│   │   │   └── teachers.service.ts                 # Logika bisnis & query Prisma
│   │   └── core.module.ts                          # Induk modul NestJS
│   ├── discipline/                                 # Modul backend discipline
│   │   ├── records/                                # Resource records
│   │   │   ├── dto/                                # Validasi input DTO (class-validator)
│   │   │   │   └── discipline.dto.ts               # Validasi input DTO (class-validator)
│   │   │   ├── discipline-records.service.ts       # Logika bisnis & query Prisma
│   │   │   ├── discipline-students.service.ts      # Logika bisnis & query Prisma
│   │   │   └── discipline.controller.ts            # Endpoint HTTP & guard akses
│   │   ├── reports/                                # Resource reports
│   │   │   └── discipline-recap.service.ts         # Logika bisnis & query Prisma
│   │   ├── rules/                                  # Resource rules
│   │   │   └── discipline-rules.service.ts         # Logika bisnis & query Prisma
│   │   ├── shared/                                 # Helper, tipe, atau util bersama modul
│   │   │   └── discipline-config.ts
│   │   └── discipline.module.ts                    # Induk modul NestJS
│   ├── domains/                                    # Modul backend domains
│   │   ├── school-domains/                         # Resource school-domains
│   │   │   ├── dto/                                # Validasi input DTO (class-validator)
│   │   │   │   └── domain.dto.ts                   # Validasi input DTO (class-validator)
│   │   │   ├── domains.service.ts                  # Logika bisnis & query Prisma
│   │   │   ├── school-domain.controller.ts         # Endpoint HTTP & guard akses
│   │   │   ├── tls-ask.controller.spec.ts          # Unit test
│   │   │   └── tls-ask.controller.ts               # Endpoint HTTP & guard akses
│   │   ├── shared/                                 # Helper, tipe, atau util bersama modul
│   │   │   ├── domain-dns.spec.ts                  # Unit test
│   │   │   └── domain-dns.ts
│   │   └── domains.module.ts                       # Induk modul NestJS
│   ├── evoting/                                    # Modul backend evoting
│   │   ├── elections/                              # Resource elections
│   │   │   ├── dto/                                # Validasi input DTO (class-validator)
│   │   │   │   └── evoting.dto.ts                  # Validasi input DTO (class-validator)
│   │   │   ├── evoting-elections.service.ts        # Logika bisnis & query Prisma
│   │   │   └── evoting.controller.ts               # Endpoint HTTP & guard akses
│   │   ├── portal/                                 # Resource portal
│   │   │   └── evoting-portal.service.ts           # Logika bisnis & query Prisma
│   │   ├── shared/                                 # Helper, tipe, atau util bersama modul
│   │   │   └── evoting-shared.ts
│   │   └── evoting.module.ts                       # Induk modul NestJS
│   ├── finance/                                    # Modul backend finance
│   │   ├── fees/                                   # Resource fees
│   │   │   ├── dto/                                # Validasi input DTO (class-validator)
│   │   │   │   └── fee.dto.ts                      # Validasi input DTO (class-validator)
│   │   │   ├── discounts.controller.ts             # Endpoint HTTP & guard akses
│   │   │   ├── discounts.service.ts                # Logika bisnis & query Prisma
│   │   │   ├── fee-pricing.service.spec.ts         # Unit test
│   │   │   ├── fee-pricing.service.ts              # Logika bisnis & query Prisma
│   │   │   ├── fee-rules.controller.ts             # Endpoint HTTP & guard akses
│   │   │   ├── fee-rules.service.ts                # Logika bisnis & query Prisma
│   │   │   ├── fee-types.controller.ts             # Endpoint HTTP & guard akses
│   │   │   ├── fee-types.service.ts                # Logika bisnis & query Prisma
│   │   │   └── fees.module.ts                      # Sub-modul NestJS
│   │   ├── invoices/                               # Resource invoices
│   │   │   ├── dto/                                # Validasi input DTO (class-validator)
│   │   │   │   └── invoice.dto.ts                  # Validasi input DTO (class-validator)
│   │   │   ├── invoice-generation.service.ts       # Logika bisnis & query Prisma
│   │   │   ├── invoice-helpers.ts
│   │   │   ├── invoice-opening-import.service.ts   # Logika bisnis & query Prisma
│   │   │   ├── invoice-opening.controller.ts       # Endpoint HTTP & guard akses
│   │   │   ├── invoice-views.ts
│   │   │   ├── invoices.controller.ts              # Endpoint HTTP & guard akses
│   │   │   ├── invoices.module.ts                  # Sub-modul NestJS
│   │   │   └── invoices.service.ts                 # Logika bisnis & query Prisma
│   │   ├── payments/                               # Resource payments
│   │   │   ├── dto/                                # Validasi input DTO (class-validator)
│   │   │   │   └── payment.dto.ts                  # Validasi input DTO (class-validator)
│   │   │   ├── approvals.controller.ts             # Endpoint HTTP & guard akses
│   │   │   ├── payment-views.ts
│   │   │   ├── payment-void.service.ts             # Logika bisnis & query Prisma
│   │   │   ├── payments.controller.ts              # Endpoint HTTP & guard akses
│   │   │   ├── payments.module.ts                  # Sub-modul NestJS
│   │   │   └── payments.service.ts                 # Logika bisnis & query Prisma
│   │   ├── reports/                                # Resource reports
│   │   │   ├── dto/                                # Validasi input DTO (class-validator)
│   │   │   │   └── reports.dto.ts                  # Validasi input DTO (class-validator)
│   │   │   ├── finance-excel.service.ts            # Logika bisnis & query Prisma
│   │   │   ├── reports.controller.ts               # Endpoint HTTP & guard akses
│   │   │   ├── reports.module.ts                   # Sub-modul NestJS
│   │   │   └── reports.service.ts                  # Logika bisnis & query Prisma
│   │   ├── sequences/                              # Resource sequences
│   │   │   ├── number-sequence.service.spec.ts     # Unit test
│   │   │   ├── number-sequence.service.ts          # Logika bisnis & query Prisma
│   │   │   └── number-sequences.module.ts          # Sub-modul NestJS
│   │   ├── settings/                               # Resource settings
│   │   │   ├── finance-config.spec.ts              # Unit test
│   │   │   ├── finance-config.ts
│   │   │   ├── finance-settings.controller.ts      # Endpoint HTTP & guard akses
│   │   │   └── finance-settings.module.ts          # Sub-modul NestJS
│   │   ├── shared/                                 # Helper, tipe, atau util bersama modul
│   │   │   └── money.ts
│   │   ├── statements/                             # Resource statements
│   │   │   ├── dto/                                # Validasi input DTO (class-validator)
│   │   │   │   └── statement.dto.ts                # Validasi input DTO (class-validator)
│   │   │   ├── ledger-sql.ts
│   │   │   ├── statements-excel.service.ts         # Logika bisnis & query Prisma
│   │   │   ├── statements.controller.ts            # Endpoint HTTP & guard akses
│   │   │   ├── statements.module.ts                # Sub-modul NestJS
│   │   │   └── statements.service.ts               # Logika bisnis & query Prisma
│   │   └── finance.module.ts                       # Induk modul NestJS
│   ├── guestbook/                                  # Modul backend guestbook
│   │   ├── public/                                 # Resource public
│   │   │   ├── guestbook-public.controller.ts      # Endpoint HTTP & guard akses
│   │   │   └── guestbook-public.service.ts         # Logika bisnis & query Prisma
│   │   ├── shared/                                 # Helper, tipe, atau util bersama modul
│   │   │   └── guestbook-config.ts
│   │   ├── visits/                                 # Resource visits
│   │   │   ├── dto/                                # Validasi input DTO (class-validator)
│   │   │   │   └── guestbook.dto.ts                # Validasi input DTO (class-validator)
│   │   │   ├── guestbook.controller.ts             # Endpoint HTTP & guard akses
│   │   │   └── guestbook.service.ts                # Logika bisnis & query Prisma
│   │   └── guestbook.module.ts                     # Induk modul NestJS
│   ├── habits/                                     # Modul backend habits
│   │   ├── journals/                               # Resource journals
│   │   │   ├── dto/                                # Validasi input DTO (class-validator)
│   │   │   │   └── habits.dto.ts                   # Validasi input DTO (class-validator)
│   │   │   ├── habits.controller.ts                # Endpoint HTTP & guard akses
│   │   │   └── habits.service.ts                   # Logika bisnis & query Prisma
│   │   ├── shared/                                 # Helper, tipe, atau util bersama modul
│   │   │   └── habits.ts
│   │   └── habits.module.ts                        # Induk modul NestJS
│   ├── hris/                                       # Modul backend hris
│   │   ├── assignments/                            # Resource assignments
│   │   │   └── assignments.service.ts              # Logika bisnis & query Prisma
│   │   ├── attendance/                             # Resource attendance
│   │   │   ├── dto/                                # Validasi input DTO (class-validator)
│   │   │   │   └── staff-attendance.dto.ts         # Validasi input DTO (class-validator)
│   │   │   ├── staff-attendance.controller.ts      # Endpoint HTTP & guard akses
│   │   │   └── staff-attendance.service.ts         # Logika bisnis & query Prisma
│   │   ├── employees/                              # Resource employees
│   │   │   ├── dto/                                # Validasi input DTO (class-validator)
│   │   │   │   └── hris.dto.ts                     # Validasi input DTO (class-validator)
│   │   │   ├── employees.service.ts                # Logika bisnis & query Prisma
│   │   │   └── hris.controller.ts                  # Endpoint HTTP & guard akses
│   │   ├── shared/                                 # Helper, tipe, atau util bersama modul
│   │   │   └── hris-labels.ts
│   │   └── hris.module.ts                          # Induk modul NestJS
│   ├── inventory/                                  # Modul backend inventory
│   │   ├── import/                                 # Resource import
│   │   │   ├── inventory-import.controller.ts      # Endpoint HTTP & guard akses
│   │   │   └── inventory-import.service.ts         # Logika bisnis & query Prisma
│   │   ├── items/                                  # Resource items
│   │   │   ├── inventory-items.service.ts          # Logika bisnis & query Prisma
│   │   │   └── inventory.controller.ts             # Endpoint HTTP & guard akses
│   │   ├── locations/                              # Resource locations
│   │   │   └── inventory-locations.service.ts      # Logika bisnis & query Prisma
│   │   ├── reports/                                # Resource reports
│   │   │   ├── inventory-kir.service.ts            # Logika bisnis & query Prisma
│   │   │   ├── inventory-reports.controller.ts     # Endpoint HTTP & guard akses
│   │   │   └── inventory-reports.service.ts        # Logika bisnis & query Prisma
│   │   ├── shared/                                 # Helper, tipe, atau util bersama modul
│   │   │   ├── dto/                                # Validasi input DTO (class-validator)
│   │   │   │   └── inventory.dto.ts                # Validasi input DTO (class-validator)
│   │   │   └── inventory-labels.ts
│   │   └── inventory.module.ts                     # Induk modul NestJS
│   ├── letters/                                    # Modul backend letters
│   │   ├── incoming/                               # Resource incoming
│   │   │   ├── dispositions.service.ts             # Logika bisnis & query Prisma
│   │   │   ├── incoming-letters.service.ts         # Logika bisnis & query Prisma
│   │   │   └── letters.controller.ts               # Endpoint HTTP & guard akses
│   │   ├── outgoing/                               # Resource outgoing
│   │   │   ├── outgoing-letters.controller.ts      # Endpoint HTTP & guard akses
│   │   │   └── outgoing-letters.service.ts         # Logika bisnis & query Prisma
│   │   ├── settings/                               # Resource settings
│   │   │   ├── letter-settings.service.ts          # Logika bisnis & query Prisma
│   │   │   └── letters-settings.controller.ts      # Endpoint HTTP & guard akses
│   │   ├── shared/                                 # Helper, tipe, atau util bersama modul
│   │   │   ├── dto/                                # Validasi input DTO (class-validator)
│   │   │   │   └── letters.dto.ts                  # Validasi input DTO (class-validator)
│   │   │   ├── letter-files.service.ts             # Logika bisnis & query Prisma
│   │   │   ├── letters-config.ts
│   │   │   └── letters-directory.service.ts        # Logika bisnis & query Prisma
│   │   ├── templates/                              # Resource templates
│   │   │   ├── letter-presets.ts
│   │   │   ├── letter-templates.controller.ts      # Endpoint HTTP & guard akses
│   │   │   └── letter-templates.service.ts         # Logika bisnis & query Prisma
│   │   └── letters.module.ts                       # Induk modul NestJS
│   ├── library/                                    # Modul backend library
│   │   ├── books/                                  # Resource books
│   │   │   ├── dto/                                # Validasi input DTO (class-validator)
│   │   │   │   └── library.dto.ts                  # Validasi input DTO (class-validator)
│   │   │   ├── library-books-import.service.ts     # Logika bisnis & query Prisma
│   │   │   ├── library-books.service.ts            # Logika bisnis & query Prisma
│   │   │   ├── library-files.controller.ts         # Endpoint HTTP & guard akses
│   │   │   └── library.controller.ts               # Endpoint HTTP & guard akses
│   │   ├── loans/                                  # Resource loans
│   │   │   └── library-loans.service.ts            # Logika bisnis & query Prisma
│   │   ├── reports/                                # Resource reports
│   │   │   └── library-reports.service.ts          # Logika bisnis & query Prisma
│   │   ├── shared/                                 # Helper, tipe, atau util bersama modul
│   │   │   └── library-config.ts
│   │   └── library.module.ts                       # Induk modul NestJS
│   ├── notifications/                              # Modul backend notifications
│   │   ├── notifications/                          # Resource notifications
│   │   │   ├── dto/                                # Validasi input DTO (class-validator)
│   │   │   │   └── notifications.dto.ts            # Validasi input DTO (class-validator)
│   │   │   ├── notifications.controller.ts         # Endpoint HTTP & guard akses
│   │   │   └── notifications.service.ts            # Logika bisnis & query Prisma
│   │   └── notifications.module.ts                 # Induk modul NestJS
│   ├── pkl/                                        # Modul backend pkl
│   │   ├── journals/                               # Resource journals
│   │   │   ├── dto/                                # Validasi input DTO (class-validator)
│   │   │   │   └── journals.dto.ts                 # Validasi input DTO (class-validator)
│   │   │   ├── journals.controller.ts              # Endpoint HTTP & guard akses
│   │   │   ├── journals.module.ts                  # Sub-modul NestJS
│   │   │   └── journals.service.ts                 # Logika bisnis & query Prisma
│   │   ├── partners/                               # Resource partners
│   │   │   ├── dto/                                # Validasi input DTO (class-validator)
│   │   │   │   └── partners.dto.ts                 # Validasi input DTO (class-validator)
│   │   │   ├── partners.controller.ts              # Endpoint HTTP & guard akses
│   │   │   ├── partners.module.ts                  # Sub-modul NestJS
│   │   │   └── partners.service.ts                 # Logika bisnis & query Prisma
│   │   ├── placements/                             # Resource placements
│   │   │   ├── dto/                                # Validasi input DTO (class-validator)
│   │   │   │   └── placements.dto.ts               # Validasi input DTO (class-validator)
│   │   │   ├── placements.controller.ts            # Endpoint HTTP & guard akses
│   │   │   ├── placements.module.ts                # Sub-modul NestJS
│   │   │   ├── placements.service.spec.ts          # Unit test
│   │   │   └── placements.service.ts               # Logika bisnis & query Prisma
│   │   └── pkl.module.ts                           # Induk modul NestJS
│   ├── platform/                                   # Modul backend platform
│   │   ├── insights/                               # Resource insights
│   │   │   ├── dto/                                # Validasi input DTO (class-validator)
│   │   │   │   └── platform-insights.dto.ts        # Validasi input DTO (class-validator)
│   │   │   ├── analytics-months.ts
│   │   │   ├── geocoder.ts
│   │   │   ├── platform-activity.service.ts        # Logika bisnis & query Prisma
│   │   │   ├── platform-insights.controller.ts     # Endpoint HTTP & guard akses
│   │   │   ├── platform-insights.module.ts         # Sub-modul NestJS
│   │   │   ├── platform-insights.service.ts        # Logika bisnis & query Prisma
│   │   │   └── school-map.service.ts               # Logika bisnis & query Prisma
│   │   ├── institution/                            # Resource institution
│   │   │   ├── institution-portal.controller.ts    # Endpoint HTTP & guard akses
│   │   │   ├── institution-portal.module.ts        # Sub-modul NestJS
│   │   │   ├── institution-portal.service.ts       # Logika bisnis & query Prisma
│   │   │   ├── institution-portal.types.ts         # Tipe TypeScript & konstanta
│   │   │   └── public-institution.controller.ts    # Endpoint HTTP & guard akses
│   │   ├── schools/                                # Resource schools
│   │   │   ├── dto/                                # Validasi input DTO (class-validator)
│   │   │   │   └── platform-school.dto.ts          # Validasi input DTO (class-validator)
│   │   │   ├── platform-school-users.service.ts    # Logika bisnis & query Prisma
│   │   │   ├── platform-schools.controller.ts      # Endpoint HTTP & guard akses
│   │   │   ├── platform-schools.module.ts          # Sub-modul NestJS
│   │   │   └── platform-schools.service.ts         # Logika bisnis & query Prisma
│   │   ├── shared/                                 # Helper, tipe, atau util bersama modul
│   │   │   ├── platform-admin.guard.ts             # Guard autentikasi / otorisasi
│   │   │   ├── platform-audit.ts
│   │   │   ├── platform-scope.decorator.ts         # Custom decorator NestJS
│   │   │   ├── platform-scope.spec.ts              # Unit test
│   │   │   ├── platform-scope.ts
│   │   │   ├── platform-shared.module.ts           # Sub-modul NestJS
│   │   │   ├── platform-usage.service.ts           # Logika bisnis & query Prisma
│   │   │   ├── platform.types.ts                   # Tipe TypeScript & konstanta
│   │   │   └── school-location.ts
│   │   └── platform.module.ts                      # Induk modul NestJS
│   ├── portal/                                     # Modul backend portal
│   │   ├── account/                                # Resource account
│   │   │   ├── dto/                                # Validasi input DTO (class-validator)
│   │   │   │   └── portal.dto.ts                   # Validasi input DTO (class-validator)
│   │   │   ├── portal.controller.ts                # Endpoint HTTP & guard akses
│   │   │   └── portal.service.ts                   # Logika bisnis & query Prisma
│   │   ├── auth/                                   # Autentikasi & manajemen sesi
│   │   │   ├── portal-session.ts
│   │   │   └── student-session.guard.ts            # Guard autentikasi / otorisasi
│   │   ├── finance/                                # Resource finance
│   │   │   ├── portal-finance.service.ts           # Logika bisnis & query Prisma
│   │   │   └── portal-savings.service.ts           # Logika bisnis & query Prisma
│   │   ├── modules/                                # Resource modules
│   │   │   ├── portal-alumni.controller.ts         # Endpoint HTTP & guard akses
│   │   │   ├── portal-cbt-media.controller.ts      # Endpoint HTTP & guard akses
│   │   │   ├── portal-habits.controller.ts         # Endpoint HTTP & guard akses
│   │   │   ├── portal-modules.controller.ts        # Endpoint HTTP & guard akses
│   │   │   ├── portal-pkl.controller.ts            # Endpoint HTTP & guard akses
│   │   │   ├── portal-safety.controller.ts         # Endpoint HTTP & guard akses
│   │   │   └── portal-timetable.controller.ts      # Endpoint HTTP & guard akses
│   │   └── portal.module.ts                        # Induk modul NestJS
│   ├── ppdb/                                       # Modul backend ppdb
│   │   ├── applicants/                             # Resource applicants
│   │   │   ├── dto/                                # Validasi input DTO (class-validator)
│   │   │   │   └── ppdb-applicant.dto.ts           # Validasi input DTO (class-validator)
│   │   │   ├── ppdb-applicants.controller.ts       # Endpoint HTTP & guard akses
│   │   │   ├── ppdb-applicants.module.ts           # Sub-modul NestJS
│   │   │   ├── ppdb-applicants.service.spec.ts     # Unit test
│   │   │   ├── ppdb-applicants.service.ts          # Logika bisnis & query Prisma
│   │   │   ├── ppdb-documents.service.ts           # Logika bisnis & query Prisma
│   │   │   ├── ppdb-enrollment.service.spec.ts     # Unit test
│   │   │   └── ppdb-enrollment.service.ts          # Logika bisnis & query Prisma
│   │   ├── periods/                                # Resource periods
│   │   │   ├── dto/                                # Validasi input DTO (class-validator)
│   │   │   │   └── ppdb-period.dto.ts              # Validasi input DTO (class-validator)
│   │   │   ├── ppdb-overview.service.ts            # Logika bisnis & query Prisma
│   │   │   ├── ppdb-periods.controller.ts          # Endpoint HTTP & guard akses
│   │   │   ├── ppdb-periods.module.ts              # Sub-modul NestJS
│   │   │   ├── ppdb-periods.service.ts             # Logika bisnis & query Prisma
│   │   │   ├── spmb-presets.spec.ts                # Unit test
│   │   │   └── spmb-presets.ts
│   │   ├── public/                                 # Resource public
│   │   │   ├── dto/                                # Validasi input DTO (class-validator)
│   │   │   │   └── ppdb-public.dto.ts              # Validasi input DTO (class-validator)
│   │   │   ├── ppdb-public.controller.ts           # Endpoint HTTP & guard akses
│   │   │   ├── ppdb-public.module.ts               # Sub-modul NestJS
│   │   │   ├── ppdb-public.service.spec.ts         # Unit test
│   │   │   └── ppdb-public.service.ts              # Logika bisnis & query Prisma
│   │   ├── shared/                                 # Helper, tipe, atau util bersama modul
│   │   │   ├── ppdb-documents.util.spec.ts         # Unit test
│   │   │   └── ppdb-documents.util.ts
│   │   └── ppdb.module.ts                          # Induk modul NestJS
│   ├── safety/                                     # Modul backend safety
│   │   ├── reports/                                # Resource reports
│   │   │   ├── dto/                                # Validasi input DTO (class-validator)
│   │   │   │   └── safety.dto.ts                   # Validasi input DTO (class-validator)
│   │   │   ├── safety-reports.service.ts           # Logika bisnis & query Prisma
│   │   │   └── safety.controller.ts                # Endpoint HTTP & guard akses
│   │   ├── shared/                                 # Helper, tipe, atau util bersama modul
│   │   │   └── safety-config.ts
│   │   └── safety.module.ts                        # Induk modul NestJS
│   ├── savings/                                    # Modul backend savings
│   │   ├── accounts/                               # Resource accounts
│   │   │   ├── dto/                                # Validasi input DTO (class-validator)
│   │   │   │   └── savings.dto.ts                  # Validasi input DTO (class-validator)
│   │   │   ├── savings-accounts.module.ts          # Sub-modul NestJS
│   │   │   ├── savings-accounts.service.ts         # Logika bisnis & query Prisma
│   │   │   ├── savings-opening-import.service.ts   # Logika bisnis & query Prisma
│   │   │   ├── savings-transactions.service.ts     # Logika bisnis & query Prisma
│   │   │   ├── savings-views.ts
│   │   │   └── savings.controller.ts               # Endpoint HTTP & guard akses
│   │   ├── reports/                                # Resource reports
│   │   │   ├── savings-reports.controller.ts       # Endpoint HTTP & guard akses
│   │   │   ├── savings-reports.module.ts           # Sub-modul NestJS
│   │   │   └── savings-reports.service.ts          # Logika bisnis & query Prisma
│   │   ├── settings/                               # Resource settings
│   │   │   ├── savings-config.service.ts           # Logika bisnis & query Prisma
│   │   │   ├── savings-config.ts
│   │   │   ├── savings-settings.controller.ts      # Endpoint HTTP & guard akses
│   │   │   └── savings-settings.module.ts          # Sub-modul NestJS
│   │   ├── statement/                              # Resource statement
│   │   │   ├── savings-statement.controller.ts     # Endpoint HTTP & guard akses
│   │   │   ├── savings-statement.module.ts         # Sub-modul NestJS
│   │   │   └── savings-statement.service.ts        # Logika bisnis & query Prisma
│   │   └── savings.module.ts                       # Induk modul NestJS
│   ├── system/                                     # Modul backend system
│   │   ├── branding/                               # Resource branding
│   │   │   ├── dto/                                # Validasi input DTO (class-validator)
│   │   │   │   └── school-branding.dto.ts          # Validasi input DTO (class-validator)
│   │   │   ├── school-branding.controller.ts       # Endpoint HTTP & guard akses
│   │   │   ├── school-branding.module.ts           # Sub-modul NestJS
│   │   │   └── school-branding.service.ts          # Logika bisnis & query Prisma
│   │   ├── letterhead/                             # Resource letterhead
│   │   │   ├── dto/                                # Validasi input DTO (class-validator)
│   │   │   │   └── letterhead.dto.ts               # Validasi input DTO (class-validator)
│   │   │   ├── letterhead.controller.ts            # Endpoint HTTP & guard akses
│   │   │   ├── letterhead.module.ts                # Sub-modul NestJS
│   │   │   └── letterhead.service.ts               # Logika bisnis & query Prisma
│   │   ├── roles/                                  # Resource roles
│   │   │   ├── dto/                                # Validasi input DTO (class-validator)
│   │   │   │   └── role.dto.ts                     # Validasi input DTO (class-validator)
│   │   │   ├── role-grant.service.ts               # Logika bisnis & query Prisma
│   │   │   ├── system-roles.controller.ts          # Endpoint HTTP & guard akses
│   │   │   ├── system-roles.module.ts              # Sub-modul NestJS
│   │   │   └── system-roles.service.ts             # Logika bisnis & query Prisma
│   │   ├── school-modules/                         # Resource school-modules
│   │   │   ├── dto/                                # Validasi input DTO (class-validator)
│   │   │   │   └── school-module.dto.ts            # Validasi input DTO (class-validator)
│   │   │   ├── school-modules.controller.ts        # Endpoint HTTP & guard akses
│   │   │   ├── school-modules.module.ts            # Sub-modul NestJS
│   │   │   └── school-modules.service.ts           # Logika bisnis & query Prisma
│   │   ├── setup/                                  # Resource setup
│   │   │   ├── public-setup.controller.ts          # Endpoint HTTP & guard akses
│   │   │   ├── public-setup.dto.ts                 # Validasi input DTO (class-validator)
│   │   │   ├── public-setup.module.ts              # Sub-modul NestJS
│   │   │   └── public-setup.service.ts             # Logika bisnis & query Prisma
│   │   ├── shared/                                 # Helper, tipe, atau util bersama modul
│   │   │   └── system.types.ts                     # Tipe TypeScript & konstanta
│   │   ├── updates/                                # Resource updates
│   │   │   ├── system-updates.controller.ts        # Endpoint HTTP & guard akses
│   │   │   ├── system-updates.module.ts            # Sub-modul NestJS
│   │   │   ├── system-updates.service.ts           # Logika bisnis & query Prisma
│   │   │   ├── update-check.util.spec.ts           # Unit test
│   │   │   └── update-check.util.ts
│   │   ├── users/                                  # Resource users
│   │   │   ├── dto/                                # Validasi input DTO (class-validator)
│   │   │   │   └── system-user.dto.ts              # Validasi input DTO (class-validator)
│   │   │   ├── system-users.controller.ts          # Endpoint HTTP & guard akses
│   │   │   ├── system-users.module.ts              # Sub-modul NestJS
│   │   │   ├── system-users.service.ts             # Logika bisnis & query Prisma
│   │   │   └── users-excel.service.ts              # Logika bisnis & query Prisma
│   │   └── system.module.ts                        # Induk modul NestJS
│   └── timetable/                                  # Modul backend timetable
│       ├── dto/                                    # Validasi input DTO (class-validator)
│       │   └── timetable.dto.ts                    # Validasi input DTO (class-validator)
│       ├── timetable-query.service.ts              # Logika bisnis & query Prisma
│       ├── timetable-resources.service.ts          # Logika bisnis & query Prisma
│       ├── timetable.controller.ts                 # Endpoint HTTP & guard akses
│       ├── timetable.module.ts                     # Induk modul NestJS
│       ├── timetable.service.ts                    # Logika bisnis & query Prisma
│       └── timetable.types.ts                      # Tipe TypeScript & konstanta
├── prisma/                                         # PrismaService & koneksi PostgreSQL
│   ├── prisma.module.ts                            # Sub-modul NestJS
│   └── prisma.service.ts                           # Logika bisnis & query Prisma
├── app.module.ts                                   # Root module NestJS & registrasi Global Guards
├── app.setup.ts
└── main.ts                                         # Entry point server NestJS & middleware Express
```
## Frontend (`apps/web/src`)

```text
apps/web/src/
├── app/                                            # Halaman global (not-found, error boundary)
│   ├── chunk-recovery.ts
│   ├── error-boundary.tsx
│   ├── forbidden-page.tsx                          # Halaman rute UI
│   ├── home-redirect.tsx
│   ├── not-found.tsx
│   ├── placeholder-page.tsx                        # Halaman rute UI
│   ├── to-primary-domain.tsx
│   └── unregistered-domain.tsx
├── components/                                     # Komponen UI bersama (shadcn/ui, layout, DataTable, picker)
│   ├── layout/                                     # Komponen tata letak shell, sidebar, & header
│   │   ├── app-layout.tsx                          # Komponen UI internal
│   │   ├── app-sidebar.tsx                         # Komponen UI internal
│   │   ├── brand-footer.tsx                        # Komponen UI internal
│   │   ├── command-menu.tsx                        # Komponen UI internal
│   │   ├── demo-banner.tsx                         # Komponen UI internal
│   │   ├── module-switcher.tsx                     # Komponen UI internal
│   │   ├── nav-groups.tsx                          # Komponen UI internal
│   │   ├── page-header.tsx                         # Komponen UI internal
│   │   ├── platform-layout.tsx                     # Komponen UI internal
│   │   ├── school-switcher-menu.tsx                # Komponen UI internal
│   │   ├── top-bar.tsx                             # Komponen UI internal
│   │   ├── update-available-button.tsx             # Komponen UI internal
│   │   └── user-menu.tsx                           # Komponen UI internal
│   ├── ui/                                         # Komponen dasar shadcn/ui
│   │   ├── alert.tsx                               # Komponen dasar UI
│   │   ├── avatar.tsx                              # Komponen dasar UI
│   │   ├── badge.tsx                               # Komponen dasar UI
│   │   ├── breadcrumb.tsx                          # Komponen dasar UI
│   │   ├── button.tsx                              # Komponen dasar UI
│   │   ├── card.tsx                                # Komponen dasar UI
│   │   ├── chart.tsx                               # Komponen dasar UI
│   │   ├── checkbox.tsx                            # Komponen dasar UI
│   │   ├── command.tsx                             # Komponen dasar UI
│   │   ├── date-input.tsx                          # Komponen dasar UI
│   │   ├── dialog.tsx                              # Komponen dasar UI
│   │   ├── drawer.tsx                              # Komponen dasar UI
│   │   ├── dropdown-menu.tsx                       # Komponen dasar UI
│   │   ├── input-group.tsx                         # Komponen dasar UI
│   │   ├── input.tsx                               # Komponen dasar UI
│   │   ├── label.tsx                               # Komponen dasar UI
│   │   ├── popover.tsx                             # Komponen dasar UI
│   │   ├── select.tsx                              # Komponen dasar UI
│   │   ├── separator.tsx                           # Komponen dasar UI
│   │   ├── sheet.tsx                               # Komponen dasar UI
│   │   ├── sidebar.tsx                             # Komponen dasar UI
│   │   ├── skeleton.tsx                            # Komponen dasar UI
│   │   ├── sonner.tsx                              # Komponen dasar UI
│   │   ├── table.tsx                               # Komponen dasar UI
│   │   ├── tabs.tsx                                # Komponen dasar UI
│   │   ├── textarea.tsx                            # Komponen dasar UI
│   │   ├── toggle-group.tsx                        # Komponen dasar UI
│   │   ├── toggle.tsx                              # Komponen dasar UI
│   │   └── tooltip.tsx                             # Komponen dasar UI
│   ├── confirm-dialog.tsx                          # Komponen UI internal
│   ├── current-location-button.tsx                 # Komponen UI internal
│   ├── data-table-skeleton.tsx                     # Komponen UI internal
│   ├── data-table-toolbar.tsx                      # Komponen UI internal
│   ├── data-table.tsx                              # Komponen UI internal
│   ├── error-view.tsx                              # Komponen UI internal
│   ├── excel-export-button.tsx                     # Komponen UI internal
│   ├── excel-import-button.tsx                     # Komponen UI internal
│   ├── excel-import-dialog.tsx                     # Komponen UI internal
│   ├── filter-bar.tsx                              # Komponen UI internal
│   ├── form-actions.tsx                            # Komponen UI internal
│   ├── form-dialog.tsx                             # Komponen UI internal
│   ├── global-loading-bar.tsx                      # Komponen UI internal
│   ├── location-map.tsx                            # Komponen UI internal
│   ├── notification-bell.tsx                       # Komponen UI internal
│   ├── pagination-bar.tsx                          # Komponen UI internal
│   ├── partner-logo-marquee.tsx                    # Komponen UI internal
│   ├── period-fields.tsx                           # Komponen UI internal
│   ├── query-error.tsx                             # Komponen UI internal
│   ├── require-permission.tsx                      # Komponen UI internal
│   ├── row-actions.tsx                             # Komponen UI internal
│   ├── school-domain-guide.tsx                     # Komponen UI internal
│   ├── searchable-select.tsx                       # Komponen UI internal
│   ├── settings-form.tsx                           # Komponen UI internal
│   ├── stat-card.tsx                               # Komponen UI internal
│   └── student-picker.tsx                          # Komponen UI internal
├── config/                                         # Registry modul, navigasi sidebar, & metadata modul
│   ├── extra-modules.tsx
│   ├── module-info.ts
│   ├── modules.tsx
│   └── navigation.ts
├── features/                                       # Fitur UI per modul (1-to-1 dengan backend)
│   ├── academic/                                   # Fitur frontend academic
│   │   ├── components/                             # Komponen UI internal modul
│   │   │   ├── extra-members-editor.tsx            # Komponen UI internal
│   │   │   ├── grade-sheet-editor.tsx              # Komponen UI internal
│   │   │   └── report-card-view.tsx                # Komponen UI internal
│   │   ├── pages/                                  # Halaman rute UI (*-page.tsx)
│   │   │   ├── class-subjects-page.tsx             # Halaman rute UI
│   │   │   ├── extracurriculars-page.tsx           # Halaman rute UI
│   │   │   ├── grades-page.tsx                     # Halaman rute UI
│   │   │   ├── ledger-page.tsx                     # Halaman rute UI
│   │   │   ├── report-card-detail-page.tsx         # Halaman rute UI
│   │   │   ├── report-cards-page.tsx               # Halaman rute UI
│   │   │   └── subjects-page.tsx                   # Halaman rute UI
│   │   ├── api.ts                                  # Pemanggilan HTTP ke backend API
│   │   ├── hooks.ts                                # React / TanStack Query hooks
│   │   ├── ledger.ts
│   │   ├── module.tsx                              # Registrasi menu sidebar & lazy routes
│   │   ├── print-ledger.ts                         # Helper cetak dokumen
│   │   ├── print-report-card.ts                    # Helper cetak dokumen
│   │   └── types.ts                                # Tipe TypeScript & konstanta
│   ├── alumni/                                     # Fitur frontend alumni
│   │   ├── components/                             # Komponen UI internal modul
│   │   │   └── recap-card.tsx                      # Komponen UI internal
│   │   ├── pages/                                  # Halaman rute UI (*-page.tsx)
│   │   │   ├── graduates-page.tsx                  # Halaman rute UI
│   │   │   └── requests-page.tsx                   # Halaman rute UI
│   │   ├── api.ts                                  # Pemanggilan HTTP ke backend API
│   │   ├── module.tsx                              # Registrasi menu sidebar & lazy routes
│   │   └── types.ts                                # Tipe TypeScript & konstanta
│   ├── attendance/                                 # Fitur frontend attendance
│   │   ├── components/                             # Komponen UI internal modul
│   │   │   ├── holidays-card.tsx                   # Komponen UI internal
│   │   │   ├── roster-row.tsx                      # Komponen UI internal
│   │   │   ├── student-attendance-tab.tsx          # Komponen UI internal
│   │   │   └── ui.tsx                              # Komponen UI internal
│   │   ├── pages/                                  # Halaman rute UI (*-page.tsx)
│   │   │   ├── dashboard-page.tsx                  # Halaman rute UI
│   │   │   ├── fill-page.tsx                       # Halaman rute UI
│   │   │   ├── monthly-report-page.tsx             # Halaman rute UI
│   │   │   └── settings-page.tsx                   # Halaman rute UI
│   │   ├── api.ts                                  # Pemanggilan HTTP ke backend API
│   │   └── print-attendance.ts                     # Helper cetak dokumen
│   ├── auth/                                       # Autentikasi & manajemen sesi
│   │   ├── components/                             # Komponen UI internal modul
│   │   │   ├── login-screen.tsx                    # Komponen UI internal
│   │   │   └── require-auth.tsx                    # Komponen UI internal
│   │   ├── pages/                                  # Halaman rute UI (*-page.tsx)
│   │   │   ├── change-password-page.tsx            # Halaman rute UI
│   │   │   ├── login-page.tsx                      # Halaman rute UI
│   │   │   └── platform-login-page.tsx             # Halaman rute UI
│   │   ├── api.ts                                  # Pemanggilan HTTP ke backend API
│   │   ├── types.ts                                # Tipe TypeScript & konstanta
│   │   ├── use-institution-terms.ts                # React / TanStack Query hooks
│   │   ├── use-login.ts                            # React / TanStack Query hooks
│   │   ├── use-logout.ts                           # React / TanStack Query hooks
│   │   ├── use-me.ts                               # React / TanStack Query hooks
│   │   └── use-switch-school.ts                    # React / TanStack Query hooks
│   ├── blog/                                       # Fitur frontend blog
│   │   ├── components/                             # Komponen UI internal modul
│   │   │   ├── blog-media-library-dialog.tsx       # Komponen UI internal
│   │   │   ├── blog-media-manager.tsx              # Komponen UI internal
│   │   │   ├── blog-rich-editor-toolbar.tsx        # Komponen UI internal
│   │   │   ├── blog-rich-editor.tsx                # Komponen UI internal
│   │   │   ├── community-themes-card.tsx           # Komponen UI internal
│   │   │   ├── gallery-lightbox.tsx                # Komponen UI internal
│   │   │   ├── hero-image-slideshow-utils.ts
│   │   │   ├── hero-image-slideshow.tsx            # Komponen UI internal
│   │   │   ├── home-community-showcase-helpers.tsx  # Komponen UI internal
│   │   │   ├── home-community-showcase-utils.ts
│   │   │   ├── home-community-showcase.tsx         # Komponen UI internal
│   │   │   ├── home-popup-modal.tsx                # Komponen UI internal
│   │   │   ├── home-trust-sections.tsx             # Komponen UI internal
│   │   │   ├── layout-wireframe.tsx                # Komponen UI internal
│   │   │   ├── post-cover-card.tsx                 # Komponen UI internal
│   │   │   ├── post-details-card.tsx               # Komponen UI internal
│   │   │   ├── public-agenda-calendar.tsx          # Komponen UI internal
│   │   │   ├── public-alumni-list.tsx              # Komponen UI internal
│   │   │   ├── public-page-skeleton.tsx            # Komponen UI internal
│   │   │   ├── public-site-search-dialog.tsx       # Komponen UI internal
│   │   │   ├── public-site-shell.tsx               # Komponen UI internal
│   │   │   ├── public-site-themes.css
│   │   │   ├── resizable-image-extension.ts
│   │   │   ├── resizable-image-node.tsx            # Komponen UI internal
│   │   │   ├── rich-content.tsx                    # Komponen UI internal
│   │   │   ├── school-location-section.tsx         # Komponen UI internal
│   │   │   ├── share-bar.tsx                       # Komponen UI internal
│   │   │   ├── shell-variants.ts
│   │   │   ├── site-copyright.tsx                  # Komponen UI internal
│   │   │   ├── site-shell-themes.tsx               # Komponen UI internal
│   │   │   ├── telegram-gallery-mosaic.tsx         # Komponen UI internal
│   │   │   ├── theme-image-carousel.tsx            # Komponen UI internal
│   │   │   ├── theme-mini-preview.tsx              # Komponen UI internal
│   │   │   ├── use-website-settings-form.tsx       # React / TanStack Query hooks
│   │   │   ├── website-achievements-tab.tsx        # Komponen UI internal
│   │   │   ├── website-agenda-tab.tsx              # Komponen UI internal
│   │   │   ├── website-alumni-tab.tsx              # Komponen UI internal
│   │   │   ├── website-backup-card.tsx             # Komponen UI internal
│   │   │   ├── website-contact-tab.tsx             # Komponen UI internal
│   │   │   ├── website-domain-card.tsx             # Komponen UI internal
│   │   │   ├── website-domain-help.tsx             # Komponen UI internal
│   │   │   ├── website-downloads-tab.tsx           # Komponen UI internal
│   │   │   ├── website-extracurriculars-tab.tsx    # Komponen UI internal
│   │   │   ├── website-extras-dialogs.tsx          # Komponen UI internal
│   │   │   ├── website-extras-tab.tsx              # Komponen UI internal
│   │   │   ├── website-gallery-dialog.tsx          # Komponen UI internal
│   │   │   ├── website-gallery-tab.tsx             # Komponen UI internal
│   │   │   ├── website-hero-slideshow-editor.tsx   # Komponen UI internal
│   │   │   ├── website-hero-tab.tsx                # Komponen UI internal
│   │   │   ├── website-majors-tab.tsx              # Komponen UI internal
│   │   │   ├── website-menu-helpers.ts
│   │   │   ├── website-menu-tab.tsx                # Komponen UI internal
│   │   │   ├── website-pages-tab.tsx               # Komponen UI internal
│   │   │   ├── website-partners-tab.tsx            # Komponen UI internal
│   │   │   ├── website-preview-dialog.tsx          # Komponen UI internal
│   │   │   ├── website-profile-tab.tsx             # Komponen UI internal
│   │   │   ├── website-readiness-card.tsx          # Komponen UI internal
│   │   │   ├── website-section-shell.tsx           # Komponen UI internal
│   │   │   ├── website-settings-form-helpers.ts
│   │   │   ├── website-teachers-tab.tsx            # Komponen UI internal
│   │   │   └── website-theme-tab.tsx               # Komponen UI internal
│   │   ├── home-layouts/                           # Preset tema beranda website sekolah
│   │   │   ├── bento-sections.tsx
│   │   │   ├── bento.tsx
│   │   │   ├── classic.tsx
│   │   │   ├── custom-template-utils.ts
│   │   │   ├── custom-template.tsx
│   │   │   ├── dark-tech.tsx
│   │   │   ├── editorial.tsx
│   │   │   ├── gradient.tsx
│   │   │   ├── index.ts
│   │   │   ├── learning-path.ts
│   │   │   ├── liquid-glass.tsx
│   │   │   ├── madrasah.tsx
│   │   │   ├── minimal.tsx
│   │   │   ├── modern-split.tsx
│   │   │   ├── motion-utils.ts
│   │   │   ├── motion.tsx
│   │   │   ├── nature.tsx
│   │   │   ├── neo-pop.tsx
│   │   │   ├── pkbm.tsx
│   │   │   ├── playful.tsx
│   │   │   ├── portal.tsx
│   │   │   ├── ppdb-banner-extras.tsx
│   │   │   ├── prestige.tsx
│   │   │   ├── shared.tsx
│   │   │   ├── utils.ts
│   │   │   ├── vocational-sections.tsx
│   │   │   └── vocational.tsx
│   │   ├── pages/                                  # Halaman rute UI (*-page.tsx)
│   │   │   ├── categories-page.tsx                 # Halaman rute UI
│   │   │   ├── dashboard-page.tsx                  # Halaman rute UI
│   │   │   ├── post-editor-page.tsx                # Halaman rute UI
│   │   │   ├── posts-page.tsx                      # Halaman rute UI
│   │   │   ├── public-achievements-page.tsx        # Halaman rute UI
│   │   │   ├── public-agenda-page.tsx              # Halaman rute UI
│   │   │   ├── public-alumni-page.tsx              # Halaman rute UI
│   │   │   ├── public-blog-page.tsx                # Halaman rute UI
│   │   │   ├── public-downloads-page.tsx           # Halaman rute UI
│   │   │   ├── public-extracurriculars-page.tsx    # Halaman rute UI
│   │   │   ├── public-gallery-page.tsx             # Halaman rute UI
│   │   │   ├── public-home-page.tsx                # Halaman rute UI
│   │   │   ├── public-post-page.tsx                # Halaman rute UI
│   │   │   ├── public-static-page.tsx              # Halaman rute UI
│   │   │   ├── public-teachers-page.tsx            # Halaman rute UI
│   │   │   ├── website-activities-page.tsx         # Halaman rute UI
│   │   │   ├── website-agenda-page.tsx             # Halaman rute UI
│   │   │   ├── website-appearance-page.tsx         # Halaman rute UI
│   │   │   ├── website-downloads-page.tsx          # Halaman rute UI
│   │   │   ├── website-engagement-page.tsx         # Halaman rute UI
│   │   │   ├── website-gallery-page.tsx            # Halaman rute UI
│   │   │   ├── website-pages-page.tsx              # Halaman rute UI
│   │   │   ├── website-settings-page.tsx           # Halaman rute UI
│   │   │   └── website-teachers-page.tsx           # Halaman rute UI
│   │   ├── site/                                   # Komponen & halaman publik website sekolah
│   │   │   ├── bento-shell.tsx
│   │   │   ├── classic-shell.tsx
│   │   │   ├── madrasah-shell.tsx
│   │   │   ├── modern-shell.tsx
│   │   │   ├── modern-shells.tsx
│   │   │   ├── portal-shell.tsx
│   │   │   ├── shell-parts.tsx
│   │   │   ├── shell-social-icons.tsx
│   │   │   ├── shell-types.ts
│   │   │   └── vocational-shell.tsx
│   │   ├── agenda-date-utils.ts
│   │   ├── api.ts                                  # Pemanggilan HTTP ke backend API
│   │   ├── blog-media.ts
│   │   ├── community-themes.api.ts                 # Pemanggilan HTTP ke backend API
│   │   ├── hooks.ts                                # React / TanStack Query hooks
│   │   ├── site-shell-utils.ts
│   │   ├── site-terms.ts
│   │   ├── types.ts                                # Tipe TypeScript & konstanta
│   │   ├── use-site-slug.ts                        # React / TanStack Query hooks
│   │   ├── use-website-domain.ts                   # React / TanStack Query hooks
│   │   ├── website-layout-presets.ts
│   │   └── website-settings-schema.ts
│   ├── cbt/                                        # Fitur frontend cbt
│   │   ├── components/                             # Komponen UI internal modul
│   │   │   ├── create-exam-from-folder-dialog.tsx  # Komponen UI internal
│   │   │   ├── exam-dialog.tsx                     # Komponen UI internal
│   │   │   ├── exam-phase-badge.tsx                # Komponen UI internal
│   │   │   ├── exam-print-menu.tsx                 # Komponen UI internal
│   │   │   ├── exam-proctor-card.tsx               # Komponen UI internal
│   │   │   ├── exam-results-card.tsx               # Komponen UI internal
│   │   │   ├── folder-dialogs.tsx                  # Komponen UI internal
│   │   │   ├── folder-explorer-header.tsx          # Komponen UI internal
│   │   │   ├── folder-tree.tsx                     # Komponen UI internal
│   │   │   ├── folder-utils.ts
│   │   │   ├── item-analysis-card.tsx              # Komponen UI internal
│   │   │   ├── proctor-token-banner.tsx            # Komponen UI internal
│   │   │   ├── question-bulk-bar.tsx               # Komponen UI internal
│   │   │   ├── question-columns.tsx                # Komponen UI internal
│   │   │   ├── question-dialog.tsx                 # Komponen UI internal
│   │   │   ├── question-draft.ts
│   │   │   ├── question-key-view.tsx               # Komponen UI internal
│   │   │   ├── question-media-fields.tsx           # Komponen UI internal
│   │   │   ├── question-picker-dialog.tsx          # Komponen UI internal
│   │   │   ├── question-preview-dialog.tsx         # Komponen UI internal
│   │   │   ├── question-type-fields.tsx            # Komponen UI internal
│   │   │   ├── subject-combobox.tsx                # Komponen UI internal
│   │   │   └── use-delete-questions-flow.ts        # React / TanStack Query hooks
│   │   ├── pages/                                  # Halaman rute UI (*-page.tsx)
│   │   │   ├── dashboard-page.tsx                  # Halaman rute UI
│   │   │   ├── exam-detail-page.tsx                # Halaman rute UI
│   │   │   ├── exam-grading-page.tsx               # Halaman rute UI
│   │   │   ├── exam-preview-page.tsx               # Halaman rute UI
│   │   │   ├── exams-page.tsx                      # Halaman rute UI
│   │   │   ├── grading-detail-page.tsx             # Halaman rute UI
│   │   │   ├── grading-hub-page.tsx                # Halaman rute UI
│   │   │   ├── proctor-detail-page.tsx             # Halaman rute UI
│   │   │   ├── proctor-hub-page.tsx                # Halaman rute UI
│   │   │   ├── questions-page.tsx                  # Halaman rute UI
│   │   │   └── subject-questions-page.tsx          # Halaman rute UI
│   │   ├── api.ts                                  # Pemanggilan HTTP ke backend API
│   │   ├── hooks.ts                                # React / TanStack Query hooks
│   │   ├── module.tsx                              # Registrasi menu sidebar & lazy routes
│   │   ├── print-exam.ts                           # Helper cetak dokumen
│   │   ├── question-types.ts
│   │   └── types.ts                                # Tipe TypeScript & konstanta
│   ├── core/                                       # Fitur frontend core
│   │   ├── components/                             # Komponen UI internal modul
│   │   │   ├── academic-year-dialogs.tsx           # Komponen UI internal
│   │   │   ├── classroom-columns.tsx               # Komponen UI internal
│   │   │   ├── classroom-form-sheet.tsx            # Komponen UI internal
│   │   │   ├── copy-classrooms-dialog.tsx          # Komponen UI internal
│   │   │   ├── delete-major-dialog.tsx             # Komponen UI internal
│   │   │   ├── grade-level-form-sheet.tsx          # Komponen UI internal
│   │   │   ├── guardian-form-dialog.tsx            # Komponen UI internal
│   │   │   ├── major-form-sheet.tsx                # Komponen UI internal
│   │   │   ├── promotion-candidates-card.tsx       # Komponen UI internal
│   │   │   ├── promotion-confirm-dialog.tsx        # Komponen UI internal
│   │   │   ├── promotion-source-card.tsx           # Komponen UI internal
│   │   │   ├── promotion-target-card.tsx           # Komponen UI internal
│   │   │   ├── student-dapodik-section.tsx         # Komponen UI internal
│   │   │   ├── student-detail-sheet.tsx            # Komponen UI internal
│   │   │   ├── student-enrollments-section.tsx     # Komponen UI internal
│   │   │   ├── student-finance-tab.tsx             # Komponen UI internal
│   │   │   ├── student-form-sheet.tsx              # Komponen UI internal
│   │   │   ├── student-guardians-section.tsx       # Komponen UI internal
│   │   │   ├── teacher-account-dialog.tsx          # Komponen UI internal
│   │   │   ├── teacher-form-dialog.tsx             # Komponen UI internal
│   │   │   ├── use-promotion-columns.tsx           # React / TanStack Query hooks
│   │   │   ├── use-promotion-state.ts              # React / TanStack Query hooks
│   │   │   └── use-student-detail-state.tsx        # React / TanStack Query hooks
│   │   ├── pages/                                  # Halaman rute UI (*-page.tsx)
│   │   │   ├── academic-years-page.tsx             # Halaman rute UI
│   │   │   ├── classrooms-page.tsx                 # Halaman rute UI
│   │   │   ├── dashboard-page.tsx                  # Halaman rute UI
│   │   │   ├── guardians-page.tsx                  # Halaman rute UI
│   │   │   ├── promotion-page.tsx                  # Halaman rute UI
│   │   │   ├── students-page.tsx                   # Halaman rute UI
│   │   │   └── teachers-page.tsx                   # Halaman rute UI
│   │   ├── api.ts                                  # Pemanggilan HTTP ke backend API
│   │   ├── hooks.ts                                # React / TanStack Query hooks
│   │   └── types.ts                                # Tipe TypeScript & konstanta
│   ├── discipline/                                 # Fitur frontend discipline
│   │   ├── components/                             # Komponen UI internal modul
│   │   │   ├── points-recap-actions.tsx            # Komponen UI internal
│   │   │   ├── severity-badge.tsx                  # Komponen UI internal
│   │   │   ├── use-record-columns.tsx              # React / TanStack Query hooks
│   │   │   └── void-record-dialog.tsx              # Komponen UI internal
│   │   ├── pages/                                  # Halaman rute UI (*-page.tsx)
│   │   │   ├── dashboard-page.tsx                  # Halaman rute UI
│   │   │   ├── record-page.tsx                     # Halaman rute UI
│   │   │   ├── records-page.tsx                    # Halaman rute UI
│   │   │   ├── rules-page.tsx                      # Halaman rute UI
│   │   │   ├── settings-page.tsx                   # Halaman rute UI
│   │   │   ├── student-detail-page.tsx             # Halaman rute UI
│   │   │   └── students-page.tsx                   # Halaman rute UI
│   │   ├── api.ts                                  # Pemanggilan HTTP ke backend API
│   │   ├── hooks.ts                                # React / TanStack Query hooks
│   │   ├── module.tsx                              # Registrasi menu sidebar & lazy routes
│   │   └── types.ts                                # Tipe TypeScript & konstanta
│   ├── evoting/                                    # Fitur frontend evoting
│   │   ├── components/                             # Komponen UI internal modul
│   │   │   ├── candidate-dialog.tsx                # Komponen UI internal
│   │   │   ├── election-dialog.tsx                 # Komponen UI internal
│   │   │   ├── phase-badge.tsx                     # Komponen UI internal
│   │   │   └── results-card.tsx                    # Komponen UI internal
│   │   ├── pages/                                  # Halaman rute UI (*-page.tsx)
│   │   │   ├── election-detail-page.tsx            # Halaman rute UI
│   │   │   └── elections-page.tsx                  # Halaman rute UI
│   │   ├── api.ts                                  # Pemanggilan HTTP ke backend API
│   │   ├── hooks.ts                                # React / TanStack Query hooks
│   │   ├── module.tsx                              # Registrasi menu sidebar & lazy routes
│   │   ├── print-evoting.ts                        # Helper cetak dokumen
│   │   └── types.ts                                # Tipe TypeScript & konstanta
│   ├── finance/                                    # Fitur frontend finance
│   │   ├── components/                             # Komponen UI internal modul
│   │   │   ├── bulk-invoice-sheet.tsx              # Komponen UI internal
│   │   │   ├── create-invoice-sheet.tsx            # Komponen UI internal
│   │   │   ├── create-payment-sheet.tsx            # Komponen UI internal
│   │   │   ├── discount-sheet.tsx                  # Komponen UI internal
│   │   │   ├── fee-rule-sheet.tsx                  # Komponen UI internal
│   │   │   ├── fee-type-sheet.tsx                  # Komponen UI internal
│   │   │   ├── invoice-period-field.tsx            # Komponen UI internal
│   │   │   ├── payment-filters.tsx                 # Komponen UI internal
│   │   │   ├── receipt-dialog.tsx                  # Komponen UI internal
│   │   │   ├── statement-view.tsx                  # Komponen UI internal
│   │   │   ├── student-discount-sheet.tsx          # Komponen UI internal
│   │   │   ├── use-fee-rule-columns.tsx            # React / TanStack Query hooks
│   │   │   ├── use-student-invoice-columns.tsx     # React / TanStack Query hooks
│   │   │   ├── use-student-payment-columns.tsx     # React / TanStack Query hooks
│   │   │   └── void-payment-dialog.tsx             # Komponen UI internal
│   │   ├── pages/                                  # Halaman rute UI (*-page.tsx)
│   │   │   ├── arrears-report-page.tsx             # Halaman rute UI
│   │   │   ├── dashboard-page.tsx                  # Halaman rute UI
│   │   │   ├── fee-types-page.tsx                  # Halaman rute UI
│   │   │   ├── income-report-page.tsx              # Halaman rute UI
│   │   │   ├── invoice-detail-page.tsx             # Halaman rute UI
│   │   │   ├── invoices-page.tsx                   # Halaman rute UI
│   │   │   ├── ledger-report-page.tsx              # Halaman rute UI
│   │   │   ├── payments-page.tsx                   # Halaman rute UI
│   │   │   ├── settings-page.tsx                   # Halaman rute UI
│   │   │   ├── student-detail-page.tsx             # Halaman rute UI
│   │   │   └── students-page.tsx                   # Halaman rute UI
│   │   ├── print/                                  # Template & helper cetak dokumen
│   │   │   ├── print-receipt.ts                    # Helper cetak dokumen
│   │   │   ├── print-statement.ts                  # Helper cetak dokumen
│   │   │   └── terbilang.ts
│   │   ├── api.ts                                  # Pemanggilan HTTP ke backend API
│   │   ├── hooks.ts                                # React / TanStack Query hooks
│   │   ├── invoice-period.ts
│   │   ├── statements.ts
│   │   └── types.ts                                # Tipe TypeScript & konstanta
│   ├── guestbook/                                  # Fitur frontend guestbook
│   │   ├── components/                             # Komponen UI internal modul
│   │   │   ├── use-visit-columns.tsx               # React / TanStack Query hooks
│   │   │   └── visit-dialog.tsx                    # Komponen UI internal
│   │   ├── pages/                                  # Halaman rute UI (*-page.tsx)
│   │   │   ├── dashboard-page.tsx                  # Halaman rute UI
│   │   │   ├── public-guestbook-page.tsx           # Halaman rute UI
│   │   │   ├── settings-page.tsx                   # Halaman rute UI
│   │   │   └── visits-page.tsx                     # Halaman rute UI
│   │   ├── api.ts                                  # Pemanggilan HTTP ke backend API
│   │   ├── hooks.ts                                # React / TanStack Query hooks
│   │   ├── module.tsx                              # Registrasi menu sidebar & lazy routes
│   │   ├── print-visits.ts                         # Helper cetak dokumen
│   │   └── types.ts                                # Tipe TypeScript & konstanta
│   ├── habits/                                     # Fitur frontend habits
│   │   ├── components/                             # Komponen UI internal modul
│   │   │   ├── habit-entry-card.tsx                # Komponen UI internal
│   │   │   └── month-nav.tsx                       # Komponen UI internal
│   │   ├── pages/                                  # Halaman rute UI (*-page.tsx)
│   │   │   ├── recap-page.tsx                      # Halaman rute UI
│   │   │   └── student-page.tsx                    # Halaman rute UI
│   │   ├── api.ts                                  # Pemanggilan HTTP ke backend API
│   │   ├── module.tsx                              # Registrasi menu sidebar & lazy routes
│   │   └── types.ts                                # Tipe TypeScript & konstanta
│   ├── hris/                                       # Fitur frontend hris
│   │   ├── components/                             # Komponen UI internal modul
│   │   │   └── staff-day-editor.tsx                # Komponen UI internal
│   │   ├── pages/                                  # Halaman rute UI (*-page.tsx)
│   │   │   ├── assignments-page.tsx                # Halaman rute UI
│   │   │   ├── attendance-page.tsx                 # Halaman rute UI
│   │   │   ├── dashboard-page.tsx                  # Halaman rute UI
│   │   │   ├── duty-page.tsx                       # Halaman rute UI
│   │   │   └── employees-page.tsx                  # Halaman rute UI
│   │   ├── api.ts                                  # Pemanggilan HTTP ke backend API
│   │   ├── hooks.ts                                # React / TanStack Query hooks
│   │   ├── module.tsx                              # Registrasi menu sidebar & lazy routes
│   │   ├── staff-attendance.ts
│   │   └── types.ts                                # Tipe TypeScript & konstanta
│   ├── inventory/                                  # Fitur frontend inventory
│   │   ├── components/                             # Komponen UI internal modul
│   │   │   ├── condition-badge.tsx                 # Komponen UI internal
│   │   │   ├── dispose-dialog.tsx                  # Komponen UI internal
│   │   │   ├── item-dialog.tsx                     # Komponen UI internal
│   │   │   └── use-item-columns.tsx                # React / TanStack Query hooks
│   │   ├── pages/                                  # Halaman rute UI (*-page.tsx)
│   │   │   ├── dashboard-page.tsx                  # Halaman rute UI
│   │   │   ├── item-detail-page.tsx                # Halaman rute UI
│   │   │   ├── items-page.tsx                      # Halaman rute UI
│   │   │   ├── locations-page.tsx                  # Halaman rute UI
│   │   │   └── reports-page.tsx                    # Halaman rute UI
│   │   ├── api.ts                                  # Pemanggilan HTTP ke backend API
│   │   ├── hooks.ts                                # React / TanStack Query hooks
│   │   ├── labels.ts
│   │   ├── module.tsx                              # Registrasi menu sidebar & lazy routes
│   │   ├── print-inventory.ts                      # Helper cetak dokumen
│   │   └── types.ts                                # Tipe TypeScript & konstanta
│   ├── landing/                                    # Fitur frontend landing
│   │   ├── components/                             # Komponen UI internal modul
│   │   │   ├── demo-showcase.tsx                   # Komponen UI internal
│   │   │   ├── hero-highlights-ticker.tsx          # Komponen UI internal
│   │   │   ├── hero-install-bar.tsx                # Komponen UI internal
│   │   │   ├── landing-footer.tsx                  # Komponen UI internal
│   │   │   ├── landing-header.tsx                  # Komponen UI internal
│   │   │   ├── section-heading.tsx                 # Komponen UI internal
│   │   │   ├── theme-preview-modal.tsx             # Komponen UI internal
│   │   │   ├── theme-upload-dialog.tsx             # Komponen UI internal
│   │   │   └── themes-showcase.tsx                 # Komponen UI internal
│   │   ├── pages/                                  # Halaman rute UI (*-page.tsx)
│   │   │   ├── landing-page-v1.tsx                 # Halaman rute UI
│   │   │   ├── landing-page.tsx                    # Halaman rute UI
│   │   │   ├── public-guide-page.tsx               # Halaman rute UI
│   │   │   └── themes-gallery-page.tsx             # Halaman rute UI
│   │   ├── guide-seo.ts
│   │   └── landing-content.ts
│   ├── letters/                                    # Fitur frontend letters
│   │   ├── components/                             # Komponen UI internal modul
│   │   │   ├── disposition-dialog.tsx              # Komponen UI internal
│   │   │   ├── disposition-timeline.tsx            # Komponen UI internal
│   │   │   ├── incoming-dialog.tsx                 # Komponen UI internal
│   │   │   ├── letter-files.tsx                    # Komponen UI internal
│   │   │   ├── letter-info.tsx                     # Komponen UI internal
│   │   │   ├── numbering-card.tsx                  # Komponen UI internal
│   │   │   ├── outgoing-dialog.tsx                 # Komponen UI internal
│   │   │   ├── template-picker.tsx                 # Komponen UI internal
│   │   │   └── templates-card.tsx                  # Komponen UI internal
│   │   ├── pages/                                  # Halaman rute UI (*-page.tsx)
│   │   │   ├── disposition-detail-page.tsx         # Halaman rute UI
│   │   │   ├── dispositions-page.tsx               # Halaman rute UI
│   │   │   ├── incoming-detail-page.tsx            # Halaman rute UI
│   │   │   ├── incoming-page.tsx                   # Halaman rute UI
│   │   │   ├── outgoing-detail-page.tsx            # Halaman rute UI
│   │   │   ├── outgoing-page.tsx                   # Halaman rute UI
│   │   │   └── settings-page.tsx                   # Halaman rute UI
│   │   ├── api.ts                                  # Pemanggilan HTTP ke backend API
│   │   ├── hooks.ts                                # React / TanStack Query hooks
│   │   ├── labels.ts
│   │   ├── module.tsx                              # Registrasi menu sidebar & lazy routes
│   │   ├── print-letter.ts                         # Helper cetak dokumen
│   │   └── types.ts                                # Tipe TypeScript & konstanta
│   ├── library/                                    # Fitur frontend library
│   │   ├── components/                             # Komponen UI internal modul
│   │   │   ├── loan-status-badge.tsx               # Komponen UI internal
│   │   │   └── use-loan-columns.tsx                # React / TanStack Query hooks
│   │   ├── pages/                                  # Halaman rute UI (*-page.tsx)
│   │   │   ├── books-page.tsx                      # Halaman rute UI
│   │   │   ├── circulation-page.tsx                # Halaman rute UI
│   │   │   ├── dashboard-page.tsx                  # Halaman rute UI
│   │   │   ├── loans-page.tsx                      # Halaman rute UI
│   │   │   ├── reports-page.tsx                    # Halaman rute UI
│   │   │   └── settings-page.tsx                   # Halaman rute UI
│   │   ├── api.ts                                  # Pemanggilan HTTP ke backend API
│   │   ├── hooks.ts                                # React / TanStack Query hooks
│   │   ├── module.tsx                              # Registrasi menu sidebar & lazy routes
│   │   ├── print-library-summary.ts                # Helper cetak dokumen
│   │   └── types.ts                                # Tipe TypeScript & konstanta
│   ├── pkl/                                        # Fitur frontend pkl
│   │   ├── components/                             # Komponen UI internal modul
│   │   │   ├── dialog-mobile.ts
│   │   │   ├── period-dialog.tsx                   # Komponen UI internal
│   │   │   ├── placement-create-dialog.tsx         # Komponen UI internal
│   │   │   └── placement-dialogs.tsx               # Komponen UI internal
│   │   ├── pages/                                  # Halaman rute UI (*-page.tsx)
│   │   │   ├── journals-page.tsx                   # Halaman rute UI
│   │   │   ├── partners-page.tsx                   # Halaman rute UI
│   │   │   └── placements-page.tsx                 # Halaman rute UI
│   │   ├── api.ts                                  # Pemanggilan HTTP ke backend API
│   │   ├── hooks.ts                                # React / TanStack Query hooks
│   │   ├── module.tsx                              # Registrasi menu sidebar & lazy routes
│   │   ├── print-pkl.ts                            # Helper cetak dokumen
│   │   └── types.ts                                # Tipe TypeScript & konstanta
│   ├── platform/                                   # Fitur frontend platform
│   │   ├── components/                             # Komponen UI internal modul
│   │   │   ├── create-school-dialog.tsx            # Komponen UI internal
│   │   │   ├── edit-identity-dialog.tsx            # Komponen UI internal
│   │   │   ├── institution-domain-guide.tsx        # Komponen UI internal
│   │   │   ├── institution-landing-sections.tsx    # Komponen UI internal
│   │   │   ├── institution-map.tsx                 # Komponen UI internal
│   │   │   ├── institution-media-library-dialog.tsx  # Komponen UI internal
│   │   │   ├── institution-partners-card.tsx       # Komponen UI internal
│   │   │   ├── platform-activity-filters.tsx       # Komponen UI internal
│   │   │   ├── platform-activity-table.tsx         # Komponen UI internal
│   │   │   ├── school-detail-tabs.tsx              # Komponen UI internal
│   │   │   ├── school-domain-card.tsx              # Komponen UI internal
│   │   │   ├── school-map-card.tsx                 # Komponen UI internal
│   │   │   ├── school-map.tsx                      # Komponen UI internal
│   │   │   ├── school-status.tsx                   # Komponen UI internal
│   │   │   ├── school-summary-card.tsx             # Komponen UI internal
│   │   │   ├── school-users-table.tsx              # Komponen UI internal
│   │   │   ├── suspend-dialog.tsx                  # Komponen UI internal
│   │   │   ├── trace-button.tsx                    # Komponen UI internal
│   │   │   ├── use-module-columns.tsx              # React / TanStack Query hooks
│   │   │   ├── use-platform-activity-columns.tsx   # React / TanStack Query hooks
│   │   │   └── use-school-detail-state.tsx         # React / TanStack Query hooks
│   │   ├── pages/                                  # Halaman rute UI (*-page.tsx)
│   │   │   ├── activity-page.tsx                   # Halaman rute UI
│   │   │   ├── institution-landing-page.tsx        # Halaman rute UI
│   │   │   ├── institution-settings-page.tsx       # Halaman rute UI
│   │   │   ├── overview-page.tsx                   # Halaman rute UI
│   │   │   ├── school-detail-page.tsx              # Halaman rute UI
│   │   │   └── schools-page.tsx                    # Halaman rute UI
│   │   ├── activity-filters.ts
│   │   ├── institution-api.ts                      # Pemanggilan HTTP ke backend API
│   │   └── types.ts                                # Tipe TypeScript & konstanta
│   ├── portal/                                     # Fitur frontend portal
│   │   ├── components/                             # Komponen UI internal modul
│   │   │   ├── exam-live-runner.tsx                # Komponen UI internal
│   │   │   ├── exam-question-input.tsx             # Komponen UI internal
│   │   │   ├── exam-question-media.tsx             # Komponen UI internal
│   │   │   ├── exam-runner-parts.tsx               # Komponen UI internal
│   │   │   ├── exam-runner-shell.tsx               # Komponen UI internal
│   │   │   ├── exam-take-views.tsx                 # Komponen UI internal
│   │   │   ├── habit-form.tsx                      # Komponen UI internal
│   │   │   ├── portal-layout.tsx                   # Komponen UI internal
│   │   │   ├── portal-more.tsx                     # Komponen UI internal
│   │   │   ├── portal-nav.ts
│   │   │   ├── portal-query-state.tsx              # Komponen UI internal
│   │   │   ├── portal-services.tsx                 # Komponen UI internal
│   │   │   ├── portal-ui.tsx                       # Komponen UI internal
│   │   │   ├── statement-tab.tsx                   # Komponen UI internal
│   │   │   └── use-portal-badges.ts                # React / TanStack Query hooks
│   │   ├── pages/                                  # Halaman rute UI (*-page.tsx)
│   │   │   ├── alumni-page.tsx                     # Halaman rute UI
│   │   │   ├── attendance-page.tsx                 # Halaman rute UI
│   │   │   ├── cbt-exam-hub-page.tsx               # Halaman rute UI
│   │   │   ├── change-password-page.tsx            # Halaman rute UI
│   │   │   ├── dashboard-page.tsx                  # Halaman rute UI
│   │   │   ├── discipline-page.tsx                 # Halaman rute UI
│   │   │   ├── exam-take-page.tsx                  # Halaman rute UI
│   │   │   ├── exams-page.tsx                      # Halaman rute UI
│   │   │   ├── finance-page.tsx                    # Halaman rute UI
│   │   │   ├── habits-page.tsx                     # Halaman rute UI
│   │   │   ├── library-page.tsx                    # Halaman rute UI
│   │   │   ├── login-page.tsx                      # Halaman rute UI
│   │   │   ├── pkl-page.tsx                        # Halaman rute UI
│   │   │   ├── profile-page.tsx                    # Halaman rute UI
│   │   │   ├── report-card-page.tsx                # Halaman rute UI
│   │   │   ├── report-cards-page.tsx               # Halaman rute UI
│   │   │   ├── safety-page.tsx                     # Halaman rute UI
│   │   │   ├── savings-page.tsx                    # Halaman rute UI
│   │   │   ├── timetable-page.tsx                  # Halaman rute UI
│   │   │   └── voting-page.tsx                     # Halaman rute UI
│   │   ├── api.ts                                  # Pemanggilan HTTP ke backend API
│   │   ├── exam-answers.ts
│   │   ├── portal-modules-api.ts                   # Pemanggilan HTTP ke backend API
│   │   └── styles.ts
│   ├── ppdb/                                       # Fitur frontend ppdb
│   │   ├── components/                             # Komponen UI internal modul
│   │   │   ├── applicant-detail-dialog.tsx         # Komponen UI internal
│   │   │   ├── applicant-filters.tsx               # Komponen UI internal
│   │   │   ├── create-applicant-dialog.tsx         # Komponen UI internal
│   │   │   ├── enroll-applicant-dialog.tsx         # Komponen UI internal
│   │   │   ├── major-stats-card.tsx                # Komponen UI internal
│   │   │   ├── period-card.tsx                     # Komponen UI internal
│   │   │   ├── period-form-dialog.tsx              # Komponen UI internal
│   │   │   ├── periods-section.tsx                 # Komponen UI internal
│   │   │   ├── ppdb-apply-result-card.tsx          # Komponen UI internal
│   │   │   ├── ppdb-documents-field.tsx            # Komponen UI internal
│   │   │   ├── ppdb-registration-card.tsx          # Komponen UI internal
│   │   │   ├── ppdb-status-banner.tsx              # Komponen UI internal
│   │   │   ├── ppdb-status-card.tsx                # Komponen UI internal
│   │   │   ├── review-applicant-dialog.tsx         # Komponen UI internal
│   │   │   ├── spmb-preset-dialog.tsx              # Komponen UI internal
│   │   │   ├── track-form-dialog.tsx               # Komponen UI internal
│   │   │   ├── use-applicant-columns.tsx           # React / TanStack Query hooks
│   │   │   ├── use-ppdb-applicants-state.tsx       # React / TanStack Query hooks
│   │   │   ├── use-ppdb-dashboard-state.tsx        # React / TanStack Query hooks
│   │   │   └── use-public-ppdb-state.tsx           # React / TanStack Query hooks
│   │   ├── pages/                                  # Halaman rute UI (*-page.tsx)
│   │   │   ├── applicants-page.tsx                 # Halaman rute UI
│   │   │   ├── dashboard-page.tsx                  # Halaman rute UI
│   │   │   ├── periods-page.tsx                    # Halaman rute UI
│   │   │   └── public-ppdb-page.tsx                # Halaman rute UI
│   │   ├── ppdb-constants.ts
│   │   ├── print-ppdb-card.ts                      # Helper cetak dokumen
│   │   └── types.ts                                # Tipe TypeScript & konstanta
│   ├── safety/                                     # Fitur frontend safety
│   │   ├── components/                             # Komponen UI internal modul
│   │   │   ├── report-form-dialog.tsx              # Komponen UI internal
│   │   │   └── report-status-list.tsx              # Komponen UI internal
│   │   ├── pages/                                  # Halaman rute UI (*-page.tsx)
│   │   │   ├── case-detail-page.tsx                # Halaman rute UI
│   │   │   ├── cases-page.tsx                      # Halaman rute UI
│   │   │   └── report-page.tsx                     # Halaman rute UI
│   │   ├── api.ts                                  # Pemanggilan HTTP ke backend API
│   │   ├── module.tsx                              # Registrasi menu sidebar & lazy routes
│   │   └── types.ts                                # Tipe TypeScript & konstanta
│   ├── savings/                                    # Fitur frontend savings
│   │   ├── components/                             # Komponen UI internal modul
│   │   │   ├── savings-statement-panel.tsx         # Komponen UI internal
│   │   │   ├── use-transaction-columns.tsx         # React / TanStack Query hooks
│   │   │   └── void-savings-dialog.tsx             # Komponen UI internal
│   │   ├── pages/                                  # Halaman rute UI (*-page.tsx)
│   │   │   ├── account-detail-page.tsx             # Halaman rute UI
│   │   │   ├── accounts-page.tsx                   # Halaman rute UI
│   │   │   ├── dashboard-page.tsx                  # Halaman rute UI
│   │   │   ├── reports-page.tsx                    # Halaman rute UI
│   │   │   ├── settings-page.tsx                   # Halaman rute UI
│   │   │   └── transact-page.tsx                   # Halaman rute UI
│   │   ├── api.ts                                  # Pemanggilan HTTP ke backend API
│   │   ├── hooks.ts                                # React / TanStack Query hooks
│   │   ├── print-savings-receipt.ts                # Helper cetak dokumen
│   │   ├── print-savings-statement.ts              # Helper cetak dokumen
│   │   ├── statement.ts
│   │   └── types.ts                                # Tipe TypeScript & konstanta
│   ├── system/                                     # Fitur frontend system
│   │   ├── components/                             # Komponen UI internal modul
│   │   │   ├── audit-detail-dialog.tsx             # Komponen UI internal
│   │   │   ├── changelog-card.tsx                  # Komponen UI internal
│   │   │   ├── letterhead-preview.tsx              # Komponen UI internal
│   │   │   ├── letterhead-tab.tsx                  # Komponen UI internal
│   │   │   ├── modules-tab.tsx                     # Komponen UI internal
│   │   │   ├── reset-password-dialog.tsx           # Komponen UI internal
│   │   │   ├── role-form-dialog.tsx                # Komponen UI internal
│   │   │   ├── school-branding-tab.tsx             # Komponen UI internal
│   │   │   ├── use-role-columns.tsx                # React / TanStack Query hooks
│   │   │   ├── use-system-settings-state.tsx       # React / TanStack Query hooks
│   │   │   ├── use-user-columns.tsx                # React / TanStack Query hooks
│   │   │   └── user-form-dialog.tsx                # Komponen UI internal
│   │   ├── guide/                                  # Konten artikel & flowchart panduan aplikasi
│   │   │   ├── code-block.tsx
│   │   │   ├── flow-diagram.tsx
│   │   │   ├── guide-article-selfhost.ts
│   │   │   ├── guide-article-themes.ts
│   │   │   ├── guide-articles-academic.ts
│   │   │   ├── guide-articles-extra.ts
│   │   │   ├── guide-articles-services.ts
│   │   │   ├── guide-articles-system.ts
│   │   │   ├── guide-articles.ts
│   │   │   ├── guide-content.tsx
│   │   │   ├── guide-documentation.tsx
│   │   │   ├── guide-flowcharts-core.ts
│   │   │   ├── guide-flowcharts-extra.ts
│   │   │   ├── guide-flowcharts.ts
│   │   │   ├── guide-flows.ts
│   │   │   ├── guide-nav.ts
│   │   │   ├── guide-types.ts
│   │   │   └── module-flowchart.tsx
│   │   ├── pages/                                  # Halaman rute UI (*-page.tsx)
│   │   │   ├── about-page.tsx                      # Halaman rute UI
│   │   │   ├── audit-page.tsx                      # Halaman rute UI
│   │   │   ├── guide-page.tsx                      # Halaman rute UI
│   │   │   ├── modules-page.tsx                    # Halaman rute UI
│   │   │   ├── settings-page.tsx                   # Halaman rute UI
│   │   │   ├── setup-wizard-page.tsx               # Halaman rute UI
│   │   │   ├── setup-wizard-parts.tsx
│   │   │   └── setup-wizard-utils.ts
│   │   ├── audit-labels.ts
│   │   ├── settings-constants.ts
│   │   └── types.ts                                # Tipe TypeScript & konstanta
│   └── timetable/                                  # Fitur frontend timetable
│       ├── components/                             # Komponen UI internal modul
│       │   ├── timetable-board-extras.tsx          # Komponen UI internal
│       │   ├── timetable-board-tab.tsx             # Komponen UI internal
│       │   ├── timetable-capacity-card.tsx         # Komponen UI internal
│       │   ├── timetable-export-tab.tsx            # Komponen UI internal
│       │   ├── timetable-lesson-dialog.tsx         # Komponen UI internal
│       │   ├── timetable-lessons-tab.tsx           # Komponen UI internal
│       │   ├── timetable-rules-tab.tsx             # Komponen UI internal
│       │   ├── timetable-settings-tab.tsx          # Komponen UI internal
│       │   └── timetable-shell.tsx                 # Komponen UI internal
│       ├── pages/                                  # Halaman rute UI (*-page.tsx)
│       │   ├── export-page.tsx                     # Halaman rute UI
│       │   ├── lessons-page.tsx                    # Halaman rute UI
│       │   ├── my-schedule-page.tsx                # Halaman rute UI
│       │   ├── rules-page.tsx                      # Halaman rute UI
│       │   ├── settings-page.tsx                   # Halaman rute UI
│       │   └── timetable-page.tsx                  # Halaman rute UI
│       ├── api.ts                                  # Pemanggilan HTTP ke backend API
│       ├── module.tsx                              # Registrasi menu sidebar & lazy routes
│       ├── print-timetable.ts                      # Helper cetak dokumen
│       ├── solver-diagnostics.ts
│       ├── solver.ts
│       └── types.ts                                # Tipe TypeScript & konstanta
├── hooks/                                          # Custom React hooks bersama (debounce, url-state, dll.)
│   ├── use-confirm.ts                              # React / TanStack Query hooks
│   ├── use-debounced-value.ts                      # React / TanStack Query hooks
│   ├── use-mobile.ts                               # React / TanStack Query hooks
│   ├── use-toolbar-collapse.ts                     # React / TanStack Query hooks
│   ├── use-unsaved-changes.ts                      # React / TanStack Query hooks
│   └── use-url-state.ts                            # React / TanStack Query hooks
├── lib/                                            # HTTP client (api.ts), formatter, cetak dokumen, & SEO
│   ├── print/                                      # Template & helper cetak dokumen
│   │   ├── letterhead.ts
│   │   ├── print-document.ts                       # Helper cetak dokumen
│   │   ├── print-styles.ts                         # Helper cetak dokumen
│   │   └── use-letterhead.ts                       # React / TanStack Query hooks
│   ├── api.ts                                      # Pemanggilan HTTP ke backend API
│   ├── error-text.ts
│   ├── form-values.ts
│   ├── format.ts
│   ├── image-compress.ts
│   ├── institution.ts
│   ├── map-icons.ts
│   ├── password.ts
│   ├── query-client.ts
│   ├── school-context.ts
│   ├── select-values.ts
│   ├── seo.ts
│   ├── site-host.ts
│   ├── theme.ts
│   ├── to-query.ts
│   └── utils.ts
├── App.tsx
├── index.css                                       # Konfigurasi tema Tailwind CSS v4 & variabel gaya
├── main.tsx                                        # Entry point aplikasi React
├── router.tsx                                      # Konfigurasi routing React Router (admin, portal, publik)
└── vite-env.d.ts                                   # Deklarasi tipe TypeScript
```
## Infrastruktur & Skrip (`docker`, `deploy`, `scripts`)

```text
docker/
├── db/
│   └── init/
│       └── 01-create-test-db.sql                   # Skrip SQL database
├── api-entrypoint.sh                               # Skrip shell operasional
├── api.Dockerfile                                  # Image Docker produksi backend API
├── nginx.conf                                      # Konfigurasi Nginx untuk SPA & reverse proxy API
├── web-entrypoint.sh                               # Entrypoint runtime container web
└── web.Dockerfile                                  # Image Docker produksi frontend Web + Nginx
```

```text
deploy/
├── dokploy-template/
│   ├── docker-compose.yml
│   ├── meta.json
│   ├── README.md
│   ├── simschool.svg
│   └── template.toml
├── Caddyfile                                       # Konfigurasi reverse proxy & HTTPS otomatis Caddy
├── reset-demo.sh                                   # Skrip reset berkala lingkungan demo
└── simschool                                       # CLI manajemen VPS (status, backup, restore, update, domain)
```

```text
scripts/
├── check-version.mjs                               # Validasi kesamaan versi di package.json, install.sh, & tag
├── generate-structure-doc.mjs                      # Generator otomatis dokumentasi docs/FILE_STRUCTURE.md
└── release.mjs                                     # Otomatisasi sinkronisasi versi rilis SemVer
```
