import { cn } from 'cn';
import { Check, ChevronsUpDown, Plus, Search } from 'lucide-react';
import { useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

export function SubjectCombobox({
  id,
  value,
  onChange,
  suggestions,
}: {
  id: string;
  value: string;
  onChange: (next: string) => void;
  suggestions: string[];
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  const trimmed = query.trim();
  const filtered = useMemo(() => {
    if (!trimmed) return suggestions;
    const q = trimmed.toLowerCase();
    return suggestions.filter((s) => s.toLowerCase().includes(q));
  }, [suggestions, trimmed]);

  const hasExactMatch = useMemo(() => {
    if (!trimmed) return true;
    const q = trimmed.toLowerCase();
    return suggestions.some((s) => s.toLowerCase() === q);
  }, [suggestions, trimmed]);

  const select = (next: string) => {
    onChange(next);
    setQuery('');
    setOpen(false);
  };

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setQuery('');
      }}
      modal={false}
    >
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn(
            'h-9 max-md:h-11 w-full justify-between px-2.5 font-normal max-md:text-base',
            !value && 'text-muted-foreground',
          )}
        >
          <span className="truncate text-left">{value || 'Pilih atau ketik mapel'}</span>
          <ChevronsUpDown className="ml-2 size-4 shrink-0 opacity-50" aria-hidden="true" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="p-0" align="start">
        <div className="flex items-center border-b px-2.5">
          <Search className="mr-2 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <Input
            value={query}
            maxLength={100}
            autoFocus
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && trimmed) {
                e.preventDefault();
                select(filtered[0] ?? trimmed);
              }
            }}
            placeholder="Cari atau ketik nama mapel..."
            className="h-9 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0"
          />
        </div>
        <div className="max-h-56 overflow-y-auto p-1">
          {filtered.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => select(s)}
              className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-left text-sm hover:bg-accent hover:text-accent-foreground"
            >
              <Check
                className={cn('size-4 shrink-0', s === value ? 'opacity-100' : 'opacity-0')}
                aria-hidden="true"
              />
              <span className="truncate">{s}</span>
            </button>
          ))}
          {!hasExactMatch && trimmed.length > 0 && (
            <button
              type="button"
              onClick={() => select(trimmed)}
              className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-left text-sm text-primary hover:bg-accent"
            >
              <Plus className="size-4 shrink-0" aria-hidden="true" />
              <span className="truncate">Gunakan &ldquo;{trimmed}&rdquo;</span>
            </button>
          )}
          {filtered.length === 0 && trimmed.length === 0 && (
            <p className="px-2 py-4 text-center text-xs text-muted-foreground">
              Belum ada mapel tersimpan. Ketik untuk menambahkan.
            </p>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
