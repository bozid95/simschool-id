import type { CbtFolder, CbtFolderScope } from '../types';

export type FolderSelection =
  | 'HOME'
  | 'ALL'
  | 'UNFILED'
  | 'ROOT_PRIVATE'
  | 'ROOT_SHARED'
  | { folderId: string };

export function isSameSelection(a: FolderSelection, b: FolderSelection): boolean {
  if (typeof a === 'string' && typeof b === 'string') return a === b;
  if (typeof a === 'object' && typeof b === 'object') return a.folderId === b.folderId;
  return false;
}

export function selectionToParam(sel: FolderSelection): string | null {
  if (sel === 'HOME') return null;
  if (sel === 'ALL') return 'ALL';
  if (sel === 'UNFILED') return 'UNFILED';
  if (sel === 'ROOT_PRIVATE') return 'PRIVATE';
  if (sel === 'ROOT_SHARED') return 'SHARED';
  return sel.folderId;
}

export function paramToSelection(raw: string | null, folders: CbtFolder[]): FolderSelection {
  if (!raw || raw === 'HOME') return 'HOME';
  if (raw === 'ALL') return 'ALL';
  if (raw === 'UNFILED') return 'UNFILED';
  if (raw === 'PRIVATE') return 'ROOT_PRIVATE';
  if (raw === 'SHARED') return 'ROOT_SHARED';
  if (folders.length === 0 || folders.some((f) => f.id === raw)) return { folderId: raw };
  return 'HOME';
}

export function getFolderBreadcrumb(folderId: string, folders: CbtFolder[]): CbtFolder[] {
  const byId = new Map(folders.map((f) => [f.id, f]));
  const chain: CbtFolder[] = [];
  const seen = new Set<string>();
  let cur = byId.get(folderId);
  while (cur && !seen.has(cur.id)) {
    seen.add(cur.id);
    chain.unshift(cur);
    cur = cur.parentId ? byId.get(cur.parentId) : undefined;
  }
  return chain;
}

export function getDescendantIds(folderId: string, folders: CbtFolder[]): Set<string> {
  const byParent = new Map<string, string[]>();
  for (const f of folders) {
    if (!f.parentId) continue;
    const list = byParent.get(f.parentId) ?? [];
    list.push(f.id);
    byParent.set(f.parentId, list);
  }
  const result = new Set<string>([folderId]);
  const stack = [folderId];
  while (stack.length > 0) {
    const id = stack.pop()!;
    for (const childId of byParent.get(id) ?? []) {
      if (!result.has(childId)) {
        result.add(childId);
        stack.push(childId);
      }
    }
  }
  return result;
}

export type IndentedFolder = {
  folder: CbtFolder;
  depth: number;
  label: string;
};

export function buildIndentedFolders(
  folders: CbtFolder[],
  scope?: CbtFolderScope,
): IndentedFolder[] {
  const scoped = scope ? folders.filter((f) => f.scope === scope) : folders;
  const ids = new Set(scoped.map((f) => f.id));
  const childrenMap = new Map<string | null, CbtFolder[]>();

  for (const f of scoped) {
    const key = f.parentId && ids.has(f.parentId) ? f.parentId : null;
    const list = childrenMap.get(key) ?? [];
    list.push(f);
    childrenMap.set(key, list);
  }

  for (const list of childrenMap.values()) {
    list.sort((a, b) => a.name.localeCompare(b.name));
  }

  const out: IndentedFolder[] = [];
  const visit = (parentId: string | null, depth: number) => {
    for (const f of childrenMap.get(parentId) ?? []) {
      const prefix = depth > 0 ? `${'\u00A0\u00A0'.repeat(depth)}└ ` : '';
      out.push({ folder: f, depth, label: `${prefix}${f.name}` });
      visit(f.id, depth + 1);
    }
  };
  visit(null, 0);
  return out;
}
