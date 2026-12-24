import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { Access } from '../../access/permissions/access.js';
import { AuditService } from '../../audit/logs/audit.service.js';
import { toInstitutionType } from '../../../common/school/institution-type.js';
import { parseWebsiteConfig, websiteConfigSchema } from './website-config.js';
import { WebsiteSettingsView } from '../shared/blog.types.js';
import { UpdateWebsiteSettingsDto } from './dto/website-settings.dto.js';

@Injectable()
export class WebsiteSettingsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async getWebsiteSettings(access: Access): Promise<WebsiteSettingsView> {
    const [school, mod] = await Promise.all([
      this.prisma.school.findUnique({
        where: { id: access.schoolId },
        select: { slug: true, institutionType: true },
      }),
      this.prisma.schoolModule.findUnique({
        where: { schoolId_moduleKey: { schoolId: access.schoolId, moduleKey: 'blog' } },
        select: { config: true },
      }),
    ]);
    const [majors, teachers, extracurriculars] = await Promise.all([
      this.listMajorOptions(access.schoolId),
      this.listTeacherOptions(access.schoolId),
      this.listExtracurricularOptions(access.schoolId),
    ]);
    return {
      schoolSlug: school?.slug ?? null,
      config: {
        ...parseWebsiteConfig(mod?.config),
        institutionType: toInstitutionType(school?.institutionType),
      },
      majors,
      teachers,
      extracurriculars,
    };
  }

  private listMajorOptions(schoolId: string): Promise<{ code: string; name: string }[]> {
    return this.prisma.major.findMany({
      where: { schoolId },
      select: { code: true, name: true },
      orderBy: { code: 'asc' },
    });
  }

  private listTeacherOptions(schoolId: string) {
    return this.prisma.teacher.findMany({
      where: { schoolId, status: 'ACTIVE' },
      select: {
        id: true,
        name: true,
        subjectSpecialty: true,
        employmentType: true,
        photoUrl: true,
      },
      orderBy: { name: 'asc' },
    });
  }

  private listExtracurricularOptions(schoolId: string) {
    return this.prisma.academicExtracurricular.findMany({
      where: { schoolId, isActive: true },
      select: { id: true, name: true, coachName: true, isMandatory: true },
      orderBy: [{ isMandatory: 'desc' }, { name: 'asc' }],
    });
  }

  async updateWebsiteSettings(
    access: Access,
    dto: UpdateWebsiteSettingsDto,
  ): Promise<WebsiteSettingsView> {
    const [school, mod] = await Promise.all([
      this.prisma.school.findUnique({
        where: { id: access.schoolId },
        select: { slug: true },
      }),
      this.prisma.schoolModule.findUnique({
        where: { schoolId_moduleKey: { schoolId: access.schoolId, moduleKey: 'blog' } },
        select: { config: true },
      }),
    ]);
    const before = parseWebsiteConfig(mod?.config);
    const cleanedMissions =
      dto.missions !== undefined
        ? dto.missions.map((m) => m.trim()).filter((m) => m.length > 0)
        : undefined;
    const cleanedHighlights =
      dto.highlights !== undefined
        ? dto.highlights
            .map((h) => ({
              title: h.title.trim(),
              description: (h.description ?? '').trim(),
            }))
            .filter((h) => h.title.length > 0)
        : undefined;

    const cleanedPrograms =
      dto.programs !== undefined
        ? dto.programs
            .map((p) => ({
              title: p.title.trim(),
              description: (p.description ?? '').trim(),
              imageUrl: p.imageUrl ?? null,
            }))
            .filter((p) => p.title.length > 0)
        : undefined;

    let location: { latitude: number | null; longitude: number | null } | undefined;
    if (dto.latitude !== undefined || dto.longitude !== undefined) {
      const latitude = dto.latitude ?? null;
      const longitude = dto.longitude ?? null;
      if ((latitude === null) !== (longitude === null)) {
        throw new BadRequestException('Latitude dan longitude harus diisi bersamaan');
      }
      location = { latitude, longitude };
    }

    const merged = websiteConfigSchema.parse({
      ...before,
      ...(dto.layoutPreset !== undefined ? { layoutPreset: dto.layoutPreset } : {}),
      ...(dto.tagline !== undefined ? { tagline: dto.tagline } : {}),
      ...(dto.heroTitle !== undefined ? { heroTitle: dto.heroTitle } : {}),
      ...(dto.heroSubtitle !== undefined ? { heroSubtitle: dto.heroSubtitle } : {}),
      ...(dto.heroImageUrl !== undefined ? { heroImageUrl: dto.heroImageUrl } : {}),
      ...(dto.heroImages !== undefined ? { heroImages: dto.heroImages } : {}),
      ...(dto.principalName !== undefined ? { principalName: dto.principalName } : {}),
      ...(dto.principalTitle !== undefined ? { principalTitle: dto.principalTitle } : {}),
      ...(dto.principalPhotoUrl !== undefined ? { principalPhotoUrl: dto.principalPhotoUrl } : {}),
      ...(dto.principalMessage !== undefined ? { principalMessage: dto.principalMessage } : {}),
      ...(dto.vision !== undefined ? { vision: dto.vision } : {}),
      ...(cleanedMissions !== undefined ? { missions: cleanedMissions } : {}),
      ...(dto.address !== undefined ? { address: dto.address } : {}),
      ...(location ?? {}),
      ...(dto.phone !== undefined ? { phone: dto.phone } : {}),
      ...(dto.email !== undefined ? { email: dto.email } : {}),
      ...(dto.whatsappNumber !== undefined ? { whatsappNumber: dto.whatsappNumber } : {}),
      ...(dto.whatsappMessage !== undefined ? { whatsappMessage: dto.whatsappMessage } : {}),
      ...(dto.socialInstagram !== undefined ? { socialInstagram: dto.socialInstagram } : {}),
      ...(dto.socialYoutube !== undefined ? { socialYoutube: dto.socialYoutube } : {}),
      ...(dto.socialTiktok !== undefined ? { socialTiktok: dto.socialTiktok } : {}),
      ...(dto.socialFacebook !== undefined ? { socialFacebook: dto.socialFacebook } : {}),
      ...(cleanedHighlights !== undefined ? { highlights: cleanedHighlights } : {}),
      ...(dto.majorMedia !== undefined ? { majorMedia: dto.majorMedia } : {}),
      ...(dto.programsTitle !== undefined ? { programsTitle: dto.programsTitle } : {}),
      ...(cleanedPrograms !== undefined ? { programs: cleanedPrograms } : {}),
      ...(dto.pages !== undefined ? { pages: dto.pages } : {}),
      ...(dto.albums !== undefined ? { albums: dto.albums } : {}),
      ...(dto.navItems !== undefined ? { navItems: dto.navItems } : {}),
      ...(dto.announcement !== undefined ? { announcement: dto.announcement } : {}),
      ...(dto.popup !== undefined ? { popup: dto.popup } : {}),
      ...(dto.events !== undefined ? { events: dto.events } : {}),
      ...(dto.showTeachersPublic !== undefined
        ? { showTeachersPublic: dto.showTeachersPublic }
        : {}),
      ...(dto.teacherProfiles !== undefined ? { teacherProfiles: dto.teacherProfiles } : {}),
      ...(dto.showExtracurricularsPublic !== undefined
        ? { showExtracurricularsPublic: dto.showExtracurricularsPublic }
        : {}),
      ...(dto.extracurricularExtras !== undefined
        ? { extracurricularExtras: dto.extracurricularExtras }
        : {}),
      ...(dto.customExtracurriculars !== undefined
        ? { customExtracurriculars: dto.customExtracurriculars }
        : {}),
      ...(dto.achievements !== undefined ? { achievements: dto.achievements } : {}),
      ...(dto.partnersTitle !== undefined ? { partnersTitle: dto.partnersTitle } : {}),
      ...(dto.partners !== undefined ? { partners: dto.partners } : {}),
      ...(dto.downloads !== undefined ? { downloads: dto.downloads } : {}),
      ...(dto.customHtml !== undefined ? { customHtml: dto.customHtml } : {}),
      ...(dto.customCss !== undefined ? { customCss: dto.customCss } : {}),
      ...(dto.customHeaderHtml !== undefined ? { customHeaderHtml: dto.customHeaderHtml } : {}),
      ...(dto.customFooterHtml !== undefined ? { customFooterHtml: dto.customFooterHtml } : {}),
      ...(dto.activeCommunityThemeId !== undefined
        ? { activeCommunityThemeId: dto.activeCommunityThemeId }
        : {}),
      ...(dto.installedThemes !== undefined ? { installedThemes: dto.installedThemes } : {}),
    });

    await this.prisma.$transaction(async (tx) => {
      await tx.schoolModule.update({
        where: { schoolId_moduleKey: { schoolId: access.schoolId, moduleKey: 'blog' } },
        data: { config: merged },
      });
      if (dto.primaryColor !== undefined || dto.accentColor !== undefined) {
        await tx.school.update({
          where: { id: access.schoolId },
          data: {
            ...(dto.primaryColor !== undefined
              ? { primaryColor: dto.primaryColor.toLowerCase() }
              : {}),
            ...(dto.accentColor !== undefined
              ? { accentColor: dto.accentColor.toLowerCase() }
              : {}),
          },
        });
      }
      await this.audit.logAccess(tx, access, {
        action: 'blog.settings.update',
        entity: 'school_module',
        entityId: `${access.schoolId}:blog`,
        before,
        after: merged,
      });
    });

    const [majors, teachers, extracurriculars] = await Promise.all([
      this.listMajorOptions(access.schoolId),
      this.listTeacherOptions(access.schoolId),
      this.listExtracurricularOptions(access.schoolId),
    ]);
    return {
      schoolSlug: school?.slug ?? null,
      config: merged,
      majors,
      teachers,
      extracurriculars,
    };
  }
}
