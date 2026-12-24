import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { useUpdateWebsiteSettings } from '../hooks';
import { getInstitutionTerms, RECOMMENDED_LAYOUT } from '../site-terms';
import {
  type InstalledCommunityTheme,
  type InstitutionType,
  type MajorMediaItem,
  type WebsiteAchievementItem,
  type WebsiteConfig,
  type WebsiteCustomExtracurricular,
  type WebsiteDownloadItem,
  type WebsiteEventItem,
  type WebsiteExtracurricularExtra,
  type WebsiteGalleryAlbum,
  type WebsiteHighlightItem,
  type WebsiteLayoutPreset,
  type WebsiteNavItem,
  type WebsitePartnerItem,
  type WebsiteProgramItem,
  type WebsiteStaticPage,
  type WebsiteTeacherProfile,
} from '../types';
import { type SettingsFormValues, settingsSchema } from '../website-settings-schema';

export function useWebsiteSettingsForm({
  initialConfig,
  majors,
  initialTab = 'theme',
  websiteHref,
}: {
  initialConfig: WebsiteConfig;
  majors: { code: string; name: string }[];
  initialTab?: string;
  websiteHref?: string;
}) {
  const updateMut = useUpdateWebsiteSettings();
  const [tab, setTab] = useState(initialTab);
  const [layoutPreset, setLayoutPreset] = useState<WebsiteLayoutPreset>(
    initialConfig.layoutPreset ?? 'classic',
  );
  const [activeCommunityThemeId, setActiveCommunityThemeId] = useState<string | null>(
    initialConfig.activeCommunityThemeId ?? null,
  );
  const [installedThemes, setInstalledThemes] = useState<InstalledCommunityTheme[]>(
    () => initialConfig.installedThemes ?? [],
  );
  const [customHtml, setCustomHtml] = useState(initialConfig.customHtml ?? '');
  const [customCss, setCustomCss] = useState(initialConfig.customCss ?? '');
  const [customHeaderHtml, setCustomHeaderHtml] = useState(initialConfig.customHeaderHtml ?? '');
  const [customFooterHtml, setCustomFooterHtml] = useState(initialConfig.customFooterHtml ?? '');

  const selectBuiltinLayout = (preset: WebsiteLayoutPreset) => {
    setLayoutPreset(preset);
    setActiveCommunityThemeId(null);
    setCustomHtml('');
    setCustomCss('');
    setCustomHeaderHtml('');
    setCustomFooterHtml('');
  };

  const selectInstalledTheme = (theme: InstalledCommunityTheme) => {
    setLayoutPreset(theme.baseLayout);
    setActiveCommunityThemeId(theme.id);
    setCustomHtml(theme.customHtml ?? '');
    setCustomCss(theme.customCss ?? '');
    setCustomHeaderHtml(theme.customHeaderHtml ?? '');
    setCustomFooterHtml(theme.customFooterHtml ?? '');
  };
  const institutionType: InstitutionType = initialConfig.institutionType ?? 'smk';
  const terms = getInstitutionTerms(institutionType);
  const recommendedLayout = RECOMMENDED_LAYOUT[institutionType];
  const [highlights, setHighlights] = useState<WebsiteHighlightItem[]>(
    () => initialConfig.highlights ?? [],
  );
  const [heroImages, setHeroImages] = useState<string[]>(() => initialConfig.heroImages ?? []);
  const [programs, setPrograms] = useState<WebsiteProgramItem[]>(
    () => initialConfig.programs ?? [],
  );
  const [pages, setPages] = useState<WebsiteStaticPage[]>(() => initialConfig.pages ?? []);
  const [albums, setAlbums] = useState<WebsiteGalleryAlbum[]>(() => initialConfig.albums ?? []);
  const [navItems, setNavItems] = useState<WebsiteNavItem[]>(() => initialConfig.navItems ?? []);
  const [events, setEvents] = useState<WebsiteEventItem[]>(() => initialConfig.events ?? []);
  const [showTeachersPublic, setShowTeachersPublic] = useState<boolean>(
    () => initialConfig.showTeachersPublic ?? true,
  );
  const [teacherProfiles, setTeacherProfiles] = useState<Record<string, WebsiteTeacherProfile>>(
    () => initialConfig.teacherProfiles ?? {},
  );
  const [showExtracurricularsPublic, setShowExtracurricularsPublic] = useState<boolean>(
    () => initialConfig.showExtracurricularsPublic ?? true,
  );
  const [extracurricularExtras, setExtracurricularExtras] = useState<
    Record<string, WebsiteExtracurricularExtra>
  >(() => initialConfig.extracurricularExtras ?? {});
  const [customExtracurriculars, setCustomExtracurriculars] = useState<
    WebsiteCustomExtracurricular[]
  >(() => initialConfig.customExtracurriculars ?? []);
  const [achievements, setAchievements] = useState<WebsiteAchievementItem[]>(() => initialConfig.achievements ?? []);
  const [downloads, setDownloads] = useState<WebsiteDownloadItem[]>(() => initialConfig.downloads ?? []);
  const [partnersTitle, setPartnersTitle] = useState(initialConfig.partnersTitle ?? '');
  const [partners, setPartners] = useState<WebsitePartnerItem[]>(() => initialConfig.partners ?? []);
  const [programsTitle, setProgramsTitle] = useState(initialConfig.programsTitle ?? '');
  const programLabel =
    programsTitle.trim() ||
    (majors.length > 0
      ? terms.program
      : terms.level === 'paud'
        ? 'Program Kegiatan'
        : 'Program Unggulan');
  const [majorDrafts, setMajorDrafts] = useState<
    Record<string, { imageUrl: string; summary: string }>
  >(() => {
    const init: Record<string, { imageUrl: string; summary: string }> = {};
    for (const m of majors) {
      const cur = initialConfig.majorMedia?.[m.code];
      init[m.code] = {
        imageUrl: cur?.imageUrl ?? '',
        summary: cur?.summary ?? '',
      };
    }
    return init;
  });
  const [majorUrlError, setMajorUrlError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors, isDirty: formIsDirty },
  } = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      tagline: initialConfig.tagline,
      heroTitle: initialConfig.heroTitle,
      heroSubtitle: initialConfig.heroSubtitle,
      heroImageUrl: initialConfig.heroImageUrl ?? '',
      principalName: initialConfig.principalName,
      principalTitle: initialConfig.principalTitle,
      principalPhotoUrl: initialConfig.principalPhotoUrl ?? '',
      principalMessage: initialConfig.principalMessage,
      vision: initialConfig.vision,
      missionsText: initialConfig.missions.join('\n'),
      address: initialConfig.address,
      phone: initialConfig.phone,
      email: initialConfig.email,
      whatsappNumber: initialConfig.whatsappNumber ?? '',
      whatsappMessage: initialConfig.whatsappMessage ?? '',
      socialInstagram: initialConfig.socialInstagram ?? '',
      socialYoutube: initialConfig.socialYoutube ?? '',
      socialTiktok: initialConfig.socialTiktok ?? '',
      socialFacebook: initialConfig.socialFacebook ?? '',
      latitude: initialConfig.latitude?.toString() ?? '',
      longitude: initialConfig.longitude?.toString() ?? '',
      announcement: {
        enabled: initialConfig.announcement?.enabled ?? false,
        text: initialConfig.announcement?.text ?? '',
        linkLabel: initialConfig.announcement?.linkLabel ?? '',
        linkUrl: initialConfig.announcement?.linkUrl ?? '',
        expiresAt: initialConfig.announcement?.expiresAt ?? '',
      },
      popup: {
        enabled: initialConfig.popup?.enabled ?? false,
        title: initialConfig.popup?.title ?? '',
        imageUrl: initialConfig.popup?.imageUrl ?? '',
        linkLabel: initialConfig.popup?.linkLabel ?? '',
        linkUrl: initialConfig.popup?.linkUrl ?? '',
        startsAt: initialConfig.popup?.startsAt ?? '',
        endsAt: initialConfig.popup?.endsAt ?? '',
      },
    },
  });
  const latText = useWatch({ control, name: 'latitude' });
  const lngText = useWatch({ control, name: 'longitude' });
  const pickedPoint =
    latText !== '' &&
    lngText !== '' &&
    Number.isFinite(Number(latText)) &&
    Number.isFinite(Number(lngText))
      ? { latitude: Number(latText), longitude: Number(lngText) }
      : null;
  const updateMajorField = (code: string, field: 'imageUrl' | 'summary', value: string) => {
    setMajorUrlError(null);
    setMajorDrafts((prev) => ({
      ...prev,
      [code]: {
        imageUrl: prev[code]?.imageUrl ?? '',
        summary: prev[code]?.summary ?? '',
        [field]: value,
      },
    }));
  };
  const onSubmit = (values: SettingsFormValues) => {
    const isValidImageRef = (u: string) =>
      /^https?:\/\//i.test(u) ||
      /^\/api\/public\/blog\/media\/[0-9a-f-]{36}\/[0-9a-f-]{36}\.(webp|png|jpg)$/i.test(u);
    const majorMedia: Record<string, MajorMediaItem> = {};
    for (const m of majors) {
      const draft = majorDrafts[m.code];
      const url = (draft?.imageUrl ?? '').trim();
      const summary = (draft?.summary ?? '').trim();
      if (url && !isValidImageRef(url)) {
        setMajorUrlError(`URL gambar jurusan ${m.code} harus diawali http:// atau https://`);
        return;
      }
      if (url || summary) {
        majorMedia[m.code] = { imageUrl: url || null, summary };
      }
    }
    const cleanPrograms = programs
      .map((p) => ({
        title: p.title.trim(),
        description: p.description.trim(),
        imageUrl: (p.imageUrl ?? '').trim() || null,
      }))
      .filter((p) => p.title.length > 0);
    const badProgram = cleanPrograms.find((p) => p.imageUrl && !isValidImageRef(p.imageUrl));
    if (badProgram) {
      setMajorUrlError(
        `URL gambar program "${badProgram.title}" harus diawali http:// atau https://`,
      );
      return;
    }
    setMajorUrlError(null);

    const missions = values.missionsText
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length > 0)
      .slice(0, 15);

    updateMut.mutate(
      {
        layoutPreset,
        tagline: values.tagline,
        heroTitle: values.heroTitle,
        heroSubtitle: values.heroSubtitle,
        heroImageUrl: values.heroImageUrl || null,
        heroImages: heroImages.map((u) => u.trim()).filter(Boolean).slice(0, 5),
        principalName: values.principalName,
        principalTitle: values.principalTitle,
        principalPhotoUrl: values.principalPhotoUrl || null,
        principalMessage: values.principalMessage,
        vision: values.vision,
        missions,
        address: values.address,
        latitude: values.latitude === '' ? null : Number(Number(values.latitude).toFixed(6)),
        longitude: values.longitude === '' ? null : Number(Number(values.longitude).toFixed(6)),
        phone: values.phone,
        email: values.email,
        whatsappNumber: values.whatsappNumber,
        whatsappMessage: values.whatsappMessage,
        socialInstagram: values.socialInstagram,
        socialYoutube: values.socialYoutube,
        socialTiktok: values.socialTiktok,
        socialFacebook: values.socialFacebook,
        highlights: highlights
          .map((h) => ({ title: h.title.trim(), description: h.description.trim() }))
          .filter((h) => h.title.length > 0),
        announcement: {
          enabled: values.announcement.enabled,
          text: values.announcement.text.trim(),
          linkLabel: values.announcement.linkLabel.trim(),
          linkUrl: values.announcement.linkUrl.trim(),
          expiresAt: values.announcement.expiresAt.trim(),
        },
        popup: {
          enabled: values.popup.enabled,
          title: values.popup.title.trim(),
          imageUrl: values.popup.imageUrl.trim() || null,
          linkLabel: values.popup.linkLabel.trim(),
          linkUrl: values.popup.linkUrl.trim(),
          startsAt: values.popup.startsAt.trim(),
          endsAt: values.popup.endsAt.trim(),
        },
        majorMedia,
        programsTitle: programsTitle.trim(),
        programs: cleanPrograms,
        pages: pages
          .map((p) => ({
            slug: p.slug.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60),
            title: p.title.trim(),
            content: p.content,
            showInNav: p.showInNav,
          }))
          .filter((p) => p.slug.length > 0 && p.title.length > 0),
        albums: albums
          .map((a) => ({
            id: a.id.trim() || `album-${Date.now()}`,
            title: a.title.trim(),
            description: a.description.trim(),
            date: a.date.trim(),
            photos: a.photos.filter((ph) => ph.url.trim().length > 0).slice(0, 12),
          }))
          .filter((a) => a.title.length > 0),
        navItems: navItems
          .map((item) => ({
            id: item.id.trim() || `nav-${Date.now()}`,
            label: item.label.trim(),
            target: item.target.trim(),
            visible: item.visible,
            parentId: item.parentId?.trim() || null,
          }))
          .filter((item) => item.label.length > 0 && item.target.length > 0),
        events: events
          .map((ev) => ({ ...ev, id: ev.id.trim() || `ev-${Date.now()}`, title: ev.title.trim(), startDate: ev.startDate.trim(), endDate: ev.endDate.trim(), time: ev.time.trim(), location: ev.location.trim(), description: ev.description.trim() }))
          .filter((ev) => ev.title.length > 0 && ev.startDate.length > 0),
        showTeachersPublic,
        teacherProfiles,
        showExtracurricularsPublic,
        extracurricularExtras,
        customExtracurriculars: customExtracurriculars
          .map((ex) => ({ ...ex, id: ex.id.trim() || `ex-${Date.now()}`, name: ex.name.trim(), coachName: ex.coachName.trim(), schedule: ex.schedule.trim(), description: ex.description.trim(), photoUrl: ex.photoUrl?.trim() || null }))
          .filter((ex) => ex.name.length > 0),
        achievements: achievements
          .map((ac) => ({ ...ac, id: ac.id.trim() || `ac-${Date.now()}`, title: ac.title.trim(), studentOrTeam: ac.studentOrTeam.trim(), year: ac.year.trim(), category: ac.category.trim(), description: ac.description.trim(), photoUrl: ac.photoUrl?.trim() || null }))
          .filter((ac) => ac.title.length > 0),
        downloads: downloads
          .map((dl) => ({ ...dl, id: dl.id.trim() || `dl-${Date.now()}`, title: dl.title.trim(), category: dl.category.trim(), url: dl.url.trim(), description: dl.description.trim(), publishedDate: dl.publishedDate.trim() }))
          .filter((dl) => dl.title.length > 0 && dl.url.length > 0),
        partnersTitle: partnersTitle.trim(),
        partners: partners
          .map((p) => ({ id: p.id.trim() || `pt-${Date.now()}`, name: p.name.trim(), logoUrl: p.logoUrl?.trim() || null, category: p.category.trim(), websiteUrl: p.websiteUrl.trim() }))
          .filter((p) => p.name.length > 0),
        customHtml,
        customCss,
        customHeaderHtml,
        customFooterHtml,
        activeCommunityThemeId,
        installedThemes,
      },
      {
        onSuccess: () =>
          toast.success('Pengaturan website sekolah berhasil disimpan', {
            action: websiteHref
              ? {
                  label: 'Lihat Website',
                  onClick: () => window.open(websiteHref, '_blank', 'noopener,noreferrer'),
                }
              : undefined,
          }),
      },
    );
  };

  const hasUnsavedChanges =
    formIsDirty ||
    layoutPreset !== (initialConfig.layoutPreset ?? 'classic') ||
    activeCommunityThemeId !== (initialConfig.activeCommunityThemeId ?? null) ||
    programsTitle !== (initialConfig.programsTitle ?? '') ||
    customHtml !== (initialConfig.customHtml ?? '') ||
    customCss !== (initialConfig.customCss ?? '') ||
    customHeaderHtml !== (initialConfig.customHeaderHtml ?? '') ||
    customFooterHtml !== (initialConfig.customFooterHtml ?? '') ||
    JSON.stringify(highlights) !== JSON.stringify(initialConfig.highlights ?? []) ||
    JSON.stringify(heroImages) !== JSON.stringify(initialConfig.heroImages ?? []) ||
    JSON.stringify(programs) !== JSON.stringify(initialConfig.programs ?? []) ||
    JSON.stringify(pages) !== JSON.stringify(initialConfig.pages ?? []) ||
    JSON.stringify(albums) !== JSON.stringify(initialConfig.albums ?? []) ||
    JSON.stringify(navItems) !== JSON.stringify(initialConfig.navItems ?? []) ||
    JSON.stringify(events) !== JSON.stringify(initialConfig.events ?? []) ||
    showTeachersPublic !== (initialConfig.showTeachersPublic ?? true) ||
    JSON.stringify(teacherProfiles) !== JSON.stringify(initialConfig.teacherProfiles ?? {}) ||
    showExtracurricularsPublic !== (initialConfig.showExtracurricularsPublic ?? true) ||
    JSON.stringify(extracurricularExtras) !==
      JSON.stringify(initialConfig.extracurricularExtras ?? {}) ||
    JSON.stringify(customExtracurriculars) !==
      JSON.stringify(initialConfig.customExtracurriculars ?? []) ||
    JSON.stringify(achievements) !== JSON.stringify(initialConfig.achievements ?? []) ||
    JSON.stringify(downloads) !== JSON.stringify(initialConfig.downloads ?? []) ||
    partnersTitle !== (initialConfig.partnersTitle ?? '') ||
    JSON.stringify(partners) !== JSON.stringify(initialConfig.partners ?? []) ||
    JSON.stringify(installedThemes) !== JSON.stringify(initialConfig.installedThemes ?? []) ||
    majors.some((m) => {
      const cur = initialConfig.majorMedia?.[m.code];
      const draft = majorDrafts[m.code];
      return (
        (draft?.imageUrl ?? '') !== (cur?.imageUrl ?? '') ||
        (draft?.summary ?? '') !== (cur?.summary ?? '')
      );
    });

  const savePatch = async (
    patch: Partial<WebsiteConfig> & { primaryColor?: string; accentColor?: string },
    successMessage?: string,
  ) => {
    try {
      await updateMut.mutateAsync(patch);
      if (successMessage) {
        toast.success(successMessage);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal menyimpan perubahan.');
      throw err;
    }
  };

  return {
    updateMut,
    savePatch,
    hasUnsavedChanges,
    tab,
    setTab,
    layoutPreset,
    setLayoutPreset,
    activeCommunityThemeId,
    setActiveCommunityThemeId,
    installedThemes,
    setInstalledThemes,
    customHtml,
    setCustomHtml,
    customCss,
    setCustomCss,
    customHeaderHtml,
    setCustomHeaderHtml,
    customFooterHtml,
    setCustomFooterHtml,
    selectBuiltinLayout,
    selectInstalledTheme,
    institutionType,
    terms,
    recommendedLayout,
    highlights,
    setHighlights,
    heroImages,
    setHeroImages,
    programs,
    setPrograms,
    pages,
    setPages,
    albums,
    setAlbums,
    navItems,
    setNavItems,
    events,
    setEvents,
    showTeachersPublic,
    setShowTeachersPublic,
    teacherProfiles,
    setTeacherProfiles,
    showExtracurricularsPublic,
    setShowExtracurricularsPublic,
    extracurricularExtras,
    setExtracurricularExtras,
    customExtracurriculars,
    setCustomExtracurriculars,
    achievements,
    setAchievements,
    downloads,
    setDownloads,
    partnersTitle,
    setPartnersTitle,
    partners,
    setPartners,
    programsTitle,
    setProgramsTitle,
    programLabel,
    majorDrafts,
    setMajorDrafts,
    majorUrlError,
    setMajorUrlError,
    register,
    handleSubmit,
    setValue,
    control,
    errors,
    latText,
    lngText,
    pickedPoint,
    updateMajorField,
    onSubmit,
  };
}

export type WebsiteSettingsFormState = ReturnType<typeof useWebsiteSettingsForm>;
