import { Check } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { TabsContent } from '@/components/ui/tabs';
import { LayoutWireframe } from './layout-wireframe';
import { LAYOUT_PRESET_OPTIONS } from '../website-layout-presets';
import type { WebsiteSettingsFormState } from './use-website-settings-form';

export function ThemeTab({
  settings,
  canManage,
}: {
  settings: WebsiteSettingsFormState;
  canManage: boolean;
}) {
  const { layoutPreset, recommendedLayout, setLayoutPreset } = settings;

  return (
    <TabsContent value="theme" forceMount className="mt-4 data-[state=inactive]:hidden">
      <Card>
        <CardHeader>
          <CardTitle>Tema Tampilan</CardTitle>
          <CardDescription>
            Tema mengatur beranda, header, dan footer seluruh website; warna mengikuti warna
            sekolah. Semua tema bisa dipakai di semua jenjang. Tema aktif:{' '}
            <span className="font-medium text-foreground">
              {LAYOUT_PRESET_OPTIONS.find((o) => o.id === layoutPreset)?.name}
            </span>
            .
          </CardDescription>
        </CardHeader>
        <CardContent>
          <fieldset className="flex flex-col gap-2">
            <legend className="sr-only">Tema Tampilan Beranda</legend>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {LAYOUT_PRESET_OPTIONS.map((opt) => {
                const selected = layoutPreset === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={!canManage}
                    aria-pressed={selected}
                    onClick={() => setLayoutPreset(opt.id)}
                    className={`flex flex-col gap-2.5 rounded-xl border p-3 text-left transition-all ${
                      selected
                        ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                        : 'bg-card hover:border-primary/40 hover:bg-muted/30'
                    }`}
                  >
                    <div className="flex h-20 w-full flex-col gap-1.5 overflow-hidden rounded-lg border bg-background p-2">
                      <LayoutWireframe id={opt.id} />
                    </div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5 text-sm font-semibold">
                          {opt.name}
                          {recommendedLayout === opt.id && (
                            <Badge variant="secondary" className="px-1.5 py-0 text-2xs">
                              Disarankan
                            </Badge>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs leading-snug text-muted-foreground">
                          {opt.description}
                        </p>
                      </div>
                      {selected && (
                        <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                          <Check className="size-3" aria-hidden="true" />
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-muted-foreground">
              Berita yang disematkan (pin) tampil sebagai pengumuman berjalan di atas hero pada
              semua tema.
            </p>
          </fieldset>
        </CardContent>
      </Card>
    </TabsContent>
  );
}
