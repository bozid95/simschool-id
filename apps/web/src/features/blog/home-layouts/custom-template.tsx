import { useMemo } from 'react';

import { siteBase } from '@/lib/site-host';

import { renderSanitizedCustomBlock } from './custom-template-utils';
import {
  blogHref,
  formatDate,
  formatNumber,
  hasPrincipal,
  hasVisionMission,
  postHref,
  ppdbHref,
  type HomeLayoutProps,
} from './utils';

export function CustomTemplateHomeLayout({ data, heroTitle, terms }: HomeLayoutProps) {
  const { school, website, stats, majors, pinnedPosts, latestPosts, categories } = data;

  const safeHtml = useMemo(() => {
    const base = siteBase(school.slug);
    const todayYmd = new Date().toLocaleDateString('sv-SE');

    const allEvents = website.events ?? [];
    const upcomingEvents = allEvents
      .filter((e) => (e.endDate || e.startDate) >= todayYmd)
      .sort((a, b) => a.startDate.localeCompare(b.startDate));
    const events = (
      upcomingEvents.length > 0
        ? upcomingEvents
        : [...allEvents].sort((a, b) => b.startDate.localeCompare(a.startDate))
    )
      .slice(0, 6)
      .map((e) => ({
        title: e.title,
        startDate: e.startDate,
        endDate: e.endDate,
        time: e.time,
        location: e.location,
        category: e.category,
        description: e.description,
      }));

    const achievements = (website.achievements ?? []).slice(0, 6).map((a) => ({
      title: a.title,
      studentOrTeam: a.studentOrTeam,
      level: a.level,
      year: a.year,
      category: a.category,
      description: a.description,
      photoUrl: a.photoUrl ?? '',
    }));

    const extracurriculars =
      website.showExtracurricularsPublic !== false
        ? (data.publicExtracurriculars ?? []).map((e) => ({
            name: e.name,
            coachName: e.coachName,
            schedule: e.schedule,
            isMandatory: e.isMandatory,
            description: e.description,
            photoUrl: e.photoUrl ?? '',
          }))
        : [];

    const teachers =
      website.showTeachersPublic !== false
        ? (data.publicTeachers ?? []).map((t) => ({
            name: t.name,
            roleTitle: t.roleTitle,
            photoUrl: t.photoUrl ?? '',
          }))
        : [];

    const albums = (website.albums ?? []).map((a) => ({
      title: a.title,
      date: a.date,
      description: a.description,
      coverUrl: a.photos?.[0]?.url ?? '',
      photoCount: a.photos?.length ?? 0,
    }));

    const downloads = (website.downloads ?? []).map((d) => ({
      title: d.title,
      category: d.category,
      url: d.url,
      description: d.description,
      publishedDate: d.publishedDate,
    }));

    const ann = website.announcement;
    const annText = ann?.text?.trim() ?? '';
    const annExpiresAt = ann?.expiresAt?.trim() ?? '';
    const hasAnnouncement =
      !!ann?.enabled && annText.length > 0 && (!annExpiresAt || annExpiresAt >= todayYmd);
    const announcement = hasAnnouncement
      ? {
          text: annText,
          linkLabel: ann?.linkLabel?.trim() || '',
          linkUrl: ann?.linkUrl?.trim() || '',
        }
      : { text: '', linkLabel: '', linkUrl: '' };

    const ctx: Record<string, unknown> = {
      heroTitle,
      school: {
        name: school.name,
        slug: school.slug,
        logoUrl: school.logoUrl ?? '',
        primaryColor: school.primaryColor ?? '#172554',
        accentColor: school.accentColor ?? '#d97706',
      },
      website: {
        tagline: website.tagline,
        heroSubtitle: website.heroSubtitle,
        heroImageUrl: website.heroImageUrl ?? '',
        principalName: website.principalName,
        principalTitle: website.principalTitle,
        principalPhotoUrl: website.principalPhotoUrl ?? '',
        principalMessage: website.principalMessage,
        vision: website.vision,
        address: website.address,
        phone: website.phone,
        email: website.email,
        socialInstagram: website.socialInstagram ?? '',
        socialYoutube: website.socialYoutube ?? '',
        socialTiktok: website.socialTiktok ?? '',
        socialFacebook: website.socialFacebook ?? '',
        whatsappNumber: website.whatsappNumber ?? '',
        programsTitle: website.programsTitle || terms.program,
      },
      stats: {
        activeStudents: formatNumber(stats.activeStudents),
        classrooms: formatNumber(stats.classrooms),
        majors: formatNumber(stats.majors),
        publishedPosts: formatNumber(stats.publishedPosts),
        activeAcademicYear: stats.activeAcademicYear ?? '',
      },
      terms: {
        unit: terms.unit,
        program: terms.program,
        student: terms.student,
        classGroup: terms.classGroup,
      },
      ppdbOpen: !!data.ppdbOpen,
      hasPrincipal: hasPrincipal(data),
      hasVisionMission: hasVisionMission(data),
      hasEvents: events.length > 0,
      hasAchievements: achievements.length > 0,
      hasExtracurriculars: extracurriculars.length > 0,
      hasTeachers: teachers.length > 0,
      hasAlbums: albums.length > 0,
      hasDownloads: downloads.length > 0,
      hasAnnouncement,
      announcement,
      ppdbUrl: ppdbHref(school.slug),
      blogUrl: blogHref(school.slug),
      agendaUrl: `${base}/agenda`,
      teachersUrl: `${base}/guru`,
      extracurricularsUrl: `${base}/ekskul`,
      achievementsUrl: `${base}/prestasi`,
      downloadsUrl: `${base}/unduhan`,
      galleryUrl: `${base}/galeri`,
      majors: majors.map((m) => ({
        code: m.code,
        name: m.name,
        summary: m.summary,
        imageUrl: m.imageUrl ?? '',
      })),
      highlights: website.highlights ?? [],
      missions: (website.missions ?? []).map((text, idx) => ({ text, index: idx + 1 })),
      events,
      achievements,
      extracurriculars,
      teachers,
      albums,
      downloads,
      pinnedPosts: pinnedPosts.map((p) => ({
        title: p.title,
        excerpt: p.excerpt ?? '',
        coverImageUrl: p.coverImageUrl ?? '',
        url: postHref(school.slug, p.slug),
        publishedDate: formatDate(p.publishedAt),
        categoryName: p.category?.name ?? '',
        authorName: p.author.name,
      })),
      latestPosts: latestPosts.map((p) => ({
        title: p.title,
        excerpt: p.excerpt ?? '',
        coverImageUrl: p.coverImageUrl ?? '',
        url: postHref(school.slug, p.slug),
        publishedDate: formatDate(p.publishedAt),
        categoryName: p.category?.name ?? '',
        authorName: p.author.name,
      })),
      categories: categories.map((c) => ({
        name: c.name,
        slug: c.slug,
        url: blogHref(school.slug, c.slug),
      })),
    };

    return renderSanitizedCustomBlock(website.customHtml ?? '', ctx);
  }, [
    categories,
    data,
    heroTitle,
    latestPosts,
    majors,
    pinnedPosts,
    school,
    stats,
    terms,
    website,
  ]);

  return (
    <div className="simschool-custom-theme">
      <div dangerouslySetInnerHTML={{ __html: safeHtml }} />
    </div>
  );
}
