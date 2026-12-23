import {
  ArrowDown,
  ArrowUp,
  CornerDownRight,
  CornerUpLeft,
  Eye,
  EyeOff,
  FolderPlus,
  GripVertical,
  Menu,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { TabsContent } from '@/components/ui/tabs';

import type { WebsiteNavItem } from '../types';
import type { WebsiteSettingsFormState } from './use-website-settings-form';
import {
  BUILTIN_NAV_SET,
  BUILTIN_NAV_TARGETS,
  dropNavItem,
  indentNavItem,
  isExternalNavTarget,
  moveNavDown,
  moveNavUp,
  normalizeNavHierarchy,
  outdentNavItem,
} from './website-menu-helpers';

export function MenuTab({
  settings,
  canManage,
}: {
  settings: WebsiteSettingsFormState;
  canManage: boolean;
}) {
  const { navItems, setNavItems, pages, programLabel } = settings;
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [overIdx, setOverIdx] = useState<number | null>(null);
  const [dropAsChild, setDropAsChild] = useState(false);
  const [recentId, setRecentId] = useState<string | null>(null);

  const hasChildren = (id: string) => navItems.some((i) => i.parentId === id);

  const buildDefaults = (): WebsiteNavItem[] => [
    { id: 'home', label: 'Beranda', target: 'home', visible: true, parentId: null },
    { id: 'profil', label: 'Profil', target: 'group', visible: true, parentId: null },
    { id: 'sambutan', label: 'Sambutan', target: 'sambutan', visible: true, parentId: 'profil' },
    {
      id: 'visi-misi',
      label: 'Visi & Misi',
      target: 'visi-misi',
      visible: true,
      parentId: 'profil',
    },
    { id: 'program', label: programLabel, target: 'program', visible: true, parentId: null },
    { id: 'blog', label: 'Berita', target: 'blog', visible: true, parentId: null },
    { id: 'galeri', label: 'Galeri', target: 'galeri', visible: true, parentId: null },
    ...pages
      .filter((p) => p.slug.trim() && p.title.trim())
      .slice(0, 4)
      .map((p) => ({
        id: `page-${p.slug}`,
        label: p.title.slice(0, 40),
        target: `page:${p.slug}`,
        visible: p.showInNav,
        parentId: null,
      })),
    { id: 'ppdb', label: 'SPMB', target: 'ppdb', visible: true, parentId: null },
  ];

  const handleDropItem = (fromIdx: number, toIdx: number, asChild: boolean) => {
    setNavItems((prev) => dropNavItem(prev, fromIdx, toIdx, asChild));
  };

  const moveUp = (idx: number) => setNavItems((prev) => moveNavUp(prev, idx));
  const moveDown = (idx: number) => setNavItems((prev) => moveNavDown(prev, idx));
  const indentItem = (idx: number) => setNavItems((prev) => indentNavItem(prev, idx));
  const outdentItem = (idx: number) => setNavItems((prev) => outdentNavItem(prev, idx));

  const updateItem = (idx: number, patch: Partial<WebsiteNavItem>) => {
    setNavItems((prev) => prev.map((item, i) => (i === idx ? { ...item, ...patch } : item)));
  };

  const addItem = (asGroup = false) => {
    if (navItems.length >= 20) return;
    const id = `nav-${Date.now()}`;
    const created: WebsiteNavItem = {
      id,
      label: asGroup ? 'Grup Menu' : 'Menu Baru',
      target: asGroup ? 'group' : 'https://',
      visible: true,
      parentId: null,
    };
    setNavItems((prev) => [created, ...prev]);
    setRecentId(id);
    window.setTimeout(() => {
      setRecentId((cur) => (cur === id ? null : cur));
    }, 1800);
  };

  const removeItem = (idx: number) => {
    setNavItems((prev) => {
      const target = prev[idx];
      if (!target) return prev;
      const next = prev
        .filter((_, i) => i !== idx)
        .map((x) => (x.parentId === target.id ? { ...x, parentId: null } : x));
      return normalizeNavHierarchy(next);
    });
  };

  const pageOptions = pages
    .filter((p) => p.slug.trim() && p.title.trim())
    .map((p) => ({ value: `page:${p.slug}`, label: `Halaman: ${p.title}` }));

  const draggedItem = dragIdx !== null ? navItems[dragIdx] : null;
  const draggedHasKids = draggedItem ? !draggedItem.parentId && hasChildren(draggedItem.id) : false;

  return (
    <TabsContent value="menu" forceMount className="mt-4 data-[state=inactive]:hidden">
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle>Pengaturan Menu Navigasi</CardTitle>
            <CardDescription>
              Tarik (drag &amp; drop) ke atas/bawah untuk mengubah urutan. Geser sedikit ke{' '}
              <strong>kanan</strong> di atas menu lain untuk menjadikannya <strong>Submenu</strong>,
              atau geser ke <strong>kiri</strong> untuk mengembalikan ke <strong>Menu Utama</strong>
              .
            </CardDescription>
          </div>
          {canManage && (
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setNavItems(buildDefaults())}
              >
                <RotateCcw className="size-3.5" aria-hidden="true" />
                {navItems.length === 0 ? 'Muat Menu Bawaan' : 'Reset ke Bawaan'}
              </Button>
              {navItems.length < 20 && (
                <>
                  <Button type="button" size="sm" variant="outline" onClick={() => addItem(true)}>
                    <FolderPlus className="size-3.5" aria-hidden="true" />
                    Tambah Grup
                  </Button>
                  <Button type="button" size="sm" variant="outline" onClick={() => addItem(false)}>
                    <Plus className="size-3.5" aria-hidden="true" />
                    Tambah Menu
                  </Button>
                </>
              )}
            </div>
          )}
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {navItems.length === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed px-4 py-10 text-center text-sm text-muted-foreground">
              <Menu className="size-8 opacity-40" aria-hidden="true" />
              <p>
                Saat ini website memakai susunan menu otomatis bawaan. Klik tombol di bawah untuk
                mengatur urutan dan membuat dropdown submenu bertingkat dengan drag &amp; drop.
              </p>
              {canManage && (
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  className="mt-1"
                  onClick={() => setNavItems(buildDefaults())}
                >
                  Atur Menu &amp; Submenu Sekarang
                </Button>
              )}
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {navItems.map((item, idx) => {
                const isChild = Boolean(item.parentId);
                const itemHasKids = !isChild && hasChildren(item.id);
                const canIndent = !isChild && !itemHasKids && idx > 0;
                const isExt = isExternalNavTarget(item.target);
                const selectVal = isExt
                  ? '__external__'
                  : BUILTIN_NAV_SET.has(item.target) ||
                      pageOptions.some((o) => o.value === item.target)
                    ? item.target
                    : '__external__';
                const isTarget = overIdx === idx && dragIdx !== null && dragIdx !== idx;
                const parentLabel = item.parentId
                  ? (navItems.find((x) => x.id === item.parentId)?.label ?? item.label)
                  : item.label;

                return (
                  <div key={item.id} className="flex flex-col gap-1">
                    <div
                      draggable={canManage}
                      onDragStart={(e) => {
                        e.dataTransfer.effectAllowed = 'move';
                        setDragIdx(idx);
                      }}
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.dataTransfer.dropEffect = 'move';
                        const rect = e.currentTarget.getBoundingClientRect();
                        const wantChild = !draggedHasKids && e.clientX - rect.left > 48;
                        if (overIdx !== idx) setOverIdx(idx);
                        if (dropAsChild !== wantChild) setDropAsChild(wantChild);
                      }}
                      onDragLeave={() => {
                        if (overIdx === idx) {
                          setOverIdx(null);
                          setDropAsChild(false);
                        }
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        if (dragIdx !== null && dragIdx !== idx) {
                          handleDropItem(dragIdx, idx, dropAsChild);
                        }
                        setDragIdx(null);
                        setOverIdx(null);
                        setDropAsChild(false);
                      }}
                      onDragEnd={() => {
                        setDragIdx(null);
                        setOverIdx(null);
                        setDropAsChild(false);
                      }}
                      className={`flex flex-col gap-3 rounded-lg border bg-card p-3 transition-all duration-300 md:flex-row md:items-center ${
                        isChild ? 'ml-6 border-l-2 border-l-primary/50 sm:ml-10' : ''
                      } ${recentId === item.id ? 'animate-in fade-in slide-in-from-top-2 border-primary bg-primary/5 ring-2 ring-primary/30' : ''} ${
                        dragIdx === idx ? 'opacity-45' : ''
                      } ${
                        isTarget
                          ? dropAsChild
                            ? 'border-primary bg-primary/5 ring-2 ring-primary/35'
                            : 'border-primary ring-2 ring-primary/25'
                          : ''
                      } ${!item.visible ? 'bg-muted/30 opacity-70' : ''}`}
                    >
                      <div className="flex items-center gap-1.5">
                        {canManage && (
                          <span
                            className="inline-flex cursor-grab items-center text-muted-foreground active:cursor-grabbing"
                            title="Tarik untuk mengubah urutan; geser ke kanan untuk jadikan submenu"
                          >
                            <GripVertical className="size-4" aria-hidden="true" />
                          </span>
                        )}
                        {isChild ? (
                          <CornerDownRight
                            className="size-3.5 text-primary/70"
                            aria-hidden="true"
                          />
                        ) : (
                          <span className="w-5 text-center text-xs font-semibold text-muted-foreground">
                            {navItems.slice(0, idx + 1).filter((x) => !x.parentId).length}
                          </span>
                        )}
                      </div>

                      <div className="grid flex-1 grid-cols-1 gap-2.5 sm:grid-cols-12">
                        <div className="flex flex-col gap-1 sm:col-span-4">
                          <Label className="text-[11px] text-muted-foreground">
                            {isChild ? 'Label Submenu' : 'Label Menu Utama'}
                          </Label>
                          <Input
                            className="h-8 text-sm"
                            autoFocus={recentId === item.id}
                            value={item.label}
                            maxLength={40}
                            disabled={!canManage}
                            placeholder={isChild ? 'Nama submenu' : 'Nama menu'}
                            onChange={(e) => updateItem(idx, { label: e.target.value })}
                          />
                        </div>

                        <div
                          className={`flex flex-col gap-1 ${selectVal === '__external__' ? 'sm:col-span-4' : 'sm:col-span-8'}`}
                        >
                          <Label className="text-[11px] text-muted-foreground">Tujuan</Label>
                          <select
                            aria-label={`Tujuan menu ${item.label}`}
                            disabled={!canManage}
                            value={selectVal}
                            onChange={(e) => {
                              const val = e.target.value;
                              if (val === '__external__') {
                                updateItem(idx, { target: isExt ? item.target : 'https://' });
                              } else {
                                updateItem(idx, { target: val });
                              }
                            }}
                            className="h-8 w-full rounded-md border border-input bg-background px-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
                          >
                            <optgroup label="Halaman Bawaan">
                              {BUILTIN_NAV_TARGETS.filter(
                                (t) => !(isChild && t.value === 'group'),
                              ).map((t) => (
                                <option key={t.value} value={t.value}>
                                  {t.value === 'program' ? programLabel : t.label}
                                </option>
                              ))}
                            </optgroup>
                            {pageOptions.length > 0 && (
                              <optgroup label="Halaman Statis">
                                {pageOptions.map((o) => (
                                  <option key={o.value} value={o.value}>
                                    {o.label}
                                  </option>
                                ))}
                              </optgroup>
                            )}
                            <optgroup label="Lainnya">
                              <option value="__external__">Tautan Eksternal (URL)</option>
                            </optgroup>
                          </select>
                        </div>

                        {selectVal === '__external__' && (
                          <div className="flex flex-col gap-1 sm:col-span-4">
                            <Label className="text-[11px] text-muted-foreground">
                              URL Eksternal
                            </Label>
                            <Input
                              className="h-8 text-sm"
                              value={item.target}
                              maxLength={300}
                              disabled={!canManage}
                              placeholder="https://..."
                              onChange={(e) => updateItem(idx, { target: e.target.value })}
                            />
                          </div>
                        )}
                      </div>

                      {canManage && (
                        <div className="flex items-center justify-end gap-0.5 md:pt-4">
                          {isChild ? (
                            <Button
                              type="button"
                              size="icon"
                              variant="ghost"
                              className="size-8"
                              title="Naikkan ke Menu Utama"
                              onClick={() => outdentItem(idx)}
                            >
                              <CornerUpLeft className="size-3.5" aria-hidden="true" />
                            </Button>
                          ) : (
                            <Button
                              type="button"
                              size="icon"
                              variant="ghost"
                              className="size-8"
                              disabled={!canIndent}
                              title="Jadikan Submenu dari menu di atasnya"
                              onClick={() => indentItem(idx)}
                            >
                              <CornerDownRight className="size-3.5" aria-hidden="true" />
                            </Button>
                          )}
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            className="size-8"
                            disabled={idx === 0}
                            title="Pindah ke atas"
                            onClick={() => moveUp(idx)}
                          >
                            <ArrowUp className="size-3.5" aria-hidden="true" />
                          </Button>
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            className="size-8"
                            disabled={idx === navItems.length - 1}
                            title="Pindah ke bawah"
                            onClick={() => moveDown(idx)}
                          >
                            <ArrowDown className="size-3.5" aria-hidden="true" />
                          </Button>
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            className="size-8"
                            title={item.visible ? 'Sembunyikan menu' : 'Tampilkan menu'}
                            onClick={() => updateItem(idx, { visible: !item.visible })}
                          >
                            {item.visible ? (
                              <Eye className="size-3.5 text-emerald-600" aria-hidden="true" />
                            ) : (
                              <EyeOff
                                className="size-3.5 text-muted-foreground"
                                aria-hidden="true"
                              />
                            )}
                          </Button>
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            className="size-8 text-muted-foreground hover:text-destructive"
                            title="Hapus menu"
                            onClick={() => removeItem(idx)}
                          >
                            <Trash2 className="size-3.5" aria-hidden="true" />
                          </Button>
                        </div>
                      )}
                    </div>
                    {isTarget && (
                      <div
                        className={`rounded-md border border-dashed border-primary/60 bg-primary/10 px-3 py-1 text-xs font-medium text-primary ${
                          dropAsChild ? 'ml-10' : ''
                        }`}
                      >
                        {dropAsChild
                          ? `↳ Lepaskan di sini untuk dijadikan Submenu dari "${parentLabel}"`
                          : 'Lepaskan di sini sebagai Menu Utama'}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </TabsContent>
  );
}
