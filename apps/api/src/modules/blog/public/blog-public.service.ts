import { Injectable, NotFoundException } from '@nestjs/common';
import { env } from '../../../config/env.js';
import { Prisma } from '../../../generated/prisma/client.js';
import { paginated, toPrismaPage } from '../../../common/pagination/pagination.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { BlogAnalyticsStore } from '../shared/blog-analytics.store.js';
import { toInstitutionType } from '../../../common/school/institution-type.js';
import { parseWebsiteConfig, type WebsiteConfig } from '../website/website-config.js';
import {
  PublicBlogSchool,
  PublicWebsiteHome,
  BlogPostListItem,
  BlogPostDetail,
} from '../shared/blog.types.js';
import { postListSelect, toListItem, postInclude, toDetail } from '../shared/blog-mappers.js';
import { ListPublicBlogPostsQueryDto } from './dto/blog-public.dto.js';

@Injectable()
export class BlogPublicService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly analytics: BlogAnalyticsStore,
  ) {}

  private async resolveActiveBlogSchool(schoolSlug: string): Promise<{
    id: string;
    school: PublicBlogSchool;
    website: WebsiteConfig;
  }> {
    const now = new Date();
    const school = await this.prisma.school.findFirst({
      where: {
        slug: schoolSlug.toLowerCase(),
        status: 'ACTIVE',
        modules: { some: { moduleKey: 'blog', enabled: true } },
        subscriptions: {
          some: {
            moduleKey: 'blog',
            status: 'ACTIVE',
            startsAt: { lte: now },
            OR: [{ endsAt: null }, { endsAt: { gt: now } }],
          },
        },
      },
      select: {
        id: true,
        name: true,
        slug: true,
        logoUrl: true,
        primaryColor: true,
        accentColor: true,
        institutionType: true,
        customDomain: true,
        customDomainVerifiedAt: true,
        modules: {
          where: { moduleKey: 'blog' },
          select: { config: true },
          take: 1,
        },
      },
    });
    if (!school || !school.slug) {
      throw new NotFoundException('Website sekolah tidak ditemukan');
    }
    return {
      id: school.id,
      school: {
        name: school.name,
        slug: school.slug,
        logoUrl: school.logoUrl,
        primaryColor: school.primaryColor,
        accentColor: school.accentColor,
        customDomain: school.customDomainVerifiedAt ? school.customDomain : null,
      },
      website: {
        ...parseWebsiteConfig(school.modules[0]?.config),
        institutionType: toInstitutionType(school.institutionType),
      },
    };
  }

  async resolveSiteByHost(rawHost: string): Promise<{ slug: string; matchedByDomain: boolean }> {
    const host = rawHost.trim().toLowerCase().replace(/:\d+$/, '').replace(/\.$/, '');
    const now = new Date();
    let school = host
      ? await this.prisma.school.findFirst({
          where: {
            customDomain: host,
            customDomainVerifiedAt: { not: null },
            slug: { not: null },
            status: 'ACTIVE',
            modules: { some: { moduleKey: 'blog', enabled: true } },
            subscriptions: {
              some: {
                moduleKey: 'blog',
                status: 'ACTIVE',
                startsAt: { lte: now },
                OR: [{ endsAt: null }, { endsAt: { gt: now } }],
              },
            },
          },
          select: { slug: true },
        })
      : null;
    const matchedByDomain = Boolean(school?.slug);
    if (!school?.slug && env.SELF_HOSTED) {
      school = await this.prisma.school.findFirst({
        where: {
          slug: { not: null },
          status: 'ACTIVE',
          modules: { some: { moduleKey: 'blog', enabled: true } },
          subscriptions: {
            some: {
              moduleKey: 'blog',
              status: 'ACTIVE',
              startsAt: { lte: now },
              OR: [{ endsAt: null }, { endsAt: { gt: now } }],
            },
          },
        },
        select: { slug: true },
        orderBy: { createdAt: 'asc' },
      });
    }
    if (!school?.slug) throw new NotFoundException('Website sekolah tidak ditemukan');
    return { slug: school.slug, matchedByDomain };
  }

  async getDefaultPublicHome(visitorHash: string | null = null): Promise<PublicWebsiteHome> {
    const now = new Date();
    const school = await this.prisma.school.findFirst({
      where: {
        slug: { not: null },
        status: 'ACTIVE',
        modules: { some: { moduleKey: 'blog', enabled: true } },
        subscriptions: {
          some: {
            moduleKey: 'blog',
            status: 'ACTIVE',
            startsAt: { lte: now },
            OR: [{ endsAt: null }, { endsAt: { gt: now } }],
          },
        },
      },
      select: { slug: true },
      orderBy: { createdAt: 'asc' },
    });
    if (!school?.slug) {
      throw new NotFoundException('Website sekolah tidak ditemukan');
    }
    return this.getPublicHome(school.slug, visitorHash);
  }

  async getPublicHome(
    schoolSlug: string,
    visitorHash: string | null = null,
  ): Promise<PublicWebsiteHome> {
    const { id: schoolId, school, website } = await this.resolveActiveBlogSchool(schoolSlug);
    this.analytics.recordVisit(schoolId, visitorHash);
    const now = new Date();
    const [
      pinnedRows,
      latestRows,
      categories,
      activeStudents,
      classrooms,
      majors,
      publishedPosts,
      activeYear,
      ppdbSub,
      ppdbMod,
      ppdbLivePeriods,
      teacherRows,
      extracurricularRows,
    ] = await Promise.all([
      this.prisma.blogPost.findMany({
        where: {
          schoolId,
          status: 'PUBLISHED',
          isPinned: true,
          OR: [{ publishedAt: null }, { publishedAt: { lte: now } }],
        },
        select: postListSelect,
        orderBy: { publishedAt: 'desc' },
        take: 3,
      }),
      this.prisma.blogPost.findMany({
        where: {
          schoolId,
          status: 'PUBLISHED',
          OR: [{ publishedAt: null }, { publishedAt: { lte: now } }],
        },
        select: postListSelect,
        orderBy: [{ publishedAt: 'desc' }],
        take: 7,
      }),
      this.prisma.blogCategory.findMany({
        where: { schoolId },
        select: { name: true, slug: true },
        orderBy: { name: 'asc' },
      }),
      this.prisma.student.count({ where: { schoolId, status: 'ACTIVE' } }),
      this.prisma.classroom.count({ where: { schoolId } }),
      this.prisma.major.findMany({
        where: { schoolId },
        select: { code: true, name: true },
        orderBy: { code: 'asc' },
      }),
      this.prisma.blogPost.count({
        where: {
          schoolId,
          status: 'PUBLISHED',
          OR: [{ publishedAt: null }, { publishedAt: { lte: now } }],
        },
      }),
      this.prisma.academicYear.findFirst({
        where: { schoolId, isActive: true },
        select: { name: true },
      }),
      this.prisma.schoolSubscription.findFirst({
        where: {
          schoolId,
          moduleKey: 'ppdb',
          status: 'ACTIVE',
          startsAt: { lte: now },
          OR: [{ endsAt: null }, { endsAt: { gt: now } }],
        },
        select: { id: true },
      }),
      this.prisma.schoolModule.findUnique({
        where: { schoolId_moduleKey: { schoolId, moduleKey: 'ppdb' } },
        select: { enabled: true },
      }),
      this.prisma.ppdbPeriod.count({
        where: { schoolId, status: 'OPEN', isPublicOpen: true },
      }),
      website.showTeachersPublic
        ? this.prisma.teacher.findMany({
            where: { schoolId, status: 'ACTIVE' },
            select: {
              id: true,
              name: true,
              subjectSpecialty: true,
              employmentType: true,
              photoUrl: true,
            },
            orderBy: { name: 'asc' },
          })
        : Promise.resolve([]),
      website.showExtracurricularsPublic
        ? this.prisma.academicExtracurricular.findMany({
            where: { schoolId, isActive: true },
            select: { id: true, name: true, coachName: true, isMandatory: true },
            orderBy: [{ isMandatory: 'desc' }, { name: 'asc' }],
          })
        : Promise.resolve([]),
    ]);

    const publicTeachers = website.showTeachersPublic
      ? teacherRows
          .filter((t) => !website.teacherProfiles[t.id]?.hidden)
          .map((t) => {
            const profile = website.teacherProfiles[t.id];
            return {
              id: t.id,
              name: t.name,
              roleTitle: profile?.roleTitle || t.subjectSpecialty || 'Guru',
              employmentType: t.employmentType,
              photoUrl: profile?.photoUrl ?? t.photoUrl ?? null,
            };
          })
      : [];

    const publicExtracurriculars = website.showExtracurricularsPublic
      ? [
          ...extracurricularRows
            .filter((e) => !website.extracurricularExtras[e.id]?.hidden)
            .map((e) => {
              const extra = website.extracurricularExtras[e.id];
              return {
                id: e.id,
                name: e.name,
                coachName: e.coachName ?? '',
                isMandatory: e.isMandatory,
                schedule: extra?.schedule ?? '',
                description: extra?.description ?? '',
                photoUrl: extra?.photoUrl ?? null,
              };
            }),
          ...website.customExtracurriculars,
        ]
      : [];

    return {
      school,
      website,
      stats: {
        activeStudents,
        classrooms,
        majors: majors.length,
        publishedPosts,
        activeAcademicYear: activeYear?.name ?? null,
      },
      majors: majors.map((m) => ({
        code: m.code,
        name: m.name,
        imageUrl: website.majorMedia[m.code]?.imageUrl ?? null,
        summary: website.majorMedia[m.code]?.summary ?? '',
      })),
      publicTeachers,
      publicExtracurriculars,
      pinnedPosts: pinnedRows.map(toListItem),
      latestPosts: latestRows.map(toListItem),
      categories,
      ppdbOpen: Boolean(ppdbSub && ppdbMod?.enabled),
      ppdbHomeOpen: Boolean(ppdbSub && ppdbMod?.enabled && ppdbLivePeriods > 0),
    };
  }

  async listPublicPosts(
    schoolSlug: string,
    q: ListPublicBlogPostsQueryDto,
    visitorHash: string | null = null,
  ): Promise<{
    school: PublicBlogSchool;
    categories: { name: string; slug: string }[];
    data: BlogPostListItem[];
    meta: { page: number; pageSize: number; total: number };
  }> {
    const { id: schoolId, school } = await this.resolveActiveBlogSchool(schoolSlug);
    this.analytics.recordVisit(schoolId, visitorHash);
    const now = new Date();
    const publishedFilter: Prisma.BlogPostWhereInput = {
      status: 'PUBLISHED',
      OR: [{ publishedAt: null }, { publishedAt: { lte: now } }],
    };
    const where: Prisma.BlogPostWhereInput = {
      schoolId,
      AND: [
        publishedFilter,
        ...(q.categorySlug ? [{ category: { slug: q.categorySlug } }] : []),
        ...(q.search
          ? [
              {
                OR: [
                  { title: { contains: q.search, mode: 'insensitive' as const } },
                  { excerpt: { contains: q.search, mode: 'insensitive' as const } },
                ],
              },
            ]
          : []),
      ],
    };

    const [rows, total, categories] = await Promise.all([
      this.prisma.blogPost.findMany({
        where,
        select: postListSelect,
        orderBy: [{ isPinned: 'desc' }, { publishedAt: 'desc' }],
        ...toPrismaPage(q),
      }),
      this.prisma.blogPost.count({ where }),
      this.prisma.blogCategory.findMany({
        where: { schoolId },
        select: { name: true, slug: true },
        orderBy: { name: 'asc' },
      }),
    ]);

    const pageRes = paginated(rows.map(toListItem), total, q);
    return { school, categories, ...pageRes };
  }

  async getPublicPost(
    schoolSlug: string,
    postSlug: string,
    visitorHash: string | null = null,
  ): Promise<{
    school: PublicBlogSchool;
    post: BlogPostDetail;
    relatedPosts: BlogPostListItem[];
  }> {
    const { id: schoolId, school } = await this.resolveActiveBlogSchool(schoolSlug);
    const now = new Date();
    const publishedOrFilter: Prisma.BlogPostWhereInput = {
      OR: [{ publishedAt: null }, { publishedAt: { lte: now } }],
    };
    const post = await this.prisma.blogPost.findFirst({
      where: { schoolId, slug: postSlug, status: 'PUBLISHED', AND: [publishedOrFilter] },
      include: postInclude,
    });
    if (!post) throw new NotFoundException('Berita tidak ditemukan');
    this.analytics.recordVisit(schoolId, visitorHash, post.id);

    const limit = 4;
    const sameCategory = post.categoryId
      ? await this.prisma.blogPost.findMany({
          where: {
            schoolId,
            status: 'PUBLISHED',
            AND: [publishedOrFilter],
            categoryId: post.categoryId,
            id: { not: post.id },
          },
          select: postListSelect,
          orderBy: [{ isPinned: 'desc' }, { publishedAt: 'desc' }],
          take: limit,
        })
      : [];

    let relatedRows = sameCategory;
    if (relatedRows.length < limit) {
      const excludeIds = [post.id, ...relatedRows.map((r) => r.id)];
      const fallback = await this.prisma.blogPost.findMany({
        where: {
          schoolId,
          status: 'PUBLISHED',
          AND: [publishedOrFilter],
          id: { notIn: excludeIds },
        },
        select: postListSelect,
        orderBy: [{ isPinned: 'desc' }, { publishedAt: 'desc' }],
        take: limit - relatedRows.length,
      });
      relatedRows = [...relatedRows, ...fallback];
    }

    return {
      school,
      post: toDetail(post),
      relatedPosts: relatedRows.map(toListItem),
    };
  }
}
