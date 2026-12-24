import type { WebsiteNavItem } from '../types';

export const BUILTIN_NAV_TARGETS = [
  { value: 'group', label: 'Grup Dropdown (tanpa tautan)' },
  { value: 'home', label: 'Beranda' },
  { value: 'sambutan', label: 'Sambutan' },
  { value: 'visi-misi', label: 'Visi & Misi' },
  { value: 'program', label: 'Program / Jurusan' },
  { value: 'blog', label: 'Berita' },
  { value: 'agenda', label: 'Agenda Kegiatan' },
  { value: 'guru', label: 'Direktori PTK' },
  { value: 'ekskul', label: 'Ekstrakurikuler' },
  { value: 'prestasi', label: 'Prestasi' },
  { value: 'galeri', label: 'Galeri' },
  { value: 'unduhan', label: 'Dokumen Unduhan' },
  { value: 'ppdb', label: 'SPMB / Pendaftaran' },
] as const;

export const BUILTIN_NAV_SET = new Set<string>(BUILTIN_NAV_TARGETS.map((t) => t.value));

export function isExternalNavTarget(target: string): boolean {
  return /^https?:\/\//i.test(target);
}

/** Pastikan setiap submenu selalu menempel tepat setelah parent-nya (maks. 2 level). */
export function normalizeNavHierarchy(items: WebsiteNavItem[]): WebsiteNavItem[] {
  const roots = items.filter((i) => !i.parentId);
  const rootIds = new Set(roots.map((r) => r.id));
  const childrenByParent = new Map<string, WebsiteNavItem[]>();
  const orphans: WebsiteNavItem[] = [];

  for (const item of items) {
    if (!item.parentId) continue;
    if (rootIds.has(item.parentId)) {
      const list = childrenByParent.get(item.parentId) ?? [];
      list.push(item);
      childrenByParent.set(item.parentId, list);
    } else {
      orphans.push({ ...item, parentId: null });
    }
  }

  const out: WebsiteNavItem[] = [];
  for (const root of roots) {
    out.push({ ...root, parentId: null });
    for (const child of childrenByParent.get(root.id) ?? []) {
      out.push(child);
    }
  }
  for (const orphan of orphans) {
    out.push(orphan);
  }
  return out;
}

export function getNavBlockRange(list: WebsiteNavItem[], idx: number): [number, number] {
  const item = list[idx];
  if (!item || item.parentId) return [idx, idx + 1];
  let end = idx + 1;
  while (end < list.length && list[end].parentId === item.id) {
    end += 1;
  }
  return [idx, end];
}

export function dropNavItem(
  prev: WebsiteNavItem[],
  fromIdx: number,
  toIdx: number,
  asChild: boolean,
): WebsiteNavItem[] {
  if (fromIdx === toIdx) return prev;
  const dragged = prev[fromIdx];
  const target = prev[toIdx];
  if (!dragged || !target) return prev;

  const [start, end] = getNavBlockRange(prev, fromIdx);
  if (toIdx >= start && toIdx < end) return prev;

  const block = prev.slice(start, end);
  const draggedHasKids = block.length > 1;
  const rest = [...prev.slice(0, start), ...prev.slice(end)];

  const newToIdx = rest.findIndex((x) => x.id === target.id);
  if (newToIdx === -1) return prev;

  if (asChild && !draggedHasKids) {
    const parentId = target.parentId ?? target.id;
    rest.splice(newToIdx + 1, 0, { ...dragged, parentId });
    return normalizeNavHierarchy(rest);
  }

  if (draggedHasKids) {
    let insertAt = fromIdx < toIdx ? newToIdx + 1 : newToIdx;
    if (fromIdx < toIdx) {
      const targetParent = target.parentId ?? target.id;
      while (insertAt < rest.length && rest[insertAt].parentId === targetParent) {
        insertAt += 1;
      }
    }
    rest.splice(insertAt, 0, ...block);
    return normalizeNavHierarchy(rest);
  }

  const insertAt = fromIdx < toIdx ? newToIdx + 1 : newToIdx;
  rest.splice(insertAt, 0, { ...dragged, parentId: null });
  return normalizeNavHierarchy(rest);
}

export function moveNavUp(prev: WebsiteNavItem[], idx: number): WebsiteNavItem[] {
  const item = prev[idx];
  if (!item || idx === 0) return prev;
  if (item.parentId) {
    if (prev[idx - 1].parentId !== item.parentId) return prev;
    const next = [...prev];
    [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
    return next;
  }
  let prevRoot = idx - 1;
  while (prevRoot > 0 && prev[prevRoot].parentId) prevRoot -= 1;
  const [start, end] = getNavBlockRange(prev, idx);
  const block = prev.slice(start, end);
  const rest = [...prev.slice(0, start), ...prev.slice(end)];
  rest.splice(prevRoot, 0, ...block);
  return normalizeNavHierarchy(rest);
}

export function moveNavDown(prev: WebsiteNavItem[], idx: number): WebsiteNavItem[] {
  const item = prev[idx];
  if (!item || idx >= prev.length - 1) return prev;
  if (item.parentId) {
    const nextItem = prev[idx + 1];
    if (!nextItem || nextItem.parentId !== item.parentId) return prev;
    const next = [...prev];
    [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
    return next;
  }
  const [start, end] = getNavBlockRange(prev, idx);
  if (end >= prev.length) return prev;
  const [, nextEnd] = getNavBlockRange(prev, end);
  return [
    ...prev.slice(0, start),
    ...prev.slice(end, nextEnd),
    ...prev.slice(start, end),
    ...prev.slice(nextEnd),
  ];
}

export function indentNavItem(prev: WebsiteNavItem[], idx: number): WebsiteNavItem[] {
  const item = prev[idx];
  if (!item || item.parentId || idx === 0) return prev;
  if (prev.some((x) => x.parentId === item.id)) return prev;
  let parentIdx = idx - 1;
  while (parentIdx >= 0 && prev[parentIdx].parentId) parentIdx -= 1;
  if (parentIdx < 0) return prev;
  const parentId = prev[parentIdx].id;
  return normalizeNavHierarchy(prev.map((x, i) => (i === idx ? { ...x, parentId } : x)));
}

export function outdentNavItem(prev: WebsiteNavItem[], idx: number): WebsiteNavItem[] {
  const item = prev[idx];
  if (!item?.parentId) return prev;
  return normalizeNavHierarchy(prev.map((x, i) => (i === idx ? { ...x, parentId: null } : x)));
}
